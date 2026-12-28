import { flight, flying } from './data/flight'
import { settings } from './data/harbour'
import type { Fighter } from './sim/battle'

type Screen = { x: number; y: number }
export type Bounds = Screen & { width: number; height: number }
export const onScreen = (p?: Screen) => !!p && p.x >= 0 && p.x < innerWidth && p.y >= 0 && p.y < innerHeight

export function mountedUnit(art: string, kind: string, role?: number) {
  return (
    role === 2 ||
    role === 3 ||
    kind === 'scout' ||
    (kind === 'chariot' && ['chariot', 'fae', 'pelagia', 'axiom'].includes(art)) ||
    (kind === 'guard' && ['caravan', 'satrap'].includes(art)) ||
    (kind === 'berserker' && ['goldCourt', 'couture', 'procession'].includes(art)) ||
    (art === 'hippodrome' && kind === 'archer')
  )
}

export const workerBody = settings.camera.input.workerBody
export const shipBody = { h: -0.45, rx: 1.45, ry: 1.15 }
const flyingBody = { h: flight.height, rx: 1.34, ry: 1.24 }
const engine = { h: 1.05, rx: 1.23, ry: 1.18 }
const mount = { h: 1.1, rx: 0.92, ry: 1.18 }
const giant = { h: 1.45, rx: 1.14, ry: 1.56 }
const foot = { h: 0.82, rx: 0.55, ry: 0.85 }
export function soldierBody(u: Fighter, art: string) {
  if (flying(u.kind)) return flyingBody
  if (u.kind === 'colossus' || (art === 'procession' && u.kind === 'berserker')) return giant
  if (u.kind === 'ram' || u.kind === 'catapult' || u.kind === 'chariot') return engine
  if (mountedUnit(art, u.kind, u.role)) return mount
  return foot
}
function intersects(bounds: Bounds, p: Screen, rx: number, ry: number) {
  const dx = Math.max(bounds.x - p.x, p.x - bounds.x - bounds.width, 0)
  const dy = Math.max(bounds.y - p.y, p.y - bounds.y - bounds.height, 0)
  return (dx / rx) ** 2 + (dy / ry) ** 2 <= 1
}

export function touches(bounds: Bounds, p: Screen | undefined, scale: number, body: typeof foot) {
  const pad = settings.camera.input.dragPadding
  return !!p && intersects(bounds, p, body.rx * scale + pad, body.ry * scale + pad)
}

// Drag against the same torso as a click, at its drawn position. A box can
// catch a shoulder next to a roof. When two bodies overlap, prefer a centre
// inside the box over a neighbour whose edge only just intersects it.
export function workersInBox(bounds: Bounds, workers: (Screen & { id: number })[], scale: number) {
  // Include the final partial pixel, especially in the strategic view.
  const rx = Math.ceil(workerBody.rx * scale)
  const ry = Math.ceil(workerBody.ry * scale)
  const inside = (p: Screen) =>
    p.x >= bounds.x && p.x <= bounds.x + bounds.width && p.y >= bounds.y && p.y <= bounds.y + bounds.height
  const centres = workers.filter(inside)
  const selected = workers.filter((p) => {
    if (inside(p)) return true
    if (!intersects(bounds, p, rx, ry)) return false
    return !centres.some((c) => ((p.x - c.x) / (2 * rx)) ** 2 + ((p.y - c.y) / (2 * ry)) ** 2 <= 1)
  })
  return selected.map((p) => p.id)
}
export function combine(current: number[], next: number[], add: boolean) {
  return add ? [...new Set([...current, ...next])] : next
}
