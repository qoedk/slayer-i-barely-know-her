import {
  choreography as cue,
  field,
  fleet,
  plots,
  offsets,
  staging,
  foundation,
  type Mark,
} from '../data/stories'
import { district, locationOf, properties, fieldLots } from '../data/storyMaps'
import { settings as cfg, type Point } from '../data/harbour'
import { campaignRules } from '../data/saga'
import { region } from '../data/realm'
import { plans, type Plan } from '../data/settlement'
import { flying } from '../data/flight'
import { factionSlug } from '../data/dynasty'
import type { State } from './harbour'
import { voyage, sq, cell } from './terrain'
import { landing, route, walk } from './paths'
import { direct, type Ship } from './realm'
import { canOrderWorker, complete, placement, snapPlot, settlementCommand } from './settlement'
import type { Run } from './stories'
import { fighter, type Fighter } from './battle'
import type { Battle } from './storyBattle'
import type { Blockade } from './storyNaval'
import type { Convoy } from './storySilver'
import type { Siege } from './storyPalace'
import type { Crossing } from './storyBanks'
import type { HarbourWatch } from './storyDeparture'
import type { PostHouse } from './storyPost'
import type { Breakout } from './storyBreakout'
import type { Interview } from './storyWitness'
import type { Rank } from './storyReception'
import type { Foundation } from './storyFoundation'

export type Failure =
  | 'welcome'
  | 'rear'
  | 'foundation'
  | 'roof'
  | 'shah'
  | 'guard'
  | 'ship'
  | 'workers'
  | 'thief'
  | 'barge'
  | 'routed'
  | 'trailGuard'
  | 'riverGuard'
  | 'royal'
  | 'dispatch'
  | 'fallen'
  | 'witness'
  | 'evidence'
  | 'food'
  | 'deed'
  | 'settlers'
  | 'time'
  | 'column'
  | 'stores'
  | 'catapults'
  | 'custody'
  | 'hostage'
  | 'crew'
  | 'stand'
  | 'landing'
  | 'judges'
export type Parcel = { id?: number; at: Point; source: Mark; serial: number; guest?: number }
export const processionRoles = [
  'guests',
  'firewood',
  'elephants',
  'carpet',
  'west',
  'east',
  'judges',
  'band',
  'children',
  'lunch',
  'barge',
  'rival',
  'thief',
  'carpenter',
  'keeper',
  'postmistress',
  'keybearer',
  'admirals',
  'cavalry',
] as const
export type Procession = {
  role: (typeof processionRoles)[number]
  at: Point
  path: Point[]
  start: number
  danger: number
  arrived: boolean
  waiting?: boolean
  trail?: Point[]
  pause?: number
}
export type Events = {
  departure?: HarbourWatch
  postHouse?: PostHouse
  breakout?: Breakout
  lead?: number
  train?: Rank[]
  foundation?: Foundation
  handoff?: Point
  partner?: Point
  deadline?: number
  salvo?: number
  guards?: number[]
  navy?: number
  landed?: number[]
  pools?: Blockade
  convoy?: Convoy
  siege?: Siege
  river?: Crossing
  interview?: Interview
  late?: number
  caution?: Mark
  entry?: Mark
  scheme?: Mark
  delegation?: { post: 'heralds' | 'reverse'; ids: number[]; returning: boolean; moving?: boolean }
  pursuers?: number[]
  crossed?: number[]
  bearerGuard?: number[]
  reversedAt?: number
  alignedAt?: number
  otherLane?: Mark
  shieldWall?: number[]
  distracted?: number[]
  reserve?: number[]
  control?: Partial<Record<Mark, number>>
  flagship?: number
  block?: number
  signed?: number[]
  bar?: number
  turns?: number
  crewIds?: number[]
  jetty?: Point
  roll?: number[]
  saved?: number[]
  works?: Partial<Record<Mark, number>>
  engineer?: { plot: Mark; started: number }
  lost?: Failure
  source?: Mark
  focus?: Point
  cargo: Parcel[]
  parade: Procession[]
  exposed?: number
  sent?: number
  counter?: number
  posted?: number[]
  warning?: Mark
  rescue?: number
  recalled?: 'first' | 'yard' | 'tower'
  assists: Mark[]
  released: Mark[]
  heldSites: Mark[]
  progress?: number
  shift?: boolean
}
export const closeTo = (p: Point, q: Point, r: number) => sq(p, q) <= r * r
export const crew = (s: State, b: Events) => s.realm.ships.find((a) => a.id === b.flagship)
export function hull(s: State, owner: number, p: Point, kind: number, enemy = false): Ship {
  const ship: Ship = {
    ...p,
    id: s.war.next++,
    kind,
    hp: campaignRules.ships[kind]!.hp,
    path: [],
    army: [],
    crew: [],
    court: owner,
  }
  const fleet = enemy ? s.war.town.ships : s.realm.ships
  fleet.push(ship)
  return ship
}
// The aunt arrives from outside the harbour. The guards in her coffin
// already count against the launch's capacity, even before a save at sea.
export function funeralGuard(s: State, b: Battle, owner: number, strength: number) {
  const ship = sail(s, b, district.mouth, owner, cue.raft, district.berth)
  for (let i = 0; i < strength; i++) {
    const guard = fighter('guard', s.war.next++, locationOf('coffin'))
    guard.court = owner
    ship.army.push(guard)
  }
  b.crewIds = ship.army.map((u) => u.id)
}
export function unsealed(b: Events) {
  const keeper = b.cargo[0]
  if (!keeper || keeper.source !== 'keeper' || keeper.id === undefined || b.cargo.length > 1) return
  return district.lofts.find((p) => closeTo(keeper.at, p, field.radius))
}
export function crownAt(b: Events, post: 'bridge' | 'quay') {
  const item = b.cargo[0]
  return item?.id !== undefined && closeTo(item.at, locationOf(post), field.arrival)
}

export function lineUp(s: State, b: Events, p: Point, captive = false) {
  if (!captive) b.roll = []
  for (const [i, w] of s.workers.slice(0, fleet.passengers).entries()) {
    // A village pace is half a campaign cell. Space the two ranks on
    // the atlas so the quay stays clear of the cart and the bridge.
    const row = Math.floor(i / fleet.formation)
    const place = {
      x: p.x + ((i % fleet.formation) - Math.floor(fleet.formation / 2)) * region.unit,
      z: p.z + (captive ? -2 - row : row) * region.unit,
    }
    w.position = landing(place, s.sites).target
    if (captive) w.captive = true
    w.job = { type: 'idle' }
    w.path = []
  }
}
export function flagship(s: State, r: Run, b: Battle) {
  sail(s, b, cue.originalFlagship, r.friend, cue.warship, district.moorings)
  b.jetty = { ...district.berth }
  lineUp(s, b, district.shore)
}
// Use the same boarding orders as the harbour. The baker is sixth even when
// the game is saved on the tick between her arriving and being recorded.
export function rescue(s: State, b: Battle, atQuay: boolean) {
  const v = crew(s, b)
  if (!v || v.hp <= 0 || !b.jetty || !b.roll) {
    b.lost = 'ship'
    return false
  }
  if (b.roll.length === fleet.passengers) return true
  if (!atQuay) return false
  if (!b.rescue) b.rescue = s.tick
  if (b.scenario === 'byoc1' && b.salvo === undefined && v.z >= -cue.launchVolley) {
    b.salvo = s.tick
    v.hp = Math.max(1, v.hp - fleet.shot)
  }
  if (!closeTo(v, b.jetty, campaignRules.dock)) {
    if (!v.path.length || !closeTo(v.path.at(-1)!, b.jetty, campaignRules.dock)) v.path = voyage(v, b.jetty)
    return false
  }
  if (s.tick % fleet.boarding) return false
  const worker = s.workers.find((a) => a.id === b.roll!.length)
  if (!worker || worker.aboard === -1 || worker.hp === 0) {
    b.lost = 'workers'
    return false
  }
  if (!v.crew.includes(worker.id)) {
    if (!closeTo(worker.position, v, campaignRules.landing)) {
      if (worker.board !== v.id || !worker.path.length)
        direct(s, { type: 'realm', action: 'board', index: v.id, crew: [worker.id] })
    } else direct(s, { type: 'realm', action: 'load', index: v.id, crew: [worker.id] })
  }
  if (v.crew.includes(worker.id)) {
    b.roll.push(worker.id)
  }
  if (b.roll.length !== fleet.passengers) return false
  v.path = voyage(v, district.mouth)
  return true
}
export function evade(s: State, b: Battle, p: Point) {
  if (b.flagship) return
  const v = hull(s, s.realm.setup.faction!, district.berth, cue.raft)
  b.flagship = v.id
  b.jetty = { ...district.berth }
  lineUp(s, b, p)
  const crewIds = s.workers.slice(0, fleet.passengers).map((u) => u.id)
  settlementCommand(s, { type: 'go', ids: crewIds, target: district.shore })
}
// Escorted non-combatants use the same pathfinder and do not occupy a formation
// slot on a narrow bridge. A guard answering a challenge can leave them behind.
export function procession(
  s: State,
  role: Procession['role'],
  from: Point,
  to: Point,
  start = s.tick,
): Procession {
  return {
    role,
    at: { ...from },
    path: role === 'barge' || role === 'rival' ? voyage(from, to) : route(from, to, s.sites),
    start,
    danger: 0,
    arrived: false,
  }
}
// Only retain enough of the route for the last rank, including across saves.
export function rememberTrack(steps: Point[], at: Point) {
  const end = steps.at(-1)
  if (end && closeTo(at, end, cue.trackStep)) return
  steps.push({ ...at })
  if (steps.length > cue.tracks) steps.shift()
}
export function travel(s: State, p: Procession, speed: number, escorted: boolean) {
  if (p.arrived || s.tick < p.start) return
  rememberTrack((p.trail ??= []), p.at)
  const attack = s.war.guards.some((g) => g.hp && closeTo(g.position, p.at, cue.danger))
  const guard = !escorted || s.war.army.some((u) => u.hp && closeTo(u.position, p.at, cue.screen))
  if (attack && !guard) p.danger++
  else p.danger = Math.max(0, p.danger - 1)
  if ((guard || !attack) && s.tick >= (p.pause ?? 0)) walk(p.at, p.path, speed / cfg.tick)
  p.arrived = !p.path.length
}
// A garrison is removed from the field army. So are troops on a ship or
// carpet. They can all return to duty and must survive a command change.
export function companyAt(s: State, court?: number, sealed?: number): Point | undefined {
  const ready = (u: Fighter) => u.hp > 0 && !flying(u.kind) && (court === undefined || u.court === court)
  const foot = s.war.army.find(ready)
  if (foot) return foot.position
  for (const u of s.war.army) if (u.hp && u.passengers?.some(ready)) return u.position
  for (const ship of s.realm.ships)
    if (ship.id !== sealed && ship.hp && ship.army.some(ready)) return { x: ship.x, z: ship.z }
  for (const v of s.sites) if (v.garrison?.some(ready)) return { x: v.x, z: v.z }
}
export function mustering(s: State) {
  return (
    s.war.camp.some((c) => c.queue.some((u) => !flying(u))) ||
    s.realm.recruits.some((q) => q.unit.hp && !flying(q.unit.kind))
  )
}
export function soldier(s: State, p: Point, kind: Fighter['kind'], owner?: number, foe = false) {
  const u = fighter(kind, s.war.next++, landing(p, s.sites).target)
  u.court = owner
  if (foe) {
    u.sortie = true
    u.post = { ...u.home }
    s.war.guards.push(u)
  } else s.war.army.push(u)
  return u
}
export function ranksAt(
  s: State,
  p: Point,
  n: number,
  owner: number,
  role: 'bows' | 'horse' | 'foot' | 'siege' | 'elephant',
  foe = false,
) {
  const units: Fighter[] = []
  for (let i = 0; i < n; i++) {
    const u = soldier(
      s,
      {
        x: p.x + ((i % cue.narrow) - 1) * cue.unitRadius,
        z: p.z + Math.floor(i / cue.narrow) * cue.unitRadius,
      },
      role === 'bows'
        ? 'archer'
        : role === 'siege'
          ? 'catapult'
          : role === 'elephant'
            ? 'berserker'
            : 'guard',
      owner,
      foe,
    )
    if (role === 'horse') u.role = 2
    units.push(u)
  }
  return units
}
export function screen(
  s: State,
  b: Battle,
  from: Point,
  to: Point,
  count: number,
  owner: number = s.realm.setup.rival!,
  role: Parameters<typeof ranksAt>[4] = 'foot',
) {
  const troops = ranksAt(s, from, count, owner, role, true)
  for (const u of troops) {
    u.home = { ...to }
    u.path = route(u.position, to, s.sites)
  }
  b.posted = [...(b.posted ?? []), ...troops.map((u) => u.id)]
  return troops
}
export function support(
  s: State,
  b: Battle,
  mark: Mark,
  owner: number,
  role: Parameters<typeof ranksAt>[4],
  count: number = staging.support,
) {
  if (b.assists.includes(mark)) return
  b.assists.push(mark)
  ranksAt(s, locationOf(mark, b), count, owner, role)
}
export function replenish(s: State, b: Battle, m: Mark) {
  if (b.assists.includes(m)) return
  b.assists.push(m)
  s.stock.timber += staging.freeBuild.timber
  s.stock.grain += staging.freeBuild.grain
  s.stock.ore += staging.freeBuild.ore
}
export function localWork(s: State, key: 'settle' | 'stand' | 'build' | 'barracks') {
  const centre = locationOf(key)
  return s.sites.find(
    (v) =>
      v.kind === plots[key] &&
      v.x > district.river + district.bankClearance &&
      closeTo(v, centre, foundation.lotRadius),
  )
}
export function found(s: State, b: Battle, key: Mark, p: Point) {
  if (!(key in plots)) return true
  if (key === 'settle' && !b.foundation?.delivered) return false
  if (key === 'barracks' && b.saved?.length !== fleet.passengers) return false
  const kind: Plan = plots[key as keyof typeof plots]
  const works = (b.works ??= {})
  // The ordinary build palette remains live. Credit a hand-placed building
  // on this estate, without requisitioning the player's distant settlement.
  let site = s.sites.find((a) => a.id === works[key] && a.kind === kind)
  if (
    !site &&
    ((b.foundation && works[key] === undefined && (key === 'settle' || key === 'stand' || key === 'build')) ||
      (b.scenario === 'byoc7' && key === 'barracks'))
  ) {
    site = localWork(s, key)
    if (site) {
      works[key] = site.id
      if (b.foundation) site.court = b.control?.[key]
      b.engineer = undefined
    }
  }
  if (b.river && key === 'outpost' && works.outpost !== undefined && !site) return false
  // A razed foundation fails the defence. Do not silently place a second
  // hall on the tick between demolition and the mission's loss check.
  if (key === 'settle' && works.settle !== undefined && !site) return false
  if (site && complete(site)) return true
  if (s.tick % staging.builderCheck) return false
  const ids = s.workers.filter(canOrderWorker).map((w) => w.id)
  if (!ids.length) return false
  if (site) {
    if (!s.workers.some((w) => w.job.type === 'build' && w.job.site === site.id))
      settlementCommand(s, { type: 'build', ids, site: site.id })
    return false
  }
  // Teams can exhaust their stock by training. Show the real price and let
  // them gather more rather than silently completing a settlement on a timer.
  if (Object.entries(plans[kind].cost).some(([k, cost]) => s.stock[k as keyof typeof s.stock] < cost)) {
    b.engineer ??= { plot: key, started: s.tick }
    return false
  }
  for (const x of offsets)
    for (const z of offsets) {
      const deed =
        key === 'mine' || key === 'outpost'
          ? properties[key]
          : key === 'settle' || key === 'stand' || key === 'build'
            ? fieldLots[key]
            : undefined
      const target = snapPlot(
        deed && x === offsets[0] && z === offsets[0] ? deed : { x: p.x + x, z: p.z + z },
        kind,
        s,
      )
      if (b.foundation && target.x <= district.river + district.bankClearance) continue
      if (placement(s, target, kind) || sq(target, p) < cue.guardRadius ** 2 || !s.chart[cell(target)])
        continue
      const id = s.nextSite
      settlementCommand(s, { type: 'place', kind, target, ids })
      if (s.nextSite !== id) {
        works[key] = id
        b.engineer = undefined
        if (b.shift || b.foundation || b.river)
          s.sites.find((v) => v.id === id)!.court = b.shift
            ? factionSlug('woodland')
            : b.river
              ? s.realm.setup.faction
              : b.control?.[key]
      }
      return false
    }
  return false
}
export function advanceShip(s: State, b: Battle, to: Point) {
  const ship = crew(s, b)
  if (!ship) {
    b.lost = 'ship'
    return false
  }
  if (closeTo(ship, to, campaignRules.dock)) return true
  if (!ship.path.length) ship.path = voyage(ship, to)
  return false
}
// Scripted traffic must have a berth on the same navigable channel as the
// destination. Never sail over a bank because an animation finished.
export function sail(s: State, b: Battle, p: Point, owner: number, kind: number, to?: Point) {
  const ship = hull(s, owner, p, kind)
  b.flagship = ship.id
  if (to) ship.path = voyage(ship, to)
  return ship
}
