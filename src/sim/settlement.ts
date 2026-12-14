import { faction, has, mana, radiant } from './dynasty'
import { courtPlans, courts, dynasty as d } from '../data/dynasty'
import { deposits, closest, harvest } from './resources'
import { campaign } from '../data/expansion'
import { atlas, cell, centre, sq, passable } from './terrain'
import { posts, caches } from '../data/realm'
import { battle, ranks, type Troop } from '../data/battle'
import { berths, north, lots, industry, boat, prizes, requires, rules as extras } from '../data/expansion'
import { court } from './court'
import type { State } from './harbour'
import { region, homeTerritory } from '../data/realm'
import { nearest } from './terrain'
import { settings as cfg, type Point } from '../data/harbour'
import { locals, type Resident } from '../data/life'
import {
  economy as rules,
  meadow,
  plans,
  resources,
  type Plan,
  type Resource,
  type Stock,
} from '../data/settlement'
import { routine, work } from './life'
import { inside, landing, overlaps, route, snap, walk } from './paths'

export type Job =
  | { type: 'home' | 'idle' }
  | { type: 'walk'; target: Point }
  | { type: 'gather'; resource: Resource; target: Point }
  | { type: 'build'; site: number }
  | { type: 'mend'; site: number }
export type Worker = {
  id: number
  aboard?: number
  resident?: Resident
  position: Point
  path: Point[]
  job: Job
  pending: Job[]
  wait: number
  held?: Partial<Stock>
  cargo?: { kind: Resource; amount: number; previous?: boolean }
  destination?: Point
  // Missing health is stored only once a villager is hurt, so older saves stay valid.
  hp?: number
  struck?: number
  // A villager who was attacked answers the attacker until this tick.
  foe?: number
  alert?: number
  swing?: number
  // The ship this villager is walking to board.
  board?: number
}
export type Site = Point & {
  id: number
  kind: Plan
  progress: number
  loss?: number
  repairPaid?: boolean
  level?: number
  fleet?: { trips: number[]; build: number; trade: boolean }
  // Strike Camp: the building is a wagon. Phase 0 packs, 1 rolls, 2 pitches.
  camp?: { phase: number; wait: number; to: Point; path: Point[] }
}
export type BuildingOrder = { type: 'place'; kind: Plan; target: Point }
export type Task =
  | { type: 'go'; target: Point }
  | { type: 'stop' }
  | { type: 'gather'; resource: Resource; farm?: number; node?: number }
  | { type: 'build'; site: number }
  | { type: 'mend'; site: number }
  | BuildingOrder
export type Command =
  | (Task & { ids: number[]; append?: boolean })
  | { type: 'rally'; site: number; target?: Point; node?: number }
  | { type: 'train'; north?: boolean; site?: number }
  | { type: 'cancel'; site: number }
  | { type: 'demolish'; site: number }
  | { type: 'camp'; site: number; target: Point }
// A packed building houses, trains and stores nothing until it is pitched again.
export function complete(site: Site) {
  return site.progress >= plans[site.kind].seconds * cfg.tick && !site.camp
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
    verdict: '' as '' | 'tribute' | 'banish' | 'recruit' | 'escape',
    resolved: false,
    nodes: deposits(),
    hallLevel: 1,
    northLevel: 1,
    court: court(),
    captured: false,
    rallies: {} as Record<number, Point & { node?: number }>,
    // true trains at the northern throne, a number at that second Great Hall.
    births: [] as (boolean | number)[],
    workers,
    stock: { ...rules.stock } as Stock,
    sites: [] as Site[],
    nextSite: 1,
    training: 0,
    queue: 0,
  }
}
export type Settlement = ReturnType<typeof settlement>
type World = State
export const populationLimit = () => rules.limit
export function weight(k: Troop | 'scout' | 'queen') {
  return k === 'catapult' || k === 'ram'
    ? 3
    : k === 'chariot' || k === 'warden'
      ? 2
      : ['berserker', 'mage', 'rider', 'sibyl', 'samurai', 'lancer', 'jaguar'].includes(k)
        ? 2
        : 1
}
export function population(s: World) {
  return (
    s.workers.filter((v) => v.aboard !== -1).length +
    s.realm.ships.reduce((n, v) => n + v.army.reduce((m, u) => m + (u.myth ? 4 : weight(u.kind)), 0), 0) +
    s.queue +
    s.war.army.reduce((n, u) => n + (u.myth ? 4 : weight(u.kind)), 0) +
    s.war.camp.reduce((n, c) => n + c.queue.reduce((m, k) => m + weight(k), 0), 0) +
    Number((s.war.scouting ?? 0) > 0)
  )
}
export function beds(s: Settlement) {
  return Math.min(
    populationLimit(),
    rules.housing +
      (s.captured ? extras.northernBeds : 0) +
      s.sites.reduce(
        (n, a) =>
          n +
          (!complete(a)
            ? 0
            : a.kind === 'outpost'
              ? d.secondaryBeds * (a.level ?? 1)
              : a.kind === 'house'
                ? rules.beds * (1 + s.court.era) + (a.level ?? 1) - 1
                : a.kind === 'barracks'
                  ? battle.capacity
                  : a.kind === 'hall'
                    ? extras.hallBeds
                    : 0),
        0,
      ),
  )
}
export function recruitError(s: World) {
  if (population(s) >= beds(s)) return beds(s) >= populationLimit() ? 'limit' : 'full'
  if (s.stock.grain < rules.recruit) return 'grain'
}
// Villagers working each resource, counting anyone hauling a load from that job.
export function crews(s: Settlement) {
  const n: Stock = { grain: 0, timber: 0, ore: 0 }
  for (const w of s.workers) if (!w.aboard && w.job.type === 'gather') n[w.job.resource]++
  return n
}
export function shortage(stock: Stock, kind: Plan) {
  return resources.find((k) => stock[k] < plans[kind].cost[k])
}
const size = meadow.clearance
export function snapPlot(p: Point, kind: Plan) {
  if (p.x < region.west || p.x > region.east || p.z < region.north || p.z > region.south) return p
  if (kind === 'harbour') {
    const berth = berths.find((q) => overlaps(p, q, extras.snap))
    if (berth) return { ...berth }
    if (homeTerritory(p) && p.x >= 13 && p.z >= 0 && p.z < 4) return { x: snap(p).x, z: 1.5 }
  }
  return homeTerritory(p) ? snap(p) : centre(cell(p))
}
export function placement(s: World, p: Point, kind?: Plan) {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return 'outside'
  if (kind && courtPlans.includes(kind) && faction(s).builds !== kind) return 'culture'
  if (kind && (requires[kind] ?? 0) > s.court.era) return 'age'
  if (kind === 'obelisk') {
    const monuments = s.sites.filter((v) => v.kind === 'obelisk')
    if (monuments.length > s.court.era) return 'capstone'
    if (monuments.some((v) => sq(v, p) < d.spacing ** 2)) return 'spacing'
  }
  const fixed = lots.find((q) => sq(q, p) === 0)
  if (!s.captured && (north.some((q) => sq(q, p) < 9) || sq(p, battle.keep) < 225)) return 'conquer'
  if (homeTerritory(p)) {
    if (kind === 'harbour') {
      if (p.z !== 1.5 || p.x < 13 || p.x > 25) return 'berth'
    } else if (!inside({ x: p.x - size, z: p.z - size }) || !inside({ x: p.x + size, z: p.z + size }))
      return 'outside'
    // At home the water's edge is the southern row of the meadow, along the quay.
    if (kind === 'chinampa' && p.z + size < meadow.south) return 'shore'
  } else {
    const i = cell(p)
    if (sq(centre(i), p) || (!fixed && (!passable(i) || sq(nearest(p), p)))) return 'outside'
    if (!s.chart[i]) return 'unexplored'
    if (kind === 'harbour' && ![2, 4, 6].some((d) => atlas[cell({ x: p.x, z: p.z + d })] === 'sea'))
      return 'berth'
    const wet =
      kind === 'chinampa' &&
      [
        [-1, 0],
        [1, 0],
        [0, 1],
        [0, -1],
      ].some(([x, z]) =>
        [2, courts.shore].some((n) => atlas[cell({ x: p.x + x! * n, z: p.z + z! * n })] === 'sea'),
      )
    if (kind === 'chinampa' && !wet) return 'shore'
    if (
      !fixed &&
      kind !== 'harbour' &&
      [
        [-2, 0],
        [2, 0],
        [0, 2],
        [0, -2],
      ].some(([x, z]) =>
        (kind === 'chinampa' ? ['forest', 'ridge'] : ['sea', 'forest', 'ridge']).includes(
          atlas[cell({ x: p.x + x!, z: p.z + z! })]!,
        ),
      )
    )
      return 'outside'
    if ([...posts, ...caches, battle.keep, region.gate].some((q) => sq(q, p) < 16)) return 'blocked'
  }
  if (
    s.realm.works.some((v) => v.kind !== 'road' && sq(v, p) < 6) ||
    s.realm.towns.some((t) => t.hp && sq(t, p) < 64)
  )
    return 'blocked'
  if ([...s.nodes, ...s.sites, ...s.war.town.sites].some((q) => overlaps(p, q, 4))) return 'blocked'
  if (
    kind === 'hall' &&
    [meadow.hall, ...(s.captured ? [battle.throne] : []), ...s.sites.filter((v) => v.kind === 'hall')].some(
      (q) => sq(q, p) < extras.hallSpacing ** 2,
    )
  )
    return 'crowded'
  if (
    [
      s.position,
      ...[
        ...s.workers,
        ...s.war.army,
        ...s.war.guards,
        ...s.realm.towns.flatMap((t) => [...t.army, ...t.hands]),
      ].map((w) => w.position),
    ].some((q) => overlaps(p, q, size))
  )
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
  const stores = s.sites.filter(
    (v) =>
      (v.kind === 'store' ||
        v.kind === 'outpost' ||
        v.kind === 'hall' ||
        (industry[v.kind] !== 'grain' && industry[v.kind] === w.cargo?.kind)) &&
      complete(v),
  )
  const nearest = stores.sort((a, b) => dist(w.position, a) - dist(w.position, b))[0]
  const hall =
    s.captured && dist(w.position, battle.throne) < dist(w.position, meadow.drop)
      ? battle.throne
      : meadow.drop
  if (nearest && dist(w.position, nearest) < dist(w.position, hall)) approach(s, w, nearest)
  else send(s, w, hall)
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
  else if (job.type === 'mend') {
    const v = s.sites.find((q) => q.id === job.site)
    if (v?.loss) approach(s, w, v)
    else nextJob(s, w)
  } else if (job.type === 'build') {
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
  // A direct order takes priority. Keep paid-for cargo until the next real delivery.
  if (w.cargo) {
    const held = (w.held ??= {})
    held[w.cargo.kind] = (held[w.cargo.kind] ?? 0) + w.cargo.amount
    w.cargo = undefined
  }
  begin(s, w, job)
}
function nextJob(s: Settlement, w: Worker, fallback: Job = { type: 'idle' }) {
  begin(s, w, w.pending.shift() ?? fallback)
}
// Several crews can refer to the same site. Completion or cancellation
// removes it from all queues, including workers who have yet to arrive.
function finishSite(s: Settlement, site: Site) {
  const resource = industry[site.kind]
  if (complete(site)) {
    s.court.profile.renown += prizes.build
    if (site.kind === 'harbour') site.fleet = { trips: [], build: 0, trade: false }
  }
  for (const w of s.workers) {
    w.pending = w.pending.filter((j) => j.type !== 'build' || j.site !== site.id)
    if (w.job.type !== 'build' || w.job.site !== site.id) continue
    nextJob(
      s,
      w,
      resource && complete(site)
        ? { type: 'gather', resource, target: { x: site.x, z: site.z } }
        : { type: 'idle' },
    )
  }
}
function spend(s: Settlement, kind: Plan, sign: number) {
  for (const k of resources) s.stock[k] += sign * plans[kind].cost[k]
}
export function salvage(site: Site) {
  const stock = { grain: 0, timber: 0, ore: 0 }
  for (const k of resources) stock[k] = Math.floor(plans[site.kind].cost[k] * extras.salvage)
  return stock
}
export function durability(v: Site) {
  return (
    ((v.kind === 'outpost' ? d.secondaryHP : campaign.hitPoints) + ((v.level ?? 1) - 1) * campaign.levelHP) *
    (v.camp ? courts.wagonHP : 1)
  )
}
function workTarget(s: State, w: Worker, cmd: Extract<Task, { type: 'gather' }>) {
  if (cmd.node !== undefined) return s.nodes[cmd.node]
  const site = s.sites
    .filter(
      (v) =>
        industry[v.kind] === cmd.resource && complete(v) && (cmd.farm === undefined || cmd.farm === v.id),
    )
    .sort((a, b) => dist(w.position, a) - dist(w.position, b))[0]
  if (site && industry[site.kind] === 'grain' && (cmd.farm || dist(site, w.position) < 400)) return site
  return closest(s, cmd.farm && site ? site : w.position, cmd.resource)
}
export function demolish(s: World, id: number, destroyed = false) {
  const site = s.sites.find((v) => v.id === id)
  if (!site || (!destroyed && !complete(site))) return
  delete s.rallies[id]
  const refund = salvage(site)
  const camp = s.war.camp.find((c) => c.site === id)
  for (const k of resources) {
    if (destroyed) continue
    s.stock[k] += refund[k]
    for (const unit of camp?.queue ?? []) s.stock[k] += ranks[unit].cost[k]
    if (site.fleet?.build) s.stock[k] += boat.cost[k]
  }
  if (!destroyed)
    for (const unit of camp?.queue ?? [])
      s.realm.path.aether = Math.min(d.limit, s.realm.path.aether + mana(unit))
  s.war.camp = s.war.camp.filter((c) => c !== camp)
  s.sites = s.sites.filter((v) => v !== site)
  if (!complete(site)) finishSite(s, site)
  const affected = (j: Job) => j.type === 'gather' && dist(j.target, site) === 0
  for (const w of s.workers) {
    w.pending = w.pending.filter((j) => !affected(j))
    if (affected(w.job)) {
      const kind = industry[site.kind]!
      const node = closest(s, w.position, kind, false, rules.autoReach)
      nextJob(s, w, node ? { type: 'gather', resource: kind, target: { x: node.x, z: node.z } } : undefined)
    } else if (site.kind === 'store' && w.cargo && (w.job.type === 'build' || w.job.type === 'gather'))
      deliver(s, w)
  }
}
// Strike Camp. The Amazons fold a finished building into a wagon, roll it to a new plot
// and pitch it again. The wagon keeps its id, so queues, levels and flags travel with it.
export function campError(s: World, id: number, target: Point) {
  const site = s.sites.find((v) => v.id === id)
  if (!faction(s).camps || !site || !courts.movable.includes(site.kind)) return 'culture'
  if (site.camp ? site.camp.phase !== 1 : !complete(site)) return 'busy'
  const others = s.sites
  s.sites = others.filter((v) => v !== site)
  const to = snapPlot(target, site.kind)
  const rest = s.sites
  // The wagon keeps to the roads: no plot it cannot roll to.
  const error =
    placement(s, to, site.kind) ??
    (dist(site, to) && !route(site, landing(to, rest).target, rest).length ? 'outside' : undefined)
  s.sites = others
  return error
}
function strike(s: World, id: number, target: Point) {
  if (!Number.isFinite(target.x + target.z) || campError(s, id, target)) return
  const site = s.sites.find((v) => v.id === id)!
  const to = snapPlot(target, site.kind)
  // A wagon already rolling simply turns for the new plot.
  if (site.camp) {
    site.camp.to = to
    site.camp.path = []
    return
  }
  delete s.rallies[id]
  const camp = s.war.camp.find((c) => c.site === id)
  if (camp) camp.time = 0
  site.camp = { phase: 0, wait: courts.pack * cfg.tick, to, path: [] }
  // Anyone working the old plot finds other work, as after a demolition.
  for (const w of s.workers)
    if ((w.job.type === 'build' || w.job.type === 'mend') && w.job.site === id) nextJob(s, w)
}
function wagons(s: World) {
  for (const site of s.sites) {
    const c = site.camp
    if (!c) continue
    if (c.phase !== 1) {
      if (--c.wait > 0) continue
      if (c.phase === 2) {
        site.camp = undefined
        continue
      }
      c.phase = 1
    }
    const all = s.sites,
      rest = all.filter((v) => v !== site)
    if (!c.path.length && dist(site, c.to)) {
      // A new foundation may have closed the road. Look again once a second, not every tick.
      if (c.wait-- > 0) continue
      c.wait = cfg.tick
      c.path = route(site, landing(c.to, rest).target, rest)
      if (!c.path.length) continue
      // The last step leaves the road for the plot itself.
      c.path.push({ ...c.to })
    }
    walk(site, c.path, courts.wagonSpeed / cfg.tick)
    if (c.path.length) continue
    // Wait at the edge while something stands on the plot.
    if (s.tick % cfg.tick) continue
    s.sites = rest
    const blocked = placement(s, c.to, site.kind)
    s.sites = all
    if (blocked) continue
    site.x = c.to.x
    site.z = c.to.z
    c.phase = 2
    c.wait = courts.pitch * cfg.tick
  }
}
function command(s: World, cmd: Command) {
  if (cmd.type === 'rally') {
    if (cmd.target && Number.isFinite(cmd.target.x + cmd.target.z))
      s.rallies[cmd.site] = {
        ...(s.sites.some((v) => v.id === cmd.site && v.fleet)
          ? cmd.target
          : landing(cmd.target, s.sites).target),
        node: cmd.node,
      }
    else delete s.rallies[cmd.site]
    return
  }
  if (cmd.type === 'demolish') return demolish(s, cmd.site)
  if (cmd.type === 'camp') return strike(s, cmd.site, cmd.target)
  if (cmd.type === 'train') {
    if (recruitError(s) || (cmd.north && !s.captured)) return
    if (
      cmd.site !== undefined &&
      !s.sites.some((v) => v.id === cmd.site && (v.kind === 'hall' || v.kind === 'outpost') && complete(v))
    )
      return
    s.births.push(cmd.site ?? !!cmd.north)
    s.stock.grain -= rules.recruit
    s.queue++
    return
  }
  if (cmd.type === 'cancel') {
    const site = s.sites.find((v) => v.id === cmd.site)
    // A wagon is a finished building on the road, not a foundation to refund.
    if (!site || complete(site) || site.camp) return
    spend(s, site.kind, 1)
    s.sites = s.sites.filter((v) => v !== site)
    finishSite(s, site)
    return
  }
  const crew = s.workers.filter((w) => !w.aboard && cmd.ids.includes(w.id))
  if (!crew.length) return
  for (const w of crew) w.board = undefined
  let job: Job = { type: 'idle' }
  if (cmd.type === 'place') {
    const target = snapPlot(cmd.target, cmd.kind)
    if (placement(s, target, cmd.kind) || shortage(s.stock, cmd.kind)) return
    spend(s, cmd.kind, -1)
    const site = { ...target, kind: cmd.kind, progress: 0, id: s.nextSite++ }
    s.sites.push(site)
    // A foundation may close a route which somebody was already using.
    for (const unit of [
      s,
      ...s.workers,
      ...s.war.army,
      ...s.war.guards,
      ...s.realm.towns.flatMap((t) => [...t.army, ...t.hands]),
      ...s.war.town.hands,
      s.war.town.builder,
    ]) {
      const end = unit.path.at(-1)
      if (end) unit.path = route(unit.position, landing(end, s.sites).target, s.sites)
    }
    job = { type: 'build', site: site.id }
  } else if (cmd.type === 'mend') {
    const v = s.sites.find((q) => q.id === cmd.site)
    if (!v?.loss || !complete(v)) return
    job = { type: 'mend', site: v.id }
  } else if (cmd.type === 'build') {
    if (!s.sites.some((v) => v.id === cmd.site && !complete(v) && !v.camp)) return
    job = { type: 'build', site: cmd.site }
  }
  const cols = Math.min(crew.length, rules.squadWidth)
  const occupied: Point[] = []
  for (const [index, w] of crew.entries()) {
    if (cmd.type === 'gather') {
      const target = workTarget(s, w, cmd)
      if (!target) continue
      job = { type: 'gather', resource: cmd.resource, target: { x: target.x, z: target.z } }
    }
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
    walk(
      w.position,
      w.path,
      (rules.speed * (s.realm.works.some((v) => v.kind === 'road' && dist(v, w.position) < 4) ? 1.5 : 1)) /
        cfg.tick,
    )
    return
  }
  if (job.type === 'walk') return nextJob(s, w)
  if (job.type !== 'build' && job.type !== 'gather' && job.type !== 'mend') return
  if (w.cargo) {
    const store = s.sites.find(
      (v) => v.kind === 'store' && complete(v) && dist(v, w.position) <= size ** 2 * 2,
    )
    for (const kind of resources) {
      const amount = w.held?.[kind] ?? 0
      if (!amount) continue
      s.stock[kind] += amount
      s.realm.delivered[kind] += amount
      if (kind === 'ore') {
        s.realm.gold += Math.ceil(amount / 3)
        s.realm.stone += Math.ceil(amount / 2)
      }
    }
    w.held = undefined
    s.realm.delivered[w.cargo.kind] += w.cargo.amount
    if (w.cargo.kind === 'ore') {
      s.realm.gold += Math.ceil(w.cargo.amount / 3)
      s.realm.stone += Math.ceil(w.cargo.amount / 2)
    }
    s.stock[w.cargo.kind] += w.cargo.amount + ((store?.level ?? 1) - 1) * extras.storeBonus
    // A repeating gathering order yields to its successor after one full
    // delivery. An older load in hand does not count towards this job.
    const done = job.type === 'gather' && !w.cargo.previous && w.pending.length > 0
    w.cargo = undefined
    if (done) nextJob(s, w)
    else begin(s, w, job)
    return
  }
  if (job.type === 'mend') {
    const v = s.sites.find((q) => q.id === job.site)
    if (!v?.loss) return nextJob(s, w)
    if (!v.repairPaid) {
      if (s.stock.timber < campaign.repair.timber) return
      s.stock.timber -= campaign.repair.timber
      v.repairPaid = true
    }
    if (++w.wait >= cfg.tick / 4) {
      w.wait = 0
      v.loss = Math.max(0, v.loss - 2 - Number(radiant(s, v) && s.tick % cfg.tick === 0))
      if (!v.loss) {
        v.repairPaid = false
        nextJob(s, w)
      }
    }
    return
  }
  if (job.type === 'gather') {
    if (++w.wait < rules.gather * cfg.tick) return
    const kind = job.resource
    const bonus =
      s.court.profile.style === 'host' &&
      kind === 'grain' &&
      dist(s.position, w.position) <= rules.hostRadius ** 2
    const node = s.nodes.find((v) => dist(v, job.target) === 0)
    if (node && !node.amount) {
      // Move on to the next source nearby, never across the map.
      const other = closest(s, job.target, kind, false, rules.autoReach)
      return nextJob(
        s,
        w,
        other ? { type: 'gather', resource: kind, target: { x: other.x, z: other.z } } : undefined,
      )
    }
    const site = s.sites
      .filter(
        (v) =>
          industry[v.kind] === kind &&
          complete(v) &&
          dist(v, job.target) <= (kind === 'grain' ? 0 : campaign.radius ** 2),
      )
      .sort((a, b) => (b.level ?? 1) - (a.level ?? 1))[0]
    const yieldRate =
      (site ? rules.harvest + (site.level ?? 1) - 1 : 1) *
      (site?.kind === 'chinampa' ? courts.gardenYield : 1)
    w.cargo = {
      kind,
      amount:
        Math.round(rules.load[kind] * yieldRate) +
        (bonus ? rules.extraGrain : 0) +
        (s.court.studied.includes('worker') ? extras.workerBonus : 0),
    }
    if (s.war.yrsa.hp && dist(w.position, s.position) < 36)
      w.cargo.amount += s.realm.setup.patron === 0 ? 2 : 1
    if (s.forts[2]!.banner) w.cargo.amount += campaign.harvest
    if ((has(s, 0) && kind === 'grain') || (has(s, 1) && kind === 'ore')) w.cargo.amount += d.mining
    if (node) w.cargo.amount = harvest(node, w.cargo.amount, s.tick)
    w.wait = 0
    deliver(s, w)
    return
  }
  const site = s.sites.find((v) => v.id === job.site)
  if (site && !complete(site) && !site.camp) {
    if (s.tick % d.construction === 0 && radiant(s, site)) site.progress++
    site.progress += s.war.yrsa.hp && dist(w.position, s.position) < 36 && s.tick % 4 === 0 ? 2 : 1
    if (!complete(site)) return
    finishSite(s, site)
    const resource = industry[site.kind]
    if (resource && resource !== 'grain')
      for (const v of s.workers) {
        if (v.job.type === 'gather' && dist(v.job.target, site) === 0) {
          // A new yard or mine sends its builders to the nearest source, as the player placed it.
          const node = closest(s, site, resource)
          begin(
            s,
            v,
            node ? { type: 'gather', resource, target: { x: node.x, z: node.z } } : { type: 'idle' },
          )
        }
      }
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
  for (const node of s.nodes)
    if (node.recover && node.recover <= s.tick) {
      node.amount = campaign.wood
      node.recover = 0
    }
  for (const cmd of commands) command(s, cmd)
  wagons(s)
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
    if (w.aboard) continue
    // Fighting back takes priority over the day's work. The job resumes afterwards.
    if (w.alert !== undefined && w.alert >= s.tick) continue
    if (travellers.includes(w) && w.path.length && remaining(w) < waitUntil) continue
    updateWorker(s, w)
  }
  if (s.queue > 0 && ++s.training >= rules.training * cfg.tick) {
    const id = s.workers.find((a) => a.aboard === -1)?.id ?? s.workers.length
    const birth = s.births.shift()
    const hall = typeof birth === 'number' ? s.sites.find((v) => v.id === birth && complete(v)) : undefined
    const north = birth === true
    const door = hall
      ? landing({ x: hall.x, z: hall.z + (hall.kind === 'outpost' ? size : rules.hallDoor) }, s.sites).target
      : undefined
    const w = worker(id, door ?? (north ? battle.throne : meadow.drop), s.workers[id]?.resident)
    s.workers[id] = w
    const rally = s.rallies[hall ? hall.id : north ? -1 : 0]
    const node = rally?.node === undefined ? undefined : s.nodes[rally.node]
    if (node?.amount) begin(s, w, { type: 'gather', resource: node.kind, target: { x: node.x, z: node.z } })
    else if (rally) begin(s, w, { type: 'walk', target: rally })
    else if (door) begin(s, w, { type: 'walk', target: nearest({ x: door.x + (id % 3) - 1, z: door.z + 1 }) })
    else
      begin(s, w, {
        type: 'walk',
        target:
          door ??
          (north
            ? { x: battle.throne.x + ((id % 3) - 1) * region.unit, z: battle.throne.z + region.unit }
            : { x: meadow.drop.x + ((id % rules.beds) - 1) * rules.separation, z: cfg.shoreBounds[3] }),
      })
    s.training = 0
    s.queue--
  }
  return queen >= waitUntil
}
