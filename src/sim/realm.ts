import { plantedCourt } from '../data/gardens'
import { canSpare } from './rivalEconomy'
import {intelligence as intel,snatch} from '../data/modes'
import {opportunity,homeAlarm,reinforcing,fresh} from './operations'
import { escortTarget } from './crowns'
import {flying} from '../data/flight'
import { assignWatch, releaseWatch, stand } from './watch'
import { rivalSpace } from './rival'
import { change, freight } from './accounts'
import { rideFrontier } from './scouting'
import { plans, crops } from '../data/settlement'
import {
  choose,
  observe,
  opponents,
  recall,
  review,
  selectParty,
  send,
  side,
  surveyCourts,
  type Objective,
  type Report,
  type Reports,
  type Side,
} from './operations'
import { buildingKey, exposed, fightCourt, isFighterFocus, isHand } from './courtCombat'
import { traceWall, type MatchTrace } from './trace'
import { enqueue, ready, removeTask, workplace } from './production'
import { water, mooring, offset, type Port } from './ports'
export { offshore } from './terrain'
export { water, mooring } from './ports'
import { fooled } from './shinobi'
import { marchSpeed, sailingLanes, travelSpeed } from './march'
import { spellHit, dynastyState, pathOrder, schoolTick, faction } from './dynasty'
import { dynasty as dyna, house, type Faction } from '../data/dynasty'
import { campaignRules as c } from '../data/saga'
import { boat, campaign, rules } from '../data/expansion'
import { settings as cfg, type Point } from '../data/harbour'
import { battle, melee, ranks, warlord } from '../data/battle'
import { economy, meadow, resources } from '../data/settlement'
import { region, homeX, homeZ, homeTerritory, posts, caches } from '../data/realm'
import type { State } from './harbour'
import { atlas, offshore, voyage, generate, cell, centre, nearest, sq, clearings, passable } from './terrain'
import { route, walk, landing, overlaps } from './paths'
import { strength, fighter, muster, type Fighter } from './battle'
import { purchase, sell, buyGoods, deposit, type Deposit, closest, harvest } from './resources'
import {
  type Site,
  buildRate,
  openGround,
  courtBeds,
  populationLimit,
  gatherTicks,
  courtLoad,
  loadSize,
  beds,
  population,
  weight,
  complete,
} from './settlement'
export type Structure = keyof typeof c.building
export type Turret = { lookout?: number; volley?: 'rapid' | 'heavy' }
export type Work = Point &
  Turret & { rival?: boolean; service?: boolean; kind: Structure; hp: number; access?: number; arrows?: boolean }
export type Ship = Point & {
  court?:number
  id: number
  kind: number
  hp: number
  path: Point[]
  army: Fighter[]
  queen?: boolean
  crew: number[]
  // The harbour a fishing boat works from, where it fishes and what it has caught.
  port?: number
  grounds?: Point
  driftwood?: boolean
  catch?: number
  freight?: 'grain' | 'timber'
  timer?: number
  // Where a transport puts its passengers ashore when it arrives.
  drop?: Point
  landing?: {
    objective: Objective
    party: number[]
    beach: Point
    sea: Point
    deadline: number
    returning?: boolean
    origin?: Point
  }
}
export const transport = 0,
  warship = 1,
  fisher = 2
export type Setup = {
  theatre?: import('../data/storyMaps').Theatre
  battle?:import('../data/modes').BattleType
  tutorial?: import('../data/haus').Course
  faction?: Faction
  rival?: Faction
  terrain?: number
  waterfront?: 0 | 1
  starts?: number
  port?: Faction
  seed: number
  mode: number
  temper: number
  personality: number
  speed: number
  patron: number
}
export const standard: Setup = { seed: 0, mode: 0, temper: 0, personality: 0, speed: 1, patron: 0 }
const f = c.frontier
function supply(town: Point, nodes: Deposit[]) {
  resources.forEach((kind, i) => {
    const offset = f.deposits[i]!,
      p = nearest({ x: town.x + offset.x, z: town.z + offset.z })
    nodes.push({
      ...p,
      kind,
      amount: kind === 'grain' ? crops.yield : kind === 'timber' ? campaign.wood : campaign.ore,
      recover: 0,
    })
  })
}
export function supplyCamps(map: ReturnType<typeof realm>, nodes: Deposit[]) {
  for (const town of map.towns) supply(town, nodes)
}
// Walkable cells in the square around a point, which a village needs for its huts.
function openness(p: Point) {
  let n = 0
  for (let dz = -6; dz <= 6; dz += region.unit)
    for (let dx = -6; dx <= 6; dx += region.unit) if (passable(cell({ x: p.x + dx, z: p.z + dz }))) n++
  return n
}
const expansion = warlord.development.expansion

// Surveyed clearings are deposits. Found beside them, leaving room for
// the four plots. Only discovered resources enter the strategic score.
function nextSettlement(s: State, bases: number) {
  const w = s.war,
    t = w.town,
    d = w.difficulty
  const builder = t.hands[t.builderIndex]!
  const surveyed = new Set(t.surveyed)
  const known = new Set(t.discovered)
  const supplies = s.nodes.filter((n) => n.amount && (known.has(cell(n)) || surveyed.has(cell(n))))
  const occupied = [...s.nodes, ...s.sites, ...t.sites, ...s.realm.works, ...posts, ...caches]
  const dangerous = fresh(s, w.report) && w.report.intel.fortified ? w.report.objective.at : undefined
  const choices: { spot: Point; score: number }[] = []
  const tried = new Set<number>()
  for (const clearing of clearings) {
    if (!surveyed.has(cell(clearing))) continue
    for (const [x, z] of intel.scout.directions) {
      const spot = { x: clearing.x + x * expansion.trial, z: clearing.z + z * expansion.trial }
      const i = cell(spot)
      if (tried.has(i)) continue
      tried.add(i)
      const distance = sq(spot, battle.keep)
      if (
        distance <= expansion.radius ** 2 ||
        distance > warlord.surveyRadius[d]! ** 2 ||
        sq(spot, meadow.hall) <= expansion.home ** 2 ||
        (dangerous && sq(spot, dangerous) <= expansion.danger ** 2) ||
        s.realm.towns.some((q) => sq(q, spot) <= expansion.separation ** 2) ||
        !passable(i) ||
        sq(spot, nearest(spot)) ||
        !openGround(spot) ||
        homeTerritory(spot) ||
        occupied.some((v) => overlaps(v, spot, 4))
      )
        continue
      const plots = f.plots.map((_, j) => ({ x: spot.x + (j % 2 ? 5 : -5), z: spot.z + (j < 2 ? 4 : -4) }))
      if (plots.some((p) => occupied.some((v) => overlaps(v, p, 4)) || sq(p, nearest(p)) > region.unit ** 2))
        continue
      const nearby = supplies.filter((n) => sq(n, spot) <= expansion.nearby ** 2)
      const variety = new Set(nearby.map((v) => v.kind)).size
      const score =
        openness(spot) +
        nearby.length * expansion.resource +
        variety * expansion.variety -
        Math.sqrt(distance) / (bases + 1) -
        Math.sqrt(sq(spot, meadow.drop)) * expansion.front
      choices.push({ spot, score })
    }
  }
  const obstacles = courtObstacles(s)
  for (const { spot } of choices.sort(
    (a, b) => b.score - a.score || a.spot.x - b.spot.x || a.spot.z - b.spot.z,
  )) {
    const path = route(builder.position, spot, obstacles)
    if (path.length && sq(path.at(-1)!, spot) <= 4) return { spot, path }
  }
}

export function settle(s: State, trace?: MatchTrace) {
  const w = s.war,
    d = w.difficulty,
    t = w.town
  if (s.captured || !t.hall) return trace?.outpost?.('capitalLost')
  const builder = t.hands[t.builderIndex]!
  if (builder.down) return trace?.outpost?.('builderLost')
  if (t.founding) {
    const job = t.founding,
      { spot } = job
    if (builder.path.length) {
      walk(builder.position, builder.path, economy.speed / cfg.tick)
      return trace?.outpost?.('travelling')
    }
    const blocked =
      s.sites.some((v) => overlaps(v, spot, 4)) ||
      s.realm.works.some((v) => v.kind !== 'road' && sq(spot, v) < 6)
    if (blocked || sq(builder.position, spot) > 4) {
      if (s.tick % cfg.tick) return
      const path = blocked ? [] : route(builder.position, nearest(spot), courtObstacles(s))
      if (path.length && sq(path.at(-1)!, spot) <= 4) {
        builder.path = path
        job.blocked = undefined
        return trace?.outpost?.('travelling')
      }
      job.blocked ??= s.tick
      if (s.tick - job.blocked >= expansion.retry * cfg.tick) {
        for (const k of resources) change(t.stock, k, plans.outpost.cost[k], 'refund:construction')
        t.founding = undefined
        t.reconsider = s.tick + expansion.retry * cfg.tick
        return trace?.outpost?.('refunded')
      }
      return trace?.outpost?.('blocked')
    }
    job.left ??= job.due ? Math.max(1, job.due - s.tick) : plans.outpost.seconds * cfg.tick
    job.left -= buildRate(s, { ...spot, id: -1, kind: 'outpost', progress: 0 }, builder.position, true)
    if (job.left > 0) return trace?.outpost?.('building')
    const town = township(spot, false, s.realm.setup.temper || d)
    town.outpost = true
    if (plantedCourt(house(s.realm.setup.rival).id)) town.garden = [s.tick]
    town.stock = { grain: 0, timber: 0, ore: 0 }
    town.aether = 0
    town.stone = town.gold = 0
    town.discovered = [...t.discovered]
    town.hands = town.hands.slice(0, resources.length)
    for (const h of town.hands) h.down = s.tick || 1
    s.realm.towns.push(town)
    t.founding = undefined
    w.events.push('outpost')
    return trace?.outpost?.('established')
  }
  // Report the actual reason at the point where a new order is considered.
  // Between reviews the last decision stands, including an unsuccessful search.
  if (s.tick % cfg.tick) return
  if (!d) return trace?.outpost?.('peaceful')
  if (s.tick < t.reconsider) return
  if (s.tick < t.rebuildAfter || (t.capitalRaid && t.quiet < c.frontier.capitalQuiet * cfg.tick))
    return trace?.outpost?.('recovery')
  if (w.occupation) return trace?.outpost?.('occupied')
  if (t.repairing !== undefined) return trace?.outpost?.('repair')
  if (!t.sites.every(complete)) return trace?.outpost?.('capitalConstruction')
  if (s.tick < warlord.outpost[d]! * cfg.tick) return trace?.outpost?.('tooEarly')
  const bases = s.realm.towns.filter((a) => a.outpost && a.hp).length
  if (bases >= warlord.outpostLimit[d]!) return trace?.outpost?.('limit')
  if (s.tick < (warlord.outpost[d]! + bases * warlord.expansionInterval[d]!) * cfg.tick)
    return trace?.outpost?.('tooEarly')
  const cost = plans.outpost.cost
  if (resources.some((k) => cost[k] > t.stock[k])) return trace?.outpost?.('shortage')
  // Secure the first age before sending the only builder away on a long trip.
  if (d >= 2 && !t.era && !canSpare(s, cost)) return trace?.outpost?.('savingForBanner')
  const target = nextSettlement(s, bases)
  if (!target) {
    t.reconsider = s.tick + expansion.retry * cfg.tick
    return trace?.outpost?.('noClearSite')
  }
  if (!purchase(t.stock, cost, 'build:outpost')) return trace?.outpost?.('shortage')
  builder.path = target.path
  t.founding = { spot: target.spot, due: 0, left: plans.outpost.seconds * cfg.tick }
  trace?.outpost?.('travelling')
}
function township(p: Point, ally: boolean, temper: number) {
  const home = nearest(p)
  return {
    ...home,
    ally,
    // Founded by Hilda during the match rather than present from the start.
    outpost: false,
    // Tick of the hall, then each completed annex. Older saves have no dates.
    garden: undefined as number[] | undefined,
    favour: 0,
    aether: dyna.start as number,
    report: undefined as Report | undefined,
    reports: {} as Reports,
    hp: f.hallHP,
    damage: 0,
    rebuild: 0,
    trained: 0,
    recruit: undefined as 'guard' | 'seer' | 'scout' | undefined,
    explored: [] as number[],
    occupation: 0,
    occupier: undefined as Side | undefined,
    buildings: 0,
    gold: economy.startingGold as number,
    stone: economy.startingStone as number,
    building: undefined as { index: number; left: number; worker: number } | undefined,
    replacement: undefined as { index: number; due: number } | undefined,
    discovered: [] as number[],
    stock: { ...economy.stock } as Record<(typeof resources)[number], number>,
    army: [] as Fighter[],
    hands: economy.arrivals.map((_, i) => ({
      kind: resources[i % resources.length]!,
      position: { ...home },
      path: [] as Point[],
      load: 0,
      wait: 0,
      hp: undefined as number | undefined,
      down: undefined as number | undefined,
    })),
    next: (c.launch[temper - 1] ?? 180) * cfg.tick,
    hold: 0,
  }
}
export function realm(setup: Setup) {
  const towns = c.camps
    .slice(0, setup.mode)
    .map((p, i) => township(p, setup.mode === 2 && i === 1, setup.temper))
  return {
    matched: true,
    path: dynastyState(),
    setup: { ...setup },
    towns,
    gold: economy.startingGold as number,
    stone: economy.startingStone as number,
    favour: 0,
    works: [] as Work[],
    ships: [] as Ship[],
    recruits: [] as { unit: Fighter; left: number; camp?: number }[],
    patrons: [] as number[],
    formation: 0,
    // Only new matches start posted. A restored realm retains its chosen stance.
    stance: c.standGround as number,
    truce: 0,
    flirt: 0,
    scandal: 0,
    storm: 0,
    stormEnd: 0,
    income: { grain: 0, timber: 0, ore: 0 },
    delivered: { grain: 0, timber: 0, ore: 0 },
    claims: 0,
    kills: 0,
  }
}
export type Directive = {
  type: 'realm'
  action:
    | 'build'
    | 'skill'
    | 'invoke'
    | 'shrine'
    | 'fortify'
    | 'access'
    | 'arrows'
    | 'dismantle'
    | 'strip'
    | 'lookout'
    | 'rapid'
    | 'heavy'
    | 'sail'
    | 'load'
    | 'land'
    | 'ship'
    | 'trade'
    | 'summon'
    | 'storm'
    | 'patron'
    | 'stance'
    | 'stand'
    | 'garrison'
    | 'release'
    | 'formation'
    | 'court'
    | 'speed'
    | 'train'
    | 'beach'
    | 'board'
    | 'cancelWorker'
    | 'cancelScout'
    | 'cancelShip'
    | 'cancelRecruit'
  index: number
  p?: Point
  q?: Point
  kind?: Structure
  queen?: boolean
  ticket?: number
  lane?: number
  crew?: number[]
  army?: number[]
}
export const cargo = (v: Ship) =>
  Number(!!v.queen) + v.crew.length + v.army.reduce((n, u) => n + (u.myth ? 4 : weight(u.kind)), 0)
// A new hull takes the first open water beside the mooring, so two launches never overlap.
function slipway(s: State, port: Port) {
  const home = mooring(port)
  if (!home) return
  for (const [x, z] of [
    [0, 0],
    [2, 0],
    [-2, 0],
    [0, 2],
    [4, 0],
    [-4, 0],
    [2, 2],
    [-2, 2],
  ] as const) {
    const q = offset(home, port.facing ?? 0, x, z)
    if (
      water(q) &&
      (!sq(home, q) || voyage(home, q).length) &&
      ![...s.realm.ships, ...s.war.town.ships].some((v) => sq(v, q) < 2)
    )
      return centre(cell(q))
  }
}
// Legacy trips occupy the same slots as live fishing boats.
export function boats(s: State, site: Site, rival = false) {
  const ships = rival ? s.war.town.ships : s.realm.ships
  return (site.fleet?.trips.length ?? 0) + ships.filter((v) => v.kind === fisher && v.port === site.id).length
}
type Fleet = NonNullable<Site['fleet']>
// The original trade flag still describes the two single-resource modes.
// Balanced pairs work opposite grounds. Only an unpaired boat swaps after
// delivering, so a first-level harbour brings back both resources too.
export type Collection = 'fish' | 'wood' | 'balanced'
export function collection(f: Fleet): Collection {
  return f.balanced ? 'balanced' : f.trade ? 'wood' : 'fish'
}

export function tripWood(f: Fleet, index: number) {
  return f.balanced && index % 2 === 1 ? !f.trade : f.trade
}

function fishers(s: State, site: Site) {
  return s.realm.ships.filter((v) => v.kind === fisher && v.port === site.id && v.hp > 0)
    .sort((a, b) => a.id - b.id)
}

function assignGround(site: Site, v: Ship, index: number, wood: boolean) {
  const f = site.fleet!
  const patches = f.waters ??= coastalWaters(site, site.level)
  const slot = f.balanced ? Math.floor(index / 2) : index
  const side = Number(wood)
  const next = patches[slot * 2 + side] ?? patches[side] ?? patches[0]
  const changed = !next || !v.grounds || sq(next, v.grounds) > 0 || (v.driftwood ?? f.trade) !== wood
  v.driftwood = f.balanced ? wood : undefined
  v.grounds = next
  // The next job can change while a full boat is on its way home.
  if (!changed || v.catch) return
  v.path = []
  v.timer = 0
}

export function setCollection(s: State, site: Site, mode: Collection) {
  const f = site.fleet!
  if (f.trips.some(Boolean)) {
    // Abstract boats from early saves have no ship object to carry cargo.
    f.tripLoads = f.trips.map((age, i) => age ? f.tripLoads?.[i] ?? (tripWood(f, i) ? 'timber' : 'grain') : null)
  }
  f.trade = mode === 'wood'
  if (mode === 'balanced') f.balanced = true
  else delete f.balanced
  for (const [i, v] of fishers(s, site).entries()) {
    const index = i + f.trips.length
    assignGround(site, v, index, tripWood(f, index))
  }
}

export function balanceBoats(s: State, site: Site) {
  if (site.fleet?.balanced) setCollection(s, site, 'balanced')
}

// A manual order changes its partner's next job, never its current cargo.
function balancePartner(s: State, v: Ship) {
  const site = s.sites.find((p) => p.id === v.port)
  if (!site?.fleet?.balanced) return
  const ships = fishers(s, site)
  const offset = site.fleet.trips.length
  const i = offset + ships.indexOf(v)
  const other = i % 2 ? i - 1 : i + 1
  const partner = ships[other - offset]
  if (partner) assignGround(site, partner, other, !v.driftwood)
  else if (other < offset) site.fleet.trade = !v.driftwood
}

export function shipOrders(fleet: Fleet) {
  return fleet.build ? [{ hull: fleet.hull ?? fisher, ticket: fleet.ticket ?? 0 }, ...(fleet.waiting ?? [])] : []
}
export function berthAvailable(s: State, site: Site, kind: number, rival = false) {
  const f = site.fleet
  if (!f || !complete(site) || !c.ships[kind] || !mooring(site)) return false
  if (rival && f.build) return false
  const queue = shipOrders(f)
  if (queue.length >= battle.queue) return false
  return kind !== fisher || boats(s, site, rival) + queue.filter(job => job.hull === fisher).length < (site.level ?? 1)
}
function startShip(f: Fleet, job?: { hull: number; ticket: number }) {
  f.hull = job?.hull
  f.ticket = job?.ticket
  f.build = job ? c.shipSeconds[job.hull]! * cfg.tick : 0
}
export function finishShip(s: State, site: Site) {
  const f = site.fleet!
  removeTask(s, site.id, 'ship')
  startShip(f, f.waiting?.shift())
}
export function orderShip(s: State, site: Site, kind: number, rival = false) {
  const cost = c.ships[kind]
  if (!cost || !site.fleet || !berthAvailable(s, site, kind, rival)) return
  if (!purchase(rival ? s.war.town.stock : s.stock, cost, 'ship:' + kind)) return
  const f = site.fleet
  if (rival) {
    f.build = c.shipSeconds[kind]! * cfg.tick
    f.hull = kind
    return
  }
  enqueue(s, site.id, 'ship')
  const ticket = f.issued = (f.issued ?? 0) + 1
  const job = { hull: kind, ticket }
  if (f.build) (f.waiting ??= []).push(job)
  else startShip(f, job)
}
// The first two reachable patches supply fish and driftwood. A narrow inlet can share one.
export function coastalWaters(port: Port, level = 1) {
  const home = mooring(port)
  const patches: Point[] = []
  if (!home) return patches
  for (const [x, z] of c.grounds) {
    const p = offset(home, port.facing ?? 0, x!, z!)
    if (water(p) && voyage(home, p).length) patches.push(centre(cell(p)))
    if (patches.length === 2 * level) break
  }
  if (!patches.length) patches.push(home)
  return patches
}

export function launch(s: State, port: Port & { id: number }, kind: number, rival = false) {
  const fleet = rival ? s.war.town.ships : s.realm.ships
  const position = slipway(s, port)
  if (!position) return
  const v: Ship = {
    ...position,
    id: s.war.next++,
    kind,
    hp: c.ships[kind]!.hp,
    path: [],
    army: [],
    crew: [],
    port: port.id,
  }
  if (kind === fisher) {
    const site = rival ? undefined : s.sites.find((a) => a.id === port.id)
    const dock = site?.fleet
    const used = fleet.filter((a) => a.kind === fisher && a.port === port.id).length
    if (dock) {
      const patches = dock.waters ??= coastalWaters(port, site?.level)
      const route = Number(dock.trade)
      v.grounds = patches[2 * used + route] ?? patches[route] ?? patches[0]
    }
    // Rival boats also use reachable water in front of their harbour.
    for (let n = 0; n < c.grounds.length && !v.grounds; n++) {
      const [x, z] = c.grounds[(used + n) % c.grounds.length]!
      const q = offset(position, port.facing ?? 0, x!, z!)
      if (water(q) && voyage(position, q).length) v.grounds = centre(cell(q))
    }
    if (!v.grounds) {
      for (const [x, z] of [
        [0, 2],
        [2, 0],
        [-2, 0],
        [0, -2],
      ] as const) {
        const q = offset(position, port.facing ?? 0, x, z)
        if (water(q)) {
          v.grounds = q
          break
        }
      }
    }
  } else if (!rival && s.rallies[port.id]) v.path = voyage(position, s.rallies[port.id]!)
  fleet.push(v)
  if (!rival && kind === fisher) {
    const dock = s.sites.find((a) => a.id === port.id)
    if (dock) balanceBoats(s, dock)
  }
  return v
}
// Fishing boats shuttle between their grounds and their harbour on their own.
function fish(s: State, v: Ship, rival = false) {
  const sites = rival ? s.war.town.sites : s.sites
  if (v.path.length) return
  const port =
    sites.find((a) => a.id === v.port && a.fleet && complete(a)) ?? sites.find((a) => a.fleet && complete(a))
  if (!port) return
  if (v.port !== port.id) {
    v.port = port.id
    if (!rival) {
      if (port.fleet!.balanced) balanceBoats(s, port)
      else assignGround(port, v, boats(s, port) - 1, port.fleet!.trade)
    }
  }
  const home = mooring(port)
  if (!home) return
  const load = (rival ? s.war.town : s.court).studied.includes('boat') ? boat.improved : boat.cargo
  const due = s.tick % cfg.tick === 0
  const wallet = rival ? s.war.town.stock : s.stock
  if (v.catch) {
    if (sq(v, home) <= c.dock ** 2) {
      const kind = v.freight ?? 'grain'
      freight(wallet, kind, -v.catch, 'fish:delivery')
      if (rival) {
        change(s.war.town.stock, kind, v.catch!, 'fish')
        s.war.town.fishDelivered += v.catch!
      } else {
        change(s.stock, kind, v.catch!, 'fish')
        s.realm.delivered[kind] += v.catch!
      }
      v.catch = 0
      if (!rival && port.fleet!.balanced && (kind === 'timber') === !!v.driftwood) {
        const group = fishers(s, port)
        const n = group.length + port.fleet!.trips.length
        if (n % 2 && group.at(-1) === v) assignGround(port, v, n - 1, !v.driftwood)
      }
    } else if (due) v.path = voyage(v, home)
    return
  }
  const timber = v.driftwood ?? port.fleet!.trade
  const ground = v.grounds ?? home
  if (sq(v, ground) <= c.dock ** 2) {
    v.timer = (v.timer ?? 0) + 1
    if (v.timer >= boat.haul * cfg.tick * (house(rival ? s.realm.setup.rival : s.realm.setup.faction).tides?.haul ?? 1)) {
      v.catch = load
      v.freight = timber ? 'timber' : 'grain'
      freight(wallet, v.freight, load, 'fish:catch')
      v.timer = 0
    }
  } else if (due) v.path = voyage(v, ground)
}
function unload(s: State, v: Ship, p: Point) {
  const w = s.war
  const dest = landing(p, s.sites).target
  if (sq(dest, v) > c.landing ** 2 || sq(dest, p) > 6) return false
  if (v.queen) {
    v.queen = undefined
    s.aboard = undefined
    s.position = { ...dest }
  }
  for (const [i, u] of v.army.entries()) {
    // Passengers step ashore side by side rather than onto one spot.
    u.position = landing({ x: dest.x + ((i % 3) - 1) * region.unit, z: dest.z }, s.sites).target
    u.action = 'hold'
    u.path = []
    u.pending = []
    u.board = undefined
    w.army.push(u)
  }
  for (const id of v.crew) {
    const u = s.workers[id]!
    u.position = { ...dest }
    u.aboard = undefined
    u.board = undefined
  }
  v.crew = []
  v.army = []
  return true
}
// Anyone sent to a ship climbs aboard once they reach the water's edge beside it.
function embark(s: State, v: Ship) {
  const max = c.ships[v.kind]!.capacity
  if (!max) return
  const queen = s.war.yrsa
  if (queen.board === v.id && queen.hp && !s.aboard && sq(s.position, v) <= c.landing ** 2) {
    queen.board = undefined
    if (cargo(v) < max) {
      v.queen = true
      s.aboard = v.id
      s.path = []
      s.waypoints = []
      s.escort = []
    }
  }
  for (const u of [...s.war.army])
    if (
      u.board === v.id &&
      sq(u.position, v) <= c.landing ** 2 &&
      cargo(v) + (u.myth ? 4 : weight(u.kind)) <= max
    ) {
      u.board = undefined
      u.path = []
      u.pending = []
      v.army.push(u)
      s.war.army.splice(s.war.army.indexOf(u), 1)
    }
  for (const u of s.workers)
    if (u.board === v.id && !u.aboard && sq(u.position, v) <= c.landing ** 2 && cargo(v) < max) {
      u.board = undefined
      u.aboard = v.id
      u.job = { type: 'idle' }
      u.pending = []
      u.path = []
      v.crew.push(u.id)
    }
}
// The sections a wall, road or bridge would occupy between two clicks.
// The renderer previews the same list, so the ghost always matches the result.
export function workLine(s: State, kind: Structure, p: Point, q: Point) {
  const r = s.realm
  const start = centre(cell(p)),
    end = centre(cell(q))
  const dx = (end.x - start.x) / region.unit,
    dz = (end.z - start.z) / region.unit
  const fence = kind === 'wall' || kind === 'gate'
  const span = Math.abs(dx) + Math.abs(dz)
  const n = kind === 'temple' ? 0 : Math.min(c.lineLimit, fence ? span : Math.round(Math.hypot(dx, dz)))
  const spots: (Point & { ok: boolean })[] = []
  for (let j = 0; j <= n; j++) {
    const t = j / (n || 1)
    // Each grid step shares a full edge with the previous section, even at 45 degrees.
    const across = Math.round((j * Math.abs(dx)) / (span || 1))
    const a = fence
      ? {
          x: start.x + Math.sign(dx) * across * region.unit,
          z: start.z + Math.sign(dz) * (j - across) * region.unit,
        }
      : centre(cell({ x: p.x + t * (q.x - p.x), z: p.z + t * (q.z - p.z) }))
    if (spots.some((b) => b.x === a.x && b.z === a.z)) continue
    const ok =
      !!s.chart[cell(a)] &&
      (homeTerritory(a) ? a.x >= homeX() + 12 && a.z <= homeZ() + 2 : a.x >= region.west) &&
      (a.z <= 2 || kind === 'bridge') &&
      !r.works.some(
        (x) => sq(x, a) < 1 && !(kind === 'gate' && x.kind === 'wall' && !x.arrows && !x.rival),
      ) &&
      !s.contest?.crowns.some(c=>c.state.status!=='retired' && (sq(c.stand,a)<snatch.standClearance**2 || (c.state.status==='dropped'&&sq(c.state.at,a)<snatch.standClearance**2))) &&
      ![...s.sites, ...s.nodes, battle.keep].some((b) => sq(b, a) < 5) &&
      (kind === 'bridge' ? atlas[cell(a)] === 'sea' : ['grass', 'road', 'village'].includes(atlas[cell(a)]!))
    spots.push({ ...a, ok })
  }
  return spots
}
export function canSummon(s: State) {
  const r = s.realm
  const living = (u: Fighter) => u.kind === faction(s).champion && u.hp > 0
  if (
    faction(s).uniqueChampion &&
    (r.recruits.some((q) => living(q.unit)) ||
      s.war.army.some(u=>living(u)||u.passengers?.some(living)) ||
      s.sites.some((v) => v.garrison?.some(living)) ||
      r.ships.some((ship) => ship.army.some(living)))
  )
    return false
  return (
    s.court.era >= faction(s).championAge &&
    r.gold >= c.summonCost.gold &&
    r.favour >= c.summonCost.favour &&
    s.stock.grain >= c.summonCost.grain &&
    population(s) + 4 <= beds(s) &&
    !s.aboard &&
    s.war.yrsa.hp > 0
  )
}
// A short screen across the surveyed southern approach leaves a central gate.
export function fortifyRival(s: State) {
  const town = s.war.town
  if (s.war.difficulty !== 3 || !town.era || s.tick % cfg.tick || s.tick < town.rebuildAfter) return
  const cost = c.building.gate + 2 * c.building.wall
  const gate = centre(cell(battle.gate))
  if (town.fortified) {
    const wall = s.realm.works.find((v) => v.rival && v.kind === 'wall')
    if (wall && !wall.arrows && town.era === 3 && town.stone >= c.arrowCost) {
      wall.arrows = true
      change(town, 'stone', -c.arrowCost, 'arrows')
    }
    return
  }
  if (!town.hands.some((h) => !h.down) || town.stone < cost || sq(gate, battle.keep) > battle.visibility ** 2)
    return
  const line = [-1, 0, 1].map((dx) => ({ x: gate.x + dx * region.unit, z: gate.z }))
  if (
    line.some(
      (p) =>
        !passable(cell(p)) ||
        [...s.nodes, ...s.sites, ...town.sites, ...s.realm.works].some((v) => sq(v, p) < 5) ||
        [...s.workers, ...s.war.army, ...s.war.guards, ...town.hands, s].some((v) => sq(v.position, p) < 2),
    )
  )
    return
  for (const p of line) {
    const kind = p.x === gate.x ? 'gate' : 'wall'
    s.realm.works.push({ ...p, rival: true, kind, hp: c.workHP[kind] })
  }
  town.fortified = true
  change(town, 'stone', -cost, 'wall')
}
export function direct(s: State, d: Directive, trace?: MatchTrace) {
  const r = s.realm,
    w = s.war,
    { action, index: i, p, kind } = d,
    v = r.ships.find((a) => a.id === i)
  if (action === 'cancelWorker' && Number.isInteger(i) && i >= 0 && i < s.queue) {
    const birth = s.births[i]!
    removeTask(s, workplace(birth), 'worker', s.births.slice(0, i).filter((b) => b === birth).length)
    s.births.splice(i, 1)
    s.queue--
    change(s.stock, 'grain', economy.recruit, 'refund:worker')
  }
  if (action === 'cancelScout' && w.scouting) {
    removeTask(s,w.scoutHall??0,'scout')
    w.scoutHall=undefined
    w.scouting = 0
    for (const k of resources) change(s.stock, k, ranks.scout.cost[k], 'refund:scout')
  }
  if (action === 'cancelShip') {
    const site = s.sites.find((a) => a.id === i)
    const fleet = site?.fleet
    if (!site || !fleet?.build) return
    // A delayed click must never cancel the next hull, even for identical orders.
    const queue = shipOrders(fleet)
    const index = d.ticket === undefined ? 0 : queue.findIndex(job => job.ticket === d.ticket)
    if (index < 0) return
    const cost = !index && fleet.hull === undefined ? boat.cost : c.ships[queue[index]!.hull]!
    change(s.stock, 'timber', cost.timber, 'refund:ship')
    change(s.stock, 'ore', cost.ore, 'refund:ship')
    if (index === 0) finishShip(s, site)
    else {
      removeTask(s, i, 'ship', index)
      fleet.waiting!.splice(index - 1, 1)
    }
  }
  if (action === 'cancelRecruit') {
    const index = r.recruits.findIndex((q) => q.unit.id === i)
    if (index < 0) return
    const job = r.recruits.splice(index, 1)[0]!
    if (job.camp !== undefined)
      removeTask(s, job.camp, 'special', r.recruits.slice(0, index).filter((q) => q.camp === job.camp).length)
    const cost = job.unit.myth ? c.summonCost : c.specialCost
    change(r, 'gold', cost.gold, 'refund:special')
    change(s.stock, 'grain', cost.grain, 'refund:special')
    if (job.unit.myth) change(r, 'favour', c.summonCost.favour, 'refund:special')
  }
  pathOrder(s, action, i)
  const work = p && r.works.find((a) => !a.rival && !a.service && sq(a, p) === 0)
  if (action === 'dismantle' && work && (work.kind === 'wall' || work.kind === 'gate')) {
    trace?.dismantle({ ...work, id: work.x + ',' + work.z })
    r.works = r.works.filter((a) => a !== work)
  }
  if (action === 'strip' && work?.kind === 'wall') {
    delete work.arrows
    delete work.lookout
    delete work.volley
  }
  if (action === 'lookout' || action === 'rapid' || action === 'heavy') {
    const tower = p
      ? work?.kind === 'wall' && work.arrows
        ? work
        : undefined
      : s.sites.find((a) => a.id === i && a.kind === 'tower' && complete(a))
    if (!tower) return
    if (action === 'lookout') {
      if ((tower.lookout ?? 0) >= c.lookout.ranks || r.stone < c.lookout.cost) return
      change(r, 'stone', -c.lookout.cost, 'lookout')
      tower.lookout = (tower.lookout ?? 0) + 1
    } else if (!tower.volley && r.stone >= c.volleys.cost) {
      change(r, 'stone', -c.volleys.cost, 'volleys')
      tower.volley = action
    }
    return
  }
  if (action === 'access' && work?.kind === 'gate' && [0, 1, 2].includes(i)) work.access = i
  if (
    action === 'arrows' &&
    work?.kind === 'wall' &&
    !work.arrows &&
    s.court.era === 3 &&
    r.stone >= c.arrowCost
  ) {
    change(r, 'stone', -c.arrowCost, 'arrows')
    work.arrows = true
  }
  if (action === 'speed' && c.speed[i]) r.setup.speed = i
  if (action === 'formation') r.formation = i
  if (action === 'stance') {
    r.stance = i
    for (const u of w.army) {
      if (i === c.standGround) stand(u)
      else u.station = undefined
    }
  }
  if (action === 'stand')
    for (const u of w.army) if (d.army?.includes(u.id)) stand(u)
  if (action === 'garrison' || action === 'release') {
    const tower = s.sites.find((a) => a.id === i && a.kind === 'tower')
    if (tower && action === 'garrison') assignWatch(s, tower, d.army ?? [])
    else if (tower) releaseWatch(s, tower)
  }
  if (action === 'trade' && Number.isInteger(i) && i >= 0 && i < 6) {
    const k = resources[i % 3]!
    if (i < 3) sell(s.stock, r, k, faction(s).saleGold)
    else buyGoods(s.stock, r, k)
  }
  if (action === 'court') {
    if (!w.town.hall) return
    if (i === 0 && r.gold >= 5) {
      change(r, 'gold', -5, 'court')
      r.flirt++
    }
    if (i === 1 && r.flirt >= 2) {
      r.flirt -= 2
      r.truce = s.tick + 90 * cfg.tick
    }
    if (i === 2 && r.truce > s.tick) {
      r.truce = 0
      r.scandal++
      const loot = Math.min(35, w.town.stock.grain)
      change(w.town.stock, 'grain', -loot, 'loot')
      change(s.stock, 'grain', loot, 'loot')
    }
  }
  if (action === 'patron' && r.patrons.length < s.court.era && !r.patrons.includes(i)) r.patrons.push(i)
  if (action === 'build' && p && kind && d.crew?.some((id) => s.workers[id] && !s.workers[id]?.aboard)) {
    const cost = c.building[kind]
    const bonus = kind === 'wall' || kind === 'gate' ? r.path.fort * dyna.upgradeHP : 0
    for (const spot of workLine(s, kind, p, d.q ?? p)) {
      if (!spot.ok || r.stone < cost) continue
      if (kind === 'gate') r.works = r.works.filter((v) => sq(v, spot) >= 1)
      r.works.push({ x: spot.x, z: spot.z, kind, hp: c.workHP[kind] + bonus })
      change(r, 'stone', -cost, 'wall')
    }
  }
  if (kind === 'bridge')
    generate(
      r.setup.seed,
      r.works.filter((a) => a.kind === 'bridge'),
      r.matched ? r.setup.mode : 0,
      !r.matched,
      r.setup.terrain,
      r.setup.starts,
      r.setup.port,
      r.setup.waterfront === 1,
      r.setup.theatre,
    )
  if (action === 'ship') {
    const selected = new Set(d.crew)
    for (const port of s.sites) if (selected.has(port.id)) orderShip(s, port, i)
  }
  if (v && action === 'sail' && p) {
    const goal = water(p) ? p : offshore(p)
    if (!goal) return
    v.path = sailingLanes(v, voyage(v, goal), d.lane)
    v.drop = undefined
    if (v.kind === fisher && (v.path.length || cell(v) === cell(goal))) {
      v.grounds = centre(cell(goal))
      v.timer = 0
      for (const port of s.sites) {
        const patches = port.fleet?.waters
        const n = patches?.findIndex((q) => sq(q, goal) <= c.shoalReach ** 2) ?? -1
        if (!patches || n < 0) continue
        v.driftwood = n % 2 === 1
        v.grounds = patches[n]
        balancePartner(s, v)
        break
      }
    }
  }
  // Sail for the nearest water to a shore point and put everyone ashore on arrival.
  if (v && action === 'beach' && p && c.ships[v.kind]!.capacity) {
    const goal = offshore(p)
    if (!goal) return
    v.path = sailingLanes(v, voyage(v, goal), d.lane)
    v.drop = { x: p.x, z: p.z }
  }
  if (
    v?.kind === transport &&
    d.queen &&
    !s.aboard &&
    w.yrsa.hp &&
    cargo(v) < c.ships[transport]!.capacity &&
    (action === 'board' || (action === 'load' && sq(s.position, v) <= c.landing ** 2))
  ) {
    w.yrsa.board = v.id
    s.path = route(s.position, landing(v, s.sites).target, s.sites)
    s.waypoints = []
    s.escort = []
    embark(s, v)
  }
  if (v && action === 'board' && c.ships[v.kind]!.capacity) {
    const shore = landing(v, s.sites).target
    for (const u of w.army)
      if (d.army?.includes(u.id) && !flying(u.kind) && u.kind !== 'queen') {
        u.station = undefined
        u.tower = undefined
        u.board = v.id
        u.pending = []
        u.patrol = undefined
        u.explore = undefined
        u.snatch=undefined
        u.action = 'move'
        u.path = route(u.position, shore, s.sites)
      }
    for (const u of s.workers)
      if (d.crew?.includes(u.id) && !u.captive && !u.aboard) {
        u.board = v.id
        u.pending = []
        u.job = { type: 'walk', target: shore }
        u.path = route(u.position, shore, s.sites)
        u.destination = shore
      }
  }
  if (v && action === 'load') {
    const max = c.ships[v.kind]!.capacity
    for (const u of [...w.army])
      if (
        d.army?.includes(u.id) && !flying(u.kind) &&
        sq(u.position, v) <= c.landing ** 2 &&
        cargo(v) + (u.myth ? 4 : weight(u.kind)) <= max
      ) {
        u.snatch=undefined
        v.army.push(u)
        w.army.splice(w.army.indexOf(u), 1)
      }
    for (const u of s.workers)
      if (d.crew?.includes(u.id) && !u.captive && !u.aboard && sq(u.position, v) <= c.landing ** 2 && cargo(v) < max) {
        u.aboard = v.id
        u.job = { type: 'idle' }
        u.pending = []
        u.path = []
        v.crew.push(u.id)
      }
  }
  if (v && action === 'land' && p) unload(s, v, p)
  if (action === 'summon' && canSummon(s)) {
    change(r, 'gold', -c.summonCost.gold, 'summon')
    change(r, 'favour', -c.summonCost.favour, 'summon')
    change(s.stock, 'grain', -c.summonCost.grain, 'summon')
    const u = fighter(faction(s).champion, w.next++, s.position)
    u.myth = true
    r.recruits.push({ unit: u, left: c.summonSeconds * cfg.tick })
  }
  if (
    action === 'storm' &&
    s.court.era === 3 &&
    r.favour >= 50 &&
    !s.aboard &&
    w.yrsa.hp &&
    s.tick >= r.storm
  ) {
    change(r, 'favour', -50, 'storm')
    r.storm = s.tick + 120 * cfg.tick
    r.stormEnd = s.tick + 12 * cfg.tick
    s.court.active.rally = s.court.active.frost = r.stormEnd
  }
  if (
    action === 'train' &&
    i >= 0 &&
    i < 3 &&
    s.court.era &&
    r.gold >= c.specialCost.gold &&
    s.stock.grain >= c.specialCost.grain &&
    population(s) + (i === 1 ? 2 : 1) <= beds(s) &&
    s.sites.some((a) => a.kind === 'barracks' && complete(a))
  ) {
    const camp = s.sites.find(a=>a.kind==='barracks' && complete(a) && (!d.crew?.length || a.id===d.crew[0]))
    if (!camp || (s.production[camp.id]?.order.filter(job=>job==='special'||job==='troop').length ?? 0)>=battle.queue) return
    const u = fighter(i === 1 ? faction(s).mount : i === 2 ? 'archer' : 'seer', w.next++, meadow.drop)
    u.role = i + 1
    u.position = landing({ x: camp.x, z: camp.z + 2 }, s.sites).target
    u.home = { ...u.position }
    change(r, 'gold', -c.specialCost.gold, 'special')
    change(s.stock, 'grain', -c.specialCost.grain, 'special')
    enqueue(s, camp.id, 'special')
    r.recruits.push({ unit: u, camp: camp.id, left: c.musterSeconds * cfg.tick })
  }
}
function courtObstacles(s: State, allied = false) {
  const t = s.war.town
  // Include the rival's own roofs, including lots that straddle several grid cells.
  const obstacles: Point[] = [
    ...s.sites,
    ...s.realm.works.filter(
      (a) =>
        a.kind === 'wall' ||
        (a.kind === 'gate' && (allied ? a.rival || a.access === 1 || a.access === 2 : !a.rival)),
    ),
  ]
  for (const roof of [...t.sites, ...t.perimeter, battle.keep]) {
    const radius = roof === battle.keep ? battle.keepSize : meadow.clearance
    const centrePoint = centre(cell(roof))
    for (const dx of [-region.unit, 0, region.unit])
      for (const dz of [-region.unit, 0, region.unit]) {
        const p = { x: centrePoint.x + dx, z: centrePoint.z + dz }
        if (Math.abs(p.x - roof.x) < radius && Math.abs(p.z - roof.z) < radius) obstacles.push(p)
      }
  }
  return obstacles
}
function safeBeach(s: State, p: Point) {
  return (
    passable(cell(p)) &&
    !water(p) &&
    sq(landing(p, s.sites).target, p) < 1 &&
    !s.sites.some((v) => sq(v, p) < meadow.clearance ** 2) &&
    !s.realm.works.some((v) => (v.kind === 'wall' || v.kind === 'gate') && sq(v, p) < region.unit ** 2)
  )
}
// A fighting ship can carry a small party. Only embark real troops that reach the quay.
export function landingParty(s: State, v: Ship, port?: Port) {
  const w = s.war,
    t = w.town
  const mission = v.landing
  const home = port && mooring(port)
  const canRaid = !s.contest && w.aggressive && s.realm.truce <= s.tick
  const danger = recentLoss(s)
  if (!mission) {
    if (
      !port ||
      !home ||
      !canRaid ||
      w.wave ||
      (w.difficulty === 3 &&
        t.musterSince !== undefined &&
        s.tick - t.musterSince < warlord.campaignPush.regroup * cfg.tick) ||
      t.ships.some((a) => a !== v && a.landing) ||
      (danger &&
        danger.count > 1 &&
        t.ships.filter((a) => a.kind === warship).length < warlord.seaResponse.escort) ||
      !w.report ||
      s.tick < t.landingAfter ||
      w.report.objective.court !== undefined ||
      w.report.objective.kind === 'skirmish'
    )
      return false
    const objective = w.report.objective
    const dock = offset(port, port.facing ?? 0, 0, -2)
    const free = w.guards.filter(
      (g) =>
        !flying(g.kind) && g.kind !== 'scout' &&
        g.hp &&
        !g.raid &&
        !g.post &&
        !g.operation &&
        !g.board &&
        !g.survey &&
        g.mission === undefined,
    )
    // A withdrawing field army is not yet a boarding party. Check again
    // when it is back at port before spending the full beach-search delay.
    const nearby = free.filter(g => weight(g.kind) <= 2 &&
      (sq(g.position,dock)<=warlord.navalReach**2 || sq(g.position,battle.keep)<=battle.visibility**2))
    if (nearby.length < warlord.keep + warlord.navalParty) return false
    if (s.realm.setup.battle==='strategic' && (homeAlarm(s,'main') ||
      !opportunity(s,w.report,selectParty(nearby,warlord.navalParty,objective),true)))return false
    t.landingAfter = s.tick + warlord.navalRetry * cfg.tick
    const shore = t.explored
      .map(centre)
      .filter(
        (p) =>
          passable(cell(p)) &&
          !water(p) &&
          sq(p, objective.at) <= warlord.navalReach ** 2 &&
          (!danger || sq(p, danger.beach) >= warlord.seaResponse.avoid ** 2) &&
          !s.realm.ships.some(
            (a) =>
              a.kind === warship &&
              sq(a, p) <= c.shipSight ** 2 &&
              t.ships.some((lookout) => sq(a, lookout) <= c.shipSight ** 2),
          ) &&
          sq(p, objective.at) < sq(port, objective.at),
      )
      .sort((a, b) => sq(a, objective.at) - sq(b, objective.at))
    const beach = shore.find((p) => {
      const q = offshore(p)
      if (!q || !safeBeach(s, p) || !voyage(home, q).length) return false
      // An apparently close beach can be on the wrong side of an inlet.
      const approach = route(p, landing(objective.at, s.sites).target, s.sites)
      let from = p, distance = 0
      for (const step of approach) {
        distance += Math.sqrt(sq(from, step))
        from = step
      }
      return distance <= warlord.navalReach * 2 && sq(from, objective.at) <= battle.sight ** 2
    })
    if (!beach) return false
    const sea = offshore(beach)!
    if (!voyage(v, home).length) return false
    const obstacles = courtObstacles(s)
    const group: Fighter[] = []
    const paths: Point[][] = []
    for (const g of nearby.sort((a, b) => sq(a.position, dock) - sq(b.position, dock))) {
      const path = route(g.position, dock, obstacles)
      if (!path.length || sq(path.at(-1)!, home) > c.landing ** 2) continue
      group.push(g)
      paths.push(path)
      if (group.length === warlord.navalParty) break
    }
    if (group.length < warlord.navalParty) return false
    for (const [i, g] of group.entries()) {
      g.board = v.id
      g.path = paths[i]!
    }
    v.path = voyage(v, home)
    v.landing = {
      objective,
      party: group.map((g) => g.id),
      origin: dock,
      beach,
      sea,
      deadline: s.tick + cfg.tick * warlord.navalWait,
    }
    return true
  }
  const group = w.guards.filter((g) => g.board === v.id && g.hp)
  if (v.army.length) {
    // A truce or a newly blocked beach sends the party back aboard the same ship.
    if (!mission.returning && (!canRaid || !safeBeach(s, mission.beach))) {
      const quay = port && home ? offset(port, port.facing ?? 0, 0, -2) : mission.origin
      const coast = quay && (home ?? offshore(quay))
      if (quay && coast && safeBeach(s, quay)) {
        const path = voyage(v, coast)
        if (path.length) {
          mission.returning = true
          mission.beach = quay
          mission.sea = coast
          v.path = path
        }
      }
    }
    if (v.path.length) return true
    if (!safeBeach(s, mission.beach) || sq(v, mission.beach) > c.landing ** 2) {
      const fallback = t.explored
        .map(centre)
        .filter((p) => sq(v, p) <= c.landing ** 2 && safeBeach(s, p))
        .sort((a, b) => sq(a, mission.beach) - sq(b, mission.beach))[0]
      if (!fallback) {
        if (home) v.path = voyage(v, home)
        return true
      }
      mission.beach = fallback
    }
    const troops = v.army.splice(0)
    for (const g of troops) {
      g.position = { ...landing(mission.beach, s.sites).target }
      w.guards.push(g)
    }
    if (canRaid && !mission.returning && !w.wave) {
      // A landing party can disrupt a visible coastal building while the field
      // army prepares. Keep explicit siege and worker objectives intact.
      const nearby = mission.objective.kind === 'invasion' && s.war.difficulty >= 2
        ? s.sites.filter((a) => sq(a, mission.beach) <= battle.sight ** 2)
            .sort((a, b) => sq(a, mission.beach) - sq(b, mission.beach))[0]
        : undefined
      const objective: Objective = nearby
        ? { kind: 'siege', site: nearby.id, at: { x: nearby.x, z: nearby.z } }
        : mission.objective
      send(s, troops, objective)
      w.wave = {
        ids: troops.map((g) => g.id),
        size: troops.length,
        objective,
        at: mission.beach,
        launch: s.tick,
        launched: true,
      }
      // A landing occupies the main operation slot. Give the army time for
      // full overland campaigns before another small party can take that slot.
      if (w.difficulty >= 2)
        t.landingAfter = s.tick + warlord.navalInterval * cfg.tick
      w.waveCount++
      w.events.push('raid')
    } else for (const g of troops) recall(s, g)
    delete v.landing
    return true
  }
  if (
    !canRaid ||
    !home ||
    !safeBeach(s, mission.beach) ||
    group.length !== mission.party.length ||
    s.tick >= mission.deadline
  ) {
    for (const g of group) {
      delete g.board
      recall(s, g)
    }
    delete v.landing
    return false
  }
  if (
    sq(v, home) <= c.dock ** 2 &&
    group.every((g) => sq(g.position, v) <= c.landing ** 2) &&
    group.reduce((n, g) => n + weight(g.kind), 0) <= c.ships[v.kind]!.capacity
  ) {
    const path = voyage(v, mission.sea)
    if (!path.length) return true
    for (const g of group) {
      delete g.board
      g.path = []
    }
    v.army.push(...group)
    w.guards = w.guards.filter((g) => !group.includes(g))
    v.path = path
  }
  return true
}

function recentLoss(s: State) {
  const loss = s.war.town.seaLoss
  return s.war.difficulty === 3 && loss && s.tick - loss.at < warlord.seaResponse.memory * cfg.tick
    ? loss
    : undefined
}
function fleetTick(s: State) {
  const town = s.war.town
  if (!town.hall) {
    town.ships = []
    return
  }
  const port = town.sites.find((v) => v.fleet && complete(v))
  const fleet = port?.fleet
  const boats = town.ships
  const tides = house(s.realm.setup.rival).tides
  if (port && tides && s.tick > 0 && s.tick % (cfg.tick * tides.incomeSeconds) === 0)
    change(town, 'gold', 1, 'harbour')
  if (port && fleet && town.project?.site !== port.id) {
    if (fleet.build) {
      if (--fleet.build === 0 && !launch(s, port, fleet.hull!, true)) fleet.build = 1
    } else if (!(s.tick % cfg.tick)) {
      const response = warlord.seaResponse
      const loss = recentLoss(s)
      const patrols = boats.filter((v) => v.kind === warship).length
      const need = loss && loss.count > 1 ? response.escort : 1
      const regroup = loss && s.tick - loss.at < (loss.count > 1 ? response.repeat : response.wait) * cfg.tick
      const patrol = patrols >= need || regroup
      const threatened = s.realm.ships.some(
        (v) => sq(v, port) <= c.shipSight ** 2 || boats.some((a) => sq(a, v) <= c.shipSight ** 2),
      )
      const kind = !boats.some((v) => v.kind === fisher)
        ? fisher
        : !patrol && (threatened || (town.fishDelivered && town.era >= 2))
          ? warship
          : undefined
      if (kind !== undefined) orderShip(s, port, kind, true)
    }
  }
  const escorts = boats.filter((v) => v.kind === warship && !v.landing)
  for (const v of boats) {
    walk(v, v.path, c.shipSpeed / cfg.tick)
    if (v.kind === fisher) fish(s, v, true)
    else if (!(s.tick % cfg.tick)) {
      if (landingParty(s, v, port)) continue
      const target = s.realm.ships
        .filter((a) => sq(a, v) <= c.shipSight ** 2)
        .sort((a, b) => sq(a, v) - sq(b, v))[0]
      const escort = boats.find((a) => a.kind === fisher)
      const crossing = boats.find((a) => a !== v && a.landing && a.army.length)
      const goal = crossing ?? target ?? escort ?? (port && mooring(port))
      if (goal && sq(goal, v) > c.dock ** 2) {
        const lane = (escorts.indexOf(v) - (escorts.length - 1) / 2) * region.unit
        v.path = sailingLanes(v, voyage(v, { x: goal.x, z: goal.z }), lane)
      }
    }
  }
}
function patronIncome(court: { patrons: number[]; stone: number; favour: number }) {
  if (court.patrons.includes(0)) change(court, 'stone', 3, 'patron')
  if (court.patrons.includes(2)) change(court, 'favour', 2, 'patron')
}
export function councilTick(s: State) {
  fleetTick(s)
  const r = s.realm,
    w = s.war
  const busy = new Set<number | undefined>()
  if (r.recruits.length)
    r.recruits = r.recruits.filter((job) => {
      if (busy.has(job.camp) || (job.camp !== undefined && !ready(s, job.camp, 'special'))) return true
      busy.add(job.camp)
      if (job.left > 0 && --job.left > 0) return true
      const u = job.unit
      if (job.camp === undefined) {
        if (!w.yrsa.hp || s.aboard) return true
        u.position = { ...s.position }
        u.home = { ...u.position }
      } else {
        removeTask(s, job.camp, 'special')
        const flag = s.rallies[job.camp]
        if (flag) {
          u.home = muster(s, flag, u)
          u.path = route(u.position, u.home, s.sites)
        }
      }
      w.army.push(u)
      return false
    })
  if (s.tick && s.tick % (cfg.tick * 30) === 0)
    for (const k of resources) {
      r.income[k] = r.delivered[k] * 2
      r.delivered[k] = 0
    }
  if (s.tick % cfg.tick === 0) {
    schoolTick(s)
    const claims = s.forts.filter((f) => f.banner).length
    change(
      r,
      'favour',
      Math.max(0, claims - r.claims) * 10 + Math.max(0, w.defeated - r.kills) * 2,
      'conquest',
    )
    r.claims = claims
    r.kills = w.defeated
    const rivalClaims = s.forts.filter((f) => f.rival).length
    change(
      w.town,
      'favour',
      Math.max(0, rivalClaims - w.town.claims) * 10 + Math.max(0, w.losses - w.town.kills) * 2,
      'conquest',
    )
    w.town.claims = rivalClaims
    w.town.kills = w.losses
    if (s.tick % (cfg.tick * c.income) === 0) {
      if (
        w.town.hall &&
        w.hilda.hp &&
        w.town.hands.some(
          (h, i) => !h.down && i !== w.town.builderIndex && sq(h.position, w.hilda.position) < 36,
        )
      )
        change(w.town, 'favour', 2, 'presence')
      for (const a of r.works)
        if (a.kind === 'temple')
          change(
            r,
            'favour',
            1 + s.workers.filter((u) => !u.aboard && sq(u.position, a) < 25 && u.job.type === 'idle').length,
            'temple',
          )
      if (
        !s.aboard &&
        w.yrsa.hp &&
        s.workers.some((u) => u.job.type === 'gather' && sq(u.position, s.position) < 36)
      )
        change(r, 'favour', 2, 'presence')
      if (r.setup.patron === 1) change(r, 'gold', 1, 'patron')
      patronIncome(r)
      if (w.town.hall) patronIncome(w.town)
    }
    for (const u of w.army)
      if (u.role === 1) {
        const ally = w.army.find((a) => a.hp && a.hp < ranks[a.kind].hp && sq(a.position, u.position) < 49)
        if (ally) ally.hp = Math.min(ranks[ally.kind].hp, ally.hp + 6)
      }
  }
  for (const v of r.ships) {
    walk(v, v.path, c.shipSpeed / cfg.tick)
    for (const id of v.crew) {
      const u = s.workers[id]!
      u.position = { x: v.x, z: v.z }
    }
    if (v.kind === fisher) fish(s, v)
    else embark(s, v)
    if (v.queen) s.position = { x: v.x, z: v.z }
    if (v.drop && !v.path.length) {
      unload(s, v, v.drop)
      v.drop = undefined
    }
  }
  for (const t of r.towns) {
    if (!t.hp) continue
    if (!(s.tick % cfg.tick))
      for (const n of s.nodes) {
        if (
          !t.discovered.includes(cell(n)) &&
          (sq(n, t) <= f.watch ** 2 ||
            t.army.some(
              (g) => g.hp && sq(g.position, n) <= (g.kind === 'scout' ? battle.scoutSight : f.watch) ** 2,
            ))
        )
          t.discovered.push(cell(n))
      }
    const purse = t.outpost ? w.town : t
    const era = t.outpost ? w.town.era : 0
    if (t.outpost && !(s.tick % cfg.tick)) {
      for (const n of t.discovered) if (!w.town.discovered.includes(n)) w.town.discovered.push(n)
      t.discovered = [...w.town.discovered]
    }
    if (t.replacement && t.replacement.due <= s.tick) {
      t.hands[t.replacement.index]!.down = undefined
      t.replacement = undefined
    }
    if (t.building && t.building.index !== t.buildings) t.building = undefined
    let obstacles: Point[] | undefined
    const pathFor = (from: Point, to: Point) => route(from, to, (obstacles ??= courtObstacles(s, t.ally)))
    for (const [index, h] of t.hands.entries()) {
      if (h.down) continue
      if (t.building?.worker === index) {
        const job = t.building
        const work = nearest({ x: t.x + (job.index % 2 ? 5 : -5), z: t.z + (job.index < 2 ? 4 : -4) })
        if (h.path.length) walk(h.position, h.path, economy.speed / cfg.tick)
        else if (sq(h.position, work) > 2) h.path = pathFor(h.position, work)
        else if (!--job.left) {
          t.buildings++
          if (plantedCourt(house(t.ally ? s.realm.setup.faction : s.realm.setup.rival).id)) {
            if (!t.garden) {
              t.garden = Array<number>(t.buildings).fill(-1)
              if (!t.outpost) t.garden[0] = 0
            }
            t.garden[t.buildings] = s.tick
          }
          t.building = undefined
        }
        continue
      }
      if (h.path.length) {
        walk(h.position, h.path, economy.speed / cfg.tick)
        continue
      }
      if (h.load) {
        if (sq(h.position, t) > 2) {
          h.path = pathFor(h.position, t)
          continue
        }
        deposit(purse.stock, purse, h.kind, h.load)
        h.load = 0
      }
      const source = closest(s, t, h.kind, true, Infinity, t.discovered)
      if (!source) continue
      const where = nearest(source)
      if (sq(h.position, where) > 2) {
        h.path = pathFor(h.position, where)
        continue
      }
      if (++h.wait < gatherTicks(era,s)) continue
      h.wait = 0
      h.load = harvest(
        source,
        t.outpost ? courtLoad(s, h.kind, source, h.position, true) : loadSize(h.kind, source, [], [], 0),
        s.tick,
      )
      freight(purse.stock, h.kind, h.load, 'harvest')
      h.path = pathFor(h.position, t)
    }
    if (!s.tick || s.tick % cfg.tick) continue
    if (t.building && t.hands[t.building.worker]?.down) {
      const worker = t.hands.findIndex((h) => !h.down && !h.load)
      if (worker >= 0) {
        t.building.worker = worker
        t.hands[worker]!.path = []
      }
    }
    const plan = f.plots[t.buildings]
    if (!t.building && plan && (t.rebuild ?? 0) <= s.tick) {
      const worker = t.hands.findIndex((h) => !h.down && !h.load)
      if (worker >= 0 && purchase(purse.stock, plans[plan].cost, 'build:' + plan)) {
        t.hands[worker]!.path = []
        t.building = { index: t.buildings, worker, left: plans[plan].seconds * cfg.tick }
      }
    }
    if (!t.buildings && t.recruit !== 'scout') t.recruit = undefined
    if (t.recruit && t.trained <= s.tick) {
      t.army.push(
        fighter(t.recruit, w.next++, {
          x: t.x + (t.army.length % 4) - 2,
          z: t.z + 3 + Math.floor(t.army.length / 4),
        }),
      )
      t.recruit = undefined
    }
    const capacity = courtBeds(
      f.plots.slice(0, t.buildings).map((kind, id) => ({ kind, id, x: t.x, z: t.z, progress: Infinity })),
      0,
    )
    let room = t.outpost
      ? rivalSpace(s)
      : Math.min(populationLimit(), capacity + Number(!!s.contest)) -
        t.hands.filter((h) => !h.down).length -
        t.army.reduce((n, g) => n + weight(g.kind), 0) -
        (t.recruit ? weight(t.recruit) : 0) -
        Number(!!t.replacement)
    const lost = t.hands.findIndex((h) => h.down)
    if (
      lost >= 0 &&
      room > 0 &&
      !t.replacement &&
      t.recruit !== 'scout' &&
      purchase(purse.stock, { grain: economy.recruit }, 'worker')
    ) {
      t.replacement = { index: lost, due: s.tick + economy.training * cfg.tick }
      room--
    }
    const rider = t.army.find((g) => g.kind === 'scout')
    if (rider&&!s.contest) rideFrontier(s, rider, t)
    const crownBase=!!s.contest&&(!t.outpost||(!w.town.hall&&s.realm.towns.find(v=>v.outpost&&v.hp)===t))
    const scout = crownBase ? !rider && !t.replacement :
      !t.outpost &&
      !t.replacement &&
      !rider &&
      t.buildings >= f.buildings &&
      t.army.length >= f.reserve[w.difficulty]!
    const kind = scout
      ? 'scout'
      : purse.stock.ore >= ranks.seer.cost.ore && t.army.length % 3 === 2
        ? 'seer'
        : 'guard'
    const cost = ranks[kind].cost
    if (
      (t.trained ?? 0) <= s.tick &&
      (t.buildings || (scout&&crownBase)) &&
      room >= weight(kind) &&
      !t.recruit &&
      ((scout&&crownBase)||t.army.length - Number(!!rider) <
        (r.setup.mode === 1 && !t.outpost ? f.independentLimit : f.limit)[r.setup.temper]!) &&
      (!t.outpost || t.army.length < f.reserve[w.difficulty]! || canSpare(s, cost)) &&
      purchase(purse.stock, cost, 'train:' + kind)
    ) {
      t.trained = s.tick + ranks[kind].seconds * cfg.tick
      t.recruit = kind
    }
  }
}

type Town = State['realm']['towns'][number]
const alive = (t: Town) => t.hp > 0
function dispatch(s: State, t: Town, id: number) {
  const w = s.war,
    r = s.realm,
    level = r.setup.temper
  const active = !s.contest && level > 0 && (w.aggressive || !w.town.hall) && r.truce <= s.tick
  const reserve = f.reserve[level]!
  const available = t.army.filter((u) => u.kind !== 'scout' && !u.raid)
  const party = t.army.filter((u) => u.operation)
  const independent = side(s, id) === 'independent'
  const strategic = r.setup.battle === 'strategic'
  const mobile = available.length - reserve
  const strength = party.length || (independent ? mobile : Math.min(f.party[level]!, mobile))
  const shared = active && strategic && level >= 2 && t.outpost && !!w.town.hall
  if (shared) {
    t.report = w.report
    t.reports = { ...w.reports }
  } else if (active) {
    // When the capital falls, the remaining settlements of that court
    // can still report what their own troops see. Never borrow ally or
    // free-for-all vision.
    const observers =
      strategic && level >= 2 && t.outpost
        ? r.towns.flatMap((q) => (q.hp && q.outpost ? q.army : []))
        : t.army
    if (!t.ally) t.report = observe(s, observers, strength, t.report)
    t.reports = surveyCourts(s, id, observers, strength, t.reports)
  }
  const court = party[0]?.operation?.objective.court
  const withdraw =
    !active ||
    (strategic && homeAlarm(s, id)) ||
    t.rebuild > s.tick ||
    (court !== undefined && !opponents(s, id).includes(court)) ||
    review(s, party, court === undefined ? t.report : t.reports?.[court])
  for (const u of t.army) {
    if (!u.raid) continue
    // Older saves can have a marching party with no operation.
    if (withdraw || (!u.operation && !w.town.hall && sq(u.home, battle.door) < 1)) {
      u.home = nearest({ x: t.x, z: t.z + 3 })
      recall(s, u)
    }
  }
  const searching =
    active &&
    strategic &&
    level >= 2 &&
    t.outpost &&
    !w.town.hall &&
    !withdraw &&
    !fresh(s, t.report) &&
    !Object.values(t.reports).some((report) => fresh(s, report))
  for (const u of available) {
    if (!u.explore || (searching && u.path.length)) continue
    u.explore = undefined
    recall(s, u)
  }
  if (
    withdraw ||
    party.length ||
    s.tick < (strategic && !t.hold ? intel.regroup[level]! * cfg.tick : t.next) ||
    available.length <= reserve
  )
    return
  // A lost hall cannot train a new rider. Patrol with existing soldiers
  // towards the public starting district and require a real sighting
  // before choosing any objective. Keep a reserve in the village.
  if (searching) {
    if (
      mobile < f.outpostMinimum ||
      s.tick < (w.town.scoutAfter ?? 0) ||
      r.towns.some((q) => q.hp && q.outpost && q.army.some((u) => u.explore))
    )
      return
    const patrol = available.filter((u) => !u.path.length).slice(0, f.outpostMinimum)
    if (patrol.length < f.outpostMinimum) return
    const known = s.sites.filter((v) => t.army.some((u) => sq(v, u.position) <= battle.sight ** 2))
    const paths = patrol.map((u) => route(u.position, meadow.drop, known))
    if (paths.some((path) => !path.length)) return
    patrol.forEach((u, i) => {
      u.explore = true
      u.path = paths[i]!
    })
    w.town.scoutAfter = s.tick + intel.fresh * cfg.tick
    return
  }
  const help = !strategic && t.ally && w.town.hall && w.army.some((a) => a.action === 'attack')
  const assault = w.wave?.objective
  const report = assault?.court === undefined ? t.report : t.reports?.[assault.court]
  const support =
    shared &&
    assault &&
    fresh(s, report) &&
    sq(report.objective.at, assault.at) <= battle.sight ** 2 &&
    (assault.kind === 'siege' || assault.kind === 'invasion') &&
    reinforcing(s, available[0]!, assault)
  const goal = support
    ? assault
    : help
      ? (t.reports.main?.objective ?? {
          kind: 'invasion' as const,
          court: 'main' as const,
          at: { ...battle.door },
        })
      : choose(s, id, t.hold, t.reports, t.report, strategic ? available.slice(0, strength) : undefined)
  if (!goal || (t.outpost && strength < f.outpostMinimum)) return
  if (independent && goal.kind === 'invasion' && strength < f.invasionMinimum[level]!) return
  t.next = s.tick + (strategic ? intel.regroup[level]! : c.launch[level - 1]!) * cfg.tick
  t.hold++
  const group = selectParty(available, strength, goal)
  send(s, group, goal)
}
function nearestEnemy(u: Fighter, enemies: Fighter[], reach: number) {
  let best: Fighter | undefined,
    dist = reach ** 2
  for (const a of enemies) {
    if (
      a.hp <= 0 || (flying(a.kind)&&ranks[u.kind].range<=2) ||
      Math.abs(a.position.x - u.position.x) > reach ||
      Math.abs(a.position.z - u.position.z) > reach
    )
      continue
    const d = sq(a.position, u.position)
    if (d < dist || (d === dist && (!best || a.id < best.id))) {
      best = a
      dist = d
    }
  }
  return best
}
// Use the main combat damage ledger so both sides can retaliate on the same tick.
export function frontier(
  s: State,
  damage: Map<number, number>,
  fight: (u: Fighter, enemies: Fighter[]) => void,
  uncredited: Set<number>,
  trace?: MatchTrace,
) {
  const r = s.realm,
    w = s.war
  if (!r.towns.length) return
  const tick = s.tick % cfg.tick === 0
  const hurt = (id: number, n: number) => damage.set(id, (damage.get(id) ?? 0) + n)
  function strike(u: Fighter, target: Fighter, amount = ranks[u.kind].damage as number) {
    const rank = ranks[u.kind]
    if (u.cool || sq(u.position, target.position) > rank.range ** 2) return
    u.cool = rank.cooldown
    u.attack = s.tick
    u.aim = { ...target.position }
    if (target.station) {
      target.foe = u.id
      target.alert = s.tick + melee.alert * cfg.tick
    }
    hurt(target.id, (u.hex ?? 0) > s.tick && u.raid ? Math.round(amount * dyna.hex) : amount)
    if (r.setup.mode === 1 && u !== w.yrsa && !w.army.includes(u)) uncredited.add(target.id)
    spellHit(s, u, target)
    if (u.kind === 'wizard') {
      const chain = r.towns
        .find((t) => t.army.includes(target))
        ?.army.find((v) => v !== target && v.hp && sq(v.position, target.position) <= campaign.arcRadius ** 2)
      if (chain) hurt(chain.id, Math.round(amount * campaign.arcPower))
    }
  }
  // Decide before moving either side, then resolve each combatant exactly once.
  if (tick) for (const [id, t] of r.towns.entries()) if (alive(t)) dispatch(s, t, id)
  const independentDamage = r.setup.mode === 1 ? new Map<number, number>() : damage
  for (const u of w.guards) {
    const court = u.operation?.objective.court
    if (court !== undefined) fightCourt(s, u, court, false, independentDamage, trace)
  }
  for (const t of r.towns)
    if (alive(t))
      for (const u of t.army) {
        const court = u.operation?.objective.court
        if (court !== undefined) fightCourt(s, u, court, t.ally, independentDamage, trace)
      }
  if (independentDamage !== damage)
    for (const [key, amount] of independentDamage) {
      if (!damage.has(key)) uncredited.add(key)
      hurt(key, amount)
    }
  for (const [id, t] of r.towns.entries()) {
    if (!alive(t)) continue
    const foes = opponents(s, id)
    const others = foes.flatMap((court) => (court === 'main' ? [] : r.towns[court]!.army))
    const local = [
      ...(t.ally ? [] : [...w.army, ...(s.aboard ? [] : [w.yrsa])]),
      ...(foes.includes('main') ? [...w.guards, w.hilda] : []),
    ]
    // Reject remote groups before searching individual opponents in either direction.
    let left = Infinity,
      right = -Infinity,
      north = Infinity,
      south = -Infinity
    for (const u of t.army) {
      left = Math.min(left, u.position.x)
      right = Math.max(right, u.position.x)
      north = Math.min(north, u.position.z)
      south = Math.max(south, u.position.z)
    }
    const nearby = local.filter((a) => {
      const radius = Math.max(f.reach, ranks[a.kind].range)
      return (
        a.position.x >= left - radius &&
        a.position.x <= right + radius &&
        a.position.z >= north - radius &&
        a.position.z <= south + radius
      )
    })
    const enemies = [...nearby, ...others].filter((v) => !v.hidden)
    for (const u of t.army) {
      if (u.operation) {
        if (u.operation.objective.court === undefined) fight(u, enemies)
        continue
      }
      if (u.cool) u.cool--
      if ((u.slow ?? 0) > s.tick && s.tick % 2) continue
      u.moving = false
      u.target = undefined
      if (!t.ally && s.court.active.frost > s.tick) continue
      const rank = ranks[u.kind]
      if (u.kind === 'scout') {
        u.moving = !!u.path.length
        walk(u.position, u.path, travelSpeed(s, u, t.ally) / cfg.tick)
        continue
      }
      if (u.raid || s.contest) {
        const owner = side(s, id)
        const wall = u.raid ? r.works.find(
          (a) =>
            (a.rival ? owner !== 'rival' : owner !== 'player') &&
            (a.kind === 'gate' || a.kind === 'wall') &&
            sq(a, u.position) < campaign.wallReach ** 2,
        ) : escortTarget(s, u, owner)
        if (wall) {
          if (!u.cool) {
            if (trace) traceWall(trace, wall, u, rank.damage)
            wall.hp -= rank.damage
            u.cool = rank.cooldown
            u.attack = s.tick
            u.aim = { x: wall.x, z: wall.z }
            if (wall.hp <= 0) r.works = r.works.filter((v) => v !== wall)
          }
          continue
        }
      }
      if (fooled(s, u, t.ally)) continue
      const foe = nearestEnemy(u, enemies, f.reach)
      if (foe) {
        u.target = foe.position
        if (sq(u.position, foe.position) > rank.range ** 2) {
          walk(u.position, [foe.position], marchSpeed(s, u, t.ally) / cfg.tick)
          u.moving = true
        } else strike(u, foe)
        continue
      }
      if (u.path.length) {
        walk(u.position, u.path, travelSpeed(s, u, t.ally) / cfg.tick)
        u.moving = true
        continue
      }
      if (!tick) continue
      if (!s.contest && sq(u.position, u.home) > f.arrival ** 2) {
        u.path = route(u.position, landing(u.home, s.sites).target, s.sites)
        continue
      }
      if (!u.raid) continue
      if (sq(u.home, meadow.drop) < 4) {
        const site = s.sites.find((v) => sq(v, u.position) <= (rank.range + 1) ** 2)
        const key = site ? -2000 - site.id : rules.homeId
        trace?.hit(key, u, rank.damage)
        hurt(key, rank.damage)
      } else if (sq(u.home, battle.door) < 4 && w.town.hall) {
        const site = w.town.perimeter[0] ?? w.town.sites[0]
        if (site) {
          trace?.hit(-1000 - site.id, u, rank.damage)
          hurt(-1000 - site.id, rank.damage)
        }
      }
    }
    for (const a of nearby) {
      if (
        a.kind==='bomber'||a.kind==='airlift'||a.operation?.objective.court !== undefined ||
        !a.hp ||
        a.cool ||
        (a === w.hilda && s.court.active.frost > s.tick)
      )
        continue
      const rank = ranks[a.kind]
      // Secondary courts follow the same move and wait rules as the main rival.
      // A focused strike already tracks its chosen opponent in faceOff.
      // An incidental skirmish at a second town must not spend that strike.
      if (a.action === 'attack' && (isFighterFocus(a.focus) || isHand(a.focus)) && w.army.includes(a)) continue
      const posted = r.stance === c.standGround && w.army.includes(a)
      if (posted && a.moving && a.action !== 'attack') continue
      const pursue = (!(s.contest || posted) || a.kind !== 'scout') && !a.station &&
        a.kind !== 'queen' && !a.moving && !a.path.length && !a.target
      const foe = nearestEnemy(a, t.army, pursue ? Math.max(f.reach, rank.range) : rank.range)
      if (!foe) continue
      if (pursue && sq(a.position, foe.position) > rank.range ** 2) {
        walk(a.position, [foe.position], marchSpeed(s, a, w.army.includes(a)) / cfg.tick)
        a.moving = true
      } else strike(a, foe, strength(s, a, !t.ally, foe))
    }
    const attackers = [...local.filter((u) => u !== w.yrsa && u !== w.hilda), ...others]
    let power = damage.get(buildingKey(id)) ?? 0
    let holder: Side | undefined
    let beneficiary: { gold: number } | undefined
    let contested = false,
      playerDamage = false
    if (power) t.rebuild = s.tick + f.rebuildDelay * cfg.tick
    for (const a of attackers) {
      const d = sq(a.position, t)
      if (!a.hp || d > f.watch ** 2 || (flying(a.kind)&&!w.army.includes(a))) continue
      t.rebuild = s.tick + f.rebuildDelay * cfg.tick
      const goal = a.operation?.objective
      const player = w.army.includes(a)
      const legacy = !goal && a.raid && sq(a.home, t) < 1
      if (!player && !legacy && !(goal?.court === id && goal.kind === 'invasion')) continue
      if (flying(a.kind) && (a.kind!=='bomber'||d>ranks.bomber.range**2))continue
      if (!flying(a.kind) && d <= f.arrival ** 2) {
        const owner = r.towns.findIndex((v) => v.army.includes(a))
        const contender = player ? 'player' : side(s, owner < 0 ? 'main' : owner)
        if (holder && holder !== contender) contested = true
        holder = contender
        beneficiary = owner < 0 ? (player ? r : w.town) : r.towns[owner]!.outpost ? w.town : r.towns[owner]!
      }
      if (!player && !legacy) continue
      if (tick && !a.cool && a.hidden) a.attack = s.tick
      if (tick && !a.cool) {
        const amount = player ? strength(s, a, true, undefined, true) : ranks[a.kind].damage
        if (player) playerDamage = true
        if(a.kind==='bomber'){a.attack=s.tick;a.aim={x:t.x,z:t.z};a.cool=ranks.bomber.cooldown}
        power += amount
        if (t.buildings) trace?.hit('frontier' + id, a, amount)
      }
    }
    if (tick && t.buildings === f.buildings && (t.ally || s.court.active.frost <= s.tick)) {
      const from = { x: t.x + 5, z: t.z - 4 }
      const owner = side(s, id)
      const target = attackers.find((a) => a.hp && !a.hidden && sq(a.position, t) < f.watch ** 2) ??
        exposed(s, owner).filter(v => sq(v.position, from) <= (campaign.range + 1) ** 2)
          .sort((a, b) => sq(a.position, from) - sq(b.position, from))[0]
      if (target) {
        hurt(target.id, campaign.arrow)
        if (r.setup.mode === 1) uncredited.add(target.id)
        w.shots.push({
          from,
          to: { ...target.position },
          tick: s.tick,
          enemy: !t.ally,
          tier: 1,
        })
      }
    }
    if (t.buildings) {
      // A replacement annex can finish during occupation. A new breach
      // starts a fresh hold, even when the same army breaks through again.
      if (t.occupation) {
        t.occupation = 0
        t.occupier = undefined
        t.hp = f.hallHP
      }
      if (trace && power) {
        const slot = t.buildings - 1
        const before = f.structureHP - (t.damage ?? 0)
        trace.resolve(
          'frontier' + id,
          {
            town: r.towns.indexOf(t),
            side: t.ally ? 'ally' : 'rival',
            id: slot,
            kind: f.plots[slot]!,
            x: t.x + (slot % 2 ? 5 : -5),
            z: t.z + (slot < 2 ? 4 : -4),
          },
          before,
          Math.max(0, before - power),
          f.structureHP,
        )
      }
      t.damage = (t.damage ?? 0) + power
      if (t.damage >= f.structureHP) {
        t.damage = 0
        t.buildings--
        if (t.garden) t.garden.length = t.buildings + 1
        if (!t.ally && (playerDamage || !uncredited.has(buildingKey(id)))) {
          w.razed++
          // Record where the first loss occurred for save compatibility.
          w.town.capitalRaid ??= false
        }
      }
      continue
    }
    if (contested) holder = undefined
    t.occupation = holder ? (t.occupier === holder ? t.occupation : 0) + 1 : 0
    t.occupier = holder
    const duration = t.outpost ? f.holdSeconds : campaign.hold
    t.hp = Math.max(0, Math.ceil(f.hallHP * (1 - t.occupation / (cfg.tick * duration))))
    if (!t.hp)
      for (const h of t.hands) {
        freight(t.outpost ? w.town.stock : t.stock, h.kind, -h.load, 'capture')
        h.load = 0
      }
    if (!t.hp && holder && beneficiary) change(beneficiary, 'gold', 50, 'capture')
    if (!t.hp && !t.ally) {
      if (!s.contest && !w.town.hall && r.towns.every((v) => v.ally || !v.hp)) w.events.push('victory')
    }
  }
}
