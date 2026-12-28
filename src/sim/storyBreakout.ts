import type { Point } from '../data/harbour'
import { region } from '../data/realm'
import { campaignRules } from '../data/saga'
import { breakout as op, choreography as cue, field, operations, type Mark } from '../data/stories'
import { locationOf as at } from '../data/storyMaps'
import type { Order, State } from './harbour'
import type { Battle } from './storyBattle'
import type { Run } from './stories'
import { closeTo, hull, screen, support, ranksAt } from './storyEvents'
import { sq } from './terrain'

export type Breakout = {
  cover: number[]
  relief: number[]
  danger: number
  follow?: Point
  risk?: 'admirals' | 'cavalry'
  freed?: number
  opened?: number
  saved?: number
  arrived?: number[]
  cutter?: number
  sunk?: number
  shots: number
  shot?: { from: Point; to: Point; tick: number; hit?: boolean }
}

export const blockadeShip = (s: State, b: Battle) => s.war.town.ships.find((v) => v.id === b.breakout?.cutter)

function grille(s: State, stable: boolean) {
  const first = stable ? op.west : op.north,
    last = stable ? op.east : op.south
  for (let offset: number = first; offset <= last; offset += region.unit) {
    const p = stable ? { x: offset, z: op.gate.z } : { x: op.gallery.x, z: offset }
    const kind = sq(p, stable ? op.gate : op.gallery) === 0 ? 'gate' : 'wall'
    s.realm.works.push({ ...p, kind, service: true, rival: true, hp: campaignRules.workHP[kind] })
  }
}
function lift(s: State, p: Point) {
  const gate = s.realm.works.find((w) => w.service && w.kind === 'gate' && sq(w, p) === 0)
  if (gate) gate.rival = false
}

export function prison(s: State, b: Battle, r: Run) {
  const x: Breakout = { cover: [], relief: [], shots: 0, danger: 0 }
  b.breakout = x
  b.entry = r.orders[4] === 'A' ? 'tables' : 'seal'
  b.control = { admirals: r.friend, cavalry: r.friend }
  if (r.orders[0] === 'B') {
    grille(s, false)
    b.control.gallery = r.friend
  }
  if (b.entry === 'tables') {
    // The guests who heard the runner are already in position. They
    // can fire from cover and can be commanded like the rest of the guard.
    x.cover = ranksAt(s, op.screen, op.guard, r.rival, 'bows').map((u) => u.id)
    b.assists.push('tables')
  }
}

export function warders(s: State, b: Battle, r: Run, m: Mark) {
  const p = at(m)
  switch (m) {
    case 'tables':
      screen(s, b, at('seal'), p, operations.guard, r.friend)
      break
    case 'gallery':
      screen(s, b, p, p, operations.strength, r.friend)
      screen(s, b, op.balcony, p, op.guard, r.friend, 'bows')
      break
    case 'admirals':
    case 'cavalry':
      screen(s, b, p, p, b.released.length ? op.guard : operations.guard, r.friend)
      break
    case 'turnGuns':
      screen(s, b, p, p, op.ward, r.friend)
      break
    case 'stableCourt':
      screen(s, b, at('tables'), p, op.ward, r.friend)
      break
  }
}

// The march button sends the guard first. At a contested post the
// Queen leaves when the guard signals. A manual move or halt supersedes
// that instruction, even on the tick the post falls.
export function followGuard(b: Battle, orders: Order[]) {
  const x = b.breakout!
  for (const [i, cmd] of orders.entries()) {
    if (cmd.type === 'move' && cmd.waitForGuard) {
      x.follow = { ...cmd.target }
      orders[i] = { type: 'stopQueen' }
    } else if (cmd.type === 'move' || cmd.type === 'stopQueen' || (cmd.type === 'realm' && cmd.queen))
      x.follow = undefined
  }
  if (x.follow && b.flags[0]) {
    orders.push({ type: 'move', target: x.follow })
    x.follow = undefined
  }
}

export function breakoutWatch(s: State, b: Battle, m: Mark) {
  const x = b.breakout!
  if (!s.war.yrsa.hp) {
    b.lost = 'royal'
    return false
  }
  const risk = b.cargo.find(
    (c) => c.id === undefined && s.war.guards.some((g) => g.hp && closeTo(c.at, g.position, field.arrival)),
  )?.source
  x.danger = risk ? (x.risk === risk ? x.danger + 1 : 1) : 0
  x.risk = risk === 'admirals' || risk === 'cavalry' ? risk : undefined
  if (x.danger >= op.loose) b.lost = 'hostage'

  const together =
    closeTo(s.position, at(m), field.radius) &&
    s.aboard === undefined &&
    b.cargo.every((c) => c.id !== undefined && closeTo(c.at, at(m), field.arrival))
  if (m !== 'turnGuns') return together
  const ship = blockadeShip(s, b)
  if (!ship?.hp) {
    x.sunk ??= s.tick
    if (x.shot && s.tick - x.shot.tick === op.flight) x.shot.hit = false
    return together
  }
  // A shot in the air survives a withdrawal and a checkpoint. Only
  // the commander and a rescued admiral together can order the next one.
  if (x.shot && s.tick - x.shot.tick === op.flight) {
    x.shot.hit = closeTo(ship, x.shot.to, campaignRules.dock)
    if (x.shot.hit) ship.hp = Math.max(0, ship.hp - op.gunDamage)
  }
  if (together && b.flags[0] && ship.hp && (!x.shot || s.tick - x.shot.tick >= op.salvo)) {
    x.shots++
    x.shot = { from: at(m), to: { x: ship.x, z: ship.z }, tick: s.tick }
    b.salvo = s.tick
  }
  if (!ship.hp) x.sunk = s.tick
  return !ship.hp && together
}

export function release(s: State, b: Battle, r: Run, m: Mark) {
  const x = b.breakout!
  x.follow = undefined
  if (m === 'seal') b.assists.push(m)
  if (m === 'orchestra') support(s, b, m, r.hero, 'foot', op.guard)
  if (m === 'gallery') {
    lift(s, op.gallery)
    b.control!.gallery = r.hero
  }
  if (m === 'turnGuns' || m === 'stableCourt') {
    if (m === 'stableCourt') lift(s, op.gate)
    x.opened = s.tick
    b.control![m] = r.hero
    return
  }
  if (m !== 'admirals' && m !== 'cavalry') return
  b.released.push(m)
  const naval = m === 'admirals'
  b.control![m] = naval ? r.rival : r.hero
  if (x.freed) {
    x.saved = s.tick
    b.deadline = undefined
    return
  }
  x.freed = s.tick
  b.deadline = s.tick + op.capture
  x.relief = ranksAt(s, at(m), op.relief, naval ? r.rival : r.hero, naval ? 'bows' : 'horse').map((u) => u.id)
  b.assists.push(m)
  if (naval) {
    x.cutter = hull(s, r.friend, op.blockade, cue.warship, true).id
    b.control!.turnGuns = r.friend
  } else {
    grille(s, true)
    b.control!.stableCourt = r.friend
  }
}
