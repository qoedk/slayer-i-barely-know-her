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
  type Report,
  type Reports,
  type Side,
} from './operations'
import { buildingKey, fightCourt, resolveHands } from './courtCombat'
import { traceWall, type MatchTrace } from './trace'
import { enqueue, ready, removeTask, workplace } from './production'
import { water, mooring, offset, type Port } from './ports'
export { offshore } from './terrain'
export { water, mooring } from './ports'
import { fooled } from './shinobi'
import { marchSpeed } from './march'
import { spellHit, dynastyState, pathOrder, schoolTick, faction } from './dynasty'
import { dynasty as dyna, type Faction } from '../data/dynasty'
import { campaignRules as c } from '../data/saga'
import { boat, campaign, rules } from '../data/expansion'
import { settings as cfg, type Point } from '../data/harbour'
import { battle, ranks, warlord } from '../data/battle'
import { economy, meadow, resources } from '../data/settlement'
import { region, homeX, homeZ, homeTerritory } from '../data/realm'
import type { State } from './harbour'
import { atlas, offshore, voyage, generate, cell, centre, nearest, sq, clearings, passable } from './terrain'
import { route, walk, landing } from './paths'
import { strength, fighter, muster, type Fighter } from './battle'
import { type Deposit, closest, harvest } from './resources'
import { beds, population, weight, complete } from './settlement'
export type Structure = keyof typeof c.building
export type Work = Point & { kind: Structure; hp: number; access?: number; arrows?: boolean }
export type Ship = Point & {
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
  catch?: number
  timer?: number
  // Where a transport puts its passengers ashore when it arrives.
  drop?: Point
}
export const transport = 0,
  warship = 1,
  fisher = 2
export type Setup = {
  tutorial?: import('../data/haus').Course
  faction?: Faction
  rival?: Faction
  terrain?: number
  starts?: number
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
      amount: kind === 'grain' ? 1 : kind === 'timber' ? campaign.wood : campaign.ore,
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
// Once her hall is strong enough, Hilda founds an outpost in the clearing
// nearest Frostholm that keeps clear of Ravenfjord, and works it like any village.
export function settle(s: State) {
  const w = s.war,
    d = w.difficulty,
    t = w.town
  if (!d || s.captured || !t.hall || s.tick % cfg.tick || s.tick < warlord.outpost[d]! * cfg.tick) return
  if (s.realm.towns.some((a) => a.outpost && a.hp > 0)) return
  if (resources.some((k) => t.stock[k] < warlord.outpostCost[k])) return
  const ours = [meadow.hall, ...s.sites]
  const spot = clearings
    .filter(
      (p) =>
        t.surveyed?.includes(cell(p)) &&
        sq(p, battle.keep) > 22 ** 2 &&
        sq(p, battle.keep) < 75 ** 2 &&
        ours.every((q) => sq(q, p) > 26 ** 2) &&
        s.realm.towns.every((a) => sq(a, p) > 30 ** 2),
    )
    // Prefer open meadow, so the hall and its huts do not stand among trees.
    .map((p) => ({ p, open: openness(p), d: sq(p, battle.keep) }))
    .sort((a, b) => b.open - a.open || a.d - b.d || a.p.x - b.p.x || a.p.z - b.p.z)[0]?.p
  if (!spot) return
  for (const k of resources) t.stock[k] -= warlord.outpostCost[k]
  const town = township(spot, false, s.realm.setup.temper || d)
  town.outpost = true
  s.realm.towns.push(town)
  supply(town, s.nodes)
  w.events.push('outpost')
}
function township(p: Point, ally: boolean, temper: number) {
  const home = nearest(p)
  return {
    ...home,
    ally,
    // Founded by Hilda during the match rather than present from the start.
    outpost: false,
    report: undefined as Report | undefined,
    reports: {} as Reports,
    hp: f.hallHP,
    damage: 0,
    rebuild: 0,
    trained: 0,
    recruit: undefined as 'guard' | 'seer' | undefined,
    occupation: 0,
    occupier: undefined as Side | undefined,
    buildings: 0,
    stock: { grain: 0, timber: 0, ore: 0 },
    army: [] as Fighter[],
    hands: resources.map((kind) => ({
      kind,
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
    gold: 15,
    stone: 35,
    favour: 0,
    works: [] as Work[],
    ships: [] as Ship[],
    recruits: [] as { unit: Fighter; left: number; camp?: number }[],
    patrons: [] as number[],
    formation: 0,
    // Attack-move by default: troops engage whatever they meet on the way.
    stance: 1,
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
    | 'sail'
    | 'load'
    | 'land'
    | 'ship'
    | 'trade'
    | 'summon'
    | 'storm'
    | 'patron'
    | 'stance'
    | 'formation'
    | 'court'
    | 'speed'
    | 'train'
    | 'beach'
    | 'board'
    | 'cancelWorker' | 'cancelScout' | 'cancelShip' | 'cancelRecruit'
  index: number
  p?: Point
  q?: Point
  kind?: Structure
  queen?: boolean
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
    if (water(q) && (!sq(home,q) || voyage(home,q).length) && !s.realm.ships.some((v) => sq(v, q) < 2)) return centre(cell(q))
  }
}
export function launch(s: State, port: Port & { id: number }, kind: number) {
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
    // Each new boat takes the next free fishing ground in front of its harbour.
    const used = s.realm.ships.filter((a) => a.kind === fisher && a.port === port.id).length
    for (let n = 0; n < c.grounds.length && !v.grounds; n++) {
      const [x, z] = c.grounds[(used + n) % c.grounds.length]!
      const q = offset(position, port.facing ?? 0, x!, z!)
      if (water(q) && voyage(position,q).length) v.grounds = centre(cell(q))
    }
    if (!v.grounds) {
      for (const [x,z] of [[0,2],[2,0],[-2,0],[0,-2]] as const) {
        const q = offset(position, port.facing ?? 0, x, z)
        if (water(q)) { v.grounds = q; break }
      }
    }
  } else if (s.rallies[port.id]) v.path = voyage(position, s.rallies[port.id]!)
  s.realm.ships.push(v)
  return v
}
// Fishing boats shuttle between their grounds and their harbour on their own.
function fish(s: State, v: Ship) {
  if (v.path.length) return
  const port =
    s.sites.find((a) => a.id === v.port && a.fleet && complete(a)) ??
    s.sites.find((a) => a.fleet && complete(a))
  if (!port) return
  v.port = port.id
  const home = mooring(port)
  if (!home) return
  const load = s.court.studied.includes('boat') ? boat.improved : boat.cargo
  const due = s.tick % cfg.tick === 0
  if ((v.catch ?? 0) >= load) {
    if (sq(v, home) <= c.dock ** 2) {
      const kind = port.fleet!.trade ? 'timber' : 'grain'
      s.stock[kind] += v.catch!
      s.realm.delivered[kind] += v.catch!
      v.catch = 0
    } else if (due) v.path = voyage(v, home)
    return
  }
  const ground = v.grounds ?? home
  if (sq(v, ground) <= c.dock ** 2) {
    v.timer = (v.timer ?? 0) + 1
    if (v.timer >= boat.haul * cfg.tick * (faction(s).tides?.haul ?? 1)) {
      v.catch = load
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
      !r.works.some((x) => sq(x, a) < 1 && !(kind === 'gate' && x.kind === 'wall' && !x.arrows)) &&
      ![...s.sites, ...s.nodes, battle.keep].some((b) => sq(b, a) < 5) &&
      (kind === 'bridge' ? atlas[cell(a)] === 'sea' : ['grass', 'road', 'village'].includes(atlas[cell(a)]!))
    spots.push({ ...a, ok })
  }
  return spots
}
export function canSummon(s: State) {
  const r = s.realm
  const living = (u: Fighter) => u.kind === faction(s).champion && u.hp > 0
  if (faction(s).uniqueChampion && (r.recruits.some((q) => living(q.unit)) ||
      s.war.army.some(living) || r.ships.some((ship) => ship.army.some(living)))) return false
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
export function direct(s: State, d: Directive) {
  const r = s.realm,
    w = s.war,
    { action, index: i, p, kind } = d,
    v = r.ships.find((a) => a.id === i)
  if (action === 'cancelWorker' && Number.isInteger(i) && i >= 0 && i < s.queue) {
    const birth = s.births[i]!
    removeTask(s, workplace(birth), 'worker', s.births.slice(0, i).filter(b => b === birth).length)
    s.births.splice(i, 1)
    s.queue--
    s.stock.grain += economy.recruit
  }
  if (action === 'cancelScout' && w.scouting) {
    removeTask(s, 0, 'scout')
    w.scouting = 0
    for (const k of resources) s.stock[k] += ranks.scout.cost[k]
  }
  if (action === 'cancelShip') {
    const fleet = s.sites.find((a) => a.id === i)?.fleet
    if (!fleet?.build) return
    const cost = fleet.hull === undefined ? boat.cost : c.ships[fleet.hull]!
    s.stock.timber += cost.timber
    s.stock.ore += cost.ore
    removeTask(s, i, 'ship')
    fleet.build = 0
    fleet.hull = undefined
  }
  if (action === 'cancelRecruit') {
    const index = r.recruits.findIndex((q) => q.unit.id === i)
    if (index < 0) return
    const job = r.recruits.splice(index, 1)[0]!
    if (job.camp !== undefined)
      removeTask(s, job.camp, 'special', r.recruits.slice(0, index).filter(q => q.camp === job.camp).length)
    const cost = job.unit.myth ? c.summonCost : c.specialCost
    r.gold += cost.gold
    s.stock.grain += cost.grain
    if (job.unit.myth) r.favour += c.summonCost.favour
  }
  pathOrder(s, action, i)
  const work = p && r.works.find((a) => sq(a, p) === 0)
  if (action === 'access' && work?.kind === 'gate' && [0, 1, 2].includes(i)) work.access = i
  if (
    action === 'arrows' &&
    work?.kind === 'wall' &&
    !work.arrows &&
    s.court.era === 3 &&
    r.stone >= c.arrowCost
  ) {
    r.stone -= c.arrowCost
    work.arrows = true
  }
  if (action === 'speed' && c.speed[i]) r.setup.speed = i
  if (action === 'formation') r.formation = i
  if (action === 'stance') r.stance = i
  if (action === 'trade') {
    const k = resources[i % 3]!
    if (i < 3 && s.stock[k] >= 20) {
      s.stock[k] -= 20
      r.gold += faction(s).saleGold ?? 10
    } else if (i >= 3 && r.gold >= 10) {
      r.gold -= 10
      s.stock[k] += 12
    }
  }
  if (action === 'court') {
    if (!w.town.hall) return
    if (i === 0 && r.gold >= 5) {
      r.gold -= 5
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
      w.town.stock.grain -= loot
      s.stock.grain += loot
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
      r.stone -= cost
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
    )
  if (action === 'ship') {
    const port = s.sites.find((a) => a.id === d.crew?.[0] && a.fleet && complete(a)),
      cost = c.ships[i]
    if (
      !port?.fleet ||
      port.fleet.build ||
      !cost ||
      s.stock.timber < cost.timber ||
      s.stock.ore < cost.ore ||
      !mooring(port)
    )
      return
    s.stock.timber -= cost.timber
    s.stock.ore -= cost.ore
    enqueue(s, port.id, 'ship')
    port.fleet.build = c.shipSeconds[i]! * cfg.tick
    port.fleet.hull = i
  }
  if (v && action === 'sail' && p) {
    const goal = water(p) ? p : offshore(p)
    if (!goal) return
    v.path = voyage(v, goal)
    v.drop = undefined
    // Steering a fishing boat moves its grounds. It fishes wherever it is sent.
    if (v.kind === fisher) v.grounds = centre(cell(goal))
  }
  // Sail for the nearest water to a shore point and put everyone ashore on arrival.
  if (v && action === 'beach' && p && c.ships[v.kind]!.capacity) {
    const goal = offshore(p)
    if (!goal) return
    v.path = voyage(v, goal)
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
      if (d.army?.includes(u.id) && u.kind !== 'queen') {
        u.board = v.id
        u.pending = []
        u.patrol = undefined
        u.explore = undefined
        u.action = 'move'
        u.path = route(u.position, shore, s.sites)
      }
    for (const u of s.workers)
      if (d.crew?.includes(u.id) && !u.aboard) {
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
        d.army?.includes(u.id) &&
        sq(u.position, v) <= c.landing ** 2 &&
        cargo(v) + (u.myth ? 4 : weight(u.kind)) <= max
      ) {
        v.army.push(u)
        w.army.splice(w.army.indexOf(u), 1)
      }
    for (const u of s.workers)
      if (d.crew?.includes(u.id) && !u.aboard && sq(u.position, v) <= c.landing ** 2 && cargo(v) < max) {
        u.aboard = v.id
        u.job = { type: 'idle' }
        u.pending = []
        u.path = []
        v.crew.push(u.id)
      }
  }
  if (v && action === 'land' && p) unload(s, v, p)
  if (action === 'summon' && canSummon(s)) {
    r.gold -= c.summonCost.gold
    r.favour -= c.summonCost.favour
    s.stock.grain -= c.summonCost.grain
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
    r.favour -= 50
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
    const u = fighter(i === 1 ? faction(s).mount : i === 2 ? 'archer' : 'seer', w.next++, meadow.drop)
    u.role = i + 1
    const camp =
      s.sites.find((a) => a.kind === 'barracks' && complete(a) && (!d.crew?.length || a.id === d.crew[0])) ??
      s.sites.find((a) => a.kind === 'barracks' && complete(a))!
    u.position = landing({ x: camp.x, z: camp.z + 2 }, s.sites).target
    u.home = { ...u.position }
    r.gold -= c.specialCost.gold
    s.stock.grain -= c.specialCost.grain
    enqueue(s, camp.id, 'special')
    r.recruits.push({ unit: u, camp: camp.id, left: c.musterSeconds * cfg.tick })
  }
}
export function councilTick(s: State) {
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
    r.favour += Math.max(0, claims - r.claims) * 10 + Math.max(0, w.defeated - r.kills) * 2
    r.claims = claims
    r.kills = w.defeated
    if (s.tick % (cfg.tick * c.income) === 0) {
      for (const a of r.works)
        if (a.kind === 'temple')
          r.favour +=
            1 + s.workers.filter((u) => !u.aboard && sq(u.position, a) < 25 && u.job.type === 'idle').length
      if (
        !s.aboard &&
        w.yrsa.hp &&
        s.workers.some((u) => u.job.type === 'gather' && sq(u.position, s.position) < 36)
      )
        r.favour += 2
      if (r.setup.patron === 1) r.gold++
      if (r.patrons.includes(0)) r.stone += 3
      if (r.patrons.includes(2)) r.favour += 2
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
    if (v.queen) s.position = {x:v.x,z:v.z}
    if (v.drop && !v.path.length) {
      unload(s, v, v.drop)
      v.drop = undefined
    }
  }
  for (const t of r.towns) {
    if (!t.hp) continue
    for (const h of t.hands) {
      if (h.down) {
        if (h.down > s.tick) continue
        h.down = undefined
      }
      if (h.path.length) {
        walk(h.position, h.path, f.speed / cfg.tick)
        continue
      }
      if (h.load) {
        t.stock[h.kind] += h.load
        h.load = 0
      }
      if (s.tick % cfg.tick) continue
      const source = closest(s, t, h.kind, true)
      if (!source) continue
      const where = nearest(source)
      if (sq(h.position, where) > 2) {
        h.path = route(h.position, where, s.sites)
        continue
      }
      if (++h.wait < f.work) continue
      h.wait = 0
      h.load = harvest(source, f.harvest, s.tick)
      h.path = route(h.position, t, s.sites)
    }
    if (!s.tick || s.tick % cfg.tick) continue
    if ((t.rebuild ?? 0) <= s.tick && t.buildings < f.buildings && t.stock.timber >= f.timber) {
      t.stock.timber -= f.timber
      t.buildings++
    }
    if (t.recruit && t.trained <= s.tick && t.buildings) {
      t.army.push(
        fighter(t.recruit, w.next++, {
          x: t.x + (t.army.length % 4) - 2,
          z: t.z + 3 + Math.floor(t.army.length / 4),
        }),
      )
      t.recruit = undefined
    }
    const kind = t.stock.ore >= ranks.seer.cost.ore && t.army.length % 3 === 2 ? 'seer' : 'guard'
    const cost = ranks[kind].cost
    if (
      (t.trained ?? 0) <= s.tick &&
      t.buildings &&
      t.stock.grain >= cost.grain &&
      t.army.length < (r.setup.mode === 1 && !t.outpost ? f.independentLimit : f.limit)[r.setup.temper]!
    ) {
      t.trained = s.tick + ranks[kind].seconds * cfg.tick
      t.stock.grain -= cost.grain
      t.stock.ore -= cost.ore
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
  const active = level > 0 && (w.aggressive || !w.town.hall) && r.truce <= s.tick
  const reserve = f.reserve[level]!
  const available = t.army.filter((u) => !u.raid)
  const party = t.army.filter((u) => u.operation)
  const independent = side(s, id) === 'independent'
  const mobile = available.length - reserve
  const strength = party.length || (independent ? mobile : Math.min(f.party[level]!, mobile))
  if (active) {
    if (!t.ally) t.report = observe(s, t.army, strength, t.report)
    t.reports = surveyCourts(s, id, t.army, strength, t.reports)
  }
  const court = party[0]?.operation?.objective.court
  const withdraw =
    !active ||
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
  if (withdraw || party.length || s.tick < t.next || available.length <= reserve) return
  const help = t.ally && w.town.hall && w.army.some((a) => a.action === 'attack')
  const goal = help
    ? (t.reports.main?.objective ?? {
        kind: 'invasion' as const,
        court: 'main' as const,
        at: { ...battle.door },
      })
    : choose(s, id, t.hold, t.reports, t.report)
  if (!goal || (t.outpost && strength < f.outpostMinimum)) return
  if (independent && goal.kind === 'invasion' && strength < f.invasionMinimum[level]!) return
  t.next = s.tick + c.launch[level - 1]! * cfg.tick
  t.hold++
  const group = selectParty(available, strength, goal)
  send(s, group, goal)
}
function nearestEnemy(u: Fighter, enemies: Fighter[], reach: number) {
  let best: Fighter | undefined,
    dist = reach ** 2
  for (const a of enemies) {
    if (
      a.hp <= 0 ||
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
  resolveHands(s, damage)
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
      if (!t.ally && u.raid) {
        const wall = r.works.find(
          (a) => (a.kind === 'gate' || a.kind === 'wall') && sq(a, u.position) < campaign.wallReach ** 2,
        )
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
        walk(u.position, u.path, marchSpeed(s, u, t.ally) / cfg.tick)
        u.moving = true
        continue
      }
      if (!tick) continue
      if (sq(u.position, u.home) > f.arrival ** 2) {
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
        a.operation?.objective.court !== undefined ||
        !a.hp ||
        a.cool ||
        (a === w.hilda && s.court.active.frost > s.tick)
      )
        continue
      const rank = ranks[a.kind]
      const pursue = a.kind !== 'queen' && !a.moving && !a.path.length && !a.target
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
    let contested = false,
      playerDamage = false
    if (power) t.rebuild = s.tick + f.rebuildDelay * cfg.tick
    for (const a of attackers) {
      const d = sq(a.position, t)
      if (!a.hp || d > f.watch ** 2) continue
      t.rebuild = s.tick + f.rebuildDelay * cfg.tick
      const goal = a.operation?.objective
      const player = w.army.includes(a)
      const legacy = !goal && a.raid && sq(a.home, t) < 1
      if (!player && !legacy && !(goal?.court === id && goal.kind === 'invasion')) continue
      if (d <= f.arrival ** 2) {
        const owner = r.towns.findIndex((v) => v.army.includes(a))
        const contender = player ? 'player' : side(s, owner < 0 ? 'main' : owner)
        if (holder && holder !== contender) contested = true
        holder = contender
      }
      if (!player && !legacy) continue
      if (tick && !a.cool && a.hidden) a.attack = s.tick
      if (tick && !a.cool) {
        const amount = player ? strength(s, a, true, undefined, true) : ranks[a.kind].damage
        if (player) playerDamage = true
        power += amount
        if (t.buildings) trace?.hit('frontier' + id, a, amount)
      }
    }
    if (tick && t.buildings === f.buildings) {
      const target = attackers.find((a) => a.hp && !a.hidden && sq(a.position, t) < f.watch ** 2)
      if (target) {
        hurt(target.id, campaign.arrow)
        if (r.setup.mode === 1) uncredited.add(target.id)
        w.shots.push({
          from: { x: t.x + 5, z: t.z - 4 },
          to: { ...target.position },
          tick: s.tick,
          enemy: !t.ally,
          tier: 1,
        })
      }
    }
    if (t.buildings) {
      if (trace && power) {
        const slot = t.buildings - 1
        const before = f.structureHP - (t.damage ?? 0)
        trace.resolve(
          'frontier' + id,
          {
            town: r.towns.indexOf(t),
            side: t.ally ? 'ally' : 'rival',
            id: slot,
            kind: slot === 3 ? 'tower' : 'house',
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
        if (!t.ally && (playerDamage || !uncredited.has(buildingKey(id)))) w.razed++
      }
      continue
    }
    if (contested) holder = undefined
    t.occupation = holder ? (t.occupier === holder ? t.occupation : 0) + 1 : 0
    t.occupier = holder
    t.hp = Math.max(0, Math.ceil(f.hallHP * (1 - t.occupation / (cfg.tick * f.holdSeconds))))
    if (!t.hp && !t.ally) {
      if (holder === 'player') r.gold += 50
      if (!w.town.hall && r.towns.every((v) => v.ally || !v.hp)) w.events.push('victory')
    }
  }
}
