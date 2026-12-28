import {carrying,escortTarget,orderCrown,survivingHall,type CrownOrder,type Owner} from './crowns'
import { intelligence as intel } from '../data/modes'
import {fresh,homeAlarm,opportunity} from './operations'
import {flight,flying} from '../data/flight'
import {airTransfer,flightPoint} from './airlift'
import {change,freight} from './accounts'
import {purchase,sell} from './resources'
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
import { exposed, handKey, isHand, isFighterFocus, resolveHands, visibleHand, visibleOpponent, visibleOpponents } from './courtCombat'
import { traceWall, type MatchTrace } from './trace'
import { enqueue, ready, removeTask } from './production'
import { deploy, fooled, screens, ruse, shinobi } from './shinobi'
import { house,allows } from '../data/dynasty'
import {elephantLoss} from '../data/dynasty'
import {rankCost} from '../data/battle'
import { has, magic, faction, mana, spellHit } from './dynasty'
import { dynasty as dyn } from '../data/dynasty'
import { balanceBoats, fisher, fortifyRival, frontier, warship, settle, type Work } from './realm'
import { campaignRules as c } from '../data/saga'
import { campaign, weaponBonus, elite } from '../data/expansion'
import { rideFrontier } from './scouting'
import { posts } from '../data/realm'
import { targets } from './rival'
import { prizes, recruits, requires, rites, rules } from '../data/expansion'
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
import { enterWatch } from './watch'
import { filePosition, formationWidth, lanes, marchSpeed, regroup, riding, travelSpeed, type FilePosition } from './march'
import { nearest, clearings, sq, openLine, journey, passable, cell, seek } from './terrain'
import { rivalTown, grow, rivalSpace, grainHand } from './rival'

type Rank = Unit | 'queen'
type Manoeuvre = { file?: FilePosition; action: 'move' | 'return' | 'attack'; target: Point; focus?: number }
export type Fighter = {
  passengers?: Fighter[]
  file?: FilePosition
  station?: Point
  tower?: number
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
  snatch?:Owner
  // The ship this unit is walking to board.
  board?: number
  // A raider's usual sentry post, while it musters elsewhere for a wave.
  post?: Point
}
export type MilitaryOrder =
  | CrownOrder
  | { type: 'enlist'; site: number; kind: Troop }
  | { type: 'withdraw'; site: number; index?: number }
  | { type: 'march'; append?: boolean; ids: number[]; target: Point }
  | { type: 'assault'; append?: boolean; ids: number[]; focus?: number }
  | { type: 'recall'; append?: boolean; ids: number[] }
  | { type: 'embarkAir'; ids:number[] } | { type: 'landAir'; ids:number[] }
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
export function skirmish() {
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
    town: rivalTown(),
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
    scoutHall:undefined as number|undefined,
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
  if (camp.queue.length + s.realm.recruits.filter(j=>j.camp===site).length >= b.queue) return 'busy'
  if (population(s) + weight(kind) > beds(s)) return 'limit'
  return resources.find((k) => s.stock[k] < rankCost(kind,faction(s).siegeDiscount)[k])
}
function refundUnit(stock: Stock, kind: Troop, discount=0) {
  for (const k of resources) change(stock,k,rankCost(kind,discount)[k],'refund:'+kind)
}
function trainingRate(kind:Troop,site:Site){
  return Math.min(ranks[kind].seconds/minimumTraining,1+((site.level??1)-1)*rules.production)
}
function spawn(s: World, camp: Barracks, site: Site) {
  const kind = camp.queue[0]
  if (!kind || !ready(s, camp.site, 'troop')) return
  camp.time += trainingRate(kind,site)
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
  a.path = flying(kind)?[flightPoint(dest)]:route(a.position, dest, s.sites)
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
export function scoutInService(s: World) {
  const has = (u: Fighter):boolean => u.kind==='scout' || !!u.passengers?.some(has)
  return s.war.army.some(has) || s.realm.ships.some(v=>v.army.some(has)) || s.sites.some(v=>v.garrison?.some(has))
}
export function scoutError(s: World) {
  if (
    (s.war.scouting ?? 0) > 0 ||
    (s.contest && survivingHall(s)===undefined) ||
    scoutInService(s)
  )
    return 'busy'
  if (population(s) + 1 > beds(s)) return 'limit'
  return resources.find((k) => s.stock[k] < ranks.scout.cost[k])
}
function riders(s: World) {
  const w = s.war
  if(!w.scouting)return
  let hall=w.scoutHall??0
  if(s.contest && ((!hall&&!w.homeHP)||(hall>0&&!s.sites.some(v=>v.id===hall)))){
    const replacement=survivingHall(s)
    if(replacement===undefined)return
    removeTask(s,hall,'scout')
    hall=w.scoutHall=replacement
    enqueue(s,hall,'scout')
  }
  if (!ready(s,hall,'scout') || --w.scouting) return
  removeTask(s,hall,'scout')
  w.scoutHall=undefined
  const door=hall===-1?b.door:hall>0?s.sites.find(v=>v.id===hall)!:meadow.drop
  const p = landing({ x: door.x + 1, z: door.z }, s.sites).target
  const u = fighter('scout', w.next++, p)
  const rally = s.rallies[hall]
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
    for (const t of s.realm.towns)
      if (!t.ally && t.hp && s.chart[cell(t)] === 255) keeps.push(t)
    const avoid = (p: Point) => keeps.some((k) => close(k, p, m.scoutBerth))
    // After capture search unexplored settlement ground first. No hidden town coordinates.
    const frontier = s.captured ? new Set(clearings.map(p => cell(p))) : undefined
    const goal = (frontier && seek(u.position, i => !s.memory[i] && frontier.has(i), avoid)) ??
      seek(u.position, i => !s.memory[i], avoid)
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
  // March and Snatch can arrive before the same tick. The later one
  // must replace the earlier one, just like Halt and Recall.
  if (cmd.type === 'snatch') return orderCrown(s, cmd)
  if(cmd.type==='embarkAir'||cmd.type==='landAir')return airTransfer(s,cmd.ids,cmd.type==='landAir')
  if(cmd.type==='decoy'){
    const agent=s.war.army.find(u=>cmd.ids.includes(u.id)&&shinobi(s,u))
    if(agent)deploy(s,agent,false)
    return
  }
  const war = s.war
  if (cmd.type === 'scout') {
    if (scoutError(s)) return
    if (!purchase(s.stock,ranks.scout.cost,'train:scout')) return
    if(s.contest)war.scoutHall=survivingHall(s)
    enqueue(s,war.scoutHall??0,'scout')
    war.scouting = ranks.scout.seconds * cfg.tick
    return
  }
  if (cmd.type === 'enlist' || cmd.type === 'withdraw') {
    const c = war.camp.find((v) => v.site === cmd.site)
    if (!c) return
    if (cmd.type === 'enlist') {
      if (trainError(s, cmd.site, cmd.kind)) return
      if (!purchase(s.stock,rankCost(cmd.kind,faction(s).siegeDiscount),'train:'+cmd.kind)) return
      change(s.realm.path,'aether',-(mana(cmd.kind)),'unit')
      c.queue.push(cmd.kind)
      enqueue(s, c.site, 'troop')
    } else {
      const index = cmd.index ?? c.queue.length - 1
      if (!Number.isInteger(index) || index < 0 || index >= c.queue.length) return
      const k = c.queue.splice(index, 1)[0]
      if (k) {
        refundUnit(s.stock,k,faction(s).siegeDiscount)
        change(s.realm.path,'aether',Math.min(dyn.limit, s.realm.path.aether + mana(k))-s.realm.path.aether,'refund')
      }
      removeTask(s, c.site, 'troop', index)
      if (!index) c.time = 0
    }
    return
  }
  if (cmd.type === 'explore') {
    for (const u of war.army)
      if (u.kind === 'scout' && cmd.ids.includes(u.id) && !carrying(s,u.id)) {
        u.snatch=undefined
        u.explore = !u.explore
        u.pending = []
        if (!u.explore) nextManoeuvre(s, u)
      }
    return
  }
  if (cmd.type === 'march' && !valid(cmd.target)) return
  const worker = cmd.type === 'assault' ? visibleHand(s, cmd.focus) : undefined
  const foe = cmd.type === 'assault' ? visibleOpponent(s, cmd.focus) : undefined
  if (cmd.type === 'assault' && ((isHand(cmd.focus) && !worker) || (isFighterFocus(cmd.focus) && !foe))) return
  const chosen = new Set(cmd.ids)
  const group = war.army.filter((u) => chosen.has(u.id))
  // Two slots that snap to the same ground cell would stack their troops. Skip to the next free slot.
  const assigned: Point[] = []
  let slot = 0
  for (const [i, a] of group.entries()) {
    a.patrol = undefined
    a.explore = undefined
    a.snatch=undefined
    a.board = undefined
    a.station = undefined
    a.tower = undefined
    if (cmd.type === 'halt') {
      a.pending = []
      nextManoeuvre(s, a)
      continue
    }
    const movementOnly =
      (!!(worker || foe) && (a.kind === 'airlift' || a.kind === 'bomber')) ||
      (!!worker && a.kind === 'scout') ||
      (!!foe && flying(foe.kind) && ranks[a.kind].range <= 2)
    const action = cmd.type === 'assault' && !movementOnly ? 'attack' : cmd.type === 'recall' ? 'return' : 'move'
    const goal = cmd.type === 'march' ? cmd.target : worker?.position ?? foe?.position ?? b.homeRally
    const cols = Math.min(group.length, s.realm.formation ? c.formations[s.realm.formation]! : formationWidth(group.length))
    const gap = homeTerritory(goal) ? b.spacing : region.unit
    const place = (k: number) => ({
      x: goal.x + Math.round((k % cols) - (cols - 1) / 2) * gap,
      z: goal.z + rank(Math.floor(k / cols)) * gap,
    })
    let target = place(slot)
    if(action!=='attack'&&flying(a.kind)){slot++}
    else if (action !== 'attack') {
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
      const flank = !homeTerritory(a.position) && a.position.z < b.gate.z
      target =
        worker?.position ??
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
    a.pending.push({ action, target, file: filePosition(s, group, i, cols), focus: cmd.type === 'assault' && !movementOnly ? cmd.focus : undefined })
    if (!append) nextManoeuvre(s, a)
  }
}
function nextManoeuvre(s: World, a: Fighter) {
  a.file = undefined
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
    if (job.action === 'attack') {
      if (isHand(job.focus)) {
        if (!visibleHand(s, job.focus)) continue
      } else if (isFighterFocus(job.focus)) {
        if (!visibleOpponent(s, job.focus)) continue
      } else if (!s.war.town.hall) continue
    }
    a.action = job.action
    a.focus = job.focus
    a.file = job.file
    if (isHand(job.focus) || isFighterFocus(job.focus)) break
    if(flying(a.kind)){
      a.path=[flightPoint(job.action==='attack' && job.focus===undefined?b.door:job.target)]
      break
    }
    if (job.action === 'attack' && (inCourt(a.position) || inVillage(a.position))) break
    a.path = route(a.position, landing(job.target, s.sites).target, s.sites,a.kind==='guard' && !!house(s.realm.setup.faction).tides)
    if (a.path.length) {
      lanes(s, a)
      break
    }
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
function mobilising(s: World) {
  const w = s.war
  return w.difficulty === 2 && w.contact && w.town.era === 3 &&
    resources.every(k => w.town.stock[k] >= b.surplus[k])
}
export function armyCap(s: World) {
  const d = s.war.difficulty
  if (!d || (s.lesson && s.realm.setup.tutorial === 3)) return b.guardLimit
  const minutes = s.tick / (60 * cfg.tick)
  if(d===3&&s.war.town.era>=2)
    return Math.min(warlord.campaignPush.cap,Math.floor(warlord.armyBase[d]!+warlord.campaignPush.growth*minutes))
  return Math.min(mobilising(s) ? b.surplusArmy : warlord.armyMax[d]!, Math.floor(warlord.armyBase[d]! + warlord.armyGrowth[d]! * minutes))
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
  if(t.trainingSite!==undefined && !t.sites.some(v=>v.id===t.trainingSite && complete(v))){
    war.recruit=undefined
    t.trainingSite=undefined
    t.training=0
  }
  const hall = t.sites.find((v) => v.kind === 'barracks' && complete(v))
  // Leave places for Banner specialists without disbanding the opening guard.
  const ai = house(s.realm.setup.rival).ai
  const reserve = ai.priorities.length && !t.era ? warlord.keep : 0
  const fighters = war.guards.filter(g => g.kind !== 'scout').length
  if (!war.recruit && (!hall || fighters >= armyCap(s) - reserve)) return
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
      fighters >= armyCap(s) - 1) return
  const choice = preferred === 'solar' && (!available('sanctum') || t.aether < mana('solar'))
    ? 'guard' : preferred === 'archer' && !available('range') ? 'guard' : preferred
  const breacher = t.era >= 2 && available('workshop') && (war.report?.objective.kind === 'siege' ||
    (s.realm.setup.battle==='strategic' && [war.report,...Object.values(war.reports??{})].some(r=>fresh(s,r)&&r.intel.fortified))) &&
    !war.guards.some(g=>engine(g))
  // Hard courts spend surplus on a ranged escort and a few workshop units.
  const push=warlord.campaignPush
  const hard=war.difficulty===3&&t.era>=2
  const engines=war.guards.filter(g=>engine(g)).length
  const reinforce = hard || mobilising(s)
  const support=reinforce&&fighters>=warlord.keep&&available('workshop')&&engines<push.engines&&
    rivalSpace(s)>=weight('catapult')&&resources.every(k=>t.stock[k]>=ranks.catapult.cost[k])
    ? 'catapult':reinforce&&available('range')&&war.guards.filter(g=>g.kind==='archer').length<fighters*push.ranged&&
      resources.every(k=>t.stock[k]>=ranks.archer.cost[k])?'archer':undefined
  // The airfield can add one escort and one siege flyer to a developed
  // rival army. Pay normal prices and leave the opening roster unchanged.
  const air = war.difficulty >= warlord.aviationDifficulty && t.era>=2 && available('hangar') && fighters>=warlord.keep
    ? (['airbow','bomber'] as const).find(k=>allows(house(s.realm.setup.rival),k) &&
      t.era>=requires[k]! && !war.guards.some(g=>g.kind===k) &&
      rivalSpace(s)>=weight(k) && resources.every(r=>t.stock[r]>=ranks[k].cost[r]))
    : undefined
  const desired =
    war.recruit ?? air ?? support ?? (breacher ? 'ram' : undefined) ??
    (t.era && seen.filter((a) => magic(a.kind)).length >= dyn.aiBudget
      ? 'warden'
      : t.era && seen.some((a) => a.kind === 'ram' || a.kind === 'catapult')
        ? 'seer'
        : choice ?? roster[war.reinforcements % roster.length]!)
  const court=house(s.realm.setup.rival)
  const producer=(kind:Troop)=>t.sites.find(v=>complete(v) && (kind===court.trade?.unit?v.kind==='barracks':recruits[v.kind]?.includes(kind)))
  const kind = war.recruit ?? ((requires[desired]??0)>t.era || !allows(court,desired) ||
    !producer(desired) || t.aether<mana(desired) ? 'guard':desired)
  // An old save can have a paid aircraft half-built at a Workshop. Only
  // this paid job may finish there, and it keeps its original workplace.
  const paidFlight = war.recruit && flying(kind)
    ? t.sites.find(v=>v.id===t.trainingSite && (v.kind==='workshop' || v.kind==='hangar') && complete(v))
    : undefined
  const camp=paidFlight ?? producer(kind)
  if(!camp || t.project?.site===camp.id) return
  const mounted=kind===court.trade?.unit
  if (!war.recruit) {
    if (rivalSpace(s)<weight(kind)) return
    if(war.difficulty===3&&!war.hireReady&&t.hands.some((h,i)=>h.down&&grainHand(t,i))&&
      t.stock.grain<economy.recruit+(mounted?c.specialCost.grain:rankCost(kind,court.siegeDiscount).grain))return
    if(mounted){
      if(t.stock.grain<c.specialCost.grain) return
      if(t.gold<c.specialCost.gold){
        if(!(s.tick%cfg.tick)) sell(t.stock,t,'timber')
        return
      }
      change(t,'gold',-(c.specialCost.gold),'special')
      change(t.stock,'grain',-(c.specialCost.grain),'special')
    } else if(!purchase(t.stock,rankCost(kind,court.siegeDiscount),'train:'+kind)) return
    change(t,'aether',-(mana(kind)),'unit')
    war.recruit=kind
    t.trainingSite=camp.id
  }
  t.training+=mounted?1:trainingRate(kind,camp)
  if (t.training >= (mounted?c.musterSeconds:ranks[kind].seconds) * cfg.tick) {
    const u = fighter(kind, war.next++, b.rivalSpawn)
    if (kind === 'chariot') u.role = 2
    u.home = sentrySpots.find((p) => war.guards.every((g) => sq(g.post ?? g.home, p) > 0)) ?? quarters(s)
    if(flying(kind))u.path=[flightPoint(u.home)]
    war.guards.push(u)
    war.recruit = undefined
    t.trainingSite=undefined
    war.reinforcements++
    t.training = 0
    const funded = t.era === 3 && resources.every((k) => t.stock[k] >= b.reserveStock[k])
    const delay = mobilising(s) ? b.surplusDelay : funded ? b.fundedDelay[war.difficulty]! : b.defenceDelay
    // Skip only the AI's deliberation delay. Every order still needs a free producer and full training.
    t.rest = hard ? 0 : cfg.tick * (war.contact ? delay : b.recruitDelay)
  }
}
// Both hall jobs reserve their payment before training begins.
function treasury(s: World) {
  const w = s.war,
    t = w.town,
    d = w.difficulty
  // Finish paid orders even when the player switches to Peaceful mid-queue.
  if(t.scoutReady){
    if(t.scoutReady<=s.tick){
      t.scoutReady=0
      w.guards.push(fighter('scout',w.next++,b.rivalSpawn))
    }
    return
  }
  if(w.hireReady){
    if(w.hireReady<=s.tick){
      const index=t.replacement??t.hands.length
      const h=harvesters[index%harvesters.length]!
      t.hands[index]={position:{...h.from},path:[],wait:0}
      if(index===t.builderIndex){
        const site=t.sites.at(-1)
        if(site&&!complete(site))t.hands[index]!.path=route(h.from,nearest({x:site.x,z:site.z+2}),s.sites)
      }
      w.hireReady=0
      t.replacement=undefined
    }
    return
  }
  if (t.project?.hall || s.tick%cfg.tick || rivalSpace(s)<1) return
  const farmer=d===3?t.hands.findIndex((h,i)=>h.down&&grainHand(t,i)):-1
  const lost=farmer>=0?farmer:t.hands.findIndex(h=>h.down)
  if(lost>=0){
    if(purchase(t.stock,{grain:economy.recruit},'worker')){
      t.replacement=lost
      w.hireReady=s.tick+economy.training*cfg.tick
    }
    return
  }
  if(!d&&!s.contest) return
  // A court that cannot muster before Banner still needs its first scout.
  // Once it has made contact, keep the rite affordable before replacing it.
  const strategic = s.realm.setup.battle === 'strategic'
  const first = house(s.realm.setup.rival).ai.firstRaid
  const fundOpening = strategic && d === 3 && w.contact && !w.waveCount && !t.era &&
    !t.ceremony && first && (requires[first] ?? 0) > t.era
  const reserve = fundOpening ? rites[t.era]!.cost.grain : 0
  if((t.era || s.contest || strategic) && !w.guards.some(g=>g.kind==='scout') &&
      t.stock.grain >= reserve + ranks.scout.cost.grain &&
      purchase(t.stock,ranks.scout.cost,'train:scout')){
    t.scoutReady=s.tick+ranks.scout.seconds*cfg.tick
    return
  }
  if(!d)return
  if(t.hands.length<warlord.hands[d]! && s.tick>=(w.hired??0)+warlord.handEvery*cfg.tick &&
    purchase(t.stock,{grain:economy.recruit},'worker')){
    w.hired=s.tick
    w.hireReady=s.tick+economy.training*cfg.tick
  }
}

// A sentry visits possible settlement sites and reports only clearings in sight.
function survey(s: World) {
  const w = s.war, t = w.town
  if (s.tick % cfg.tick) return
  for (const g of w.guards) if (g.mission!==undefined || g.raid || g.post) g.survey=undefined
  const rider = w.guards.find(g => g.kind === 'scout')
  if (rider&&!s.contest) rideFrontier(s,rider,t)
  const scout = w.guards.find(g=>g.survey)
  const spots = clearings.filter(p=>sq(p,b.keep)>22**2 && sq(p,b.keep)<warlord.surveyRadius[w.difficulty]!**2 && !t.surveyed.includes(cell(p)))
  for (const p of spots)
    if (w.guards.some(g=>close(g.position,p,b.sight))) t.surveyed.push(cell(p))
  if (scout && (w.wave || !scout.path.length || t.surveyed.includes(cell(scout.survey!)) || w.army.some(u=>!u.hidden&&inCourt(u.position)))) {
    scout.survey = undefined
    scout.path = route(scout.position,scout.home,s.sites)
  }
  if (rider || scout || w.wave || s.tick % (warlord.surveyEvery*cfg.tick) || w.army.some(u=>!u.hidden&&inCourt(u.position))) return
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
  if (s.captured||s.contest) return
  if (!w.aggressive || s.realm.truce > s.tick) {
    for (const u of w.guards)
      if (u.raid || u.mission !== undefined || u.post || u.survey || (u.kind === 'scout' && !inVillage(u.position) && !u.path.length)) {
        u.survey = undefined
        u.mission = undefined
        recall(s, u)
      }
    w.wave = undefined
    return
  }
  const strategic=s.realm.setup.battle==='strategic'
  survey(s)
  if (s.tick % cfg.tick === 0) {
    const strength = w.wave?.size ?? w.guards.length - warlord.keep
    w.report = observe(s, w.guards, strength, w.report)
    w.reports = surveyCourts(s, 'main', w.guards, strength, w.reports)
  }
  const personality =
    s.realm.setup.personality === 4 ? (s.realm.setup.seed % 3) + 1 : s.realm.setup.personality
  w.missionTime += personality === 3 ? 2 : 1
  if (!strategic && s.tick >= (w.town.rebuildAfter ?? 0) && w.missionTime >= campaign.missions[w.difficulty]! * cfg.tick) {
    const needed = (i:number)=>region.holders-w.guards.filter(u=>u.mission===i&&u.hp).length
    const f = s.forts.findIndex((v,i)=>v.banner&&needed(i)>0)
    const index = f >= 0 ? f : s.forts.findIndex((v,i)=>!v.rival&&needed(i)>0)
    const available = w.guards.filter(u=>u.hp&&!flying(u.kind)&&u.kind!=='scout'&&!u.board&&!u.survey&&!u.post&&!u.raid&&u.mission===undefined)
    if (index >= 0 && available.length >= needed(index)+warlord.keep) {
      for(const guard of available.slice(0,needed(index))){
        guard.mission = index
        guard.path = route(guard.position, landing(posts[index]!, s.sites).target, s.sites)
      }
      w.missionTime = 0
    }
  }
  const invaders = () => [
    ...w.army,
    ...opponents(s, 'main').flatMap((id) => (id === 'main' ? [] : s.realm.towns[id]!.army)),
  ]
  if (
    (strategic||w.difficulty >= 2) &&
    s.tick % cfg.tick === 0 &&
    (w.wave || w.guards.some((g) => g.raid || g.mission !== undefined || g.survey)) &&
    (strategic?homeAlarm(s,'main'):invaders().filter((u) => !u.hidden && close(u.position, b.keep, b.visibility)).length >= dyn.aiBudget)
  ) {
    for (const g of w.guards) {
      if (g.board || !(g.raid || g.post || g.mission !== undefined || g.survey)) continue
      g.survey = undefined
      g.mission = undefined
      recall(s, g)
    }
    w.missionTime = 0
    w.wave = undefined
    w.raidTimer = 0
  }
  w.raidTimer += personality === 1 ? 1.25 : personality === 2 ? 0.75 : 1
  if (w.wave) return advance(s)
  if (w.town.ships.some(v=>v.landing)) return
  const { firstRaid, priorities } = house(s.realm.setup.rival).ai
  if (firstRaid && !w.waveCount && !w.guards.some((g) => g.kind === firstRaid)) return
  if (strategic ? s.tick%(intel.review*cfg.tick)!==0 || w.raidTimer<intel.regroup[w.difficulty]!*cfg.tick :
      w.raidTimer < campaign.waves[w.difficulty]! * cfg.tick) return
  const threats = invaders().filter((a) => a.hp && !a.hidden && inCourt(a.position))
  if (!strategic && threats.length >= (w.difficulty === 3 ? dyn.aiBudget : 1)) return
  const ready = w.guards.filter((g) => !g.board && g.kind !== 'scout' && g.mission === undefined && !g.raid && g.hp > 0)
  // Wait until a real group has gathered, then commit most of it. The
  // target grows with every wave, so later attacks hit harder.
  const mobile = strategic ? ready.slice().sort((a,b)=>Number(engine(b))-Number(engine(a))).slice(0,Math.max(0,ready.length-warlord.keep)) : undefined
  const chosen = choose(s, 'main', w.waveCount, w.reports, w.report,mobile)
  if(!chosen)return
  // Only land armies can occupy a frontier court.
  if(chosen.court!==undefined)for(let i=ready.length-1;i>=0;i--)if(flying(ready[i]!.kind))ready.splice(i,1)
  const push=warlord.campaignPush
  const hard=w.difficulty===3&&w.town.era>=2
  // With reserves, gather an escort before committing a late field army.
  // Use the ordinary muster if housing or recovery prevents a larger party.
  if (!strategic && mobilising(s) && ready.length < b.surplusMuster && rivalSpace(s) > warlord.keep &&
      w.raidTimer < (campaign.waves[w.difficulty]! + push.regroup) * cfg.tick) return
  const committed = !strategic && w.difficulty >= 2 && chosen.court === undefined && ready.length >= push.min
  const objective=committed&&chosen.kind!=='siege'?invasion():chosen
  const full = warlord.waveBase[w.difficulty]! + warlord.waveGrowth[w.difficulty]! * (w.waveCount ?? 0)
  // A full roster can still have sentries, scouts and returning troops unavailable.
  const available=ready.length-warlord.keep
  const cap=armyCap(s)-warlord.keep
  if(hard)w.town.musterSince??=s.tick
  const overdue=hard&&s.tick-w.town.musterSince!>=push.regroup*cfg.tick
  const desired = hard ? (overdue ? Math.min(full, Math.max(warlord.waveBase[3]!, available))
    : Math.floor(cap * push.ready)) : full
  const target = strategic ? Math.min(available,partyLimit(objective)) :
    Math.min(desired, partyLimit(objective), committed ? available : cap)
  const count = Math.min(
    ready.length - warlord.keep,
    Math.max(target, Math.floor(ready.length * (committed?push.share:warlord.commit))),
  )
  if (count <= 0 || count < Math.min(target, armyCap(s) - warlord.keep)) return
  if(strategic&&!opportunity(s,objective.court===undefined?w.report:w.reports?.[objective.court],
    selectParty(ready,count,objective)))return
  w.raidTimer = 0
  w.town.musterSince=undefined
  w.waveCount = (w.waveCount ?? 0) + 1
  const at = landing({ x: b.gate.x + warlord.muster.x, z: b.gate.z + warlord.muster.z }, s.sites).target
  const ids: number[] = []
  // Put the mobile screen in the first rank and keep spellcasters behind it.
  if (priorities.length) {
    const rank = (u: Fighter) => (u.kind === priorities[0] ? 0 : u.kind === priorities[1] ? 2 : 1)
    ready.sort((a, b) => rank(a) - rank(b))
  }
  for (const [k, u] of selectParty(ready, s.lesson?.invited && !s.lesson.defended ? campaign.waveSize[1]! : count, objective).entries()) {
    u.survey = undefined
    u.post = { ...u.home }
    u.home = landing(
      { x: at.x + ((k % 4) - 1.5) * region.unit, z: at.z + Math.floor(k / 4) * region.unit },
      s.sites,
    ).target
    u.path = flying(u.kind)?[flightPoint(u.home)]:route(u.position, u.home, s.sites)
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
    if(s.realm.setup.battle==='strategic'){
      const observation=court===undefined?w.report:w.reports?.[court]
      if(!wave.objective||!fresh(s,observation)||sq(observation.objective.at,wave.objective.at)>b.sight**2 ||
        !opportunity(s,observation,members)){
        for(const u of members)recall(s,u)
        w.wave=undefined
        return
      }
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
    ){
      // Release timed-out units for the next muster instead of leaving them marked as raiders forever.
      if (w.difficulty >= 2) for (const u of committed) recall(s, u)
      w.wave = undefined
    }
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
// Flyers follow direct orders. A siege run can pause to bomb a wall, but a
// normal move or recall always disengages, including over impassable terrain.
function fly(
  s: World,
  u: Fighter,
  enemies: Fighter[],
  ours: boolean,
  damage: Map<number, number>,
  index: Map<number, Fighter>,
  trace?: MatchTrace,
) {
  const rank = ranks[u.kind]
  const assault = u.action === 'attack'
  const fight = assault || u.raid || !u.path.length || (ours && u.action === 'move' && engages(s, u))
  const fire = (p: Point, key: number, foe?: Fighter) => {
    u.target = { x: p.x, z: p.z }
    if (u.cool) return
    u.attack = s.tick
    u.cool = rank.cooldown
    u.aim = { ...u.target }
    const hit = strength(s, u, ours, foe, !foe)
    damage.set(key, (damage.get(key) ?? 0) + hit)
    if (foe) provoke(s, index, key, u, ours)
    else trace?.hit(key, u, hit)
  }
  if (u.kind === 'airbow' && fight) {
    const live = enemies.filter((v) => v.hp && !v.hidden)
    const focus = live.find((v) => v.id === u.focus)
    const foe =
      focus && close(u.position, focus.position, rank.range)
        ? focus
        : nearestOf(u.position, live, (v) => v.position, rank.range)
    if (foe) return fire(foe.position, foe.id, foe)
    if (focus && assault) u.path = [flightPoint(focus.position)]
  }
  if (u.kind === 'bomber' && fight) {
    const sites = ours ? targets(s.war.town) : s.sites
    const visible = sites.filter((v) => !ours || s.chart[cell(v)] === 255)
    const focus = visible.find((v) => -1000 - v.id === u.focus)
    const site =
      focus && close(u.position, focus, rank.range)
        ? focus
        : nearestOf(u.position, visible, (v) => v, rank.range)
    if (site) return fire(site, (ours ? -1000 : -2000) - site.id)
    const wall = nearestOf(
      u.position,
      s.realm.works.filter((v) => !!v.rival === ours && (v.kind === 'wall' || v.kind === 'gate')),
      (v) => v,
      rank.range,
    )
    if (wall) {
      u.target = { x: wall.x, z: wall.z }
      if (!u.cool) {
        const hit = strength(s, u, ours, undefined, true)
        if (trace) traceWall(trace, wall, u, hit)
        wall.hp -= hit
        u.aim = { ...u.target }
        u.attack = s.tick
        u.cool = rank.cooldown
        if (wall.hp <= 0) s.realm.works = s.realm.works.filter((v) => v !== wall)
      }
      return
    }
    if (assault && ours && !u.path.length && visible.length && !u.pending.length) {
      const next = nearestOf(u.position, visible, (v) => v, Infinity)
      if (next) u.path = [flightPoint(next)]
    }
  }
  if (u.path.length) {
    walk(u.position, u.path, marchSpeed(s, u, ours) / cfg.tick)
    u.moving = true
  }
  if (
    ours &&
    !u.path.length &&
    u.action !== 'hold' &&
    (!assault || !s.war.town.hall || u.pending.length || u.kind === 'airlift')
  )
    nextManoeuvre(s, u)
}

function breakWall(s: World, u: Fighter, wall: Work, trace?: MatchTrace) {
  if (u.cool) return
  const rank = ranks[u.kind]
  const impact = engine(u) ? Math.round(rank.damage * (u.kind === 'ram' ? dyn.ramBonus : rules.siege)) : rank.damage
  if (trace) traceWall(trace, wall, u, impact)
  wall.hp -= impact
  u.cool = rank.cooldown
  u.attack = s.tick
  u.aim = { ...wall }
  if (wall.hp <= 0) s.realm.works = s.realm.works.filter((a) => a !== wall)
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
  // A named opponent is a moving objective. A stale ID must never fall
  // through to the generic siege of the main hall, including on a queued job.
  if (attacker && u.action === 'attack' && (isHand(u.focus) || isFighterFocus(u.focus))) {
    const opponent = visibleOpponent(s, u.focus)
    const p = opponent?.position ?? visibleHand(s, u.focus)?.position
    if (!p) {
      u.foe = undefined
      u.alert = undefined
      u.detour = undefined
      u.detourGoal = undefined
      return nextManoeuvre(s, u)
    }
    const rank = ranks[u.kind]
    if (!flying(u.kind)) {
      const wall = s.realm.works.find(a => a.rival && close(u.position, a, campaign.wallReach))
      if (wall) return breakWall(s, u, wall, trace)
    }
    u.target = { ...p }
    if (!close(u.position, p, rank.range)) {
      if (u.kind === 'airbow') {
        walk(u.position, [p], marchSpeed(s, u, true) / cfg.tick)
        u.moving = true
      } else approach(s, u, true, p, rank.range * 0.9)
      return
    }
    if (u.cool) return
    if (!opponent) return hitWorker(s, u, p, u.focus, true, damage, index)
    u.attack = s.tick
    u.aim = { ...p }
    u.cool = rank.cooldown
    const amount = strength(s, u, true, opponent)
    const chaining = u.kind === 'wizard' || u.kind === 'mage'
    hitFighter(s, u, opponent, chaining ? visibleOpponents(s) : enemies, amount, damage)
    provoke(s, index, opponent.id, u, true)
    if (!w.contact) {
      w.contact = true
      w.events.push('contact')
    }
    return
  }
  // Wait for rally, boarding, pursuit and queued destinations to finish. A scout
  // has no post to return to and must remain eligible to pick up a crown.
  if (attacker && s.realm.stance === c.standGround && u.kind !== 'queen' && u.kind !== 'scout' &&
      u.action === 'hold' && !u.path.length && !u.station && !u.tower && !u.board && !u.pending.length)
    u.station = { ...u.position }
  if(flying(u.kind)){
    fly(s,u,enemies,attacker,damage,index,trace)
    return
  }
  if(ranks[u.kind].range<=2 && enemies.some(v=>flying(v.kind)))enemies=enemies.filter(v=>!flying(v.kind))
  if (attacker && u.kind !== 'scout' && u.kind !== 'queen' && (u.action === 'attack' || u.path.length)) {
    const wall = s.realm.works.find(a => a.rival && close(u.position,a,Math.max(campaign.wallReach,ranks[u.kind].range)))
    if (wall) {
      if (!u.cool) {
        const hit = strength(s,u,true,undefined,true)
        if (trace) traceWall(trace,wall,u,hit)
        wall.hp -= hit
        u.cool = ranks[u.kind].cooldown
        u.attack = s.tick
        u.aim = {x:wall.x,z:wall.z}
        if (wall.hp <= 0) s.realm.works = s.realm.works.filter(v => v !== wall)
      }
      return
    }
  }
  if( fooled(s,u,attacker)) return
  if (attacker && u.station) {
    const post = u.station
    const foe = u.foe === undefined ? undefined : index.get(u.foe)
    if (foe && close(foe.position, post, m.postLeash) &&
        retaliate(s, u, true, damage, index)) return
    u.foe = u.alert = undefined
    const nearby = nearestOf(post, enemies.filter((v) => v.hp > 0 && !v.hidden),
      (v) => v.position, u.hidden ? ranks[u.kind].range : m.acquire)
    if (nearby) {
      u.foe = nearby.id
      u.alert = s.tick + m.alert * cfg.tick
      if (retaliate(s, u, true, damage, index)) return
    }
    u.target = undefined
    approach(s, u, true, u.station, 0)
    return
  }
  if (attacker && !u.tower) acquire(s, u, enemies, index)
  const goal = u.operation?.objective
  // Keep the assault on its objective even when the escorts answer a defender.
  // Engines stop at firing distance. Escorts can engage defenders without
  // dragging a deployed engine off its building or back into melee.
  const battery = attacker && engine(u) && u.action === 'attack' && w.town.hall > 0
  const structure = battery && targets(w.town).find(v =>
    (u.focus === undefined || u.focus === b.hallId || u.focus === -1000 - v.id) &&
    close(u.position, v, ranks[u.kind].range + 1) && s.chart[cell(v)] === 255)
  if (structure) u.sieging = true
  // A small siege party without escorts keeps its building in focus while in range.
  const focused = goal?.kind === 'siege' && goal.site !== undefined &&
    (u.operation?.size ?? Infinity) <= warlord.navalParty && w.difficulty >= 2 &&
    s.sites.some((v) => v.id === goal.site && close(v, u.position, ranks[u.kind].range + 1))
  const bombard = !!structure || focused ||
    (goal?.kind === 'siege' && engine(u) &&
      close(u.position, goal.at, ranks[u.kind].range + (goal.site === undefined ? 0 : 1))) ||
    (goal?.kind === 'invasion' && !u.path.length && close(u.position, meadow.drop, ranks[u.kind].range))
  const closing = battery && u.focus !== undefined && u.focus < -1000 &&
    targets(w.town).some(v => u.focus === -1000 - v.id)
  if (!bombard && !closing && retaliate(s, u, attacker, damage, index)) return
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
  // A crown escort can intercept a rider anywhere along its route. Scouts
  // themselves obey their explicit route, including a wait at the stand.
  if (s.contest && u.kind==='scout' && u.action!=='attack' && !u.path.length) return
  const intercept = s.contest && u.kind!=='scout' && enemies.some(v=>v.hp && close(v.position,u.position,ranks[u.kind].range))
  if (!attacker && !u.raid && u.mission === undefined && u.path.length && !intercept) {
    const wall = s.contest && escortTarget(s, u, 'rival')
    if (wall) return breakWall(s, u, wall, trace)
    walk(u.position, u.path, (travelSpeed(s, u, attacker) * (s.forts[0]!.rival ? campaign.speed : 1)) / cfg.tick)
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
      s.realm.stance && engages(s, u) &&
      enemies.some(
        (v) =>
          v.hp &&
          (s.contest || v.raid || v.mission !== undefined || (inCourt(u.position) && inCourt(v.position))) &&
          close(v.position, u.position, Math.max(5, ranks[u.kind].range)),
      )
    )
  if ((march || (s.contest && attacker && u.kind==='scout' && u.path.length)) && (u.action !== 'attack' || !u.sieging)) {
    walk(
      u.position,
      u.path,
      (travelSpeed(s, u, attacker) *
        (s.realm.path.haste > s.tick ? dyn.bonus : 1) *
        (u.file?.pace === undefined ? riding(s, u) : 1) *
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
    !s.contest && ((!inCourt(u.position) && !u.sieging) || !w.town.hall) &&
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
    const field = !!s.contest || u.raid || v.raid || u.mission !== undefined || v.mission !== undefined
    if (!field && !assault && (!inCourt(v.position) || (attacker && !inCourt(u.position)))) continue

    const reach =
      attacker && !queen && field && !(u.kind === 'scout' && s.realm.stance === c.standGround && u.action === 'hold')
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
      (a) => !a.rival && (a.kind === 'gate' || a.kind === 'wall') && close(a, u.position,
        goal?.kind === 'siege' && sq(goal.at,a) === 0 ? Math.max(campaign.wallReach, rank.range) : campaign.wallReach),
    )
    if (wall) return breakWall(s, u, wall, trace)
  }
  if (u.raid && !raidTarget && !enemy && u.path.length) {
    walk(u.position, u.path, (travelSpeed(s, u, attacker) * (s.forts[0]!.rival ? campaign.speed : 1)) / cfg.tick)
    u.moving = true
    return
  }
  const buildings = assault ? targets(w.town) : []
  const priority = buildings.find((v) => -1000 - v.id === u.focus) ??
    (structure && buildings.includes(structure) ? structure : undefined)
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
    if (!attacker && !s.contest && w.town.hall > 0) approach(s, u, attacker, u.home, 0.12)
    return
  }
  u.target = { x: target.x, z: target.z }
  const reach = hitHall ? 1.6 : rank.range + (siege || raidTarget ? 1 : 0)
  if (!close(u.position, target, reach)) {
    if (!queen) {
      approach(s, u, attacker, target, reach * 0.9)
      if (!attacker && !s.contest && !u.raid && !close(u.position, b.clash, b.pursuit)) approach(s, u, attacker, u.home, 0)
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
  if (enemy && !siege) hitFighter(s, u, enemy, enemies, amount, damage)
  else {
    if (raidTarget || siege || hitHome) trace?.hit(id, u, Math.round(amount))
    damage.set(id, (damage.get(id) ?? 0) + Math.round(amount))
  }
  provoke(s, index, id, u, attacker)
  if (!w.contact) {
    w.contact = true
    w.events.push('contact')
  }
}

function hitFighter(
  s: World,
  u: Fighter,
  enemy: Fighter,
  enemies: Fighter[],
  amount: number,
  damage: Map<number, number>,
) {
  spellHit(s, u, enemy)
  if (u.kind === 'wizard' || u.kind === 'mage') {
    const chain = enemies.find(
      (v) => v.hp && v !== enemy && close(v.position, enemy.position, campaign.arcRadius),
    )
    if (chain) damage.set(chain.id, (damage.get(chain.id) ?? 0) + Math.round(amount * campaign.arcPower))
  }
  damage.set(enemy.id, (damage.get(enemy.id) ?? 0) + Math.round(amount))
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
  } else if (isHand(victim)) spot = visibleHand(s, victim)?.position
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
    !foe || foe.hidden || (flying(foe.kind)&&ranks[u.kind].range<=2) ||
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
  return u.action !== 'move' || (s.realm.stance !== 0 && s.realm.stance !== c.standGround)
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
function hitWorker(s: World, u: Fighter, p: Point, key: number, ours: boolean, damage: Map<number, number>, index: Map<number, Fighter>) {
  u.attack = s.tick
  u.aim = { ...p }
  u.cool = ranks[u.kind].cooldown
  damage.set(key, (damage.get(key) ?? 0) + strength(s, u, ours))
  provoke(s, index, key, u, ours)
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
      if (!u.moving) approach(s, u, ours, p, rank.range * 0.9)
      return
    }
    hitWorker(s, u, p, key, ours, damage, index)
  }
  for (const u of raiders) {
    if (s.court.active.frost > s.tick || ((u.slow ?? 0) > s.tick && s.tick % 2) ||
        flying(u.kind) || u.hp <= 0 || u.kind === 'queen' || u.kind === 'scout' || u.target || u.cool) continue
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
  if (!w.army.length) return
  const hands = exposed(s, 'player').filter(v => s.chart[cell(v.position)] === 255)
  if (!hands.length) return
  for (const u of w.army) {
    if (((u.slow ?? 0) > s.tick && s.tick % 2) || flying(u.kind) || u.hp <= 0 || u.kind === 'scout' ||
        u.target || u.cool || u.tower || (u.action !== 'attack' && u.path.length))
      continue
    const rank = ranks[u.kind]
    const v = nearestOf(
      u.position,
      hands,
      (q) => q.position,
      // A worker walking out of a cleared hall must not lure its occupier off the point.
      u.moving || u.station || u.action === 'attack' ||
        s.realm.towns.some(t => t.hp && !t.ally && close(u.position, t, c.frontier.arrival))
        ? rank.range : Math.max(rank.range, m.hunt),
    )
    if (v) strike(u, v.position, v.id, true)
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
    if(v.cargo)freight(s.stock,v.cargo.kind,-v.cargo.amount,'loss')
    for(const k of resources)freight(s.stock,k,-(v.held?.[k]??0),'loss')
    v.cargo = undefined
    v.held = undefined
    v.destination = undefined
    s.escort = s.escort.filter((id) => id !== v.id)
    w.losses++
    w.events.push('villager')
  }
  for (const [i, h] of w.town.hands.entries()) {
    const loss = damage.get(handKey('main', i))
    if (!loss || h.down) continue
    h.hp = (h.hp ?? m.villagerHP) - loss
    if (h.hp > 0) continue
    h.hp = undefined
    h.down = s.tick + economy.training * cfg.tick
    h.position = { ...harvesters[i % harvesters.length]!.from }
    h.path = []
    if(h.cargo)freight(w.town.stock,h.cargo,-h.amount!,'loss')
    h.cargo = undefined
    h.wait = 0
    if (!uncredited.has(handKey('main', i))) {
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
      !foe || foe.hidden || flying(foe.kind) ||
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
  if(siege&&u.kind==="bomber")amount*=flight.siege
  const equipment = attacker ? s.court : w.town
  if (!siege && enemy) {
    if (u.kind === 'airbow'||u.kind === 'archer' || u.kind === 'chariot') amount *= 1 + weaponBonus * equipment.archery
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
    if (u.kind !== 'scout' && u.kind!=='airlift' && s.court.studied.includes(u.kind)) amount *= rules.research
    if (u.kind === 'queen' && s.court.profile.style === 'warrior') amount *= rules.warrior
    if (s.court.active.rally > s.tick) amount *= rules.rally
    if (siege && u.kind === 'catapult') amount *= rules.siege
  }
  if (enemy && !siege) {
    if (u.role === 2 && enemy.kind === 'seer') amount *= rules.mountedCounter
    if (u.kind === 'archer' && enemy.kind === 'guard') amount *= rules.archerCounter
    if (u.kind === 'guard' && !u.moving && enemy.role === 2) amount *= rules.braceCounter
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
  if (!attacker && u.kind !== 'scout' && u.kind !== 'airlift' && w.town.studied.includes(u.kind)) amount *= rules.research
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
      const x = a.position.x - v.position.x
      if (Math.abs(x) >= b.gap) continue
      const z = a.position.z - v.position.z
      if (Math.abs(z) >= b.gap) continue
      const dist = x * x + z * z
      if (dist >= b.gap * b.gap) continue
      const d = Math.sqrt(dist)
      const dx = d ? x / d : i % 2 ? 1 : -1
      const dz = d ? z / d : 0.25
      if (a.sidestep || v.sidestep) continue
      const n = Math.min((b.gap - d) * 0.46, b.yieldSpeed / cfg.tick)
      const p = { x: a.position.x + n * dx, z: a.position.z + n * dz }
      if (standable(s, a.position, p)) {
        // Several recruits can start on the very same square. Let them settle
        // into separate posts instead of stepping back onto each other forever.
        if (a.station && !a.target && !a.foe && sq(a.position, a.station) === 0 &&
          v.station && sq(a.station, v.station) < b.gap * b.gap)
          a.station = { ...p }
        a.position = p
      }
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
  const threats = hostileArmy.length ? [...visibleRivals, ...hostileArmy.filter((v) => !v.hidden)] : visibleRivals
  for (const u of allies) faceOff(s, u, u.station ? threats : visibleRivals, true, damage, index, trace)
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
    const towerBonus = (hostile: boolean) =>
      Math.max(0, (hostile ? w.town : s.court).armour - elite.forge) * elite.towerDamage
    const navalBonus = (hostile: boolean) =>
      Math.max(0, (hostile ? w.town : s.court).archery - elite.forge) * elite.navalDamage
    const visibleInvaders = invaders.filter(v => !v.hidden)
    const visibleDefenders = defenders.filter(v => !v.hidden)
    const workers: Partial<Record<'rival' | 'player', ReturnType<typeof exposed>>> = {}
    function targetAt(from: Point, level: number, hostile: boolean, turret: boolean) {
      const reach = campaign.range + level
      const threat = nearestOf(from, hostile ? visibleDefenders : visibleInvaders, v => v.position, reach)
      if (threat || !turret) return threat
      const owner = hostile ? 'rival' : 'player'
      workers[owner] ??= exposed(s, owner)
      return nearestOf(from, workers[owner], v => v.position, reach)
    }
    const fire = (from: Point, level: number, hostile: boolean, source: 'tower' | 'hall' | 'plain' = 'plain', power = 1, bonus = 0) => {
      if (hostile && s.court.active.frost > s.tick) return false
      const tower = source !== 'plain'
      const to = targetAt(from, level, hostile, source === 'tower')
      if (!to) return false
      if (hostile && s.realm.setup.mode === 1 && ('kind' in to ? !allies.includes(to) : to.owner === 'independent'))
        uncredited.add(to.id)
      const court = house(hostile ? s.realm.setup.rival : s.realm.setup.faction).cavalcade
      const blessed = tower && court && (hostile ? w.town.sites : s.sites).some(v =>
        v.kind === 'sanctum' && complete(v) && close(v, from, court.radius))
      damage.set(to.id, (damage.get(to.id) ?? 0) + Math.round((campaign.arrow * level + (tower ? towerBonus(hostile) : bonus)) * power * (blessed ? court.bonus : 1)))
      if (tower && level >= 3 && 'kind' in to) to.burning = s.tick + campaign.burnSeconds * cfg.tick
      w.shots.push({
        tier: tower ? level : 1,
        from: { x: from.x, z: from.z },
        to: { ...to.position },
        tick: s.tick,
        enemy: hostile,
      })
      return true
    }
    const defendTower = (tower: Point & import('./realm').Turret, level: number, hostile: boolean) => {
      const even = s.tick % (2 * cfg.tick) === 0
      if (tower.volley === 'heavy') {
        if (even) fire(tower, level, hostile, 'tower', c.volleys.heavy)
      } else if (tower.volley === 'rapid') {
        fire(tower, level, hostile, 'tower', c.volleys.rapid)
        if (even) fire(tower, level, hostile, 'tower', c.volleys.rapid)
      } else fire(tower, level, hostile, 'tower')
    }
    for (const work of s.realm.works)
      if (work.hp > 0 && work.arrows && work.kind === 'wall') defendTower(work, 1, !!work.rival)
    // An injured hall mans the battlements even at level one. Double the volley at half health.
    const defendHall = (at: Point, level: number, hostile: boolean, hp: number, max: number) => {
      const power = hp < max ? level : level - 1
      if (power > 0) fire(at, power, hostile)
      if (hp <= max * rules.lastStand) fire(at, level, hostile)
    }
    if (w.homeHP) defendHall(meadow.hall, s.hallLevel, false, w.homeHP, rules.homeHP)
    if (s.captured) {
      if (s.northLevel >= 2) fire(b.keep, s.northLevel - 1, false)
    } else if (w.town.hall) defendHall(b.keep, w.town.level, true, w.town.hall, b.hallHP)
    if (!s.captured && w.town.hall)
      for (const v of targets(w.town)) if (v.kind === 'tower' && complete(v)) defendTower(v, v.level ?? 1, true)
    const exchange = (v: import('./realm').Ship, opposing: import('./realm').Ship[], arrows: number, enemy: boolean) => {
      const target = opposing.filter(a=>sq(a,v)<=(campaign.range+arrows)**2).sort((a,b)=>sq(a,v)-sq(b,v))[0]
      if (!arrows || !target) return false
      target.hp -= campaign.arrow * arrows + (v.kind === warship ? navalBonus(enemy) : 0)
      w.shots.push({from:{x:v.x,z:v.z},to:{x:target.x,z:target.z},tick:s.tick,enemy,tier:1})
      return true
    }
    for (const v of w.town.ships) {
      if (v.kind===warship && !exchange(v,s.realm.ships,c.warshipArrows,true)) fire(v,c.warshipArrows,true,'plain',1,navalBonus(true))
      for (const u of allies) if (u.hp && close(u.position,v,ranks[u.kind].range+2)) v.hp-=ranks[u.kind].damage
    }
    for (const v of s.realm.ships) {
      const n = v.army.filter((a) => a.kind === 'archer').length + (v.kind === warship ? c.warshipArrows : 0)
      const shot = n > 0 && (exchange(v,w.town.ships,n,false) || fire(v, n, false, 'plain', 1, v.kind === warship ? navalBonus(false) : 0))
      // A warship with nobody to shoot bombards the nearest hostile building on the shore.
      if (n && !shot && v.kind === warship && !s.captured && w.town.hall > 0) {
        const near = targets(w.town).find((a) => close(a, v, campaign.range + n))
        if (near) {
          trace?.hit(-1000 - near.id, { id: v.id, kind: 'warship' }, campaign.arrow * n + navalBonus(false))
          damage.set(-1000 - near.id, (damage.get(-1000 - near.id) ?? 0) + campaign.arrow * n + navalBonus(false))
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
      for (const a of targets(w.town)) if (a.kind === 'tower' && close(a, v, c.radius)) v.hp -= campaign.arrow + towerBonus(true)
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
        for (const id of v.crew){
          const worker=s.workers[id]!
          if(worker.cargo)freight(s.stock,worker.cargo.kind,-worker.cargo.amount,'sinking')
          for(const k of resources)freight(s.stock,k,-(worker.held?.[k]??0),'sinking')
          worker.cargo=worker.held=undefined
          worker.aboard=-1
        }
      }
    }
    for(const ship of w.town.ships)if(ship.hp<=0&&ship.kind===warship&&w.difficulty===3){
      const last=w.town.seaLoss
      const count=last&&s.tick-last.at<warlord.seaResponse.memory*cfg.tick?last.count+1:1
      w.town.seaLoss={at:s.tick,count,beach:ship.landing&&!ship.landing.returning?
        {...ship.landing.beach}:{x:ship.x,z:ship.z}}
    }
    for (const ship of w.town.ships) if (ship.hp<=0 && ship.landing) {
      for (const g of w.guards) if (g.board===ship.id) {delete g.board; recall(s,g)}
    }
    for(const v of w.town.ships)if(v.hp<=0&&v.catch)freight(w.town.stock,v.freight??'grain',-v.catch,'sinking')
    for(const v of s.realm.ships)if(v.hp<=0&&v.catch)freight(s.stock,v.freight??'grain',-v.catch,'sinking')
    w.town.ships = w.town.ships.filter(v => v.hp > 0)
    for (const ship of s.realm.ships) if (ship.hp <= 0 && ship.kind === fisher) {
      const port = s.sites.find((p) => p.id === ship.port)
      if (port) balanceBoats(s, port)
    }
    s.realm.ships = s.realm.ships.filter((v) => v.hp > 0)
    for (const v of s.sites)
      if (complete(v)) {
        if (v.kind === 'tower') {
          const level = v.level ?? 1
          defendTower(v, level, false)
          for (const [i, archer] of (v.garrison ?? []).entries()) {
            const target = targetAt(v, level, false, true)
            if (!target) break
            damage.set(target.id, (damage.get(target.id) ?? 0) + strength(s, archer, true, 'kind' in target ? target : undefined))
            const from = { x: v.x + (i % 2 ? 1 : -1) * c.garrison.spacing,
              z: v.z + (i < 2 ? 1 : -1) * c.garrison.spacing }
            w.shots.push({ from, to: { ...target.position }, tick: s.tick, enemy: false, tier: 1 })
          }
        }
        if (v.kind === 'hall') fire(v, v.level ?? 1, false, 'hall')
        if (v.kind === 'outpost' && (v.level ?? 1) > 1) fire(v, v.level! - 1, false)
      }
  }
  w.shots = w.shots.filter((v) => s.tick - v.tick < cfg.tick / 2)
  // Resolve raid, infantry and tower hits together, including the last outpost.
  if (damage.size) {
    resolveHands(s, damage, uncredited)
    casualties(s, damage, uncredited)
  }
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
    spread(s, allies.filter((u) => !flying(u.kind)))
    return
  }
  const group = [...allies, ...rivals, ...friends, ...hostileArmy]
  spread(s, group.filter(u=>!flying(u.kind)))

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
    if (loss && w.town.shield > s.tick && rivals.includes(u)) loss = Math.ceil(loss * dyn.ward)
    const armour = allies.includes(u) ? s.court.armour : rivals.includes(u) ? w.town.armour : 0
    if (loss && armour) {
      // Carry fractional mitigation forward so small hits also benefit from armour.
      const saved = loss * Math.min(armour, elite.forge) + (u.armourRemainder ?? 0)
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
      if(!s.contest)w.crown = { ...s.position }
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
  for(const u of w.army)if(!u.hp&&u.passengers)w.losses+=u.passengers.length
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
    if (!w.homeHP && !s.contest) {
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
      if (!uncredited.has(-1000 - v.id)) {
        w.razed++
        // Only a local loss can start the capital's recovery clock.
        w.town.capitalRaid = true
        if (w.difficulty >= 2) w.town.quiet = 0
      }
      if(v.kind==='farm')w.town.replantAt=0
      if(w.town.trainingSite===v.id){
        w.town.trainingSite=undefined
        w.town.training=0
        w.recruit=undefined
      }
      if(w.town.project?.producer===v.id||w.town.project?.site===v.id)w.town.project=undefined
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
    w.army.some((u) => !flying(u.kind)&& u.action === 'attack' && close(u.position, b.door, 2)) || friends.some(atDoor)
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
        s.northLevel = Math.max(s.hallLevel, w.town.level)
        w.defeatedAt = s.tick
        s.captured = true
        s.court.profile.renown += prizes.hall
      }

      for(const h of w.town.hands){
        if(h.cargo)freight(w.town.stock,h.cargo,-h.amount!,'capture')
        h.cargo=undefined
      }
      w.town.scoutReady=w.hireReady=0
      w.recruit=undefined
      w.town.founding=undefined
      w.town.sites = []
      for(const v of w.town.ships)if(v.catch)freight(w.town.stock,v.freight??'grain',-v.catch,'capture')
      w.town.ships = []
      s.realm.works = s.realm.works.filter(section => !section.rival)
      w.aggressive = false
      if (!s.contest && s.realm.towns.every((t) => t.ally || !t.hp)) w.events.push('victory')
      w.guards = []
      w.wave = undefined
      w.hildaReturn = 0
      w.town.training = 0
      w.hilda.hp = 0
      for (const u of w.army)
        if (u.action === 'attack' && !visibleOpponent(s, u.focus) && !visibleHand(s, u.focus)) nextManoeuvre(s, u)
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
    fortifyRival(s)
    defend(s)
    raids(s)
    settle(s)
  }
  if (s.captured && s.verdict && !s.resolved) {
    s.resolved = true
    if (s.verdict === 'tribute')
      for (const k of resources) {
        change(s.stock,k,w.town.stock[k],'tribute')
        change(w.town.stock,k,-w.town.stock[k],'tribute')
      }
    if (s.verdict === 'escape') w.refuge = s.forts.findIndex((f) => f.rival)
  }
  if (w.refuge >= 0) {
    if (!s.forts[w.refuge]!.rival) w.refuge = -1
    else if (++w.exile >= campaign.returnDelay * cfg.tick && w.guards.length < 3) {
      w.exile = 0
      // Exiles can call surviving, paid troops back from their outposts.
      const post=s.realm.towns.find(t=>t.outpost&&t.hp&&t.army.length)
      if(post){
        w.returned=true
        for(const u of post.army.splice(0,3-w.guards.length)){
          delete u.operation
          u.raid=true
          u.path=route(u.position,meadow.drop,s.sites)
          w.guards.push(u)
        }
      }
    }
  }
  enterWatch(s)
  regroup(s, w.army, true)
  regroup(s, w.guards, false)
  for (const town of s.realm.towns) regroup(s, town.army, town.ally)
  combat(s, trace)
}
