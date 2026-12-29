import { plantedCourt } from '../data/gardens'
import {snatch} from '../data/modes'
import {flying} from '../data/flight'
import { releaseWatch } from './watch'
import { buildingWork } from '../data/dynasty'
import { change, freight } from './accounts'
import type { MatchTrace } from './trace'
import { enqueue, ready, removeTask, workplace, type Production } from './production'
import { harbourFacing, offset } from './ports'
import { faction, mana, radiant } from './dynasty'
import { dynasty as d } from '../data/dynasty'
import {
  purchaseCrop,
  unlockCrops,
  purchase,
  deposit,
  deposits,
  closest,
  harvest,
} from './resources'
import { campaignRules } from '../data/saga'
import { campaign } from '../data/expansion'
import { atlas, cell, centre, sq, passable } from './terrain'
import { posts, caches } from '../data/realm'
import {farmLoad,house} from '../data/dynasty'
import { battle, rankCost, type Troop } from '../data/battle'
import { berths, north, lots, industry, boat, prizes, requires, rules as extras } from '../data/expansion'
import { buildingLevel, court, projectSite } from './court'
import type { State } from './harbour'
import { region, homeX, homeZ, homeTerritory } from '../data/realm'
import { nearest } from './terrain'
import { settings as cfg, type Point } from '../data/harbour'
import { locals, type Resident } from '../data/life'
import {
  crops,
  economy as rules,
  meadow,
  plans,
  resources,
  type Plan,
  type Resource,
  type Stock,
} from '../data/settlement'
import { routine, work } from './life'
import { hallDoor, inside, landing, overlaps, route, snap, walk } from './paths'

export type Job =
  | { type: 'home' | 'idle' }
  | { type: 'walk'; target: Point }
  | { type: 'gather'; resource: Resource; target: Point }
  | { type: 'build'; site: number }
  | { type: 'mend'; site: number }
export type Worker = {
  captive?: boolean
  sidestep?: Point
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
export type Site = Point &
  import('./realm').Turret & {
    court?: number
    facing?: number
    id: number
    kind: Plan
    progress: number
    // Visual age of a fantasy garden. A completed legacy plot is mature.
    rooted?: number
    loss?: number
    repairPaid?: boolean
    level?: number
    garrison?: import('./battle').Fighter[]
    fleet?: {
      trips: number[]
      build: number
      hull?: number
      trade: boolean
      balanced?: true
      tripLoads?: ('grain' | 'timber' | null)[]
      waters?: Point[]
      // Keep the active hull and remaining ticks readable by older saves.
      ticket?: number
      issued?: number
      waiting?: { hull: number; ticket: number }[]
    }
  }
export type BuildingOrder = { type: 'place'; kind: Plan; target: Point }
export type Task =
  | { type: 'go'; target: Point }
  | { type: 'stop' }
  | { type: 'gather'; resource: Resource; farm?: number; node?: number }
  | { type: 'build'; site: number }
  | { type: 'mend'; site: number }
  | BuildingOrder
export type Plot = { amount: number; automatic?: boolean; paused?: boolean; due?: number; spent?: number }
export const plotKey = (p: Point) => p.x + ',' + p.z
export type Command =
  | { type: 'replant'; site: number; automate?: boolean }
  | (Task & { ids: number[]; append?: boolean })
  | { type: 'rally'; site: number; target?: Point; node?: number }
  | { type: 'train'; north?: boolean; site?: number }
  | { type: 'cancel'; site: number }
  | { type: 'demolish'; site: number }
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
    job: { type: 'idle' },
    wait: 0,
  }
}
export function settlement() {
  const workers = rules.arrivals.map((p, i) => worker(i, p, rules.workers[i]))
  return {
    verdict: '' as '' | 'tribute' | 'banish' | 'recruit' | 'escape',
    resolved: false,
    nodes: deposits(),
    plots: {} as Record<string, Plot>,
    hallLevel: 1,
    northLevel: 1,
    court: court(),
    captured: false,
    rallies: {} as Record<number, Point & { node?: number }>,
    // true trains at the northern throne, a number at that second Great Hall.
    bunks: undefined as number | undefined,
    births: [] as (boolean | number)[],
    workers,
    stock: { ...rules.stock } as Stock,
    sites: [] as Site[],
    nextSite: 1,
    production: {} as Production,
    queue: 0,
  }
}
export type Settlement = ReturnType<typeof settlement>
type World = State
export const populationLimit = () => rules.limit
export function weight(k: Troop | 'scout' | 'queen') {
  if(flying(k))return k==='airbow'?2:3
  return k === 'catapult' || k === 'ram'
    ? 3
    : k === 'chariot' || k === 'warden'
      ? 2
      : k === 'berserker' || k === 'mage'
        ? 2
        : 1
}
export function villagers(s: Settlement) {
  return s.workers.filter((v) => v.aboard !== -1).length
}
export function population(s: World) {
  return (
    villagers(s) +
    s.sites.reduce((n, v) => n + (v.garrison?.reduce((m, u) => m + (u.myth ? 4 : weight(u.kind)), 0) ?? 0), 0) +
    s.realm.ships.reduce((n, v) => n + v.army.reduce((m, u) => m + (u.myth ? 4 : weight(u.kind)), 0), 0) +
    s.realm.recruits.reduce((n, j) => n + (j.unit.myth ? 4 : weight(j.unit.kind)), 0) +
    s.queue +
    s.war.army.reduce((n, u) => n + (u.passengers?.reduce((a,v)=>a+weight(v.kind),0)??0) + (u.myth ? 4 : weight(u.kind)), 0) +
    s.war.camp.reduce((n, c) => n + c.queue.reduce((m, k) => m + weight(k), 0), 0) +
    Number((s.war.scouting ?? 0) > 0)
  )
}
export function beds(s: Settlement & {contest?:unknown}) {
  return Math.min(populationLimit(),courtBeds(s.sites, s.court.era, s.captured)+Number(!!s.contest)+(s.bunks??0))
}
export function courtBeds(sites: Site[], era: number, captured = false) {
  return Math.min(
    populationLimit(),
    rules.housing +
      (captured ? extras.northernBeds : 0) +
      sites.reduce(
        (n, a) =>
          n +
          (!complete(a)
            ? 0
            : a.kind === 'outpost'
              ? d.secondaryBeds * (a.level ?? 1)
              : a.kind === 'house'
                ? rules.beds * (1 + era) + (a.level ?? 1) - 1
                : a.kind === 'barracks'
                  ? rules.barracksBeds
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
// A prisoner still belongs to the settlement but cannot answer an order.
export function canOrderWorker(w: Worker | undefined) {
  return !!w && !w.aboard && !w.captive && w.hp !== 0
}
export function idleWorker(w: Worker) {
  return canOrderWorker(w) && w.job.type === 'idle'
}
// Villagers working each resource, counting anyone hauling a load from that job.
export function crews(s: Settlement) {
  const n: Stock = { grain: 0, timber: 0, ore: 0 }
  for (const w of s.workers) if (canOrderWorker(w) && w.job.type === 'gather') n[w.job.resource]++
  return n
}
export function shortage(stock: Stock, kind: Plan) {
  return resources.find((k) => stock[k] < plans[kind].cost[k])
}
const size = meadow.clearance
export function snapPlot(p: Point, kind: Plan, s?: State) {
  if (kind === 'farm' && s) {
    const field = s.nodes.find((n) => n.kind === 'grain' && !n.amount && s.chart[cell(n)] && sq(n, p) <= 4)
    if (field) return { x: field.x, z: field.z }
  }
  if (p.x < region.west || p.x > region.east || p.z < region.north || p.z > region.south) return p
  if (kind === 'harbour') {
    const berth = berths.find((q) => overlaps(p, q, extras.snap))
    if (berth) return { ...berth }
    if (homeTerritory(p) && p.x >= homeX() + 13 && p.z >= homeZ() && p.z < homeZ() + 4)
      return { x: snap(p).x, z: homeZ() + 1.5 }
  }
  return homeTerritory(p) ? snap(p) : centre(cell(p))
}
export function openGround(p: Point) {
  return ![
    [-2, 0],
    [2, 0],
    [0, 2],
    [0, -2],
  ].some(([x, z]) => ['sea', 'forest', 'ridge'].includes(atlas[cell({ x: p.x + x!, z: p.z + z! })]!))
}
export function placement(s: World, p: Point, kind?: Plan) {
  if (!Number.isFinite(p.x) || !Number.isFinite(p.z)) return 'outside'
  if (s.contest?.crowns.some(c=>c.state.status!=='retired'&&(sq(c.stand,p)<snatch.standClearance**2||(c.state.status==='dropped'&&sq(c.state.at,p)<snatch.standClearance**2))))return 'outside'
  if (kind && (requires[kind] ?? 0) > s.court.era) return 'age'
  if (kind === 'obelisk') {
    if (!faction(s).monuments) return 'culture'
    const monuments = s.sites.filter((v) => v.kind === 'obelisk')
    if (monuments.length > s.court.era) return 'capstone'
    if (monuments.some((v) => sq(v, p) < d.spacing ** 2)) return 'spacing'
  }
  const spent = kind === 'farm' && s.nodes.find((n) => n.kind === 'grain' && !n.amount && !sq(n, p))
  const fixed = spent || lots.find((q) => sq(q, p) === 0)
  if (!s.captured && (north.some((q) => sq(q, p) < 9) || sq(p, battle.keep) < 225)) return 'conquer'
  if (homeTerritory(p)) {
    if (kind === 'harbour') {
      if (harbourFacing(p, s.sites) === undefined) return 'berth'
    } else if (!spent && (!inside({ x: p.x - size, z: p.z - size }) || !inside({ x: p.x + size, z: p.z + size })))
      return 'outside'
  } else {
    const i = cell(p)
    if ((!spent && sq(centre(i), p)) || (!fixed && (!passable(i) || sq(nearest(p), p)))) return 'outside'
    if (!s.chart[i]) return 'unexplored'
    if (kind === 'harbour' && harbourFacing(p, s.sites) === undefined) return 'berth'
    if (
      !fixed &&
      kind !== 'harbour' &&
      !openGround(p)
    )
      return 'outside'
    if ([...posts, ...caches, battle.keep, region.gate].some((q) => sq(q, p) < 16)) return 'blocked'
  }
  if (
    s.realm.works.some((v) => v.kind !== 'road' && sq(v, p) < 6) ||
    s.realm.towns.some((t) => t.hp && sq(t, p) < 64)
  )
    return 'blocked'
  if ([...s.nodes, ...s.sites, ...s.war.town.sites].some((q) => q !== spent && overlaps(p, q, 4)))
    return 'blocked'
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
function approach(s: Settlement, w: Worker, p: Point & { facing?: number }) {
  const places: Point[] = []
  if (homeTerritory(p) && p.x < meadow.gate.x) {
    // Waterfront fields and their replacement farms open onto the shore path.
    for (const d of [0, -1, 1, -1.5, 1.5]) places.push({ x: p.x + d, z: meadow.gate.z })
  } else if (p.facing !== undefined && !homeTerritory(p)) {
    const rear = offset(p, p.facing, 0, -size)
    if (w.job.type !== 'build') return send(s, w, rear)
    places.push(rear)
    for (const side of [-region.unit, region.unit]) {
      const q = offset(p, p.facing, side, -size)
      if (passable(cell(q)) && !sq(nearest(q), q) && !s.sites.some((v) => sq(v, q) < size ** 2))
        places.push(q)
    }
  } else {
    for (const d of [0, -1, 1, -1.5, 1.5]) {
      places.push(
        { x: p.x + d, z: p.z + size },
        { x: p.x - size, z: p.z + d },
        { x: p.x + size, z: p.z + d },
        { x: p.x + d, z: p.z - size },
      )
    }
  }
  // Builders stay put on completion. Compare actual landings, since several
  // requested positions along a quay can snap to the same walkable tile.
  if (w.job.type === 'build') {
    const occupied = s.workers.filter((v) => v !== w && !v.aboard).map((v) => v.destination ?? v.position)
    const free = places
      .map((q) => landing(q, s.sites).target)
      .filter((q) => occupied.every((v) => dist(v, q) >= meadow.workerGap ** 2))
    if (free.length) return send(s, w, free.sort((a, b) => dist(a, w.position) - dist(b, w.position))[0]!)
  }
  const score = (q: Point) =>
    dist(q, w.position) +
    s.workers.filter((v) => v !== w && v.destination && dist(v.destination, q) < rules.separation ** 2)
      .length *
      1000
  send(s, w, places.sort((a, b) => score(a) - score(b))[0]!)
}
export function dropOff(sites: Site[], position: Point, kind: Resource | undefined) {
  return sites
    .filter(
      (v) =>
        complete(v) &&
        (v.kind === 'store' ||
          v.kind === 'outpost' ||
          v.kind === 'hall' ||
          (v.kind !== 'farm' && industry[v.kind] === kind)),
    )
    .sort((a, b) => dist(position, a) - dist(position, b))[0]
}
function deliver(s: Settlement, w: Worker) {
  const nearest = dropOff(s.sites, w.position, w.cargo?.kind)
  const door = hallDoor()
  const hall = s.captured && dist(w.position, battle.throne) < dist(w.position, door) ? battle.throne : door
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

export function salvage(site: Site) {
  const stock = { grain: 0, timber: 0, ore: 0 }
  for (const k of resources) stock[k] = Math.floor(plans[site.kind].cost[k] * extras.salvage)
  return stock
}
export function durability(v: Site) {
  const base =
    v.kind === 'hall' ? extras.extraHallHP : v.kind === 'outpost' ? d.secondaryHP : campaign.hitPoints
  return base + ((v.level ?? 1) - 1) * campaign.levelHP
}
export function gatherTicks(era: number, world: Pick<State, 'realm'>) {
  // All newly started games set a waterfront version, including classic
  // starts. Imported original-coast games keep their clock on both sides.
  if (world.realm.setup.waterfront===undefined) return rules.originalGather[era]! * cfg.tick
  return (rules.gather + rules.gatherDelay[era]!) * cfg.tick
}
export function loadSize(
  kind: Resource,
  target: Point,
  sites: Site[],
  studied: readonly string[],
  bonus: number,
  owner?: number,
) {
  const facility = sites
    .filter(
      (v) =>
        industry[v.kind] === kind &&
        complete(v) &&
        dist(v, target) <= (kind === 'grain' ? 0 : campaign.radius ** 2),
    )
    .sort((a, b) => (b.level ?? 1) - (a.level ?? 1))[0]
  return (
    farmLoad(rules.load[kind] * (facility ? rules.harvest : 1) +
    ((facility?.level ?? 1) - 1) * rules.upgradeLoad[kind], owner, facility?.kind === 'farm') +
    (studied.includes('worker') ? extras.workerBonus : 0) +
    bonus
  )
}
export function courtLoad(s: State, kind: Resource, target: Point, worker: Point, rival: boolean) {
  const t = s.war.town
  const queen = rival ? s.war.hilda : s.war.yrsa
  const distance =
    queen.hp && (rival || !s.aboard) ? sq(worker, rival ? queen.position : s.position) : Infinity
  const branch = rival ? t.tech[0] : s.realm.path.tech[0]
  const post = s.forts[2]!
  const host =
    (rival || s.court.profile.style === 'host') && kind === 'grain' && distance <= rules.hostRadius ** 2
  const boost = (kind === 'grain' && branch === 0) || (kind === 'ore' && branch === 1)
  return loadSize(
    kind,
    target,
    rival ? t.sites : s.sites,
    rival ? t.studied : s.court.studied,
    (host ? rules.extraGrain : 0) +
      (distance < 36 ? (rival || s.realm.setup.patron === 0 ? 2 : 1) : 0) +
      ((rival ? post.rival : post.banner) ? campaign.harvest : 0) +
      (boost ? d.mining : 0),
    rival ? s.realm.setup.rival : s.realm.setup.faction,
  )
}
export function buildRate(s: State, site: Site, worker: Point, rival: boolean) {
  const queen = rival ? s.war.hilda : s.war.yrsa
  const nearby = queen.hp && (rival || !s.aboard) && sq(worker, rival ? queen.position : s.position) < 36
  return (
    buildingWork(house(rival ? s.realm.setup.rival : s.realm.setup.faction), s.tick) +
    Number(!!nearby && s.tick % 4 === 0) +
    Number(s.tick % d.construction === 0 && radiant(s, site, rival))
  )
}
function workTarget(s: State, w: Worker, cmd: Extract<Task, { type: 'gather' }>) {
  if (cmd.node !== undefined) return s.nodes[cmd.node]
  const site = s.sites
    .filter(
      (v) =>
        industry[v.kind] === cmd.resource &&
        complete(v) &&
        (cmd.farm === undefined ? v.kind !== 'farm' || s.plots[plotKey(v)]?.amount !== 0 : cmd.farm === v.id),
    )
    .sort((a, b) => dist(w.position, a) - dist(w.position, b))[0]
  if (site?.kind === 'farm' && (cmd.farm || dist(site, w.position) < 400)) return site
  return closest(s, cmd.farm && site ? site : w.position, cmd.resource)
}
export function demolish(s: World, id: number, destroyed = false) {
  const site = s.sites.find((v) => v.id === id)
  if (!site || (!destroyed && !complete(site))) return
  if (site.kind === 'tower') releaseWatch(s, site, destroyed)
  if (site.kind === 'farm') {
    const plot = s.plots[plotKey(site)]
    if (plot) delete plot.due
  }
  if (destroyed) s.court.projects = s.court.projects.filter((job) => projectSite(job) !== id)
  delete s.rallies[id]
  delete s.production[id]
  s.births = s.births.filter((birth) => {
    if (birth !== id) return true
    s.queue--
    if (!destroyed) change(s.stock, 'grain', rules.recruit, 'refund:worker')
    return false
  })
  s.realm.recruits = s.realm.recruits.filter((job) => {
    if (job.camp !== id) return true
    if (!destroyed) {
      change(s.realm, 'gold', campaignRules.specialCost.gold, 'refund:special')
      change(s.stock, 'grain', campaignRules.specialCost.grain, 'refund:special')
    }
    return false
  })
  const refund = salvage(site)
  const camp = s.war.camp.find((c) => c.site === id)
  for (const k of resources) {
    if (destroyed) continue
    change(s.stock, k, refund[k], 'salvage')
    for (const unit of camp?.queue ?? []) change(s.stock, k, rankCost(unit,house(s.realm.setup.faction).siegeDiscount)[k], 'refund:unit')
    if (k !== 'grain') for (const job of site.fleet?.waiting ?? [])
      change(s.stock, k, campaignRules.ships[job.hull]![k], 'refund:ship')
    if (site.fleet?.build)
      change(
        s.stock,
        k,
        site.fleet.hull === undefined
          ? boat.cost[k]
          : k === 'grain'
            ? 0
            : campaignRules.ships[site.fleet.hull]![k],
        'refund:ship',
      )
  }
  if (!destroyed)
    for (const unit of camp?.queue ?? [])
      change(
        s.realm.path,
        'aether',
        Math.min(d.limit, s.realm.path.aether + mana(unit)) - s.realm.path.aether,
        'refund:unit',
      )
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
function renew(s: State, plot: Plot) {
  if (!plot.amount && !plot.due) plot.due = purchaseCrop(s.stock, s.tick)
}

function grow(s: State) {
  const waiting: Plot[] = []
  for (const site of s.sites) {
    if (site.kind !== 'farm' || !complete(site)) continue
    const plot = (s.plots[plotKey(site)] ??= { amount: crops.yield })
    if (plot.due && plot.due <= s.tick) {
      plot.amount = crops.yield
      delete plot.due
      delete plot.spent
    }
    if (!plot.amount && !plot.due && plot.automatic && !plot.paused) waiting.push(plot)
  }
  waiting.sort((a, b) => (a.spent ?? 0) - (b.spent ?? 0))
  for (const plot of waiting) renew(s, plot)
}

export function settlementCommand(s: World, cmd: Command, trace?: MatchTrace) {
  if (cmd.type === 'replant') {
    const site = s.sites.find((v) => v.id === cmd.site && v.kind === 'farm' && complete(v))
    if (!site) return
    const plot = (s.plots[plotKey(site)] ??= { amount: crops.yield })
    if (cmd.automate) {
      if (plot.automatic) plot.paused = !plot.paused
      else if (unlockCrops(s.stock)) plot.automatic = true
    } else renew(s, plot)
    return
  }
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
  if (cmd.type === 'demolish') {
    const site = s.sites.find((v) => v.id === cmd.site)
    if (site && complete(site)) trace?.dismantle(site)
    return demolish(s, cmd.site)
  }
  if (cmd.type === 'train') {
    if (recruitError(s) || (cmd.north && !s.captured)) return
    if (
      cmd.site !== undefined &&
      !s.sites.some((v) => v.id === cmd.site && (v.kind === 'hall' || v.kind === 'outpost') && complete(v))
    )
      return
    if (!purchase(s.stock, { grain: rules.recruit }, 'worker')) return
    s.births.push(cmd.site ?? !!cmd.north)
    enqueue(s, workplace(cmd.site ?? !!cmd.north), 'worker')
    s.queue++
    return
  }
  if (cmd.type === 'cancel') {
    const site = s.sites.find((v) => v.id === cmd.site)
    if (!site || complete(site)) return
    for (const k of resources) change(s.stock, k, plans[site.kind].cost[k], 'refund:construction')
    s.sites = s.sites.filter((v) => v !== site)
    finishSite(s, site)
    return
  }
  const crew = s.workers.filter((w) => canOrderWorker(w) && cmd.ids.includes(w.id))
  if (!crew.length) return
  for (const w of crew) w.board = undefined
  let job: Job = { type: 'idle' }
  if (cmd.type === 'place') {
    const target = snapPlot(cmd.target, cmd.kind, s)
    if (placement(s, target, cmd.kind) || shortage(s.stock, cmd.kind)) return
    if (!purchase(s.stock, plans[cmd.kind].cost, 'build:' + cmd.kind)) return
    const site: Site = { ...target, kind: cmd.kind, progress: 0, id: s.nextSite++ }
    const level = buildingLevel(s, cmd.kind)
    if (level > 1) site.level = level
    if (cmd.kind === 'harbour') site.facing = harbourFacing(target, s.sites)
    s.sites.push(site)
    // A foundation may close a route which somebody was already using.
    for (const unit of [
      s,
      ...s.workers,
      ...s.war.army,
      ...s.war.guards,
      ...s.realm.towns.flatMap((t) => [...t.army, ...t.hands]),
      ...s.war.town.hands,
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
    if (!s.sites.some((v) => v.id === cmd.site && !complete(v))) return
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

// Timber is paid once per repair. A relief worker can finish a job
// without charging again, but still has to work for every point restored.
export function repair(s: State, site: Site, worker: { wait: number }, rival: boolean) {
  if (!site.loss) return true
  if (!site.repairPaid) {
    if (!purchase(rival ? s.war.town.stock : s.stock, campaign.repair, 'repair')) return false
    site.repairPaid = true
  }
  if (++worker.wait < cfg.tick / 4) return false
  worker.wait = 0
  site.loss = Math.max(0, site.loss - 2 - Number(radiant(s, site, rival) && s.tick % cfg.tick === 0))
  if (!site.loss) site.repairPaid = false
  return !site.loss
}
function updateWorker(s: World, w: Worker) {
  const job = w.job
  if (job.type === 'home' && w.resident) {
    const { x, z } = routine(locals.indexOf(w.resident), s.tick + 1)
    w.position = { x: x + homeX(), z: z + homeZ() }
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
      deposit(s.stock, s.realm, kind, amount)
      s.realm.delivered[kind] += amount
    }
    w.held = undefined
    s.realm.delivered[w.cargo.kind] += w.cargo.amount
    deposit(s.stock, s.realm, w.cargo.kind, w.cargo.amount, ((store?.level ?? 1) - 1) * extras.storeBonus)
    // A queued order follows the last load even if a new crop is already growing.
    const field = job.type === 'gather' && job.resource === 'grain' ? s.plots[plotKey(job.target)] : undefined
    const done =
      job.type === 'gather' &&
      !w.cargo.previous &&
      w.pending.length > 0 &&
      (w.pending[0]?.type !== 'gather' ||
        (field ? !field.amount : !s.nodes.some((n) => dist(n, job.target) === 0 && n.amount)))
    w.cargo = undefined
    if (done) nextJob(s, w)
    else begin(s, w, job)
    return
  }
  if (job.type === 'mend') {
    const v = s.sites.find((q) => q.id === job.site)
    if (!v?.loss) return nextJob(s, w)
    if (repair(s, v, w, false)) nextJob(s,w)
    return
  }
  if (job.type === 'gather') {
    if (++w.wait < gatherTicks(s.court.era,s)) return
    const kind = job.resource
    const plot =
      kind === 'grain' && s.sites.some((v) => v.kind === 'farm' && complete(v) && !dist(v, job.target))
        ? s.plots[plotKey(job.target)]
        : undefined
    const node = plot ? undefined : s.nodes.find((v) => v.kind === kind && !dist(v, job.target))
    if (!plot?.amount && !node?.amount) {
      if (plot && !w.pending.length && (plot.due || (plot.automatic && !plot.paused))) return
      // Move on to the next source nearby, never across the map.
      const other = closest(s, job.target, kind, false, rules.autoReach)
      return nextJob(
        s,
        w,
        other ? { type: 'gather', resource: kind, target: { x: other.x, z: other.z } } : undefined,
      )
    }
    w.cargo = {
      kind,
      amount: courtLoad(s, kind, job.target, w.position, false),
    }
    if (node) w.cargo.amount = harvest(node, w.cargo.amount, s.tick)
    if (plot) {
      w.cargo.amount = Math.min(w.cargo.amount, plot.amount)
      plot.amount -= w.cargo.amount
      if (!plot.amount) plot.spent = s.tick
    }
    freight(s.stock, kind, w.cargo.amount, 'harvest')
    w.wait = 0
    deliver(s, w)
    return
  }
  const site = s.sites.find((v) => v.id === job.site)
  if (site && !complete(site)) {
    site.progress += buildRate(s, site, w.position, false)
    if (!complete(site)) return
    if (plantedCourt(house(s.realm.setup.faction).id)) site.rooted = s.tick
    if (site.kind === 'farm') {
      const plot = (s.plots[plotKey(site)] ??= { amount: crops.yield })
      if (!plot.amount) plot.amount = crops.yield
      delete plot.spent
    }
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

export function economyTick(s: World, commands: Command[], assist: boolean, trace?: MatchTrace) {
  for (const node of s.nodes)
    if (node.recover && node.recover <= s.tick) {
      node.amount = campaign.wood
      node.recover = 0
    }
  for (const cmd of commands) settlementCommand(s, cmd, trace)
  grow(s)
  // The waterfront routine tracks village activity separately from delivered resources.
  const away = s.workers.flatMap((w) => (w.resident && w.job.type !== 'home' ? [w.resident] : []))
  work(s.village, s.tick, assist, away)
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
  for (const birth of new Set(s.births)) {
    const key = workplace(birth)
    if (!ready(s, key, 'worker')) continue
    if (++s.production[key]!.training < rules.training * cfg.tick) continue
    const id = s.workers.find((a) => a.aboard === -1)?.id ?? s.workers.length
    s.births.splice(s.births.indexOf(birth), 1)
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
            : {
                x: meadow.drop.x + ((id % rules.beds) - 1) * rules.separation,
                z: homeZ() + cfg.shoreBounds[3],
              }),
      })
    removeTask(s, key, 'worker')
    s.queue--
  }
  return queen >= waitUntil
}
