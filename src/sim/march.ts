import {flying} from '../data/flight'
import { battle, ranks } from '../data/battle'
import { dynasty, house } from '../data/dynasty'
import type { Fighter } from './battle'
import type { State } from './harbour'
import { homeTerritory } from '../data/realm'
import type { Point } from '../data/harbour'
import { atlas, cell, openLine, water } from './terrain'

// Frontier allies use the player's court. Opposing outposts use the rival's.
export function marchSpeed(s: State, u: Fighter, friendly: boolean) {
  const { faction, rival } = s.realm.setup
  const court = house(u.court ?? (friendly ? faction : rival))
  const factor = court.forestSpeed
  const returning =
    u.action === 'return' ||
    (!friendly &&
      !u.raid &&
      !!u.path.length &&
      u.path.at(-1)!.x === u.home.x &&
      u.path.at(-1)!.z === u.home.z)
  const speed =
    court.mounted === u.kind
      ? court.rideSpeed
      : u.kind === 'berserker'
        ? (court.cavalcade?.speed ?? court.elephant?.speed)
        : undefined
  const base =
    (speed ?? 1) *
    ranks[u.kind].speed *
    (returning ? (court.regroup ?? 1) : 1) *
    (!friendly && s.war.town.haste > s.tick ? dynasty.bonus : 1) *
    riding(s, u, friendly)
  if (flying(u.kind))return base
  if (!factor || u.kind === 'queen' || u.kind === 'catapult' || u.kind === 'ram') return base
  return atlas[cell(u.position)] === 'forest' ? base * factor : base
}

const tuning = battle.cohesion
export type FilePosition = { group: string; lane: number; row: number; pace?: number }

export function formationWidth(count: number) {
  return Math.max(battle.formation, Math.ceil(Math.sqrt(count)))
}

export function filePosition(
  s: State,
  group: Fighter[],
  index: number,
  width: number,
): FilePosition | undefined {
  if (group.length < 2) return
  const cols = Math.min(width, group.length)
  return {
    group: s.tick + '/' + group[0]!.id,
    lane: ((index % cols) - (cols - 1) / 2) * tuning.lane,
    row: Math.floor(index / cols) * tuning.lane,
  }
}

// Fan out on clear stretches, then funnel back to the original path at tight turns.
// Keep both ends of each leg so gates, bridges and final formation slots stay exact.
export function lanes(s: State, u: Fighter) {
  const offset = u.file?.lane
  if (!offset) return
  u.path = fanOut(
    u.position,
    u.path,
    offset,
    (a, b) => !homeTerritory(a) && !homeTerritory(b) && openLine(a, b, 0, s.sites),
  )
}

function fanOut(from: Point, route: Point[], offset: number, clear: (a: Point, b: Point) => boolean) {
  const path: Point[] = []
  for (const to of route) {
    const dx = to.x - from.x,
      dz = to.z - from.z
    const length = Math.sqrt(dx * dx + dz * dz)
    const taper = Math.max(tuning.taper, Math.abs(offset))
    if (length > taper * 2) {
      const along = (d: number) => ({
        x: from.x + (dx * d - dz * offset) / length,
        z: from.z + (dz * d + dx * offset) / length,
      })
      const a = along(taper),
        b = along(length - taper)
      if (clear(from, a) && clear(a, b) && clear(b, to)) path.push(a, b)
    }
    path.push(to)
    from = to
  }
  return path
}

// Sea routes have a waypoint per cell. Keep corners, then widen only over water.
export function sailingLanes(from: Point, route: Point[], offset = 0) {
  if (!offset) return route
  const corners = route.filter((p, i) => {
    const a = route[i - 1],
      b = route[i + 1]
    return !a || !b || p.x - a.x !== b.x - p.x || p.z - a.z !== b.z - p.z
  })
  return fanOut(from, corners, offset, (a, b) => {
    const steps = Math.ceil(Math.max(Math.abs(a.x - b.x), Math.abs(a.z - b.z)) * 2)
    for (let i = 1; i <= steps; i++) {
      if (!water({ x: a.x + ((b.x - a.x) * i) / steps, z: a.z + ((b.z - a.z) * i) / steps })) return false
    }
    return true
  })
}

// Apply this once in the unit's own speed, including pursuit and formation pace.
function riding(s: State, u: Fighter, friendly: boolean) {
  const owner = u.court ?? (friendly ? s.realm.setup.faction : s.realm.setup.rival)
  return (u.role === 2 && !house(owner).elephant) || u.role === 3 ? tuning.mounted : 1
}

// Compare remaining walking distance, not straight-line distance across water.
// A straggler can slow the front but cannot freeze it. Combat uses individual speeds.
export function regroup(s: State, units: Fighter[], friendly: boolean) {
  const groups = new Map<string, { unit: Fighter; left: number; speed: number }[]>()
  for (const unit of units) {
    const file = unit.file
    if (!file || flying(unit.kind)) continue
    file.pace = undefined
    if (!unit.hp || unit.board || unit.sieging || !unit.path.length) continue
    // A neighbouring soldier can occupy a turning point. Skip it only when the
    // following leg is clear, never the final slot or a narrow harbour path.
    const [turn, next] = unit.path
    if (
      turn &&
      next &&
      !homeTerritory(unit.position) &&
      !homeTerritory(next) &&
      Math.abs(unit.position.x - turn.x) < battle.gap &&
      Math.abs(unit.position.z - turn.z) < battle.gap &&
      openLine(unit.position, next, 0, s.sites)
    )
      unit.path.shift()
    let at = unit.position,
      left = -file.row
    for (const p of unit.path) {
      left += Math.sqrt((at.x - p.x) ** 2 + (at.z - p.z) ** 2)
      at = p
    }
    const group = groups.get(file.group) ?? []
    group.push({
      unit,
      left,
      speed: marchSpeed(s, unit, friendly),
    })
    groups.set(file.group, group)
  }
  for (const group of groups.values()) {
    if (group.length < 2) continue
    const pace = Math.min(...group.map((v) => v.speed))
    const centre = group.reduce((sum, v) => sum + v.left, 0) / group.length
    for (const { unit, left, speed } of group) {
      const error = left - centre
      const adjust = Math.sign(error) * Math.max(0, Math.abs(error) - tuning.slack)
      unit.file!.pace = Math.min(speed, Math.max(pace * tuning.minimum, pace + adjust * tuning.response))
    }
  }
}

export function travelSpeed(s: State, u: Fighter, friendly: boolean) {
  return u.file?.pace ?? marchSpeed(s, u, friendly)
}
