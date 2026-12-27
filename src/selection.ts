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

// Pick and drag share the same screen footprint. Roof depth never decides
// membership. Flying units use the airborne body instead of the ground ring.
export const workerBody = { h: 0.68, rx: 0.43, ry: 0.72 }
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
export function touches(bounds: Bounds, p: Screen | undefined, scale: number, body: typeof foot) {
  if (!p) return false
  const dx = Math.max(bounds.x - p.x, p.x - bounds.x - bounds.width, 0)
  const dy = Math.max(bounds.y - p.y, p.y - bounds.y - bounds.height, 0)
  const pad = settings.camera.input.dragPadding
  return (dx / (body.rx * scale + pad)) ** 2 + (dy / (body.ry * scale + pad)) ** 2 <= 1
}
export function combine(current: number[], next: number[], add: boolean) {
  return add ? [...new Set([...current, ...next])] : next
}
