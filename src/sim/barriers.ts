import { flying } from '../data/flight'
import type { Point } from '../data/harbour'
import { region, homeTerritory } from '../data/realm'
import { journey, nearest, sq } from './terrain'
import type { State } from './harbour'
import { meadow } from '../data/settlement'
import { clear, inside, landing, route } from './paths'
import type { Work } from './realm'

type Traveller = { position: Point; path?: Point[] }
type Side = 'own' | 'ally' | 'enemy' | 'independent'
const half = region.unit / 2

// Sweep the whole step. A corner, a shove or an old route cannot skip a section.
export function crosses(from: Point, to: Point, w: Work) {
  let enter = 0,
    leave = 1
  if (Math.abs(from.x - w.x) < half && Math.abs(from.z - w.z) < half) return false
  for (const axis of ['x', 'z'] as const) {
    const delta = to[axis] - from[axis],
      centre = w[axis] - from[axis]
    if (!delta) {
      if (Math.abs(centre) > half) return false
      continue
    }
    const a = (centre - half) / delta,
      b = (centre + half) / delta
    enter = Math.max(enter, Math.min(a, b))
    leave = Math.min(leave, Math.max(a, b))
  }
  return enter <= leave && leave > 0 && enter < 1
}
function blocks(w: Work, side: Side) {
  if (w.rival && w.kind === 'gate') return side !== 'enemy'
  return (
    w.kind === 'wall' ||
    (w.kind === 'gate' &&
      (side === 'enemy' || side === 'independent' || w.access === 2 || (side === 'ally' && w.access === 1)))
  )
}

// A wall along the landward edge of the quay can cover the normal
// meadow entrance. Follow its shore side to an accessible inland gate.
function quayGate(from: Point, goal: Point, walls: Work[], closed: Work[], obstacles: Point[]) {
  const onQuay = (p: Point) => homeTerritory(p) && p.x < meadow.gate.x
  const outbound = onQuay(from)
  if (outbound === onQuay(goal)) return
  const atEdge = (w: Work) => w.x >= meadow.gate.x && w.x <= meadow.gate.x + half
  if (!closed.some((w) => atEdge(w) && Math.abs(w.z - meadow.gate.z) <= half)) return
  const turn = { x: meadow.gate.x - meadow.cell, z: meadow.gate.z }
  const pier = outbound ? from : goal
  const land = outbound ? goal : from
  for (const w of walls) {
    if (w.kind !== 'gate' || !atEdge(w) || closed.includes(w) || !clear(w, obstacles)) continue
    const gate = { x: w.x, z: w.z }
    const corner = { x: turn.x, z: w.z }
    if (closed.some((v) => crosses(turn, corner, v) || crosses(corner, gate, v))) continue
    const path = outbound ? route(gate, land, obstacles) : route(land, gate, obstacles)
    if (sq(land, gate) && (!path.length || sq(path.at(-1)!, outbound ? land : gate))) continue
    return outbound
      ? [...route(pier, turn, obstacles), corner, gate, ...path]
      : [...path, corner, turn, ...route(turn, pier, obstacles)]
  }
}

// Regional paths normally join the meadow at one fixed road. If a wall
// closes that road, join the two grids through an accessible gate instead.
function gateRoute(from: Point, goal: Point, walls: Work[], closed: Work[], obstacles: Point[]) {
  const outbound = homeTerritory(from)
  if (outbound === homeTerritory(goal) || !closed.some((w) => sq(w, region.gate) < 1)) return
  const local = outbound ? from : goal
  const far = outbound ? goal : from
  const openings: Point[] = walls.filter(
    (w) => w.kind === 'gate' && w.x === region.gate.x && !closed.includes(w) && inside(w),
  )
  // A demolished section leaves a real gap. Check both sides of each
  // remaining section, keeping locked gates and intact walls impassable.
  for (const wall of closed) {
    if (wall.x !== region.gate.x) continue
    for (const dz of [-region.unit, region.unit]) {
      const gap = { x: wall.x, z: wall.z + dz }
      if (inside(gap) && clear(gap, obstacles) && !openings.some((p) => sq(p, gap) === 0)) openings.push(gap)
    }
  }
  for (const gate of openings) {
    const exit = { x: gate.x + region.unit, z: gate.z }
    if (sq(nearest(exit), exit) || closed.some((w) => crosses(gate, exit, w))) continue
    const inner = outbound ? route(local, gate, obstacles) : route(gate, local, obstacles)
    if (!inner.length && sq(local, gate) > 0) continue
    const outer = outbound ? journey(exit, far, obstacles) : journey(far, exit, obstacles)
    if (!outer.length || sq(outer.at(-1)!, outbound ? far : exit) > 0) continue
    const door = { x: gate.x, z: gate.z }
    return outbound ? [...inner, ...outer] : [...outer, door, ...inner]
  }
}

export function guardMovement(s: State) {
  const walls = s.realm.works.filter((w) => w.kind === 'gate' || w.kind === 'wall')
  if (!walls.length) return
  const checks: { u: Traveller; from: Point; side: Side }[] = []
  function watch(u: Traveller, side: Side) {
    if ('kind' in u && typeof u.kind === 'string' && flying(u.kind)) return
    checks.push({ u, from: { ...u.position }, side })
  }
  watch(s, 'own')
  for (const w of s.workers) if (!w.aboard) watch(w, 'own')
  for (const u of s.war.army) watch(u, 'own')
  for (const u of [s.war.hilda, ...s.war.guards, ...s.war.town.hands]) watch(u, 'enemy')
  for (const t of s.realm.towns)
    for (const u of [...t.hands, ...t.army])
      watch(u, t.ally ? 'ally' : s.realm.setup.mode === 1 && !t.outpost ? 'independent' : 'enemy')
  for (const f of s.forts) watch({ position: f.guard, path: f.path }, 'enemy')
  return () => {
    for (const { u, from, side } of checks) {
      // A fallen queen returns to the dock regardless of what lies in between.
      if ((u === s && !s.war.yrsa.hp) || ('aboard' in u && u.aboard)) continue
      const p = u.position
      if (p.x === from.x && p.z === from.z) continue
      if (!walls.some((w) => w.hp > 0 && blocks(w, side) && crosses(from, p, w))) continue
      const goal = u.path?.at(-1) ?? { ...p }
      Object.assign(p, from)
      if (!u.path) continue
      // Retain a blocked order so an enclosed worker cannot start work from afar.
      const closed = walls.filter((w) => w.hp > 0 && blocks(w, side))
      const obstacles = [...s.sites, ...closed]
      const detour =
        quayGate(from, goal, walls, closed, obstacles) ??
        gateRoute(from, goal, walls, closed, obstacles) ??
        route(from, goal, obstacles)
      if (detour.length && detour.at(-1)!.x === goal.x && detour.at(-1)!.z === goal.z) u.path = detour
      else {
        if (!u.path.length) u.path = [goal]
        if (!inside(goal)) continue
        // A wall may cover a working position. An incoming builder can be
        // on the regional grid while the work itself is in the meadow.
        const worker = side === 'own' && s.workers.find((w) => w === u)
        const job = worker ? worker.job : undefined
        const work = job?.type === 'build' || job?.type === 'mend'
        if (!inside(from) && !work) continue
        if (worker && !worker.cargo && (job?.type === 'gather' || work)) {
          const source = work ? s.sites.find((v) => v.id === job.site) : job.target
          if (!source || (work && !inside(source))) continue
          const d = meadow.clearance
          let options: Point[] = []
          for (const offset of [0, -1, 1, -1.5, 1.5]) {
            for (const sign of [-1, 1]) {
              options.push(
                { x: source.x + sign * d, z: source.z + offset },
                { x: source.x + offset, z: source.z + sign * d },
              )
            }
          }
          if (work) {
            const occupied = s.workers
              .filter((v) => v !== worker && !v.aboard)
              .map((v) => v.destination ?? v.position)
            const vacant = options.filter((p) => occupied.every((q) => sq(p, q) >= meadow.workerGap ** 2))
            const inUse = options.filter((p) => !vacant.includes(p))
            const byDistance = (a: Point, b: Point) => sq(goal, a) - sq(goal, b)
            options = [...vacant.sort(byDistance), ...inUse.sort(byDistance)]
          }
          const needsGate = !homeTerritory(from) && closed.some((w) => sq(w, region.gate) < 1)
          for (const spot of options) {
            if (!clear(spot, obstacles) || closed.some((w) => crosses(spot, source, w))) continue
            const path =
              quayGate(from, spot, walls, closed, obstacles) ??
              (needsGate ? gateRoute(from, spot, walls, closed, obstacles) : route(from, spot, obstacles))
            if (!path?.length || sq(path.at(-1)!, spot) !== 0) continue
            worker.path = path
            worker.destination = spot
            break
          }
        } else if ('action' in u && !clear(goal, obstacles)) {
          // A formation slot can fall inside a newly placed wall.
          const near = landing(goal, obstacles).target
          const path = route(from, near, obstacles)
          if (path.length) u.path = path
        }
      }
    }
  }
}
