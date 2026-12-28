import {intelligence as intel} from '../data/modes'
import {region} from '../data/realm'
import {flying} from '../data/flight'
import { house } from "../data/dynasty"
import { battle, operations as tuning, ranks, warlord } from '../data/battle'
import { campaign, recruits, rules } from '../data/expansion'
import { settings, type Point } from '../data/harbour'
import { posts } from '../data/realm'
import { campaignRules } from '../data/saga'
import { targets } from './rival'
import { meadow } from '../data/settlement'
import type { Fighter } from './battle'
import type { State } from './harbour'
import { landing, route } from './paths'
import { filePosition, formationWidth, lanes } from './march'
import { sq } from './terrain'

// Frontier towns are appended, never reordered. An absent court is the player's settlement,
// including saved operations from before AI courts could attack one another.
export type Court = 'main' | number
export type Objective = { court?: Court } & (
  | { kind: 'raid'; at: Point }
  | { kind: 'skirmish'; at: Point; post?: number }
  | { kind: 'siege'; at: Point; site?: number }
  | { kind: 'invasion'; at: Point }
)
export type Report = { objective: Objective; tick: number; intel?:Intelligence }
export type Operation = { objective: Objective; started: number; contact?: number; size: number; pressed?: true }
const point = ({ x, z }: Point) => ({ x, z })
const near = (a: Point, b: Point, r: number) => sq(a, b) <= r * r
export const invasion = (): Objective => ({ kind: 'invasion', at: point(meadow.drop) })
const fortifications = (s: State) =>
  s.realm.works.filter((v) => !v.rival && (v.kind === 'wall' || v.kind === 'gate'))
export const engine = (u: Fighter) => u.kind === 'ram' || u.kind === 'catapult'
export const pointOf = (s: State, court: Court) => (court === 'main' ? battle.door : s.realm.towns[court]!)
export const standing = (s: State, court: Court) =>
  court === 'main' ? !!s.war.town.hall : !!s.realm.towns[court]?.hp

export type Side = 'player' | 'rival' | 'independent'
export function side(s: State, court: Court): Side {
  if (court === 'main') return 'rival'
  const t = s.realm.towns[court]!
  if (t.ally) return 'player'
  return s.realm.setup.mode === 1 && !t.outpost ? 'independent' : 'rival'
}

export function opponents(s: State, source: Court) {
  const courts: Court[] = ['main', ...s.realm.towns.keys()]
  return courts.filter((id) => standing(s, id) && side(s, id) !== side(s, source))
}

export function sitesAt(s: State, court: Court) {
  if (court === 'main') return targets(s.war.town)
  // Frontier structures are removed from the outside in, in the same order as the renderer.
  const town = s.realm.towns[court]!
  const id = town.buildings - 1
  if (id < 0) return []
  return [
    {
      id,
      kind: campaignRules.frontier.plots[id]!,
      x: town.x + (id % 2 ? 5 : -5),
      z: town.z + (id < 2 ? 4 : -4),
    },
  ]
}

export function handsAt(s: State, court: Court) {
  return court === 'main' ? s.war.town.hands : s.realm.towns[court]!.hands
}
const workersAt = (s: State, court?: Court) =>
  court === undefined
    ? s.workers.filter((v) => !v.aboard && v.job.type === 'gather')
    : handsAt(s, court).filter((v) => !v.down)
const fieldArmy = (s: State, court?: Court) =>
  (court === undefined ? s.war.army : court === 'main' ? s.war.guards : s.realm.towns[court]!.army).filter(
    (v) => v.hp > 0 && !v.hidden,
  )

export type Reports = Partial<Record<Court, Report>>
export function surveyCourts(
  s: State,
  source: Court,
  scouts: Fighter[],
  strength: number,
  previous: Reports = {},
): Reports {
  const reports: Reports = {}
  for (const id of opponents(s, source)) {
    const report = observe(s, scouts, strength, previous[id], id)
    if (report) reports[id] = report
  }
  return reports
}

// Prefer a fresh sighting. Rotate between living rivals when reconnaissance is inconclusive.
export function choose(s: State, source: Court, turn: number, reports: Reports | undefined, player?: Report, ready?:Fighter[]) {
  const enemies: (Court | undefined)[] = opponents(s, source)
  if (side(s, source) === 'independent') enemies.push(undefined)
  else if (side(s, source) === 'rival') enemies.unshift(undefined)
  if (!enemies.length) return
  if(s.realm.setup.battle==='strategic')return chooseObserved(s,source,enemies,reports,player,ready)
  const reportFor = (id?: Court) => (id === undefined ? player : reports?.[id])
  const priority = (id?: Court) => {
    const report = reportFor(id)
    if (!report || s.tick - report.tick >= tuning.memory * settings.tick) return 0
    return report.tick === s.tick ? 1 : 0
  }
  const rotation = turn % enemies.length
  const order = [...enemies.slice(rotation), ...enemies.slice(0, rotation)]
  let target = order[0]
  for (const id of order) if (priority(id) > priority(target)) target = id
  if (target === undefined)
    return plan(
      s,
      player,
      s.realm.setup.personality === 4 ? (s.realm.setup.seed % 3) + 1 : s.realm.setup.personality,
      source === 'main',
    )
  return (
    reportFor(target)?.objective ?? {
      kind: 'invasion' as const,
      at: point(pointOf(s, target)),
      court: target,
    }
  )
}

// Reports contain coordinates, never a live reference to a worker or a hidden unit.
export function observe(
  s: State,
  scouts: Fighter[],
  strength: number,
  previous?: Report,
  court?: Court,
): Report | undefined {
  if(s.realm.setup.battle==='strategic')return strategicReport(s,scouts,previous,court)
  const sees = (p: Point) =>
    scouts.some((u) => u.hp > 0 && near(u.position, p, u.kind === 'scout' ? battle.scoutSight : battle.sight))
  const report = (objective: Objective) => ({
    objective: court === undefined ? objective : { ...objective, court },
    tick: s.tick,
  })
  const capital = court === undefined ? meadow.drop : pointOf(s, court)
  const invade = () => report({ kind: 'invasion', at: point(capital) })
  const soldiers = fieldArmy(s, court).filter((u) => sees(u.position))
  const guarded = (p: Point) => soldiers.some((v) => near(v.position, p, tuning.guardRadius))
  const hall = sees(capital)
  const sites = (court === undefined ? s.sites : sitesAt(s, court)).filter(sees)
  if (
    hall &&
    (court === undefined
      ? s.war.homeHP <= rules.homeHP * rules.lastStand
      : !sitesAt(s, court).length ||
        (strength >= tuning.siegeMinimum && strength >= soldiers.length * tuning.superiority))
  )
    return invade()
  const tower = sites.find((v) => v.kind === 'tower' || v.kind === 'hall')
  const works = court === undefined ? fortifications(s).filter(sees) : []
  const wall = works.find((v) => v.kind === 'gate') ?? works[0]
  const production = sites.find((v) => recruits[v.kind])
  if (
    strength >= tuning.overwhelming &&
    strength >= soldiers.length * tuning.superiority &&
    !tower &&
    !wall &&
    (hall || (court === undefined && sees(meadow.centre)))
  )
    return invade()
  const workers = workersAt(s, court).filter(
    (v) =>
      sees(v.position) &&
      !guarded(v.position) &&
      !sites.some(
        (a) => (a.kind === 'tower' || a.kind === 'hall') && near(v.position, a, tuning.guardRadius),
      ),
  )
  // Prefer a cluster where a short interruption costs the most gathering time.
  const cluster = (p: Point) => workers.filter((v) => near(v.position, p, tuning.guardRadius)).length
  const victim = workers.sort((a, b) => cluster(b.position) - cluster(a.position))[0]
  if (victim && !wall) return report({ kind: 'raid', at: point(victim.position) })
  if (strength >= tuning.siegeMinimum) {
    if (wall) return report({ kind: 'siege', at: point(wall) })
    const site = tower ?? production ?? (court !== undefined ? sites[0] : undefined)
    if (site) return report({ kind: 'siege', at: point(site), site: site.id })
  }
  const isolated = soldiers.find(
    (u) =>
      scouts.some((v) => v.hp > 0 && near(v.position, u.position, tuning.pursuit)) &&
      !near(u.position, capital, battle.sight) &&
      soldiers.filter((v) => near(v.position, u.position, tuning.guardRadius)).length <=
        Math.min(tuning.isolated, strength - 1),
  )
  if (isolated) return report({ kind: 'skirmish', at: point(isolated.position) })
  if (hall) return invade()
  const memory = previous?.objective.kind === 'skirmish' ? tuning.soldierMemory : tuning.memory
  if (previous && s.tick - previous.tick < memory * settings.tick && !sees(previous.objective.at))
    return previous
}

export function plan(
  s: State,
  report: Report | undefined,
  personality: number,
  postsAllowed: boolean,
): Objective {
  const post = postsAllowed ? s.forts.findIndex((f) => f.banner) : -1
  const known = report?.objective
  if (known?.kind === 'invasion') return known
  if (post >= 0 && (!known || personality === 3)) return { kind: 'skirmish', at: point(posts[post]!), post }
  return known ?? invasion()
}

export function partyLimit(goal: Objective) {
  if (goal.kind === 'raid') return tuning.raidSize
  if (goal.kind === 'skirmish') return tuning.skirmishSize
  return Infinity
}

export function selectParty(ready: Fighter[], count: number, goal: Objective) {
  const score = (u: Fighter) => {
    const rank = ranks[u.kind]
    if (goal.kind === 'raid') return rank.speed
    if (goal.kind === 'skirmish') return engine(u) ? 0 : rank.range
    if (goal.kind === 'siege') return engine(u) ? Number.MAX_SAFE_INTEGER : rank.range
    return 0
  }
  return ready
    .slice()
    .sort((a, b) => score(b) - score(a))
    .slice(0, Math.min(count, partyLimit(goal)))
}

export function send(s: State, group: Fighter[], objective: Objective) {
  const at = objective.kind === 'invasion' ? objective.at : landing(objective.at, s.sites).target
  for (const [i, u] of group.entries()) {
    u.file = filePosition(s, group, i, formationWidth(group.length))
    u.raid = true
    u.operation = { objective, started: s.tick, size: group.length }
    u.path = flying(u.kind)?[point(at)]:route(u.position, at, s.sites,u.kind==='guard' && !!house(s.realm.setup.rival).tides)
    if(!flying(u.kind))lanes(s, u)
  }
}

export function recall(s: State, u: Fighter) {
  u.file = undefined
  u.raid = false
  u.operation = undefined
  u.foe = undefined
  u.alert = undefined
  u.detour = undefined
  if (u.post) u.home = u.post
  u.post = undefined
  u.path = flying(u.kind)?[point(u.home)]:route(u.position, landing(u.home, s.sites).target, s.sites)
}

// Small outpost escorts count the main army only while that same army
// is still going to the same reported objective, with a credible force.
export function reinforcing(s:State, member:Fighter, goal:Objective) {
  const w=s.war, wave=w.wave, target=wave?.objective
  return !!(wave?.launched && target && !wave.ids.includes(member.id) &&
    target.court===goal.court && target.kind===goal.kind && near(target.at,goal.at,tuning.guardRadius) &&
    s.realm.towns.some(t=>t.hp && t.outpost && t.army.includes(member)) &&
    w.guards.filter(g=>g.hp && g.raid && wave.ids.includes(g.id)).length>=intel.breachParty)
}

// A longer defence should not make a healthy assault turn around mid-volley.
// Require this party's recent strike at the door. A nearby skirmish or a
// different army's attack cannot keep a stale invasion alive.
export function pressingHall(s: State, group: Fighter[], started: number) {
  if (
    s.war.difficulty < 2 ||
    !s.war.homeHP ||
    s.war.homeHit === undefined ||
    s.tick - s.war.homeHit > warlord.breachContact * settings.tick ||
    s.tick - started >= (warlord.waveLife + warlord.breachExtension) * settings.tick
  ) return false
  return group.some((u) =>
    u.hp && u.raid && u.attack >= started &&
    s.tick - u.attack <= warlord.breachContact * settings.tick &&
    sq(u.aim, meadow.drop) === 0 && near(u.position, meadow.drop, ranks[u.kind].range),
  )
}

// Reassess on approach. Once committed, finish the local task or break off.
export function review(s: State, group: Fighter[], report?: Report) {
  const op = group[0]?.operation
  if (!op) return false
  const goal = op.objective
  const court = goal.court
  if (court !== undefined && !standing(s, court)) return true
  if (group.length < op.size * tuning.retreat[goal.kind]) return true
  if(s.realm.setup.battle==='strategic'){
    if(fresh(s,report)&&report.tick===s.tick&&near(report.objective.at,goal.at,tuning.guardRadius)&&
      report.intel.defence>group.length+intel.tolerance+(group.some(engine)?intel.engineRelief:0) &&
      !reinforcing(s,group[0]!,goal))return true
    if(!op.contact && s.tick-op.started>=intel.fresh*settings.tick&&!fresh(s,report) &&
       !group.some(u=>near(u.position,goal.at,battle.sight)))return true
  }
  if (court !== undefined && s.tick - op.started >= warlord.waveLife * settings.tick) {
    // Let a continuous hold finish, but never start a second attempt on borrowed time.
    const held = court === 'main' ? s.war.occupation : s.realm.towns[court]!.occupation
    const radius = court === 'main' ? campaignRules.frontier.arrival / 2 : campaignRules.frontier.arrival
    return goal.kind !== 'invasion' || !held || !group.some((u) => near(u.position, goal.at, radius))
  }
  if (goal.kind === 'invasion') {
    if (s.realm.setup.battle === 'strategic')
      return s.tick - op.started >= warlord.waveLife * settings.tick && !pressingHall(s, group, op.started)
    // A full army committed to a rival hall need not split up for a passing scout.
    if (court !== undefined && group.length >= tuning.overwhelming) return false
    if (
      court === undefined &&
      s.war.difficulty >= 2 &&
      op.size >= warlord.campaignPush.min - warlord.keep &&
      group.some((u) => s.war.guards.includes(u))
    )
      return false
    // A scouting report elsewhere must not divert troops already at the capital.
    if (group.some((u) => near(u.position, goal.at, ranks[u.kind].range) && u.attack >= op.started))
      return false
    if (
      report?.tick === s.tick &&
      report.objective.court === court &&
      report.objective.kind !== 'invasion' &&
      group.some((u) => near(u.position, report.objective.at, battle.sight))
    ) {
      // Frontier fighters have no sentry post, but must obey the same detachment limits.
      const detachment = selectParty(group, group.length, report.objective)
      for (const u of group)
        if (!detachment.includes(u)) {
          recall(s, u)
        }
      send(s, detachment, report.objective)
    }
    return false
  }
  if (s.tick - op.started >= warlord.waveLife * settings.tick) return true
  if (!group.some((u) => near(u.position, goal.at, battle.sight))) return false
  const contact = op.contact ?? s.tick
  for (const u of group) u.operation!.contact = contact
  const elapsed = (s.tick - contact) / settings.tick
  if (goal.kind === 'siege') {
    if (goal.site === undefined)
      return !fortifications(s).some(v => sq(v, goal.at) === 0) && !pressAfterBreach(s, group, op)
    const sites = court === undefined ? s.sites : sitesAt(s, court)
    if (sites.some(v => v.id === goal.site && sq(v, goal.at) === 0)) return false
    // A coastal target can be rebuilt during the crossing. Only refresh
    // the ID once the party sees the very same plot, never through fog.
    const replacement = sites.find(v => sq(v, goal.at) === 0)
    if (!replacement) return !pressAfterBreach(s, group, op)
    for (const u of group) if (u.operation) u.operation.objective = { ...goal, site: replacement.id }
    return false
  }
  const seen = (p: Point) =>
    near(p, goal.at, battle.sight) && group.some((u) => near(p, u.position, battle.sight))
  const enemy = fieldArmy(s, court).filter((u) => seen(u.position))
  if (goal.kind === 'raid')
    return (
      elapsed >= tuning.raidSeconds ||
      enemy.length >= group.length ||
      !workersAt(s, court).some((v) => seen(v.position))
    )
  // Follow the observed fight while it remains in sight. Leave the scouting report untouched.
  if (goal.post === undefined && enemy.length) {
    const objective = { ...goal, at: point(enemy[0]!.position) }
    for (const u of group) u.operation!.objective = objective
  }
  return (
    elapsed >= tuning.skirmishSeconds ||
    enemy.length > group.length ||
    (goal.post === undefined ? !enemy.length : s.forts[goal.post]!.rival)
  )
}

// After confirming a breach, a strong party can press once to an adjacent
// target it can see. Keep its original deadline, losses and home reserve.
function pressAfterBreach(s: State, group: Fighter[], op: Operation) {
  if (
    s.realm.setup.battle !== 'strategic' || s.war.difficulty < 2 || op.pressed ||
    group.length < op.size * intel.pressWith || !s.war.guards.includes(group[0]!) ||
    homeAlarm(s, 'main')
  ) return false
  const report = strategicReport(s, group, undefined, op.objective.court)
  if (!report || (report.objective.kind !== 'siege' && report.objective.kind !== 'invasion') ||
    !opportunity(s, report, group)) return false
  send(s, group, report.objective)
  for (const u of group) {
    u.operation!.pressed = true
    u.operation!.started = op.started
    u.operation!.size = op.size
  }
  return true
}

// Strategic reports are snapshots. Never look up a reported building, its
// garrison or a worker's current position to calculate the decision score.
export type Intelligence={value:number;defence:number;fortified:boolean}
export function fresh(s:State,report?:Report): report is Report & {intel: Intelligence}{
  if(!report?.intel)return false
  const ttl=report.objective.kind==='raid'||report.objective.kind==='skirmish'?intel.moving:intel.fresh
  return s.tick>=report.tick && s.tick-report.tick<ttl*settings.tick
}
function strategicReport(s:State,scouts:Fighter[],previous?:Report,court?:Court):Report|undefined {
  const sees=(p:Point)=>scouts.some(u=>u.hp>0 && near(u.position,p,u.kind==='scout'?battle.scoutSight:battle.sight))
  const sites=(court===undefined?s.sites:sitesAt(s,court)).filter(sees)
  const walls=court===undefined?fortifications(s).filter(sees):[]
  const soldiers=fieldArmy(s,court).filter(u=>u.kind!=='scout' && sees(u.position))
  const capital=court===undefined?meadow.drop:pointOf(s,court)
  const candidates:Report[]=[]
  const add=(objective:Objective,value:number)=>{
    const guards=soldiers.filter(u=>near(u.position,objective.at,tuning.guardRadius)).length
    const towers = sites.filter(v => (v.kind === 'tower' || v.kind === 'hall') &&
      near(v, objective.at, campaign.range + ('level' in v && typeof v.level === 'number' ? v.level : 1))).length
    const turrets = walls.filter(v => v.kind === 'wall' && v.arrows && near(v, objective.at, campaign.range + 1)).length
    const blocked = walls.some(v => near(v, objective.at, tuning.guardRadius))
    // A small patrol can cut through a bare gate. A guarded breach, a
    // building behind the wall or covering fire still needs a siege party.
    const bareWall = objective.kind === 'siege' && objective.site === undefined && !guards
    const defence = guards * intel.defender + (towers + turrets) * intel.tower + (blocked ? intel.wall : 0)
    const fortified = !!(towers || turrets || (blocked && !bareWall))
    candidates.push({objective:court===undefined?objective:{...objective,court},tick:s.tick,
      intel:{value,defence,fortified}})
  }
  if(sees(capital))add({kind:'invasion',at:point(capital)},intel.value.hall)
  for(const v of sites) add({kind:'siege',site:v.id,at:point(v)},v.kind==='hall'||v.kind==='outpost'?intel.value.annex:
      recruits[v.kind]?intel.value.production:v.kind==='tower'?intel.value.breach:intel.value.site)
  for(const v of walls)add({kind:'siege',at:point(v)},intel.value.breach)
  for(const v of workersAt(s,court))if(sees(v.position))add({kind:'raid',at:point(v.position)},intel.value.worker)
  if (fresh(s,previous) && !sees(previous.objective.at)) candidates.push(previous)
  const value=(r:Report)=> r.intel!.value-r.intel!.defence*intel.penalty-(s.tick-r.tick)/settings.tick/intel.age
  return candidates.sort((a,b)=>value(b)-value(a)||b.tick-a.tick||
    a.objective.at.x-b.objective.at.x||a.objective.at.z-b.objective.at.z)[0]
}
export function homeAlarm(s:State,source:Court){
  const at=pointOf(s,source)
  const invaders:(Court|undefined)[]=opponents(s,source)
  if(side(s,source)!=='player')invaders.push(undefined)
  return invaders.some(court=>fieldArmy(s,court).filter(u=>u.kind!=='scout'&&near(u.position,at,battle.sight)).length>=intel.homeGuard)
}
export function opportunity(s:State,report:Report|undefined,army:Fighter[],water=false) {
  if(!fresh(s,report)) return false
  const {defence,fortified}=report.intel
  const siege=army.some(engine)
  if(fortified && !siege && army.length<tuning.overwhelming)return false
  if(!water && fortified && s.war.difficulty>=2 && army.length<intel.breachParty)return false
  if(army.length<Math.max(intel.minimum,1+defence-(siege?intel.engineRelief:0)))return false
  if(water||army.every(u=>flying(u.kind)))return true
  const start=army.find(u=>!flying(u.kind))!.position
  const at=landing(report.objective.at,[]).target
  if(near(start,at,region.unit))return true
  const path=route(start,at,[])
  return !!path.length && near(path[path.length-1]!,at,region.unit*2)
}
function chooseObserved(s:State,source:Court,enemies:(Court|undefined)[],reports:Reports|undefined,player:Report|undefined,ready?:Fighter[]){
  if(homeAlarm(s,source))return
  const base=pointOf(s,source)
  const available=ready??(source==='main'?s.war.guards:s.realm.towns[source]!.army)
    .filter(u=>u.hp>0&&u.kind!=='scout'&&!u.raid&&u.mission===undefined&&!u.board).slice(source==='main'?warlord.keep:campaignRules.frontier.reserve[s.war.difficulty]!)
  let winner:Objective | undefined, top=-Infinity
  for(const id of enemies){
    const r=id===undefined?player:reports?.[id]
    if(!fresh(s,r)||r.objective.court!==id)continue
    const army=id===undefined?available:available.filter(u=>!flying(u.kind))
    if(!opportunity(s,r,army))continue
    const score=r.intel.value-r.intel.defence*intel.penalty-Math.sqrt(sq(base,r.objective.at))/intel.travel-(s.tick-r.tick)/settings.tick/intel.age
    if(score>top){top=score;winner=r.objective}
  }
  return winner
}
