import { region, homeTerritory } from '../data/realm'
import { nearest } from './terrain'
import { settings as cfg, type Point } from '../data/harbour'
import { locals, type Resident } from '../data/life'
import {
  economy as rules,
  meadow,
  plans,
  resources,
  sources,
  type Plan,
  type Resource,
  type Stock,
} from '../data/settlement'
import { routine, work, type Day } from './life'
import { inside, landing, overlaps, route, snap, walk } from './paths'

export type Job =
  | { type: 'home' | 'idle' }
  | { type: 'walk'; target: Point }
  | { type: 'gather'; resource: Resource; target: Point }
  | { type: 'build'; site: number }
export type Worker = {
  id: number
  resident?: Resident
  position: Point
  path: Point[]
  job: Job
  pending: Job[]
  wait: number
  cargo?: { kind: Resource; amount: number; previous?: boolean }
  destination?: Point
}
export type Site = Point & { id: number; kind: Plan; progress: number }
export type BuildingOrder = { type: 'place'; kind: Plan; target: Point }
export type Task =
  | { type: 'go'; target: Point }
  | { type: 'stop' }
  | { type: 'gather'; resource: Resource; farm?: number }
  | { type: 'build'; site: number }
  | BuildingOrder
export type Command =
  (Task & { ids: number[]; append?: boolean }) | { type: 'train' } | { type: 'cancel'; site: number }
export function complete(site: Site) {
  return site.progress >= plans[site.kind].seconds * cfg.tick
}
function worker(id: number, position: Point, resident?: Resident): Worker {
  return {
    id,
    position: { ...position },
    resident,
    path: [],
    pending: [],
    job: { type: resident ? 'home' : 'idle' },
    wait: 0,
  }
}
export function settlement() {
  const workers = rules.workers.map((name, i) => {
    const { x, z } = routine(locals.indexOf(name), 0)
    return worker(i, { x, z }, name)
  })
  for (const p of rules.arrivals) workers.push(worker(workers.length, p))
  return {
    workers,
    stock: { ...rules.stock } as Stock,
    sites: [] as Site[],
    nextSite: 1,
    training: 0,
    queue: 0,
  }
}
export type Settlement = ReturnType<typeof settlement>
type World = Settlement & {
  war: { army: { position: Point; path: Point[] }[] }
  escort: number[]
  tick: number
  village: Day
  position: Point
  path: Point[]
}
export function beds(s: Settlement) {
  return Math.min(
    rules.limit,
    rules.housing + rules.beds * s.sites.filter((a) => a.kind === 'house' && complete(a)).length,
  )
}
export function recruitError(s: Settlement) {
  if (s.workers.length + s.queue >= beds(s)) return beds(s) >= rules.limit ? 'limit' : 'full'
  if (s.stock.grain < rules.recruit) return 'grain'
}
export function shortage(stock: Stock, kind: Plan) {
  return resources.find((k) => stock[k] < plans[kind].cost[k])
}
const size = meadow.clearance
export function placement(s: World, p: Point) {
  if (!inside({ x: p.x - size, z: p.z - size }) || !inside({ x: p.x + size, z: p.z + size })) return 'outside'
  if ([...sources, ...s.sites].some((q) => overlaps(p, q, size * 2))) return 'blocked'
  if ([s.position, ...[...s.workers, ...s.war.army].map((w) => w.position)].some((q) => overlaps(p, q, size)))
    return 'occupied'
}
const dist = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2
function send(s: Settlement, w: Worker, p: Point) {
  const dest = landing(p, s.sites).target
  w.path = route(w.position, dest, s.sites)
  w.destination = dest
}
function approach(s: Settlement, w: Worker, p: Point) {
  // Spread groups over the front and sides. Keep each worker's spot while
  // they gather, so new arrivals can see which places are taken.
  const places: Point[] = []
  for (const d of [0, -1, 1, -1.5, 1.5]) {
    places.push(
      { x: p.x + d, z: p.z + size },
      { x: p.x - size, z: p.z + d },
      { x: p.x + size, z: p.z + d },
      { x: p.x + d, z: p.z - size },
    )
  }
  const score = (q: Point) =>
    dist(q, w.position) +
    s.workers.filter((v) => v !== w && v.destination && dist(v.destination, q) < rules.separation ** 2)
      .length *
      1000
  send(s, w, places.sort((a, b) => score(a) - score(b))[0]!)
}
function deliver(s: Settlement, w: Worker) {
  const stores = s.sites.filter((v) => v.kind === 'store' && complete(v))
  const nearest = stores.sort((a, b) => dist(w.position, a) - dist(w.position, b))[0]
  if (nearest && dist(w.position, nearest) < dist(w.position, meadow.drop)) approach(s, w, nearest)
  else send(s, w, meadow.drop)
}
function begin(s: Settlement, w: Worker, job: Job) {
  w.job = job
  w.wait = 0
  w.path = []
  w.destination = undefined
  if (job.type === 'walk') return send(s, w, job.target)
  if (job.type === 'idle' || job.type === 'home') return
  // An interrupted haul is still in hand. Bank it before starting a new shift.
  if (w.cargo) {
    w.cargo.previous = true
    deliver(s, w)
  } else if (job.type === 'gather') approach(s, w, job.target)
  else if (job.type === 'build') {
    const site = s.sites.find((v) => v.id === job.site)
    if (site && !complete(site)) approach(s, w, site)
    else w.job = { type: 'idle' }
  }
}
function assign(s: Settlement, w: Worker, job: Job, append = false) {
  if (append && w.job.type !== 'home' && w.job.type !== 'idle') {
    w.pending.push(job)
    return
  }
  w.pending = []
  begin(s, w, job)
}
function nextJob(s: Settlement, w: Worker, fallback: Job = { type: 'idle' }) {
  begin(s, w, w.pending.shift() ?? fallback)
}
// Several crews can refer to the same site. Completion or cancellation
// removes it from all queues, including workers who have yet to arrive.
function finishSite(s: Settlement, site: Site) {
  for (const w of s.workers) {
    w.pending = w.pending.filter((j) => j.type !== 'build' || j.site !== site.id)
    if (w.job.type !== 'build' || w.job.site !== site.id) continue
    nextJob(
      s,
      w,
      site.kind === 'farm' && complete(site)
        ? { type: 'gather', resource: 'grain', target: { x: site.x, z: site.z } }
        : { type: 'idle' },
    )
  }
}
function spend(s: Settlement, kind: Plan, sign: number) {
  for (const k of resources) s.stock[k] += sign * plans[kind].cost[k]
}
function command(s: World, cmd: Command) {
  if (cmd.type === 'train') {
    if (recruitError(s)) return
    s.stock.grain -= rules.recruit
    s.queue++
    return
  }
  if (cmd.type === 'cancel') {
    const site = s.sites.find((v) => v.id === cmd.site)
    if (!site || complete(site)) return
    spend(s, site.kind, 1)
    s.sites = s.sites.filter((v) => v !== site)
    finishSite(s, site)
    return
  }
  const crew = s.workers.filter((w) => cmd.ids.includes(w.id))
  if (!crew.length) return
  let job: Job = { type: 'idle' }
  if (cmd.type === 'place') {
    const target = snap(cmd.target)
    if (placement(s, target) || shortage(s.stock, cmd.kind)) return
    spend(s, cmd.kind, -1)
    const site = { ...target, kind: cmd.kind, progress: 0, id: s.nextSite++ }
    s.sites.push(site)
    // A foundation may close a route which somebody was already using.
    for (const unit of [s, ...s.workers, ...s.war.army]) {
      const end = unit.path.at(-1)
      if (end) unit.path = route(unit.position, landing(end, s.sites).target, s.sites)
    }
    job = { type: 'build', site: site.id }
  } else if (cmd.type === 'gather') {
    const farm = s.sites.find(
      (a) => a.kind === 'farm' && complete(a) && (cmd.farm === undefined || cmd.farm === a.id),
    )
    const target =
      cmd.resource === 'grain' && cmd.farm !== 0 && farm ? farm : sources.find((v) => v.kind === cmd.resource)
    if (!target) return
    job = { type: 'gather', resource: cmd.resource, target: { x: target.x, z: target.z } }
  } else if (cmd.type === 'build') {
    if (!s.sites.some((v) => v.id === cmd.site && !complete(v))) return
    job = { type: 'build', site: cmd.site }
  }
  const cols = Math.min(crew.length, rules.squadWidth)
  const occupied: Point[] = []
  for (const [index, w] of crew.entries()) {
    if (cmd.type === 'go') {
      if (!Number.isFinite(cmd.target.x) || !Number.isFinite(cmd.target.z)) return
      if (!homeTerritory(cmd.target) && crew.length > 1) {
        // The regional lattice is coarser than a village street. Leave the
        // centre for Yrsa and reserve a reachable flank for each companion.
        const centre = nearest(cmd.target)
        const options: Point[] = []
        for (let radius = 1; radius <= rules.squadWidth; radius++) {
          for (let dz = -radius; dz <= radius; dz++)
            for (let dx = -radius; dx <= radius; dx++) {
              if (Math.max(Math.abs(dx), Math.abs(dz)) !== radius) continue
              const p = { x: centre.x + dx * region.unit, z: centre.z + dz * region.unit }
              if (occupied.some((q) => dist(q, p) === 0)) continue
              options.push(p)
            }
        }
        const rank = (p: Point) => dist(p, centre) + Math.abs(p.z - centre.z)
        const goal =
          options.sort((a, b) => rank(a) - rank(b)).find((p) => dist(p, nearest(p)) === 0) ?? centre
        occupied.push(goal)
        job = { type: 'walk', target: goal }
      } else
        job = {
          type: 'walk',
          target: {
            x: cmd.target.x + ((index % cols) - (cols - 1) / 2) * rules.separation,
            z: cmd.target.z + Math.floor(index / cols) * rules.separation,
          },
        }
    }
    assign(s, w, job, cmd.type !== 'stop' && cmd.append)
  }
}

function updateWorker(s: World, w: Worker) {
  const job = w.job
  if (job.type === 'home' && w.resident) {
    const { x, z } = routine(locals.indexOf(w.resident), s.tick + 1)
    w.position = { x, z }
    return
  }
  if (w.path.length) {
    walk(w.position, w.path, rules.speed / cfg.tick)
    return
  }
  if (job.type === 'walk') return nextJob(s, w)
  if (job.type !== 'build' && job.type !== 'gather') return
  if (w.cargo) {
    s.stock[w.cargo.kind] += w.cargo.amount
    // A repeating gathering order yields to its successor after one full
    // delivery. An older load in hand does not count towards this job.
    const done = job.type === 'gather' && !w.cargo.previous && w.pending.length > 0
    w.cargo = undefined
    if (done) nextJob(s, w)
    else begin(s, w, job)
    return
  }
  if (job.type === 'gather') {
    if (++w.wait < rules.gather * cfg.tick) return
    const kind = job.resource
    const bonus = kind === 'grain' && dist(s.position, w.position) <= rules.hostRadius ** 2
    const farm = kind === 'grain' && s.sites.some((v) => v.kind === 'farm' && dist(v, job.target) === 0)
    w.cargo = { kind, amount: rules.load[kind] * (farm ? rules.harvest : 1) + (bonus ? rules.extraGrain : 0) }
    w.wait = 0
    deliver(s, w)
    return
  }
  const site = s.sites.find((v) => v.id === job.site)
  if (site && !complete(site)) {
    site.progress++
    if (!complete(site)) return
    finishSite(s, site)
  }
}

function remaining(u: { position: Point; path: Point[] }) {
  let at = u.position,
    d = 0
  for (const p of u.path) {
    d += Math.sqrt(dist(at, p))
    at = p
  }
  return d
}

export function economyTick(s: World, commands: Command[], assist: boolean) {
  for (const cmd of commands) command(s, cmd)
  const { bread, timber, fish } = s.village
  const away = s.workers.flatMap((w) => (w.resident && w.job.type !== 'home' ? [w.resident] : []))
  work(s.village, s.tick, assist, away)
  s.stock.grain +=
    (s.village.bread - bread) * rules.supply.bread + (s.village.fish - fish) * rules.supply.fish
  s.stock.timber += (s.village.timber - timber) * rules.supply.timber
  // The waterfront and the meadow feed the same road. Keep companions
  // together by comparing the length still to travel, even around a bend.
  const travellers = s.workers.filter((w) => s.escort.includes(w.id) && w.job.type === 'walk')
  if (!travellers.length) s.escort = []
  const queen = travellers.length ? remaining(s) : 0
  const rear = Math.max(queen, ...travellers.map(remaining))
  const waitUntil = rear - region.formationGap
  for (const w of s.workers) {
    if (travellers.includes(w) && w.path.length && remaining(w) < waitUntil) continue
    updateWorker(s, w)
  }
  if (s.queue > 0 && ++s.training >= rules.training * cfg.tick) {
    const id = s.workers.length
    const w = worker(id, meadow.drop)
    s.workers.push(w)
    begin(s, w, {
      type: 'walk',
      target: { x: meadow.drop.x + ((id % rules.beds) - 1) * rules.separation, z: cfg.shoreBounds[3] },
    })
    s.training = 0
    s.queue--
  }
  return queen >= waitUntil
}
