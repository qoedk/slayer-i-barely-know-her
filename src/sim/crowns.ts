import { battle, ranks } from '../data/battle'
import { campaign } from '../data/expansion'
import { crosses } from './barriers'
import { flying } from '../data/flight'
import { settings as cfg, type Point } from '../data/harbour'
import { snatch as rules } from '../data/modes'
import { meadow } from '../data/settlement'
import { region, homeTerritory } from '../data/realm'
import type { State } from './harbour'
import { fighter, type Fighter } from './battle'
import { side, pointOf, type Court, type Side } from './operations'
import { landing, route } from './paths'
import { complete } from './settlement'
import { cell, centre, length, passable, sq, water, nearest } from './terrain'

export type Owner = 'player' | Court
export type CrownState =
  | { status: 'home' | 'retired' }
  | { status: 'dropped'; at: Point }
  | { status: 'carried'; unit: number; by: Owner; last: Point }
export type Crown = {
  owner: Owner
  stand: Point
  state: CrownState
  // Only sightings enter the fog cache. A ship does not disclose its track.
  seen: Partial<Record<Side, Point>>
  // The last opposing stand this court actually saw heavily guarded.
  guarded?: { owner: Owner; tick: number }
}
export type Result = 'victory' | 'defeat' | 'draw'
export type Contest = {
  crowns: Crown[]
  result?: { outcome: Result; tick: number; reason: 'score' | 'elimination' }
  notices: { owner: Owner; event: 'stolen' | 'drop' | 'home' | 'retired' | 'score' | 'draw'; tick: number }[]
}
export type CrownOrder = { type: 'snatch'; id: number; owner: Owner }
type Actor = { owner: Owner; u: Fighter; at: Point; aboard: boolean }
const point = ({ x, z }: Point) => ({ x, z })
const close = (p: Point, q: Point) => sq(p, q) <= rules.radius ** 2
export function allegiance(s: State, owner: Owner): Side {
  return owner === 'player' ? 'player' : side(s, owner)
}
function base(s: State, owner: Owner) {
  return owner === 'player' ? meadow.drop : pointOf(s, owner)
}
function army(s: State, owner: Owner) {
  return owner === 'player' ? s.war.army : owner === 'main' ? s.war.guards : s.realm.towns[owner]!.army
}
export function survivingHall(s: State) {
  if (s.war.homeHP) return 0
  if (s.captured) return -1
  return s.sites.find((v) => v.kind === 'hall' && complete(v))?.id
}
function alive(s: State, owner: Owner) {
  if (owner === 'player') return survivingHall(s) !== undefined
  if (owner === 'main') return !!s.war.town.hall || s.realm.towns.some((t) => t.outpost && t.hp)
  return !!s.realm.towns[owner]?.hp
}
// Stable tile order is the tiebreaker for a sinking ship and for missing ground.
function legal(s: State, p: Point) {
  return (
    !water(p) &&
    (homeTerritory(p)
      ? sq(landing(p, s.sites).target, p) === 0
      : passable(cell(p)) && sq(nearest(p), p) === 0) &&
    s.sites.every((v) => sq(v, p) > meadow.clearance ** 2) &&
    s.realm.works.every((v) => sq(v, p) > region.unit ** 2) &&
    s.war.town.sites.every((v) => sq(v, p) > meadow.clearance ** 2) &&
    sq(p, battle.keep) > (battle.keepSize + region.unit) ** 2
  )
}
function reachable(s: State, from: Point, to: Point) {
  if (close(from, to)) return true
  const path = route(from, to, s.sites)
  return !!path.length && close(path[path.length - 1]!, to)
}
function ground(s: State, at: Point, origins: Point[]) {
  if (homeTerritory(at) && legal(s, at) && origins.some((q) => reachable(s, q, at))) return point(at)
  const points: { i: number; d: number }[] = []
  for (let i = 0; i < length; i++)
    if (passable(i) || homeTerritory(centre(i))) points.push({ i, d: sq(centre(i), at) })
  points.sort((a, b) => a.d - b.d || a.i - b.i)
  for (const item of points) {
    const p = centre(item.i)
    if (legal(s, p) && origins.some((q) => reachable(s, q, p))) return p
  }
}
function makeStand(s: State, owner: Owner) {
  const origin = base(s, owner)
  const target = { x: origin.x + rules.standOffset, z: origin.z }
  const land = landing(target, s.sites).target
  return point(legal(s, land) && reachable(s, origin, land) ? land : (ground(s, target, [origin]) ?? origin))
}
export function beginContest(s: State) {
  const owners: Owner[] = ['player', 'main', ...s.realm.towns.flatMap((t, i) => (t.outpost ? [] : [i]))]
  const contest: Contest = { crowns: [], notices: [] }
  for (const owner of owners) {
    const stand = makeStand(s, owner)
    contest.crowns.push({ owner, stand, state: { status: 'home' }, seen: {} })
    const start = landing({ x: stand.x - rules.standGap, z: stand.z }, s.sites).target
    army(s, owner).push(fighter('scout', s.war.next++, reachable(s, start, stand) ? start : stand))
  }
  return contest
}
export function contenders(s: State) {
  const people: Actor[] = []
  function add(owner: Owner, group: Fighter[], transport?: Point) {
    for (const u of group) {
      if (u.hp <= 0) continue
      people.push({ owner, u, at: transport ?? u.position, aboard: !!transport })
      if (u.passengers) add(owner, u.passengers, transport ?? u.position)
    }
  }
  add('player', s.war.army)
  add('main', s.war.guards)
  for (const [i, t] of s.realm.towns.entries()) if (t.hp) add(t.outpost ? 'main' : i, t.army)
  for (const v of s.realm.ships) if (v.hp) add('player', v.army, v)
  for (const v of s.war.town.ships) if (v.hp) add('main', v.army, v)
  return people
}
export const carrying = (s: State, id: number) =>
  s.contest?.crowns.find((c) => c.state.status === 'carried' && c.state.unit === id)
// A guard at a post can recover a crown by contact. Keep posted units out of
// the pool of riders and escorts available for a new mission.
const onFoot = (v: Actor) => !v.aboard && !v.u.tower && !flying(v.u.kind)
const field = (v: Actor) => onFoot(v) && !v.u.station
const spot = (c: Crown) =>
  c.state.status === 'carried' ? c.state.last : c.state.status === 'dropped' ? c.state.at : c.stand
function sees(s: State, people: Actor[], team: Side, p: Point) {
  if (team === 'player') return s.chart[cell(p)] === 255
  return (
    people.some(
      (v) =>
        !v.aboard &&
        allegiance(s, v.owner) === team &&
        sq(v.at, p) <= (v.u.kind === 'scout' ? battle.scoutSight : battle.sight) ** 2,
    ) ||
    !!s.contest?.crowns.some(
      (c) =>
        allegiance(s, c.owner) === team &&
        c.state.status !== 'retired' &&
        sq(c.stand, p) <= battle.sight ** 2,
    )
  )
}

// A public stand can be scouted even under fog. Only a seen loose crown or a
// visible home crown accepts an order. An already ordered rider keeps riding
// into the fog, without learning about a moving target.
export function crownView(s: State, c: Crown, team: Side = 'player', people = contenders(s)) {
  if (c.state.status === 'retired') return { at: c.stand, live: false }
  const at = spot(c)
  const live =
    (c.state.status === 'carried' && allegiance(s, c.state.by) === team) ||
    (c.state.status === 'home' && allegiance(s, c.owner) === team) ||
    sees(s, people, team, at)
  return { at: live ? at : (c.seen[team] ?? c.stand), live }
}
export function orderCrown(s: State, cmd: CrownOrder) {
  const c = s.contest?.crowns.find((v) => v.owner === cmd.owner)
  const u = s.war.army.find((a) => a.id === cmd.id && a.kind === 'scout' && a.hp > 0)
  if (!c || !u || u.station || u.tower || c.state.status === 'retired') return
  if (carrying(s, u.id)) {
    if (cmd.owner === 'player') ride(s, u, c.stand)
    return
  }
  if (c.state.status === 'carried') return
  const own = allegiance(s, c.owner) === 'player'
  if ((!own || c.state.status === 'dropped') && !crownView(s, c).live) return
  ride(s, u, spot(c), own ? undefined : c.owner)
}
function ride(s: State, u: Fighter, p: Point, target?: Owner) {
  u.explore = false
  u.snatch = target
  u.patrol = undefined
  u.board = undefined
  u.pending = []
  u.focus = undefined
  u.action = 'move'
  u.detour = undefined
  u.path = route(u.position, p, s.sites)
}
function notice(s: State, c: Crown, event: Contest['notices'][number]['event']) {
  s.contest!.notices.push({ owner: c.owner, event, tick: s.tick })
}
function reset(s: State, c: Crown) {
  c.state = { status: 'home' }
  c.seen = {}
  notice(s, c, 'home')
}
function result(s: State, teams: Set<Side>, reason: 'score' | 'elimination') {
  const outcome = teams.size !== 1 ? 'draw' : teams.has('player') ? 'victory' : 'defeat'
  s.contest!.result = { outcome, reason, tick: s.tick + 1 }
  if (outcome === 'draw') notice(s, s.contest!.crowns[0]!, 'draw')
  else s.war.events.push(outcome)
}
// Adjudicate once, after deaths, embarkation and ordinary sight. The transient
// references in 'before' preserve the final position of a transport just sunk.
export function resolveCrowns(s: State, before: Actor[] = []) {
  const game = s.contest
  if (!game || game.result) return
  const people = contenders(s).sort((a, b) => a.u.id - b.u.id)
  const active = game.crowns.filter((c) => c.state.status !== 'retired' && alive(s, c.owner))
  const teams = new Set(active.map((c) => allegiance(s, c.owner)))
  const recovered = new Set<Crown>()
  game.notices = game.notices.filter((n) => s.tick - n.tick < rules.alert * cfg.tick)
  for (const c of game.crowns) {
    if (c.state.status === 'retired') continue
    if (!active.includes(c)) {
      c.state = { status: 'retired' }
      c.seen = {}
      notice(s, c, 'retired')
      continue
    }
    const st = c.state
    if (st.status !== 'carried') continue
    const a = people.find((v) => v.owner === st.by && v.u.id === st.unit && v.u.kind === 'scout')
    if (!active.some((other) => other.owner === st.by)) {
      reset(s, c)
      recovered.add(c)
    } else if (!a || a.u.station || a.u.tower) {
      const lost = before.find((v) => v.u.id === st.unit && v.owner === st.by)?.at ?? st.last
      const at = ground(
        s,
        lost,
        active.map((v) => v.stand),
      )
      if (at) {
        c.state = { status: 'dropped', at }
        notice(s, c, 'drop')
      } else {
        reset(s, c)
        recovered.add(c)
      }
    } else {
      st.last = point(a.at)
      a.u.explore = false
      a.u.snatch = undefined
    }
  }
  // Recoveries at every stand precede all hostile claims and all scores.
  for (const c of active) {
    const st = c.state
    if (st.status !== 'dropped') continue
    const team = allegiance(s, c.owner)
    if (
      people.some((v) => onFoot(v) && allegiance(s, v.owner) === team && close(v.at, st.at)) ||
      (team === 'player' &&
        ((!s.aboard && s.war.yrsa.hp && close(s.position, st.at)) ||
          s.workers.some((w) => !w.aboard && w.job.type !== 'home' && close(w.position, st.at)))) ||
      (team === 'rival' && s.war.hilda.hp && close(s.war.hilda.position, st.at))
    ) {
      reset(s, c)
      recovered.add(c)
    }
  }
  for (const c of active) {
    if (recovered.has(c) || c.state.status === 'carried') continue
    const pick = people.find(
      (v) =>
        field(v) &&
        v.u.kind === 'scout' &&
        v.u.snatch === c.owner &&
        active.some((a) => a.owner === v.owner) &&
        allegiance(s, v.owner) !== allegiance(s, c.owner) &&
        !carrying(s, v.u.id) &&
        close(v.at, spot(c)),
    )
    if (!pick) continue
    const where = point(spot(c))
    c.state = { status: 'carried', unit: pick.u.id, by: pick.owner, last: point(pick.at) }
    c.seen[allegiance(s, c.owner)] = where
    pick.u.snatch = undefined
    pick.u.explore = false
    pick.u.pending = []
    pick.u.path = []
    pick.u.action = 'hold'
    notice(s, c, 'stolen')
  }
  for (const p of people) {
    if (
      p.u.snatch !== undefined &&
      !active.some((c) => c.owner === p.u.snatch && !recovered.has(c) && c.state.status !== 'carried')
    )
      p.u.snatch = undefined
  }
  const scores = new Set<Side>()
  for (const c of active) {
    for (const team of teams) {
      const view = crownView(s, c, team, people)
      if (view.live) c.seen[team] = point(view.at)
    }
    const st = c.state
    if (st.status !== 'carried') continue
    const own = active.find((v) => v.owner === st.by)
    const carrier = people.find((p) => p.u.id === st.unit && p.owner === st.by)
    if (own?.state.status === 'home' && carrier && field(carrier) && close(carrier.at, own.stand)) {
      scores.add(allegiance(s, own.owner))
      notice(s, c, 'score')
    }
  }
  if (teams.size <= 1) result(s, teams, 'elimination')
  else if (scores.size) result(s, scores, 'score')
}

// A nearby rider can identify the section across its next stride. A wall
// beyond sight, an allied fortification or a cleared path gives no order.
function obstruction(s: State, team: Side, rider: Fighter) {
  const next = rider.path[0]
  if (!next || !s.war.difficulty || s.realm.truce > s.tick) return
  return s.realm.works.find(
    (w) =>
      w.hp > 0 &&
      (w.kind === 'wall' || w.kind === 'gate') &&
      (w.rival ? team !== 'rival' : team !== 'player') &&
      close(rider.position, w) &&
      crosses(rider.position, next, w),
  )
}

// Recheck the order on every strike. If the scout turns, boards, dies
// or finds another way through, there is no longer a breach to make.
export function escortTarget(s: State, u: Fighter, team: Side) {
  const goal = u.path.at(-1)
  if (!goal || !s.contest || !s.realm.works.length || u.kind === 'scout' || flying(u.kind)) return
  if (sq(u.position, goal) > Math.max(campaign.wallReach, ranks[u.kind].range) ** 2) return
  const wall = s.realm.works.find((w) => sq(w, goal) === 0)
  if (
    wall &&
    contenders(s).some(
      (p) =>
        p.u.kind === 'scout' &&
        field(p) &&
        allegiance(s, p.owner) === team &&
        obstruction(s, team, p.u) === wall,
    )
  )
    return wall
}

// A scout can ride towards a public stand without a report. A theft still
// requires sight, and a pursuit uses only the team's last observation.
export function planCrowns(s: State) {
  const game = s.contest
  if (!game || game.result || s.tick % (cfg.tick * rules.rethink)) return
  const people = contenders(s)
  for (const own of game.crowns) {
    const owner = own.owner
    if (owner === 'player' || own.state.status === 'retired') continue
    const team = allegiance(s, owner)
    const group = people.filter((v) => v.owner === owner && field(v))
    const rider = group.find((v) => v.u.kind === 'scout')?.u
    const holding = rider && carrying(s, rider.id)
    const view = (c: Crown) => crownView(s, c, team, people)
    const defending =
      own.state.status === 'home'
        ? game.crowns.find(
            (c) =>
              allegiance(s, c.owner) === team &&
              (c.state.status === 'carried' || c.state.status === 'dropped'),
          )
        : own
    const danger = defending && view(defending)
    const soldiers = group
      .map((v) => v.u)
      .filter((u) => u.kind !== 'scout' && !u.board && !u.raid && u.mission === undefined && !u.post)
    const protect = (u: Fighter, p: Point) => {
      const dest = landing(p, s.sites).target
      if (
        sq(u.position, dest) < rules.radius ** 2 ||
        u.target ||
        (u.path.length && close(u.path.at(-1)!, dest))
      )
        return
      u.path = route(u.position, dest, s.sites)
    }
    const nearestTo = (p: Point) => (a: Fighter, b: Fighter) =>
      sq(a.position, p) - sq(b.position, p) || a.id - b.id
    if (danger) {
      // On losing sight, check the last report and then patrol the public
      // scoring locations. Never route to the hidden rider's true position.
      const likely = game.crowns
        .filter((c) => c.state.status !== 'retired' && allegiance(s, c.owner) !== team)
        .sort((a, b) => sq(a.stand, danger.at) - sq(b.stand, danger.at))
      const chase = soldiers
        .sort(nearestTo(danger.at))
        .splice(0, holding ? Math.max(1, soldiers.length - 1) : rules.escort)
      for (const [i, u] of chase.entries()) {
        const next = likely[(Math.floor(s.tick / (cfg.tick * rules.search)) + i) % likely.length]
        // Finish a search once the last known tile has been checked. Going
        // back as soon as the tile leaves sight traps patrols on the fog line.
        const searching = likely.some((c) => u.path.length && close(u.path.at(-1)!, c.stand))
        if (!danger.live && searching) continue
        const pursue = danger.live || !next || !sees(s, people, team, danger.at)
        protect(u, pursue ? danger.at : next.stand)
      }
    }
    if (!rider) continue
    if (holding) {
      if (!close(rider.position, own.stand) && (!rider.path.length || !close(rider.path.at(-1)!, own.stand)))
        ride(s, rider, own.stand)
    } else if (danger && defending?.state.status === 'dropped' && (danger.live || !soldiers.length)) {
      if (!close(rider.position, danger.at)) ride(s, rider, danger.at)
    } else if (!s.war.difficulty || s.realm.truce > s.tick) {
      // Peaceful courts still retrieve a missing crown and finish a return.
      if (rider.snatch !== undefined || !close(rider.position, own.stand)) ride(s, rider, own.stand)
    } else if (s.tick >= rules.startDelay[s.war.difficulty]! * cfg.tick) {
      const enemies = game.crowns.filter(
        (c) =>
          allegiance(s, c.owner) !== team && c.state.status !== 'retired' && c.state.status !== 'carried',
      )
      const guards = (at: Point) =>
        people.filter(
          (a) =>
            !a.aboard &&
            !a.u.hidden &&
            a.u.kind !== 'scout' &&
            allegiance(s, a.owner) !== team &&
            sq(a.at, at) <= rules.watch ** 2 &&
            sees(s, people, team, a.at),
        ).length
      const weight = (c: Crown) => {
        const at = view(c).at
        return Math.sqrt(sq(rider.position, at)) + guards(at) * rules.watch
      }
      // A replacement may try another stand for one search interval.
      // Keep the current ride committed even if the sentries leave sight.
      if (own.guarded && s.tick - own.guarded.tick >= cfg.tick * rules.search) delete own.guarded
      const choices =
        enemies.length > 1 && own.guarded ? enemies.filter((v) => v.owner !== own.guarded!.owner) : enemies
      // A sentry entering and leaving sight can reverse the preferred target
      // every second. Finish the current search while the visible or last
      // known destination is still valid. Theft still requires live sight.
      const goal = rider.path.at(-1)
      const c =
        enemies.find((v) => v.owner === rider.snatch) ??
        (goal && enemies.find((v) => close(goal, view(v).at))) ??
        choices.sort((a, b) => weight(a) - weight(b))[0]
      if (c) {
        const { live, at } = view(c)
        // Do not automatically claim unseen loot just because a rider went
        // looking in the right place. Recheck on the next decision tick.
        if (live) {
          rider.snatch = c.owner
          if (enemies.length > 1 && c.state.status === 'home' && guards(at) > rules.escort)
            own.guarded = { owner: c.owner, tick: s.tick }
        }
        if (!close(rider.position, at) && (!rider.path.length || !close(rider.path.at(-1)!, at)))
          ride(s, rider, at, live ? c.owner : undefined)
      }
    }
    const allies = people.filter((p) => !p.aboard && allegiance(s, p.owner) === team && carrying(s, p.u.id))
    const leader = allies[0]?.u ?? rider
    const wall = obstruction(s, team, leader)
    for (const u of soldiers.sort(nearestTo(leader.position)).slice(0, rules.escort)) {
      if (!wall || u.target) protect(u, leader.position)
      else if (!u.path.length || sq(u.path.at(-1)!, wall)) u.path = route(u.position, point(wall), s.sites)
    }
  }
}

// Validate references before a decoded game or synced slot becomes playable.
// This runs without regenerating the map (the current match may still be open).
export function validContest(s: State) {
  const game = s.contest
  if (s.realm.setup.battle !== 'crown' || s.realm.setup.tutorial) return game === undefined
  if (
    !game ||
    !Array.isArray(game.crowns) ||
    !Array.isArray(game.notices) ||
    game.crowns.length !== 2 + s.realm.setup.mode
  )
    return false
  const owners: Owner[] = ['player', 'main', ...s.realm.towns.flatMap((t, i) => (t.outpost ? [] : [i]))]
  if (owners.length !== game.crowns.length) return false
  const actors = contenders(s)
  const occupied = new Set<number>()
  const valid = (p: Point) =>
    p &&
    Number.isFinite(p.x) &&
    Number.isFinite(p.z) &&
    p.x >= region.west &&
    p.x <= region.east &&
    p.z >= region.north &&
    p.z <= region.south
  if (
    game.result &&
    (!['victory', 'defeat', 'draw'].includes(game.result.outcome) ||
      !['score', 'elimination'].includes(game.result.reason) ||
      game.result.tick !== s.tick)
  )
    return false
  if (
    game.notices.some(
      (n) =>
        !owners.includes(n.owner) ||
        !Number.isSafeInteger(n.tick) ||
        n.tick > s.tick ||
        !['stolen', 'drop', 'home', 'retired', 'score', 'draw'].includes(n.event),
    )
  )
    return false
  return game.crowns.every((c, i) => {
    const state = c.state
    if (c.owner !== owners[i] || !valid(c.stand) || !c.seen || !Object.values(c.seen).every(valid))
      return false
    if (
      c.guarded !== undefined &&
      (!c.guarded ||
        !owners.includes(c.guarded.owner) ||
        allegiance(s, c.owner) === allegiance(s, c.guarded.owner) ||
        !Number.isSafeInteger(c.guarded.tick) ||
        c.guarded.tick < 0 ||
        c.guarded.tick > s.tick)
    )
      return false
    if (state.status === 'home' || state.status === 'retired') return !('unit' in state) && !('at' in state)
    if (state.status === 'dropped') return valid(state.at) && !('unit' in state)
    if (
      state.status !== 'carried' ||
      !valid(state.last) ||
      !owners.includes(state.by) ||
      allegiance(s, state.by) === allegiance(s, c.owner) ||
      occupied.has(state.unit)
    )
      return false
    occupied.add(state.unit)
    const matches = actors.filter(
      (a) => a.owner === state.by && a.u.id === state.unit && a.u.kind === 'scout',
    )
    return matches.length === 1 && !matches[0]!.u.tower && !matches[0]!.u.station
  })
}
