import {
  choose,
  engine,
  invasion,
  observe,
  opponents,
  partyLimit,
  recall,
  review,
  selectParty,
  send,
  side,
  standing,
  surveyCourts,
  type Reports,
  type Objective,
  type Operation,
  type Report,
} from './operations'
import { traceWall, type MatchTrace } from './trace'
import { enqueue, ready, removeTask } from './production'
import { deploy, fooled, screens, ruse, shinobi } from './shinobi'
import { house,allows } from '../data/dynasty'
import {elephantLoss} from '../data/dynasty'
import {rankCost} from '../data/battle'
import { has, magic, faction, mana, spellHit } from './dynasty'
import { dynasty as dyn } from '../data/dynasty'
import { frontier, warship, settle } from './realm'
import { campaignRules as c } from '../data/saga'
import { campaign, weaponBonus } from '../data/expansion'
import { posts } from '../data/realm'
import { targets } from './rival'
import { prizes, recruits, requires, rules } from '../data/expansion'
import type { State } from './harbour'
import {
  battle as b,
  minimumTraining,
  operations,
  ranks,
  defences,
  sentrySpots,
  inCourt,
  inVillage,
  melee as m,
  harvesters,
  warlord,
  type Troop,
  type Unit,
} from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import { economy, resources, meadow, type Stock } from '../data/settlement'
import { homeTerritory, region } from '../data/realm'
import { population, weight, beds, complete, demolish, durability, type Site } from './settlement'
import { clear, landing, route, walk } from './paths'
import { marchSpeed } from './march'
import { nearest, clearings, sq, openLine, journey, passable, cell, seek } from './terrain'
import { rivalTown, grow } from './rival'

type Rank = Unit | 'queen'
type Manoeuvre = { action: 'move' | 'return' | 'attack'; target: Point; focus?: number }
export type Fighter = {
  hidden?: boolean
  still?: number
  restAt?: Point
  sidestep?: Point
  patrol?: Point[]
  slow?: number
  hex?: number
  armourRemainder?: number
  burning?: number
  role?: number
  myth?: boolean
  operation?: Operation
  raid?: boolean
  mission?: number
  sieging?: boolean
  pending: Manoeuvre[]
  id: number
  kind: Rank
  position: Point
  path: Point[]
  hp: number
  cool: number
  action: 'move' | 'return' | 'hold' | 'attack'
  home: Point
  focus?: number
  target?: Point
  struck: number
  attack: number
  aim: Point
  moving: boolean
  // The last enemy to strike this unit or a neighbour, and until when to answer it.
  foe?: number
  alert?: number
  // A short way round an obstacle while closing on a target.
  detour?: Point[]
  detourGoal?: Point
  // The scout rider roams to unexplored ground by itself until given another order.
  survey?: Point
  explore?: boolean
  // The ship this unit is walking to board.
  board?: number
  // A raider's usual sentry post, while it musters elsewhere for a wave.
  post?: Point
}
export type MilitaryOrder =
  | { type: 'enlist'; site: number; kind: Troop }
  | { type: 'withdraw'; site: number; index?: number }
  | { type: 'march'; append?: boolean; ids: number[]; target: Point }
  | { type: 'assault'; append?: boolean; ids: number[]; focus?: number }
  | { type: 'recall'; append?: boolean; ids: number[] }
  | { type: 'decoy'; ids: number[] }
  | { type: 'halt'; ids: number[] }
  | { type: 'scout' }
  | { type: 'explore'; ids: number[] }
export type Barracks = { site: number; queue: Troop[]; time: number }
export type WarEvent =
  | 'building'
  | 'raid'
  | 'defeat'
  | 'arrived'
  | 'contact'
  | 'fallen'
  | 'victory'
  | 'queenFalls'
  | 'queenBack'
  | 'routed'
  | 'villager'
  | 'hand'
  | 'scout'
  | 'explored'
  | 'retreat'
  | 'outpost'
export function fighter(kind: Rank, id: number, p: Point): Fighter {
  return {
    id,
    kind,
    position: { ...p },
    home: { ...p },
    pending: [],
    path: [],
    hp: ranks[kind].hp,
    cool: 0,
    action: 'hold',
    struck: -cfg.tick,
    attack: -cfg.tick,
    aim: { ...p },
    moving: false,
  }
}
export function skirmish(rival=0) {
  return {
    ruse:ruse(), enemyRuse:ruse(),
    recruit: undefined as Troop | undefined,
    aggressive: false,
    difficulty: 0,
    missionTime: 0,
    occupation: 0,
    razed: 0,
    refuge: -1,
    exile: 0,
    returned: false,
    shots: [] as { from: Point; to: Point; tick: number; enemy: boolean; tier?: number }[],
    raidTimer: 0,
    homeHP: rules.homeHP as number,
    hallDamage: 0,
    town: rivalTown(rival),
    camp: [] as Barracks[],
    army: [] as Fighter[],
    guards: [] as Fighter[],
    hilda: fighter('queen', b.queenId, b.throne),
    yrsa: fighter('queen', b.yrsaId, cfg.spawn),
    next: 1,
    events: [] as WarEvent[],
    contact: false,
    defeatedAt: -1,
    lastHit: -cfg.tick,
    hildaReturn: 0,
    yrsaReturn: 0,
    crown: undefined as (Point & { carrier?: number }) | undefined,
    losses: 0,
    defeated: 0,
    reinforcements: 0,
    // Ticks left on the hall's horseback scout. Zero when none is in training.
    scouting: 0,
    // Hilda's current attack: who is in it, where it gathers and when it sets out.
    report: undefined as Report | undefined,
    reports: {} as Reports,
    occupier: undefined as string | undefined,
    wave: undefined as
      undefined | { objective?: Objective; ids: number[]; size: number; at: Point; launch: number; launched: boolean },
    waveCount: 0,
    hired: 0,
    hireReady: 0,
  }
}
export type War = ReturnType<typeof skirmish>
type World = State
const close = (a: Point, p: Point, r: number) => sq(a, p) <= r * r
const valid = (p: Point) => Number.isFinite(p.x) && Number.isFinite(p.z)
export function trainError(s: World, site: number, kind: Troop) {
  const camp = s.war.camp.find((c) => c.site === site)
  const siteData = s.sites.find((v) => v.id === site)
  if (!camp || !siteData || !recruits[siteData.kind]?.includes(kind)) return 'incomplete'
  if ((requires[kind] ?? 0) > s.court.era) return 'age'
  if (!allows(faction(s),kind)) return 'incomplete'
  if (s.realm.path.aether < mana(kind)) return 'aether'
  if (camp.queue.length >= b.queue) return 'busy'
  if (population(s) + weight(kind) > beds(s)) return 'limit'
  return resources.find((k) => s.stock[k] < rankCost(kind,faction(s).siegeDiscount)[k])
}
function pay(stock: Stock, kind: Troop, discount=0, direction = -1) {
  for (const k of resources) stock[k] += direction * rankCost(kind,discount)[k]
}
function spawn(s: World, camp: Barracks, site: Site) {
  const kind = camp.queue[0]
  if (!kind || !ready(s, camp.site, 'troop')) return
  camp.time += Math.min(ranks[kind].seconds / minimumTraining, 1 + ((site.level ?? 1) - 1) * rules.production)
  if (camp.time < cfg.tick * ranks[kind].seconds) return
  camp.queue.shift()
  removeTask(s, camp.site, 'troop')
  camp.time = 0
  const p = landing({ x: site.x, z: site.z + meadow.clearance }, s.sites).target
  const a = fighter(kind, s.war.next++, p)
  s.war.army.push(a)
  // Reserve the closest unoccupied spot on the training yard.
  const places: Point[] = []
  for (let row = 1; row <= b.yardRows; row++) {
    for (let i = 0; i < b.yardWidth; i++) {
      const q = { x: p.x + (i - (b.yardWidth - 1) * 0.5) * b.yardGap, z: p.z + row * b.yardGap }
      if (clear(q, s.sites)) places.push(q)
    }
  }
  for (let d = -1; d <= 1; d += 0.5) {
    for (const dir of [-1, 1]) {
      places.push({ x: p.x + d * 2, z: site.z + dir * 2 }, { x: p.x + dir * 2, z: site.z + d * 2 })
    }
  }
  const score = (q: Point) =>
    sq(p, q) +
    (q.z <= p.z ? 100 : 0) +
    s.war.army.filter((u) => u !== a && close(u.path.at(-1) ?? u.position, q, b.gap)).length * 1000
  const spots = homeTerritory(site)
    ? places.filter((q) => clear(q, s.sites))
    : places.map((q) => landing(q, s.sites).target)
  const flag = s.rallies[site.id]
  const dest = flag ? muster(s, flag, a) : (spots.sort((x, y) => score(x) - score(y))[0] ?? p)
  a.path = route(a.position, dest, s.sites)
  a.home = dest
  s.war.events.push('arrived')
}
// Rows fill behind the front, then in front of it, then further out each way,
// so a crowded flag near the shore or a wall still finds room.
const rank = (r: number) => (r < 2 ? r : r % 2 ? (r - 1) / 2 + 1 : -r / 2)
// New troops fall in beside those already at the flag instead of all
// standing on its one spot: rows of the usual formation width, front first.
export function muster(s: World, flag: Point, self: Fighter) {
  const home = homeTerritory(flag)
  const gap = home ? b.yardGap : region.unit
  const taken = s.war.army.filter((u) => u !== self && u.hp > 0).map((u) => u.path.at(-1) ?? u.position)
  for (let k = 0; k < 48; k++) {
    const j = k % b.formation
    const q = {
      x: flag.x + (j % 2 ? (j + 1) / 2 : -j / 2) * gap,
      z: flag.z + rank(Math.floor(k / b.formation)) * gap,
    }
    const spot = landing(q, s.sites).target
    if (!taken.some((p) => close(p, spot, b.gap))) return spot
  }
  return landing(flag, s.sites).target
}
export function scoutError(s: World) {
  if (
    (s.war.scouting ?? 0) > 0 ||
    s.war.army.some((u) => u.kind === 'scout') ||
    s.realm.ships.some((v) => v.army.some((u) => u.kind === 'scout'))
  )
    return 'busy'
  if (population(s) + 1 > beds(s)) return 'limit'
  return resources.find((k) => s.stock[k] < ranks.scout.cost[k])
}
function riders(s: World) {
  const w = s.war
  if (!w.scouting || !ready(s, 0, 'scout')) return
  if (--w.scouting) return
  removeTask(s, 0, 'scout')
  const p = landing({ x: meadow.drop.x + 1, z: meadow.drop.z }, s.sites).target
  const u = fighter('scout', w.next++, p)
  const rally = s.rallies[0]
  if (rally) {
    const spot = muster(s, rally, u)
    u.path = route(u.position, spot, s.sites)
    u.home = { ...spot }
  }
  w.army.push(u)
  w.events.push('scout')
}
// Every second an exploring rider without a destination rides for the
// nearest unseen ground it can reach, keeping clear of a hostile keep.
function explore(s: World) {
  if (s.tick % cfg.tick) return
  for (const u of s.war.army) {
    if (!u.explore || u.hp <= 0 || u.path.length) continue
    const keeps: Point[] = s.captured || !s.war.town.hall ? [] : [b.keep]
    for (const t of s.realm.towns) if (!t.ally && t.hp) keeps.push(t)
    const goal = seek(
      u.position,
      (i) => !s.memory[i],
      (p) => keeps.some((k) => close(k, p, m.scoutBerth)),
    )
    u.action = 'move'
    u.path = goal ? route(u.position, goal, s.sites) : []
    if (!u.path.length) {
      u.explore = undefined
      s.war.events.push('explored')
      militaryCommand(s, { type: 'recall', ids: [u.id] })
    }
  }
}
export function militaryCommand(s: World, cmd: MilitaryOrder) {
  if(cmd.type==='decoy'){
    const agent=s.war.army.find(u=>cmd.ids.includes(u.id)&&shinobi(s,u))
    if(agent)deploy(s,agent,false)
    return
  }
  const war = s.war
  if (cmd.type === 'scout') {
    if (scoutError(s)) return
    for (const k of resources) s.stock[k] -= ranks.scout.cost[k]
    enqueue(s, 0, 'scout')
    war.scouting = ranks.scout.seconds * cfg.tick
    return
  }
  if (cmd.type === 'enlist' || cmd.type === 'withdraw') {
    const c = war.camp.find((v) => v.site === cmd.site)
    if (!c) return
    if (cmd.type === 'enlist') {
      if (trainError(s, cmd.site, cmd.kind)) return
      s.realm.path.aether -= mana(cmd.kind)
      pay(s.stock, cmd.kind,faction(s).siegeDiscount)
      c.queue.push(cmd.kind)
      enqueue(s, c.site, 'troop')
    } else {
      const index = cmd.index ?? c.queue.length - 1
      if (!Number.isInteger(index) || index < 0 || index >= c.queue.length) return
      const k = c.queue.splice(index, 1)[0]
      if (k) {
        pay(s.stock, k,faction(s).siegeDiscount, 1)
        s.realm.path.aether = Math.min(dyn.limit, s.realm.path.aether + mana(k))
      }
      removeTask(s, c.site, 'troop', index)
      if (!index) c.time = 0
    }
    return
  }
  if (cmd.type === 'explore') {
    for (const u of war.army)
      if (u.kind === 'scout' && cmd.ids.includes(u.id)) {
        u.explore = !u.explore
        u.pending = []
        if (!u.explore) nextManoeuvre(s, u)
      }
    return
  }
  if (cmd.type === 'march' && !valid(cmd.target)) return
  const group = war.army.filter((u) => cmd.ids.includes(u.id))
  // Two slots that snap to the same ground cell would stack their troops. Skip to the next free slot.
  const assigned: Point[] = []
  let slot = 0
  for (const [i, a] of group.entries()) {
    a.patrol = undefined
    a.explore = undefined
    a.board = undefined
    if (cmd.type === 'halt') {
      a.pending = []
      nextManoeuvre(s, a)
      continue
    }
    const action = cmd.type === 'assault' ? 'attack' : cmd.type === 'recall' ? 'return' : 'move'
    const goal = cmd.type === 'march' ? cmd.target : b.homeRally
    const cols = Math.min(group.length, s.realm.formation ? c.formations[s.realm.formation]! : b.formation)
    const gap = homeTerritory(goal) ? b.spacing : region.unit
    const place = (k: number) => ({
      x: goal.x + Math.round((k % cols) - (cols - 1) / 2) * gap,
      z: goal.z + rank(Math.floor(k / cols)) * gap,
    })
    let target = place(slot)
    if (action !== 'attack') {
      for (let k = slot; k < slot + 40; k++) {
        const spot = landing(place(k), s.sites).target
        if (assigned.some((p) => close(p, spot, b.gap))) continue
        target = place(k)
        slot = k
        assigned.push(spot)
        break
      }
      slot++
    } else if (cmd.type === 'assault') {
      // A focused attack approaches the actual target. An army already on a flank stays there.
      const building = targets(war.town).find((v) => -1000 - v.id === cmd.focus)
      const foe = [war.hilda, ...war.guards].find((v) => v.id === cmd.focus && v.hp && !v.hidden)
      const flank = !homeTerritory(a.position) && a.position.z < b.gate.z
      target =
        building ??
        foe?.position ??
        (flank || cmd.focus === b.hallId
          ? b.door
          : { x: b.gate.x + region.unit * ((i % 3) - 1), z: b.gate.z })
      target = { x: target.x, z: target.z }
    }
    if (cmd.type === 'march' && s.realm.stance === 2) a.patrol = [{ ...a.position }, target]
    const append = cmd.append && (a.path.length || a.action === 'attack')
    if (!append) a.pending = []
    a.pending.push({ action, target, focus: cmd.type === 'assault' ? cmd.focus : undefined })
    if (!append) nextManoeuvre(s, a)
  }
}
function nextManoeuvre(s: World, a: Fighter) {
  a.sieging = false
  a.target = undefined
  a.focus = undefined
  a.path = []
  a.action = 'hold'
  if (!a.pending.length && a.patrol && s.realm.stance === 2) {
    a.pending.push({ action: 'move', target: a.patrol[0]! })
    a.patrol.reverse()
  }
  while (a.pending.length) {
    const job = a.pending.shift()!
    if (job.action === 'attack' && !s.war.town.hall) continue
    a.action = job.action
    a.focus = job.focus
    if (job.action === 'attack' && (inCourt(a.position) || inVillage(a.position))) break
    a.path = route(a.position, landing(job.target, s.sites).target, s.sites,a.kind==='guard' && !!house(s.realm.setup.faction).tides)
    if (a.path.length) break
    a.action = 'hold'
  }
}
function witnesses(s: State) {
  return s.war.army.filter(
    (a) =>
      !a.hidden && (close(a.position, b.camera, dyn.aiWatch) ||
      s.war.guards.some((g) => close(a.position, g.position, b.sight))),
  )
}
// Hilda's standing army may grow with the match, up to her temper's ceiling.
export function armyCap(s: World) {
  const d = s.war.difficulty
  if (!d) return b.guardLimit
  const minutes = s.tick / (60 * cfg.tick)
  return Math.min(warlord.armyMax[d]!, Math.floor(warlord.armyBase[d]! + warlord.armyGrowth[d]! * minutes))
}
// A free place to stand in Frostholm's courtyard for a recruit beyond the sentry posts.
function quarters(s: World) {
  const c = b.courtyard,
    taken = s.war.guards.map((u) => u.post ?? u.home)
  for (let z = c.south - 2; z >= c.north + 2; z -= 1.6)
    for (let x = c.west + 1; x <= c.east - 1; x += 1.6) {
      const p = { x, z }
      if (Math.abs(x - b.keep.x) < b.keepSize + 1.5 && Math.abs(z - b.keep.z) < b.keepSize + 1.5) continue
      if (!passable(cell(p)) || taken.some((q) => close(q, p, 1.2))) continue
      return p
    }
  return { ...b.clash }
}
function defend(s: World) {
  const war = s.war,
    t = war.town
  const hall = t.sites.find((v) => v.kind === 'barracks' && complete(v))
  // Leave places for Banner specialists without disbanding the opening guard.
  const ai = house(s.realm.setup.rival).ai
  const reserve = ai.priorities.length && !t.era ? warlord.keep : 0
  const homes = t.sites.filter((v) => v.kind === 'house' && complete(v)).length
  if (
    war.difficulty &&
    !t.training &&
    war.guards.length + t.hands.length >= economy.housing + homes * economy.beds
  )
    return
  if (!hall || war.guards.length >= armyCap(s) - reserve) return
  if (t.rest > 0) {
    t.rest--
    return
  }
  const cycle=ai.roster[Math.min(t.era,ai.roster.length-1)]!
  const roster = war.difficulty ? cycle : defences
  const seen = war.difficulty ? witnesses(s) : []
  const preferred = ai.priorities.length && t.era
    ? ai.priorities.find(unit=>!war.guards.some(g=>g.kind===unit)) ?? cycle[war.reinforcements % cycle.length]!
    : undefined
  const available = (kind: Site['kind']) => t.sites.some((v) => v.kind === kind && complete(v))
  if (!war.recruit && preferred === 'solar' && !available('sanctum') && !s.war.razed &&
      war.guards.length >= armyCap(s) - 1) return
  const choice = preferred === 'solar' && (!available('sanctum') || t.aether < mana('solar'))
    ? 'guard' : preferred === 'archer' && !available('range') ? 'guard' : preferred
  const desired =
    war.recruit ??
    (t.era && seen.filter((a) => magic(a.kind)).length >= dyn.aiBudget
      ? 'warden'
      : t.era && seen.some((a) => a.kind === 'ram' || a.kind === 'catapult')
        ? 'seer'
        : choice ?? roster[war.reinforcements % roster.length]!)
  const kind =
    war.recruit ??
    (war.difficulty && ((requires[desired] ?? 0) > t.era || (desired === 'archer' && !available('range')))
      ? 'guard'
      : desired)
  if (!t.training) {
    if (resources.some((k) => t.stock[k] < rankCost(kind,house(s.realm.setup.rival).siegeDiscount)[k])) return
    const trade=house(s.realm.setup.rival).trade
    if (trade && kind === trade.unit) {
      const { gold, tradeGold, tradeTimber } = trade
      const trades = Math.max(0, Math.ceil((gold - t.gold) / tradeGold))
      if (t.stock.timber < trades * tradeTimber) return
      t.stock.timber -= trades * tradeTimber
      t.gold += trades * tradeGold - gold
    }
    if (kind === 'solar') t.aether -= mana(kind)
    war.recruit = kind
    pay(t.stock, kind,house(s.realm.setup.rival).siegeDiscount)
  }
  if (++t.training >= ranks[kind].seconds * cfg.tick) {
    const u = fighter(kind, war.next++, b.rivalSpawn)
    if (kind === 'chariot') u.role = 2
    u.home = sentrySpots.find((p) => war.guards.every((g) => sq(g.post ?? g.home, p) > 0)) ?? quarters(s)
    war.guards.push(u)
    war.recruit = undefined
    war.reinforcements++
    t.training = 0
    const funded = t.era === 3 && resources.every((k) => t.stock[k] >= b.reserveStock[k])
    const delay = funded ? b.fundedDelay[war.difficulty]! : b.defenceDelay
    t.rest = cfg.tick * (war.contact ? delay : b.recruitDelay)
  }
}
// Her bonus income, and a new harvester now and then while grain allows.
function treasury(s: World) {
  const w = s.war,
    t = w.town,
    d = w.difficulty
  if (!d || s.tick % cfg.tick) return
  t.stock.grain += warlord.bonus[d]!
  t.stock.timber += warlord.bonus[d]!
  if ((s.tick / cfg.tick) % 3 === 0) t.stock.ore += warlord.oreBonus[d]!
  if (
    t.hands.length < warlord.hands[d]! &&
    s.tick >= (w.hired ?? 0) + warlord.handEvery * cfg.tick &&
    t.stock.grain >= warlord.handCost
  ) {
    t.stock.grain -= warlord.handCost
    w.hired = s.tick
    w.hireReady = s.tick + economy.training * cfg.tick
  }
  if (w.hireReady && w.hireReady <= s.tick) {
    w.hireReady = 0
    const h = harvesters[t.hands.length % harvesters.length]!
    t.hands.push({ position: { ...h.from }, path: [{ ...h.to }], wait: 0 })
  }
}

// A sentry visits possible settlement sites and reports only clearings in sight.
function survey(s: World) {
  const w = s.war, t = w.town
  if (s.tick % cfg.tick) return
  for (const g of w.guards) if (g.mission!==undefined || g.raid || g.post) g.survey=undefined
  const scout = w.guards.find(g=>g.survey)
  const spots = clearings.filter(p=>sq(p,b.keep)>22**2 && sq(p,b.keep)<75**2 && !t.surveyed.includes(cell(p)))
  for (const p of spots)
    if (w.guards.some(g=>close(g.position,p,b.sight))) t.surveyed.push(cell(p))
  if (scout && (w.wave || !scout.path.length || t.surveyed.includes(cell(scout.survey!)) || w.army.some(u=>!u.hidden&&inCourt(u.position)))) {
    scout.survey = undefined
    scout.path = route(scout.position,scout.home,s.sites)
  }
  if (scout || w.wave || s.tick % (warlord.surveyEvery*cfg.tick) || w.army.some(u=>!u.hidden&&inCourt(u.position))) return
  const free = w.guards.filter(g=>!g.raid && !g.post && g.mission===undefined && !g.path.length)
  if (free.length<=warlord.keep) return
  const g = free[0]!
  const target = spots.filter(p=>!t.surveyed.includes(cell(p))).sort((a,b)=>sq(a,g.position)-sq(b,g.position))[0]
  if (target) {
    g.survey = {...target}
    g.path = route(g.position,nearest(target),s.sites)
  }
}
function raids(s: World) {
  const w = s.war
  if (s.captured) return
  if (!w.aggressive || s.realm.truce > s.tick) {
    for (const u of w.guards)
      if (u.raid || u.mission !== undefined || u.post || u.survey) {
        u.survey = undefined
        u.mission = undefined
        recall(s, u)
      }
    w.wave = undefined
    return
  }
  survey(s)
  if (s.tick % cfg.tick === 0) {
    const strength = w.wave?.size ?? w.guards.length - warlord.keep
    w.report = observe(s, w.guards, strength, w.report)
    w.reports = surveyCourts(s, 'main', w.guards, strength, w.reports)
  }
  const personality =
    s.realm.setup.personality === 4 ? (s.realm.setup.seed % 3) + 1 : s.realm.setup.personality
  w.missionTime += personality === 3 ? 2 : 1
  if (w.missionTime >= campaign.missions[w.difficulty]! * cfg.tick) {
    const free = (i: number) => !w.guards.some((u) => u.mission === i)
    const f = s.forts.findIndex((v, i) => v.banner && free(i))
    const index = f >= 0 ? f : s.forts.findIndex((v, i) => !v.rival && free(i))
    const guard = w.guards.find((u) => !u.survey && !u.post && !u.raid && u.mission === undefined)
    if (guard && index >= 0) {
      guard.mission = index
      guard.path = route(guard.position, landing(posts[index]!, s.sites).target, s.sites)
      w.missionTime = 0
    }
  }
  const invaders = () => [
    ...w.army,
    ...opponents(s, 'main').flatMap((id) => (id === 'main' ? [] : s.realm.towns[id]!.army)),
  ]
  if (
    w.difficulty >= 2 &&
    s.tick % cfg.tick === 0 &&
    (w.wave || w.guards.some((g) => g.raid)) &&
    invaders().filter((u) => !u.hidden && close(u.position, b.keep, b.visibility)).length >= dyn.aiBudget
  ) {
    for (const g of w.guards) if (g.raid || g.post) recall(s, g)
    w.wave = undefined
    w.raidTimer = 0
  }
  w.raidTimer += personality === 1 ? 1.25 : personality === 2 ? 0.75 : 1
  if (w.wave) return advance(s)
  const { firstRaid, priorities } = house(s.realm.setup.rival).ai
  if (firstRaid && !w.waveCount && !w.guards.some((g) => g.kind === firstRaid)) return
  if (w.raidTimer < campaign.waves[w.difficulty]! * cfg.tick) return
  if (invaders().some((a) => !a.hidden && inCourt(a.position))) return
  const ready = w.guards.filter((g) => g.mission === undefined && !g.raid && g.hp > 0)
  // Wait until a real group has gathered, then commit most of it. The
  // target grows with every wave, so later attacks hit harder.
  const objective = choose(s, 'main', w.waveCount, w.reports, w.report)!
  const full = warlord.waveBase[w.difficulty]! + warlord.waveGrowth[w.difficulty]! * (w.waveCount ?? 0)
  const target = Math.min(full, partyLimit(objective))
  const count = Math.min(
    ready.length - warlord.keep,
    Math.max(target, Math.floor(ready.length * warlord.commit)),
  )
  if (count <= 0 || count < Math.min(target, armyCap(s) - warlord.keep)) return
  w.raidTimer = 0
  w.waveCount = (w.waveCount ?? 0) + 1
  const at = landing({ x: b.gate.x + warlord.muster.x, z: b.gate.z + warlord.muster.z }, s.sites).target
  const ids: number[] = []
  // Put the mobile screen in the first rank and keep spellcasters behind it.
  if (priorities.length) {
    const rank = (u: Fighter) => (u.kind === priorities[0] ? 0 : u.kind === priorities[1] ? 2 : 1)
    ready.sort((a, b) => rank(a) - rank(b))
  }
  for (const [k, u] of selectParty(ready, count, objective).entries()) {
    u.survey = undefined
    u.post = { ...u.home }
    u.home = landing(
      { x: at.x + ((k % 4) - 1.5) * region.unit, z: at.z + Math.floor(k / 4) * region.unit },
      s.sites,
    ).target
    u.path = route(u.position, u.home, s.sites)
    ids.push(u.id)
  }
  w.wave = {
    objective,
    ids,
    size: ids.length,
    at,
    launch: s.tick + warlord.musterSeconds * cfg.tick,
    launched: false,
  }
}
// A gathered wave sets out together. A broken one falls back to heal.
function advance(s: World) {
  const w = s.war,
    wave = w.wave!
  const members = w.guards.filter((u) => wave.ids.includes(u.id) && u.hp > 0)
  if (!members.length) {
    w.wave = undefined
    return
  }
  const court = wave.objective?.court
  if (court !== undefined && !standing(s, court)) {
    for (const u of members) recall(s, u)
    w.wave = undefined
    return
  }
  if (!wave.launched) {
    const gathered = members.every((u) => !u.path.length && close(u.position, u.home, region.unit))
    if (!gathered && s.tick < wave.launch) return
    if (wave.objective?.kind === 'skirmish' && wave.objective.post === undefined) {
      // A marching target may have left during muster. Confirm the sighting before setting out.
      const sighting = court === undefined ? w.report : w.reports?.[court]
      if (sighting?.objective.kind !== 'skirmish' || s.tick - sighting.tick >= cfg.tick) {
        for (const u of members) recall(s, u)
        w.wave = undefined
        w.raidTimer = campaign.waves[w.difficulty]! * cfg.tick
        return
      }
      wave.objective = sighting.objective
    }
    wave.launched = true
    send(s, members, wave.objective ?? invasion())
    if (court === undefined) w.events.push('raid')
    return
  }
  const op = members[0]!.operation
  if (op && s.tick % cfg.tick !== 0) return
  const withdraw = op
    ? review(s, members, court === undefined ? w.report : w.reports?.[court])
    : members.length < wave.size * warlord.retreat
  if (!withdraw) {
    const committed = members.filter((u) => u.raid)
    wave.ids = committed.map((u) => u.id)
    wave.objective = committed[0]?.operation?.objective
    if (committed[0]?.operation) wave.size = committed[0].operation.size
    if (
      court === undefined &&
      (!wave.objective || wave.objective.kind === 'invasion') &&
      s.tick >= wave.launch + warlord.waveLife * cfg.tick
    )
      w.wave = undefined
    return
  }
  for (const u of members) recall(s, u)
  w.wave = undefined
  if (court === undefined) w.events.push('retreat')
}
// Close in on a point. Open ground is crossed directly. Anything in the way
// (a hall, a grove, a ridge or water) is walked around on the travel grid.
function approach(s: World, u: Fighter, attacker: boolean, p: Point, range: number) {
  const gap = Math.sqrt(sq(u.position, p))
  if (gap <= range) return
  const wade = u.kind==='guard' && !!house(attacker?s.realm.setup.faction:s.realm.setup.rival).tides
  if (!openLine(u.position, p, Math.max(range, 2.2), s.sites,wade)) {
    if (!u.detour?.length || !u.detourGoal || sq(u.detourGoal, p) > 4) {
      u.detour = journey(u.position, p, s.sites,wade).slice(1)
      u.detourGoal = { x: p.x, z: p.z }
    }
    if (u.detour.length) {
      walk(u.position, u.detour, marchSpeed(s, u, attacker) / cfg.tick)
      u.moving = true
      return
    }
  }
  u.detour = undefined
  const step = Math.min(gap - range, marchSpeed(s, u, attacker) / cfg.tick) / gap
  u.position.x += (p.x - u.position.x) * step
  u.position.z += (p.z - u.position.z) * step
  u.moving = true
}
function faceOff(
  s: World,
  u: Fighter,
  enemies: Fighter[],
  attacker: boolean,
  damage: Map<number, number>,
  index: Map<number, Fighter>,
  trace?: MatchTrace,
) {
  const w = s.war
  u.moving = false
  u.target = undefined
  if (u.cool > 0) u.cool--
  if ((u.slow ?? 0) > s.tick && s.tick % 2) return
  if (u.hp <= 0 || (!attacker && s.court.active.frost > s.tick)) return
  if( fooled(s,u,attacker)) return
  if (attacker) acquire(s, u, enemies, index)
  const goal = u.operation?.objective
  // Keep the assault on its objective even when the escorts answer a defender.
  const bombard =
    (goal?.kind === 'siege' && engine(u) &&
      close(u.position, goal.at, ranks[u.kind].range + (goal.site === undefined ? 0 : 1))) ||
    (goal?.kind === 'invasion' && !u.path.length && close(u.position, meadow.drop, ranks[u.kind].range))
  if (!bombard && retaliate(s, u, attacker, damage, index)) return
  if (u.mission !== undefined) {
    if (s.forts[u.mission]!.rival) {
      u.mission = undefined
      u.path = route(u.position, landing(u.home, s.sites).target, s.sites)
    } else if (!enemies.some((v) => v.hp && close(v.position, u.position, ranks[u.kind].range))) {
      if (u.path.length) {
        walk(u.position, u.path, marchSpeed(s, u, attacker) / cfg.tick)
        u.moving = true
      }
      return
    }
  }
  if (!attacker && !u.raid && u.mission === undefined && u.path.length) {
    walk(u.position, u.path, (marchSpeed(s, u, attacker) * (s.forts[0]!.rival ? campaign.speed : 1)) / cfg.tick)
    u.moving = true
    return
  }
  const queen = u.kind === 'queen'
  if (!w.town.hall && u.action === 'attack') {
    u.action = 'hold'
    u.path = []
  }
  if (
    attacker &&
    u.action === 'attack' &&
    (inCourt(u.position) ||
      (inVillage(u.position) && (!u.path.length || u.focus !== undefined || u.path.at(-1)!.z < b.gate.z)))
  )
    u.sieging = true
  const march =
    attacker &&
    !queen &&
    u.path.length > 0 &&
    !(
      s.realm.stance &&
      enemies.some(
        (v) =>
          v.hp &&
          (v.raid || v.mission !== undefined || (inCourt(u.position) && inCourt(v.position))) &&
          close(v.position, u.position, Math.max(5, ranks[u.kind].range)),
      )
    )
  if (march && (u.action !== 'attack' || !u.sieging)) {
    walk(
      u.position,
      u.path,
      (marchSpeed(s, u, attacker) *
        (s.realm.path.haste > s.tick ? dyn.bonus : 1) *
        ((u.role===2 && !house(attacker?s.realm.setup.faction:s.realm.setup.rival).elephant)||u.role===3 ? 1.6 : 1) *
        (s.realm.patrons.includes(1) ? 1.2 : 1) *
        (s.forts[0]!.banner ? campaign.speed : 1)) /
        cfg.tick,
    )
    u.moving = true
    if (!u.path.length && u.action !== 'attack') nextManoeuvre(s, u)
    return
  }
  if (
    attacker &&
    ((!inCourt(u.position) && !u.sieging) || !w.town.hall) &&
    !w.guards.some((v) => v.raid || v.mission !== undefined)
  )
    return
  const assault = attacker && u.action === 'attack' && u.sieging
  if (assault && u.path.length) u.path = []
  const rank = ranks[u.kind]
  let enemy: Fighter | undefined,
    distance = Infinity
  for (const v of enemies) {
    if (bombard) break
    if (v.hp <= 0) continue
    const field = u.raid || v.raid || u.mission !== undefined || v.mission !== undefined
    if (!field && !assault && (!inCourt(v.position) || (attacker && !inCourt(u.position)))) continue

    const reach =
      attacker && !queen && field
        ? Math.max(rank.range, s.realm.stance === 3 ? 8 : campaign.intercept)
        : goal?.kind === 'skirmish' ? Math.max(rank.range, operations.pursuit) : rank.range
    if (field && !close(v.position, u.position, reach)) continue
    const d = sq(u.position, v.position)
    if (!attacker && !field && !close(v.position, b.clash, b.alarm) && !v.target) continue
    if (attacker && !assault && d > reach ** 2) continue
    if (assault && v.id === u.focus) {
      enemy = v
      break
    }
    if (d < distance) {
      enemy = v
      distance = d
    }
  }
  // Raiders who find villagers in the open go for them before buildings.
  if (
    u.raid && (!goal || goal.kind === 'raid') &&
    !enemy &&
    s.workers.some((v) => !v.aboard && (goal ? v.job.type === 'gather' : v.job.type !== 'home') &&
      close(v.position, u.position, m.hunt))
  )
    return
  const raidTarget = u.raid && !enemy && (!goal || goal.kind === 'siege')
    ? s.sites.find((v) => (!goal || (goal.kind === 'siege' && goal.site === v.id)) &&
        close(v, u.position, rank.range + 1)) : undefined
  if (u.raid && !enemy) {
    const wall = s.realm.works.find(
      (a) => (a.kind === 'gate' || a.kind === 'wall') && close(a, u.position,
        goal?.kind === 'siege' && sq(goal.at,a) === 0 ? Math.max(campaign.wallReach, rank.range) : campaign.wallReach),
    )
    if (wall) {
      if (!u.cool) {
        if (trace) traceWall(trace, wall, u, rank.damage)
        wall.hp -= rank.damage
        u.cool = rank.cooldown
        u.attack = s.tick
        u.aim = { ...wall }
        if (wall.hp <= 0) s.realm.works = s.realm.works.filter((a) => a !== wall)
      }
      return
    }
  }
  if (u.raid && !raidTarget && !enemy && u.path.length) {
    walk(u.position, u.path, (marchSpeed(s, u, attacker) * (s.forts[0]!.rival ? campaign.speed : 1)) / cfg.tick)
    u.moving = true
    return
  }
  const buildings = assault ? targets(w.town) : []
  const priority = buildings.find((v) => -1000 - v.id === u.focus)
  const siege =
    priority ??
    (assault && (!enemy || u.focus === b.hallId)
      ? buildings.sort((a, b) => sq(a, u.position) - sq(b, u.position))[0]
      : undefined)
  const hitHome = u.raid && (!goal || goal.kind === 'invasion') && !enemy && !raidTarget
  if (goal && !hitHome && !raidTarget && !enemy) {
    if (goal.kind === 'siege') approach(s, u, attacker, goal.at, rank.range)
    return
  }
  const hitHall = assault && !buildings.length && (!enemy || u.focus === b.hallId)
  const target = raidTarget ?? siege ?? (hitHome ? meadow.drop : hitHall ? b.door : enemy?.position)
  if (!target) {
    if (!attacker && w.town.hall > 0) approach(s, u, attacker, u.home, 0.12)
    return
  }
  u.target = { x: target.x, z: target.z }
  const reach = hitHall ? 1.6 : rank.range + (siege || raidTarget ? 1 : 0)
  if (!close(u.position, target, reach)) {
    if (!queen) {
      approach(s, u, attacker, target, reach * 0.9)
      if (!attacker && !u.raid && !close(u.position, b.clash, b.pursuit)) approach(s, u, attacker, u.home, 0)
    }
    return
  }
  if (hitHall) return
  if (u.cool) return
  u.attack = s.tick
  u.aim = { ...target }
  u.cool = u === w.hilda && s.forts[3]!.rival ? Math.ceil(rank.cooldown * 0.75) : rank.cooldown
  const id = raidTarget
    ? -2000 - raidTarget.id
    : siege
      ? -1000 - siege.id
      : hitHome
        ? rules.homeId
        : enemy!.id
  const amount = strength(s, u, attacker, enemy, !!siege || !!raidTarget)
  if (enemy && !siege) spellHit(s, u, enemy)
  if ((u.kind === 'wizard' || u.kind === 'mage') && enemy && !siege) {
    const chain = enemies.find(
      (v) => v.hp && v !== enemy && close(v.position, enemy!.position, campaign.arcRadius),
    )
    if (chain) damage.set(chain.id, (damage.get(chain.id) ?? 0) + Math.round(amount * campaign.arcPower))
  }
  if (raidTarget || siege || hitHome) trace?.hit(id, u, Math.round(amount))
  damage.set(id, (damage.get(id) ?? 0) + Math.round(amount))
  provoke(s, index, id, u, attacker)
  if (!w.contact) {
    w.contact = true
    w.events.push('contact')
  }
}

// Anyone struck, and every comrade within calling distance, turns on the
// attacker. Damage to a building or villager calls the defenders nearby.
export function provoke(s: World, index: Map<number, Fighter>, victim: number, by: Fighter, ours: boolean) {
  const w = s.war
  const until = s.tick + m.alert * cfg.tick
  const mark = (u: Fighter) => {
    // Queens follow orders, and the scout rider is too frail to pick fights.
    if (u.hp <= 0 || u.kind === 'queen' || u.kind === 'scout') return
    if (u.foe !== undefined && u.foe !== by.id && (u.alert ?? 0) >= s.tick) return
    u.foe = by.id
    u.alert = until
  }
  const hostile = s.realm.towns.filter((t) => !t.ally).flatMap((t) => t.army)
  const friendly = s.realm.towns.filter((t) => t.ally).flatMap((t) => t.army)
  const defenders = ours ? [...w.guards, ...hostile] : [...w.army, ...friendly]
  let spot: Point | undefined,
    radius: number = m.call
  const unit = index.get(victim)
  if (unit) {
    mark(unit)
    spot = unit.position
  } else if (victim <= -5000 && victim > -6000) {
    spot = s.workers[-5000 - victim]?.position
    // The villager and everyone working beside them turn on the raider.
    if (spot)
      for (const v of s.workers)
        if (!v.aboard && v.job.type !== 'home' && close(v.position, spot, m.villagerCall)) {
          v.foe = by.id
          v.alert = until
        }
  } else if (victim <= -6000 && victim > -7000) spot = w.town.hands[-6000 - victim]?.position
  else if (victim <= -2000 && victim > -3000) {
    spot = s.sites.find((v) => v.id === -2000 - victim)
    radius = m.buildingCall
  } else if (victim <= -1000 && victim > -2000) {
    spot = targets(w.town).find((v) => v.id === -1000 - victim)
    radius = m.buildingCall
  } else if (victim === rules.homeId) {
    spot = meadow.hall
    radius = m.buildingCall
  }
  if (!spot) return
  for (const u of defenders) if (close(u.position, spot, radius)) mark(u)
}
function retaliate(
  s: World,
  u: Fighter,
  attacker: boolean,
  damage: Map<number, number>,
  index: Map<number, Fighter>,
) {
  if (u.foe === undefined || u.kind === 'queen') return false
  const foe = index.get(u.foe)
  // A unit marching under orders keeps going. Others answer until the foe escapes the leash.
  if (
    !foe || foe.hidden ||
    foe.hp <= 0 ||
    (u.alert ?? 0) < s.tick ||
    !close(foe.position, u.position, m.leash) ||
    (attacker && u.path.length > 0 && !engages(s, u))
  ) {
    u.foe = undefined
    u.alert = undefined
    return false
  }
  const rank = ranks[u.kind]
  u.target = { ...foe.position }
  if (!close(u.position, foe.position, rank.range)) {
    approach(s, u, attacker, foe.position, rank.range * 0.9)
    return true
  }
  if (u.cool) return true
  u.attack = s.tick
  u.aim = { ...foe.position }
  u.cool = rank.cooldown
  damage.set(foe.id, (damage.get(foe.id) ?? 0) + strength(s, u, attacker, foe))
  provoke(s, index, foe.id, u, attacker)
  return true
}
// A recall disengages and a plain March walks through trouble.
// Attack-move, patrol and defend stances fight on the way.
function engages(s: World, u: Fighter) {
  if (!u.path.length) return true
  if (u.action === 'return') return false
  return u.action !== 'move' || s.realm.stance !== 0
}
// Troops left to themselves engage the nearest enemy in sight and call
// the comrades around them, as if they had been struck first.
function acquire(s: World, u: Fighter, enemies: Fighter[], index: Map<number, Fighter>) {
  if (u.kind === 'queen' || u.kind === 'scout' || u.hp <= 0) return
  if (u.foe !== undefined && (u.alert ?? 0) >= s.tick) return
  // Only idle troops and those on an ordinary move look for a fight. Assaults and recalls keep their orders.
  if (u.path.length ? u.action !== 'move' || !engages(s, u) : u.action !== 'hold') return
  // The courtyard is a siege, which the assault order already handles.
  const foe = nearestOf(
    u.position,
    enemies.filter((v) => v.hp > 0 && (inCourt(u.position) || !inCourt(v.position))),
    (v) => v.position,
    u.hidden ? ranks[u.kind].range : m.acquire,
  )
  if (foe) provoke(s, index, u.id, foe, false)
}
function nearestOf<T>(from: Point, list: T[], where: (v: T) => Point, reach: number) {
  let best: T | undefined,
    d = reach * reach
  for (const v of list) {
    const e = sq(where(v), from)
    if (e <= d) {
      best = v
      d = e
    }
  }
  return best
}
// Villagers are fair game. Raiders cut down workers in the fields, and idle
// troops pick off enemy harvesters within reach.
function hunt(s: World, damage: Map<number, number>, index: Map<number, Fighter>, raiders: Fighter[]) {
  const w = s.war
  const prey = s.workers.filter((v) => !v.aboard && v.job.type !== 'home')
  const gatherers = prey.filter((v) => v.job.type === 'gather')
  const strike = (u: Fighter, p: Point, key: number, ours: boolean) => {
    const rank = ranks[u.kind]
    u.target = { ...p }
    if (!close(u.position, p, rank.range)) {
      if (!u.moving) approach(s, u, false, p, rank.range * 0.9)
      return
    }
    u.attack = s.tick
    u.aim = { ...p }
    u.cool = rank.cooldown
    damage.set(key, (damage.get(key) ?? 0) + strength(s, u, ours))
    provoke(s, index, key, u, ours)
  }
  for (const u of raiders) {
    if (u.hp <= 0 || u.kind === 'queen' || u.target || u.cool) continue
    // Returning troops must actually disengage, including ranged escorts.
    if (!u.raid && u.mission === undefined && u.path.length) continue
    if (u.operation && (u.operation.objective.court !== undefined || u.operation.objective.kind !== 'raid'))
      continue
    const roaming = u.raid || u.mission !== undefined || (u.alert ?? 0) >= s.tick
    const v = nearestOf(
      u.position,
      u.operation ? gatherers : prey,
      (q) => q.position,
      roaming ? m.hunt : ranks[u.kind].range,
    )
    if (v) strike(u, v.position, -5000 - v.id, false)
  }
  const hands = s.captured || !w.town.hall ? [] : w.town.hands.flatMap((h, i) => (h.down ? [] : [{ h, i }]))
  if (!hands.length) return
  for (const u of w.army) {
    if (u.hp <= 0 || u.kind === 'scout' || u.target || u.cool || (u.action === 'move' && u.path.length))
      continue
    const rank = ranks[u.kind]
    const v = nearestOf(
      u.position,
      hands,
      (q) => q.h.position,
      u.moving ? rank.range : Math.max(rank.range, m.hunt),
    )
    if (v) strike(u, v.h.position, -6000 - v.i, true)
  }
}
function casualties(s: World, damage: Map<number, number>, uncredited: Set<number>) {
  const w = s.war
  for (const v of s.workers) {
    if (v.aboard) continue
    const loss = damage.get(-5000 - v.id)
    if (!loss) continue
    v.struck = s.tick
    v.hp = (v.hp ?? m.villagerHP) - loss
    if (v.hp > 0) continue
    v.hp = undefined
    v.aboard = -1
    v.job = { type: 'idle' }
    v.pending = []
    v.path = []
    v.cargo = undefined
    v.held = undefined
    v.destination = undefined
    s.escort = s.escort.filter((id) => id !== v.id)
    w.losses++
    w.events.push('villager')
  }
  for (const [i, h] of w.town.hands.entries()) {
    const loss = damage.get(-6000 - i)
    if (!loss || h.down) continue
    h.hp = (h.hp ?? m.villagerHP) - loss
    if (h.hp > 0) continue
    h.hp = undefined
    h.down = s.tick + m.handReturn * cfg.tick
    h.position = { ...harvesters[i % harvesters.length]!.from }
    h.path = []
    h.cargo = undefined
    h.wait = 0
    if (!uncredited.has(-6000 - i)) {
      w.defeated++
      w.events.push('hand')
    }
  }
}
// Villagers who were attacked swing tools at the raider, then go back to work.
function militia(s: World, damage: Map<number, number>, index: Map<number, Fighter>) {
  for (const v of s.workers) {
    if (v.foe === undefined) continue
    const foe = index.get(v.foe)
    if (
      v.aboard ||
      (v.alert ?? 0) < s.tick ||
      !foe || foe.hidden ||
      foe.hp <= 0 ||
      !close(foe.position, v.position, m.villagerLeash)
    ) {
      v.foe = undefined
      v.alert = undefined
      continue
    }
    const gap = Math.sqrt(sq(v.position, foe.position))
    if (gap > m.villagerRange) {
      const step = Math.min(gap - m.villagerRange * 0.9, m.villagerSpeed / cfg.tick) / gap
      const p = {
        x: v.position.x + (foe.position.x - v.position.x) * step,
        z: v.position.z + (foe.position.z - v.position.z) * step,
      }
      if (standable(s, v.position, p)) v.position = p
      continue
    }
    if (s.tick - (v.swing ?? -m.villagerCooldown) < m.villagerCooldown) continue
    v.swing = s.tick
    damage.set(foe.id, (damage.get(foe.id) ?? 0) + m.villagerDamage)
    // Each blow is a fresh call for help: neighbours and nearby troops join in.
    provoke(s, index, -5000 - v.id, foe, false)
  }
}
function recover(s: World) {
  if (s.tick % cfg.tick) return
  for (const v of s.workers)
    if (v.hp !== undefined && !v.aboard && s.tick - (v.struck ?? 0) > m.calm * cfg.tick) {
      v.hp += m.heal
      if (v.hp >= m.villagerHP) v.hp = undefined
    }
}

// Snapshot both shield lines before resolving any casualties this tick.
export function shieldLine(owner:number | undefined, army: Fighter[]) {
  const rule = house(owner).phalanx
  if (!rule) return
  const shields = army.filter(u => u.hp > 0 && (u.kind === 'guard' || u.kind === 'warden'))
  const protectedUnits = new Set<Fighter>()
  for(const u of shields){
    let nearby = 0
    for(const v of shields){
      if(u === v || !close(u.position,v.position,rule.radius)) continue
      if(++nearby === rule.neighbours){
        protectedUnits.add(u)
        break
      }
    }
  }
  return {protectedUnits,taken:rule.taken}
}

export function strength(s: State, u: Fighter, attacker: boolean, enemy?: Fighter, siege = false) {
  const w = s.war
  let amount: number = ranks[u.kind].damage
  const equipment = s.court
  if (attacker && !siege && enemy) {
    if (u.kind === 'archer' || u.kind === 'chariot') amount *= 1 + weaponBonus * equipment.archery
    if (u.kind === 'guard' || u.kind === 'berserker' || u.kind === 'warden')
      amount *= 1 + weaponBonus * equipment.melee
  }
  if (attacker) {
    if (has(s, 2) && ['guard', 'warden', 'berserker'].includes(u.kind)) amount *= dyn.bonus
    if (has(s, 3) && ['archer', 'chariot', 'seer'].includes(u.kind)) amount *= dyn.bonus
    if (has(s, 4) && magic(u.kind)) amount *= dyn.bonus
    if (siege && (u.kind === 'ram' || u.kind === 'catapult'))
      amount *= 1 + (s.realm.path.siege * dyn.bonus) / 5
    if (siege && u.kind === 'ram') amount *= dyn.ramBonus
    if (u.role === 2 && enemy?.kind === 'seer') amount *= 1.5
    if (u.kind === 'archer' && enemy?.kind === 'guard') amount *= 1.2
    if (u.kind !== 'scout' && s.court.studied.includes(u.kind)) amount *= rules.research
    if (u.kind === 'queen' && s.court.profile.style === 'warrior') amount *= rules.warrior
    if (s.court.active.rally > s.tick) amount *= rules.rally
    if (siege && u.kind === 'catapult') amount *= rules.siege
  }
  if (u.kind === 'seer' && enemy && !siege) {
    const escort = house(attacker ? s.realm.setup.faction : s.realm.setup.rival).escort
    if (
      escort &&
      (attacker ? w.army : w.guards).some(
        (v) =>
          v.hp > 0 &&
          (v.kind === 'guard' || v.kind === 'berserker') &&
          close(v.position, u.position, escort.radius),
      )
    )
      amount *= escort.multiplier
  }
  if (attacker && u.myth) amount *= 2
  if (attacker && s.realm.setup.patron === 2) amount *= 1.1
  if (attacker && s.verdict === 'recruit') amount *= 1.25
  if (!attacker && u.kind !== 'scout' && w.town.studied.includes(u.kind)) amount *= rules.research
  if (enemy?.kind === 'warden' && magic(u.kind)) amount *= dyn.magicResist
  if ((u.hex ?? 0) > s.tick) amount *= dyn.hex
  return Math.round(amount)
}

// Bodies do not overlap. Each pair closer than a shoulder's width eases
// apart, but never onto water, into a building or out of the courtyard.
function standable(s: World, from: Point, p: Point) {
  if (inCourt(from)) return inCourt(p)
  if (homeTerritory(p)) return homeTerritory(from) && landing(p, s.sites).miss < 0.3
  return passable(cell(p))
}
function spread(s: World, group: Fighter[]) {
  for (const [i, a] of group.entries()) {
    if (a.kind === 'queen' || a.hp <= 0) continue
    for (const v of group) {
      if (a === v || v.hp <= 0) continue
      const x = a.position.x - v.position.x,
        z = a.position.z - v.position.z
      if (Math.abs(x) >= b.gap || Math.abs(z) >= b.gap) continue
      const dist = x * x + z * z
      if (dist >= b.gap * b.gap) continue
      const d = Math.sqrt(dist)
      const dx = d ? x / d : i % 2 ? 1 : -1
      const dz = d ? z / d : 0.25
      if (a.sidestep || v.sidestep) continue
      const n = Math.min((b.gap - d) * 0.46, b.yieldSpeed / cfg.tick)
      const p = { x: a.position.x + n * dx, z: a.position.z + n * dz }
      if (standable(s, a.position, p)) a.position = p
    }
  }
}
function combat(s: World, trace?: MatchTrace) {
  const w = s.war
  w.yrsa.position = { ...s.position }
  if (w.town.hall > 0 && w.hildaReturn > 0 && !--w.hildaReturn) {
    w.hilda.hp = ranks.queen.hp
    w.events.push('queenBack')
  }
  if (w.crown) {
    const c = w.crown
    const thief = w.guards.find((u) => u.id === c.carrier && u.hp)
    if (thief) Object.assign(c, thief.position)
    else if (c.carrier !== undefined) c.carrier = undefined
    if (!thief && [...w.army, ...s.workers.filter((v) => !v.aboard)].some((u) => close(u.position, c, 3)))
      w.crown = undefined
    else if (!thief) c.carrier = w.guards.find((u) => u.hp && close(u.position, c, 3))?.id
  }
  if (w.yrsaReturn > 0 && !w.crown && !--w.yrsaReturn) w.yrsa.hp = ranks.queen.hp
  const allies = s.aboard ? [...w.army] : [w.yrsa, ...w.army],
    rivals = [w.hilda, ...w.guards]
  const damage = new Map<number, number>()
  const friends = s.realm.towns.flatMap((t) => (t.ally ? t.army : []))
  const hostileArmy = s.realm.towns.flatMap((t) => (t.ally ? [] : t.army))
  const index = new Map<number, Fighter>()
  for (const u of [...allies, ...rivals, ...friends, ...hostileArmy]) index.set(u.id, u)
  recover(s)
  screens(s)
  const visibleAllies = allies.filter((v) => !v.hidden),
    visibleRivals = rivals.filter((v) => !v.hidden)
  for (const u of allies) faceOff(s, u, visibleRivals, true, damage, index, trace)
  for (const u of rivals)
    if (u.operation?.objective.court === undefined) faceOff(s, u, visibleAllies, false, damage, index, trace)
  const uncredited = new Set<number>()
  frontier(s, damage, (u, enemies) => faceOff(s, u, enemies, false, damage, index, trace), uncredited, trace)
  hunt(s, damage, index, [...rivals, ...hostileArmy])
  militia(s, damage, index)
  if (s.tick % cfg.tick === 0) {
    const defenders = [
        ...allies,
        ...friends,
        ...s.realm.towns.flatMap((t, i) => (side(s, i) === 'independent' ? t.army : [])),
      ].filter((v) => v.hp > 0),
      invaders = [...rivals, ...hostileArmy].filter((v) => v.hp > 0)
    const fire = (from: Point, level: number, hostile: boolean, tower = false) => {
      if (hostile && s.court.active.frost > s.tick) return false
      const to = nearestOf(
        from,
        (hostile ? defenders : invaders).filter((v) => !v.hidden),
        (v) => v.position,
        campaign.range + level,
      )
      if (!to) return false
      if (hostile && s.realm.setup.mode === 1 && !allies.includes(to)) uncredited.add(to.id)
      const court = house(hostile ? s.realm.setup.rival : s.realm.setup.faction).cavalcade
      const blessed = tower && court && (hostile ? w.town.sites : s.sites).some(v =>
        v.kind === 'sanctum' && complete(v) && close(v, from, court.radius))
      damage.set(to.id, (damage.get(to.id) ?? 0) + Math.round(campaign.arrow * level * (blessed ? court.bonus : 1)))
      if (tower && level >= 3) to.burning = s.tick + campaign.burnSeconds * cfg.tick
      w.shots.push({
        tier: tower ? level : 1,
        from: { x: from.x, z: from.z },
        to: { ...to.position },
        tick: s.tick,
        enemy: hostile,
      })
      return true
    }
    for (const work of s.realm.works) if (work.arrows && work.kind === 'wall') fire(work, 1, false, true)
    // An injured hall mans the battlements even at level one. Double the volley at half health.
    const defendHall = (at: Point, level: number, hostile: boolean, hp: number, max: number) => {
      const power = hp < max ? level : level - 1
      if (power > 0) fire(at, power, hostile)
      if (hp <= max * rules.lastStand) fire(at, level, hostile)
    }
    defendHall(meadow.hall, s.hallLevel, false, w.homeHP, rules.homeHP)
    if (s.captured) {
      if (s.northLevel >= 2) fire(b.keep, s.northLevel - 1, false)
    } else if (w.town.hall) defendHall(b.keep, w.town.level, true, w.town.hall, b.hallHP)
    for (const v of targets(w.town)) if (v.kind === 'tower' && complete(v)) fire(v, v.level ?? 1, true, true)
    for (const v of s.realm.ships) {
      const n = v.army.filter((a) => a.kind === 'archer').length + (v.kind === warship ? c.warshipArrows : 0)
      const shot = n > 0 && fire(v, n, false)
      // A warship with nobody to shoot bombards the nearest hostile building on the shore.
      if (n && !shot && v.kind === warship && !s.captured && w.town.hall > 0) {
        const near = targets(w.town).find((a) => close(a, v, campaign.range + n))
        if (near) {
          trace?.hit(-1000 - near.id, { id: v.id, kind: 'warship' }, campaign.arrow * n)
          damage.set(-1000 - near.id, (damage.get(-1000 - near.id) ?? 0) + campaign.arrow * n)
          w.shots.push({
            tier: 1,
            from: { x: v.x, z: v.z },
            to: { x: near.x, z: near.z },
            tick: s.tick,
            enemy: false,
          })
        }
      }
      for (const u of invaders)
        if (u.hp && close(u.position, v, ranks[u.kind].range + 2)) {
          v.hp -= ranks[u.kind].damage
          if (shinobi(s, u, true)) u.attack = s.tick
        }
      for (const a of targets(w.town)) if (a.kind === 'tower' && close(a, v, c.radius)) v.hp -= campaign.arrow
      if (v.hp <= 0) {
        if (v.queen) {
          s.aboard = undefined
          w.yrsa.hp = 0
          w.yrsaReturn = b.queenReturn * cfg.tick
          s.position = { ...cfg.spawn }
          w.yrsa.position = { ...s.position }
          w.events.push('queenFalls')
        }
        w.losses += v.army.length + v.crew.length
        for (const id of v.crew) s.workers[id]!.aboard = -1
      }
    }
    s.realm.ships = s.realm.ships.filter((v) => v.hp > 0)
    for (const v of s.sites)
      if (complete(v)) {
        if (v.kind === 'tower' || v.kind === 'hall') fire(v, v.level ?? 1, false, true)
        if (v.kind === 'outpost' && (v.level ?? 1) > 1) fire(v, v.level! - 1, false)
      }
  }
  w.shots = w.shots.filter((v) => s.tick - v.tick < cfg.tick / 2)
  if (
    w.town.hall <= 0 &&
    w.refuge < 0 &&
    !w.guards.length &&
    !friends.length &&
    !hostileArmy.length &&
    !allies.some((u) => u.burning && u.burning >= s.tick)
  ) {
    for (const u of allies)
      if (u.hp > 0 && s.tick % cfg.tick === 0) u.hp = Math.min(ranks[u.kind].hp, u.hp + b.recovery)
    spread(s, allies)
    return
  }
  casualties(s, damage, uncredited)
  const group = [...allies, ...rivals, ...friends, ...hostileArmy]
  spread(s, group)

  const {faction: homeCourt,rival: awayCourt}=s.realm.setup
  const homeLine=house(homeCourt).phalanx && shieldLine(homeCourt,allies.concat(friends))
  const awayLine=house(awayCourt).phalanx && shieldLine(awayCourt,rivals.concat(hostileArmy))
  // Resolve a whole tick together, so iteration order cannot prevent a reply.
  for (const u of group) {
    let loss = damage.get(u.id)
    if (u.hp && u.burning && s.tick <= u.burning && s.tick % cfg.tick === 0)
      loss = (loss ?? 0) + campaign.burnDamage
    const line=homeLine?.protectedUnits.has(u)?homeLine:awayLine?.protectedUnits.has(u)?awayLine:undefined
    if(loss && line) loss=Math.ceil(loss*line.taken)
    if(loss && u.kind==='berserker'){
      const owner=allies.includes(u)||friends.includes(u)?s.realm.setup.faction:s.realm.setup.rival
      loss=elephantLoss(loss,owner)
    }
    if (loss && s.realm.path.shield > s.tick && allies.includes(u)) loss = Math.ceil(loss * dyn.ward)
    if (loss && s.court.armour && allies.includes(u)) {
      // Carry fractional mitigation forward so small hits also benefit from armour.
      const saved = loss * s.court.armour + (u.armourRemainder ?? 0)
      u.armourRemainder = saved % campaign.armourDivisor
      loss -= Math.floor(saved / campaign.armourDivisor)
    }
    if (
      loss &&
      u !== w.yrsa &&
      allies.includes(u) &&
      !s.aboard &&
      w.yrsa.hp &&
      close(u.position, s.position, 6)
    )
      loss = Math.ceil(loss * 0.85)
    if (!loss) {
      if (u.hp > 0 && s.tick - u.struck > b.recovery * cfg.tick && s.tick % cfg.tick === 0)
        u.hp = Math.min(ranks[u.kind].hp, u.hp + b.recovery)
      continue
    }
    u.struck = s.tick
    u.hp = Math.max(0, u.hp - loss)
    if (u.hp) continue
    u.target = undefined
    u.burning = undefined
    if (u === w.hilda) {
      w.hildaReturn = b.queenReturn * cfg.tick
      w.events.push('fallen')
    } else if (u === w.yrsa) {
      w.yrsa.board = undefined
      w.crown = { ...s.position }
      w.yrsaReturn = b.queenReturn * cfg.tick
      s.path = []
      s.waypoints = []
      s.escort = []
      s.position = { ...cfg.spawn }
      w.yrsa.position = { ...s.position }
      w.events.push('queenFalls')
    }
  }
  for (const town of s.realm.towns) {
    if (!town.ally) w.defeated += town.army.reduce((n, u) => n + Number(!u.hp && !uncredited.has(u.id)), 0)
    if (!town.hp) town.army = []
    else town.army = town.army.filter((u) => u.hp)
  }
  const before = w.army.length
  w.army = w.army.filter((u) => u.hp)
  w.losses += before - w.army.length
  if (before && !w.army.length) w.events.push('routed')
  const fallen = w.guards.reduce((n, u) => n + Number(!u.hp && !uncredited.has(u.id)), 0)
  w.guards = w.guards.filter((u) => u.hp)
  w.defeated += fallen
  s.court.profile.renown += fallen * prizes.guard
  // All armies share the same breach limit, including troops from frontier outposts.
  if (s.tick % cfg.tick === 0) w.hallDamage = 0
  if (damage.has(rules.homeId)) {
    const limit = rules.hallDamagePerSecond[s.hallLevel - 1]!
    const loss = Math.min(damage.get(rules.homeId)!, Math.max(0, limit - w.hallDamage))
    w.hallDamage += loss
    trace?.resolve(
      rules.homeId,
      { ...meadow.hall, side: 'ours', id: rules.homeId, kind: 'capital' },
      w.homeHP,
      Math.max(0, w.homeHP - loss),
      rules.homeHP,
    )
    w.homeHP = Math.max(0, w.homeHP - loss)
    if (!w.homeHP) {
      w.events.push('defeat')
      return
    }
  }
  for (const v of s.sites) {
    const loss = damage.get(-2000 - v.id)
    if (loss) {
      if (trace) recordSite(trace, v, 'ours', -2000 - v.id, loss)
      v.loss = (v.loss ?? 0) + loss
      if (v.loss >= durability(v)) {
        demolish(s, v.id, true)
        w.events.push('building')
      }
    }
  }
  if (!w.town.hall) return
  for (const v of targets(w.town)) {
    const loss = damage.get(-1000 - v.id)
    if (!loss) continue
    w.town.rebuildAfter = s.tick + c.frontier.rebuildDelay * cfg.tick
    if (trace) recordSite(trace, v, 'theirs', -1000 - v.id, loss)
    v.loss = (v.loss ?? 0) + loss
    if (v.loss >= durability(v)) {
      if (!uncredited.has(-1000 - v.id)) w.razed++
      w.town.sites = w.town.sites.filter((q) => q !== v)
      w.town.perimeter = w.town.perimeter.filter((q) => q !== v)
    }
  }
  const atDoor = (u: Fighter) =>
    u.hp &&
    u.raid &&
    close(u.position, b.door, 2) &&
    (!u.operation || (u.operation.objective.court === 'main' && u.operation.objective.kind === 'invasion'))
  const ours =
    w.army.some((u) => u.action === 'attack' && close(u.position, b.door, 2)) || friends.some(atDoor)
  const independent = s.realm.towns.some((t, i) => side(s, i) === 'independent' && t.army.some(atDoor))
  const holding = !targets(w.town).length && ours !== independent
  const occupier = ours ? 'player' : 'independent'
  w.occupation = holding ? (w.occupier && w.occupier !== occupier ? 0 : w.occupation) + 1 : 0
  w.occupier = holding ? occupier : undefined
  if (!holding) w.town.hall = b.hallHP
  if (holding) {
    w.lastHit = s.tick
    w.town.hall = Math.max(0, Math.ceil(b.hallHP * (1 - w.occupation / (campaign.hold * cfg.tick))))
    if (!w.town.hall) {
      if (ours) {
        s.northLevel = w.town.level
        w.defeatedAt = s.tick
        s.captured = true
        s.court.profile.renown += prizes.hall
      }

      w.town.sites = []
      w.aggressive = false
      if (s.realm.towns.every((t) => t.ally || !t.hp)) w.events.push('victory')
      w.guards = []
      w.wave = undefined
      w.hildaReturn = 0
      w.town.training = 0
      w.hilda.hp = 0
      for (const u of w.army) if (u.action === 'attack') nextManoeuvre(s, u)
    }
  }
}
export function registerCamps(s: World) {
  const w = s.war
  for (const site of s.sites) {
    if (!recruits[site.kind] || !complete(site)) continue
    if (!w.camp.some((c) => c.site === site.id)) w.camp.push({ site: site.id, queue: [], time: 0 })
  }
}
function recordSite(trace: MatchTrace, v: Site, side: 'ours' | 'theirs', key: number, loss: number) {
  const hp = durability(v)
  const before = hp - (v.loss ?? 0)
  trace.resolve(key, { id: v.id, kind: v.kind, x: v.x, z: v.z, side }, before, Math.max(0, before - loss), hp)
}
export function battleTick(s: World, commands: MilitaryOrder[], trace?: MatchTrace) {
  const w = s.war
  registerCamps(s)
  for (const cmd of commands) militaryCommand(s, cmd)
  riders(s)
  explore(s)
  for (const c of w.camp)
    spawn(
      s,
      c,
      s.sites.find((v) => v.id === c.site)!,
    )
  if (w.town.hall > 0) {
    grow(w.town, s)
    treasury(s)
    defend(s)
    raids(s)
    settle(s)
  }
  if (s.captured && s.verdict && !s.resolved) {
    s.resolved = true
    if (s.verdict === 'tribute')
      for (const k of resources) {
        s.stock[k] += w.town.stock[k]
        w.town.stock[k] = 0
      }
    if (s.verdict === 'escape') w.refuge = s.forts.findIndex((f) => f.rival)
  }
  if (w.refuge >= 0) {
    if (!s.forts[w.refuge]!.rival) w.refuge = -1
    else if (++w.exile >= campaign.returnDelay * cfg.tick && w.guards.length < 3) {
      w.exile = 0
      w.returned = true
      const p = landing(posts[w.refuge]!, s.sites).target
      for (const kind of defences.slice(0, 3)) {
        if (resources.some((k) => rankCost(kind,house(s.realm.setup.rival).siegeDiscount)[k] > w.town.stock[k])) continue
        pay(w.town.stock, kind,house(s.realm.setup.rival).siegeDiscount)
        const u = fighter(kind, w.next++, p)
        u.raid = true
        u.path = route(p, meadow.drop, s.sites)
        w.guards.push(u)
      }
    }
  }
  combat(s, trace)
}
