import { homeX, homeZ, homeTerritory, region } from '../data/realm'
import { journey, nearest, port, seat } from './terrain'
import { settings as cfg, type Point } from '../data/harbour'
import { meadow as m, sources } from '../data/settlement'
type Rect = readonly [number, number, number, number]
const lane: Rect = [cfg.shoreBounds[0], m.gate.x, cfg.shoreBounds[2], cfg.shoreBounds[3]]
export function hallDoor() {
  return seat.lift ? { x: homeX() + seat.hall.x, z: homeZ() + seat.stairs.door } : m.drop
}
export function stairLift(p: Point) {
  const { stairs, lift, hall } = seat
  if (!lift || Math.abs(p.x - homeX() - hall.x) > 1.05) return 0
  const z = p.z - homeZ()
  if (z >= stairs.foot || z < stairs.door - .15) return 0
  const step = Math.ceil(stairs.count * (stairs.foot - z) / (stairs.foot - stairs.top))
  return lift * Math.min(step, stairs.count) / stairs.count
}
function cargoStart() {
  return port.royal[1] + port.royal[3] / 2 - cfg.cargoDepth
}
function pierAreas() {
  const docks: Rect[] = port.landings.map(([x, z, w, d], i) => {
    const usable =
      w / 2 -
      (i === 0 ? cfg.clearance[0] : x < 0 ? cfg.clearance[1] : Math.min(cfg.clearance[2], w / 2 - 0.18))
    const end = i === 0 ? (port.head?.[1] ?? cargoStart()) : z + d / 2 - cfg.endGap
    return [x - usable, x + usable, lane[2], end]
  })
  const [x, z, , d] = port.royal
  if (port.head) {
    const [u, v, w] = port.head
    docks.push([u - w / 2 + 1.28, u + w / 2 - 1.1, v - .65, v + .6])
  } else {
    docks.push([x + cfg.cargoLane[0], x + cfg.cargoLane[1], lane[2], z + d / 2 - cfg.endGap])
  }
  if (seat.lift) docks.push([seat.hall.x - .68, seat.hall.x + .68, seat.stairs.door, lane[3]])
  for (const [x, end] of seat.walks) docks.push([x - .24, x + .24, lane[2], end])
  return [lane, ...docks]
}
let cached: typeof port | undefined
let bounds: Rect[]
function walkable() {
  if (cached !== port) {
    bounds = pierAreas()
    cached = port
  }
  return bounds
}
const clamp = (v: number, l: number, h: number) => Math.max(l, Math.min(v, h))
const distance = (a: Point, b: Point) => Math.sqrt((a.x - b.x) ** 2 + (a.z - b.z) ** 2)
export function quay(p: Point) {
  const areas = walkable()
  let best = Infinity,
    x: number = cfg.spawn.x,
    z: number = cfg.spawn.z
  for (let i = 0; i < areas.length; i++) {
    const rect = areas[i]!
    const u = clamp(p.x, homeX() + rect[0], homeX() + rect[1]),
      v = clamp(p.z, homeZ() + rect[2], homeZ() + rect[3])
    const d = Math.sqrt((p.x - u) ** 2 + (p.z - v) ** 2)
    if (d < best) {
      best = d
      x = u
      z = v
      if (best === 0) break
    }
  }
  return { target: { x, z }, miss: best }
}
// The jetties join on a single waterfront lane. Turn on its centre line
// when crossing between them, so even interrupted orders cannot cut over water.
function onPier(from: Point, to: Point): Point[] {
  const areas = walkable()
  const on = (p: Point, [l, r, b, t]: Rect) =>
    p.x >= homeX() + l && p.x <= homeX() + r && p.z >= homeZ() + b && p.z <= homeZ() + t
  if (areas.some(rect => on(from, rect) && on(to, rect))) return [to]

  // The head (or narrow cargo aisle) meets the stem at one safe turning point.
  const outer = areas[1 + port.landings.length]!
  const stem = areas[1]!
  const hub = { x: homeX() + port.royal[0], z: homeZ() + stem[3] }
  const leave = port.head && on(from, outer)
  const enter = port.head && on(to, outer)
  if ((on(from, outer) && on(to, stem)) || (on(to, outer) && on(from, stem))) return [hub, to]
  const z = homeZ() + (lane[2] + lane[3]) / 2
  return [
    ...(leave ? [hub, { x: hub.x, z }] : on(from, lane) ? [] : [{ x: from.x, z }]),
    ...(enter ? [{ x: hub.x, z }, hub] : on(to, lane) ? [] : [{ x: to.x, z }]),
    to,
  ]
}

export function inside(p: Point) {
  return p.x >= m.gate.x && p.x <= m.east && p.z >= m.north && p.z <= m.south
}
export const overlaps = (a: Point, b: Point, gap: number) =>
  Math.abs(a.x - b.x) < gap && Math.abs(a.z - b.z) < gap
export function snap(p: Point) {
  return { x: Math.round(p.x / m.cell) * m.cell, z: Math.round(p.z / m.cell) * m.cell }
}
export function clear(p: Point, sites: Point[]) {
  return (
    inside(p) &&
    !sources.some((q) => overlaps(q, p, m.clearance)) &&
    !sites.some((q) =>
      overlaps(
        q,
        p,
        'kind' in q && (q.kind === 'wall' || q.kind === 'gate') ? region.unit / 2 + m.cell / 2 : m.clearance,
      ),
    )
  )
}
export function landing(p: Point, sites: Point[] = []) {
  if (!homeTerritory(p)) {
    const target = nearest(p)
    return { target, miss: Math.max(0, distance(target, p) - region.unit) }
  }
  if (clear(p, sites) && clear(snap(p), sites)) return { target: snap(p), miss: 0 }
  let best = inside(p) ? { target: m.gate as Point, miss: Infinity } : quay(p)
  if (p.x < m.gate.x - cfg.pickupRadius) return best
  const grid = snap({ x: clamp(p.x, m.gate.x, m.east), z: clamp(p.z, m.north, m.south) })
  if (clear(grid, sites) && distance(grid, p) < best.miss) return { target: grid, miss: distance(grid, p) }
  // A click on a roof or field walks to its nearest edge.
  for (let dx = -m.clearance; dx <= m.clearance; dx += m.cell)
    for (let dz = -m.clearance; dz <= m.clearance; dz += m.cell) {
      const target = { x: grid.x + dx, z: grid.z + dz },
        miss = distance(target, p)
      if (miss < best.miss && clear(target, sites)) best = { target, miss }
    }
  return best
}

// Every plot reserves a half-step border. Adjacent plots share a footpath,
// keeping the hall and every side of every site reachable, even at capacity.
const width = (m.east - m.gate.x) / m.cell + 1
const depth = (m.south - m.north) / m.cell + 1
const index = (p: Point) => (p.x - m.gate.x) / m.cell + (width * (p.z - m.north)) / m.cell
const point = (i: number) => ({
  x: m.gate.x + (i % width) * m.cell,
  z: m.north + Math.floor(i / width) * m.cell,
})
// A group order often searches the same meadow hundreds of times. Cache only the
// current layout, never a path or a reference to mutable simulation objects.
const directions = [1, -1, width, -width, width + 1, width - 1, 1 - width, -width - 1]
let cells: Point[] = []
let layout: string | undefined
let meadowPort: typeof port | undefined
const links: number[][] = []
function meadowLinks(sites: Point[]) {
  const key =
    m.gate.x +
    ':' +
    m.north +
    ':' +
    sites.map((p) => [p.x, p.z, 'kind' in p ? p.kind : ''].join(',')).join(';')
  if (layout !== key || meadowPort !== port) {
    meadowPort = port
    if (cells[0]?.z !== m.north || cells[0]?.x !== m.gate.x)
      cells = Array.from({ length: width * depth }, (_, i) => point(i))
    layout = key
    links.length = 0
  }
  return (current: number) => {
    if (links[current]) return links[current]
    const a = cells[current]!
    const next: number[] = []
    for (const delta of directions) {
      const i = current + delta
      const b = cells[i]
      if (!b || Math.abs(b.x - a.x) > m.cell || !clear(b, sites)) continue
      if (
        a.x !== b.x &&
        a.z !== b.z &&
        (!clear({ x: a.x, z: b.z }, sites) || !clear({ x: b.x, z: a.z }, sites))
      )
        continue
      next.push(i)
    }
    links[current] = next
    return next
  }
}
function cross(from: Point, to: Point, sites: Point[]) {
  const start = landing(from, sites).target
  const origin = index(inside(start) ? snap(start) : m.gate),
    end = index(to)
  // A wall can interrupt a step between grid points. An off-grid goal has
  // no predecessor, so leave the move blocked for the caller to retry.
  if (!Number.isInteger(end) || end < 0 || end >= width * depth) return []
  const previous = new Int16Array(width * depth).fill(-1)
  previous[origin] = origin
  const queue = [origin]
  const neighbours = meadowLinks(sites)
  for (let i = 0; i < queue.length && previous[end] === -1; i++) {
    const current = queue[i]!
    for (const next of neighbours(current)) {
      if (previous[next] !== -1) continue
      queue.push(next)
      previous[next] = current
    }
  }
  if (previous[end] === -1) return []
  const path: Point[] = []
  let last = 0
  for (let node = end; node !== origin; node = previous[node]!) {
    const d = node - previous[node]!
    if (last !== d) path.push(point(node))
    last = d
  }
  if (distance(from, point(origin)) > 0) path.push(point(origin))
  return path.reverse()
}
export function route(from: Point, to: Point, sites: Point[], wade = false): Point[] {
  if (!homeTerritory(from) && !homeTerritory(to)) return journey(from, to, sites, wade)
  if (!homeTerritory(from))
    return [...journey(from, region.gate, sites, wade), ...route(region.gate, to, sites)]
  if (!homeTerritory(to))
    return [...route(from, region.gate, sites), ...journey(region.gate, to, sites, wade)]
  const a = inside(from),
    b = inside(to)
  if (!a && !b) return onPier(from, to)
  if (a && b) return cross(from, to, sites)
  if (b) return [...onPier(from, m.gate), ...cross(m.gate, to, sites)]
  return [...cross(from, m.gate, sites), ...onPier(m.gate, to)]
}
export function walk(p: Point, path: Point[], remaining: number) {
  while (remaining > 0 && path.length) {
    const q = path[0]!,
      d = distance(p, q)
    if (d <= remaining) {
      p.x = q.x
      p.z = q.z
      path.shift()
      remaining -= d
    } else {
      p.x += ((q.x - p.x) * remaining) / d
      p.z += ((q.z - p.z) * remaining) / d
      break
    }
  }
}
