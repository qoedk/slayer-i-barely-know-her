import { disband, type DisbandOrder } from './disband'
import { beginContest, contenders, planCrowns, resolveCrowns, type Contest } from './crowns'
import { battleType } from '../data/modes'
import {flying} from '../data/flight'
import { haus, classroom } from '../data/haus'
import { prepareClass, enrol, lessonOrder, observeLesson, type LessonOrder } from './haus'
import type { MatchTrace } from './trace'
import { conceal } from './shinobi'
import { guardMovement } from './barriers'
import { supplyCamps, realm, direct, councilTick, standard, type Setup, type Directive } from './realm'
import { homeTerritory, starts } from '../data/realm'
import { economy, meadow } from '../data/settlement'
import { battle } from '../data/battle'
import { targets } from './rival'
import { generate, cell, passable, sq } from './terrain'
import { decree, courtTick, type Decree } from './court'
import { registerCamps, militaryCommand, battleTick, skirmish, type MilitaryOrder } from './battle'
import { expedition, scout } from './scouting'
import { harbourDay } from './life'
import { settings as cfg, type Point, type Age } from '../data/harbour'
import { clear, landing, route, walk } from './paths'
import { settlementCommand, settlement, economyTick, type Command } from './settlement'
export { landing } from './paths'

export type Order =
  | DisbandOrder
  | LessonOrder
  | Directive
  | { type: 'court'; decree: Decree }
  | Command
  | MilitaryOrder
  | { type: 'assist' }
  | { type: 'stopQueen' }
  | { type: 'move'; target: Point; escort?: number[]; append?: boolean; waitForGuard?: boolean }
  | { type: 'age'; age: Age }
export function start(setup: Setup = standard) {
  const rules=battleType(setup)
  if (setup.battle!==undefined) setup={...setup,battle:rules}
  setup = { ...setup, starts: setup.seed ? (setup.starts ?? starts.version) : 0 }
  // The guided lessons retain their scripted targets. Older saves have no port ID.
  setup.waterfront ??= setup.port === undefined ? 1 : 0
  setup.port = setup.tutorial ? 0 : (setup.faction ?? 0)
  if (setup.tutorial) setup.temper = 0
  generate(setup.seed, [], setup.mode, false, setup.terrain, setup.starts, setup.port, setup.waterfront === 1, setup.theatre)
  const war = skirmish()
  war.difficulty = setup.temper
  war.aggressive = !!setup.temper
  const map = realm(setup),
    village = settlement()
  supplyCamps(map, village.nodes)
  if (setup.tutorial) village.stock = { ...(setup.tutorial >= 3 ? classroom.stock : haus.grant) }
  if (setup.tutorial === 3 || setup.tutorial === 4) prepareClass(setup.tutorial,village,war,map)
  const state={
    contest:undefined as Contest|undefined,
    lesson: setup.tutorial ? enrol() : undefined,
    realm: map,
    ...village,
    war,
    ...expedition(),
    village: harbourDay(),
    tick: 0,
    aboard: undefined as number | undefined,
    escort: [] as number[],
    position: { ...cfg.spawn } as Point,
    path: [] as Point[],
    waypoints: [] as Point[],
    age: cfg.initialAge,
  }
  if(rules==='crown')state.contest=beginContest(state)
  return state
}
export type State = ReturnType<typeof start>
// Give a marching column room before shoulders meet. Idle units keep their jobs and
// take a short walk perpendicular to the approaching route, never a shove along it.
function makeRoom(s: State) {
  const people = [...s.workers.filter((w) => !w.aboard), ...s.war.army.filter(u=>!flying(u.kind))]
  const movers = [...people, s].filter((u) => u.path.length)
  for (const a of people) {
    a.sidestep = undefined
    if (a.path.length || ('job' in a ? a.job.type !== 'idle' : a.action !== 'hold' || a.target || a.moving))
      continue
    for (const v of movers) {
      if (sq(a.position, v.position) > battle.yieldAhead ** 2) continue
      const q = v.path[0]!,
        dx = q.x - v.position.x,
        dz = q.z - v.position.z
      const len = Math.sqrt(dx * dx + dz * dz)
      if (!len) continue
      const x = a.position.x - v.position.x,
        z = a.position.z - v.position.z
      const along = (x * dx + z * dz) / len,
        across = (z * dx - x * dz) / len
      if (along < 0 || along > len + battle.gap || Math.abs(across) >= battle.gap) continue
      const side = Math.sign(across) || (a.id % 2 ? 1 : -1)
      const stride = (Math.min(battle.gap - Math.abs(across), battle.yieldSpeed / cfg.tick) * side) / len
      const p = { x: a.position.x - dz * stride, z: a.position.z + dx * stride }
      if (homeTerritory(p) ? !clear(p, s.sites) : !passable(cell(p))) continue
      if (
        people.some(
          (b) =>
            b !== a &&
            b !== v &&
            sq(p, b.position) < economy.separation ** 2 &&
            sq(p, b.position) < sq(a.position, b.position),
        )
      )
        continue
      a.sidestep = { x: -dz * side, z: dx * side }
      a.position = p
      break
    }
  }
}
export function step(s: State, orders: Order[] = [], trace?: MatchTrace) {
  if (s.contest?s.contest.result:!s.war.homeHP) return
  const before=s.contest?.crowns.some(c=>c.state.status==='carried')?contenders(s):undefined
  // A cancellation placed on the last tick still reaches the shipyard before launch.
  for (const cmd of orders) if (cmd.type === 'realm' && cmd.action === 'cancelShip') direct(s, cmd)
  courtTick(s)
  const commands: Command[] = []
  const military: MilitaryOrder[] = []
  for (const cmd of orders) {
    if (cmd.type === 'disband') {
      const released = disband(s, cmd)
      trace?.disband?.(released)
      continue
    }
    if (cmd.type === 'lesson') {
      lessonOrder(s, cmd.action)
      continue
    }
    if (cmd.type === 'realm') {
      const gold = s.realm.gold
      if (cmd.action !== 'cancelShip') direct(s, cmd, trace)
      if(s.lesson && cmd.action==='trade' && gold!==s.realm.gold) s.lesson.traded=true
      continue
    }
    // Mixed production commands must keep their input order within a tick.
    if (cmd.type === 'train') {
      settlementCommand(s, cmd)
      continue
    }
    if (cmd.type === 'enlist' || cmd.type === 'withdraw' || cmd.type === 'scout') {
      if (cmd.type === 'enlist') registerCamps(s)
      militaryCommand(s, cmd)
      continue
    }
    if (cmd.type === 'assist') continue
    if (cmd.type === 'court') {
      const before = s.war.difficulty
      decree(s, cmd.decree)
      if (before !== s.war.difficulty) trace?.difficulty(before, s.war.difficulty)
    } else if (cmd.type === 'age') s.age = cmd.age
    else if (cmd.type === 'stopQueen') {
      s.war.yrsa.board = undefined
      s.path = []
      s.waypoints = []
      s.escort = []
    } else if (cmd.type === 'move') {
      if (!s.war.yrsa.hp || s.aboard) continue
      s.war.yrsa.board = undefined
      if (!Number.isFinite(cmd.target.x) || !Number.isFinite(cmd.target.z)) continue
      s.escort = cmd.escort ?? []
      if (cmd.append && (s.path.length || s.waypoints.length)) s.waypoints.push({ ...cmd.target })
      else {
        s.waypoints = []
        s.path = route(s.position, landing(cmd.target, s.sites).target, s.sites)
      }
    } else if (
      cmd.type === 'snatch' ||
      cmd.type === 'march' ||
      cmd.type === 'assault' ||
      cmd.type === 'recall' ||
      cmd.type === 'embarkAir' || cmd.type === 'landAir' || cmd.type === 'decoy' ||
      cmd.type === 'halt' ||
      cmd.type === 'explore'
    )
      military.push(cmd)
    else commands.push(cmd)
  }
  if (!s.path.length && s.waypoints.length)
    s.path = route(s.position, landing(s.waypoints.shift()!, s.sites).target, s.sites)
  const enforce = guardMovement(s)
  const advance = economyTick(
    s,
    commands,
    orders.some((cmd) => cmd.type === 'assist'),
    trace,
  )
  if (advance) walk(s.position, s.path, cfg.speed / cfg.tick)
  if(s.contest)planCrowns(s)
  councilTick(s)
  battleTick(s, military, trace)
  makeRoom(s)
  // Pursuit, knockback and formation spacing can move units off the navigation grid.
  // Nobody stands inside a building, ours or Frostholm's.
  const rival = s.captured ? [] : [...targets(s.war.town), { ...battle.keep, size: battle.keepSize }]
  if (s.sites.length || rival.length) {
    const buildings = [...s.sites, ...rival]
    const outside = (p: Point, path: Point[]) => {
      let blocked = false
      for (const v of buildings) {
        const gap = 'size' in v ? v.size : meadow.clearance
        const x = p.x - v.x,
          z = p.z - v.z
        if (Math.abs(x) >= gap || Math.abs(z) >= gap) continue
        const axis = Math.abs(x) > Math.abs(z) ? 'x' : 'z'
        const side = p[axis] < v[axis] ? -1 : 1
        p[axis] = v[axis] + side * gap
        // Ignore a shove or formation shift away from the order. The
        // regional router already accounts for the player's own sites.
        const along = axis === 'x' ? 'z' : 'x'
        const next = path[0]
        if (
          next &&
          (next[axis] - p[axis]) * side < 0 &&
          Math.abs(next[along] - v[along]) < gap &&
          rival.includes(v)
        ) blocked = true
      }
      // A building can go up across an existing regional order. Rejoin
      // the same destination using only locally visible rival obstacles.
      if (!blocked || homeTerritory(p)) return
      const goal = path.at(-1)!
      const visible = rival.filter((v) => sq(p, v) <= battle.sight ** 2)
      const next = route(p, goal, [...s.sites, ...visible])
      if (next.length && sq(next.at(-1)!, goal) === 0) path.splice(0, path.length, ...next)
    }
    if (!s.aboard) outside(s.position, s.path)
    for (const a of s.war.army) if (!flying(a.kind)) outside(a.position, a.path)
    for (const a of s.war.guards) if (!flying(a.kind)) outside(a.position, a.path)
    for (const a of s.workers) if (!a.aboard && a.job.type !== 'home') outside(a.position, a.path)
    for (const town of s.realm.towns) {
      for (const a of town.army) outside(a.position, a.path)
      for (const a of town.hands) outside(a.position, a.path)
    }
  }
  scout(s)
  enforce?.()
  conceal(s)
  if (s.contest) resolveCrowns(s,before)
  if (s.lesson) observeLesson(s)
  s.tick++
}
