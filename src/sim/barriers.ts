import type { Point } from '../data/harbour'
import { region } from '../data/realm'
import type { State } from './harbour'
import { route } from './paths'
import type { Work } from './realm'

type Traveller = { position: Point; path?: Point[] }
type Side = 'own' | 'ally' | 'enemy'
const half = region.unit / 2

// Sweep the whole step. A corner, a shove or an old route cannot skip a section.
function crosses(from: Point, to: Point, w: Work) {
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
  return (
    w.kind === 'wall' ||
    (w.kind === 'gate' && (side === 'enemy' || w.access === 2 || (side === 'ally' && w.access === 1)))
  )
}

export function guardMovement(s: State) {
  const walls = s.realm.works.filter((w) => w.kind === 'gate' || w.kind === 'wall')
  if (!walls.length) return
  const checks: { u: Traveller; from: Point; side: Side }[] = []
  function watch(u: Traveller, side: Side) {
    checks.push({ u, from: { ...u.position }, side })
  }
  watch(s, 'own')
  for (const w of s.workers) if (!w.aboard) watch(w, 'own')
  for (const u of s.war.army) watch(u, 'own')
  for (const u of [s.war.hilda, ...s.war.guards, ...s.war.town.hands, s.war.town.builder]) watch(u, 'enemy')
  for (const t of s.realm.towns) for (const u of [...t.hands, ...t.army]) watch(u, t.ally ? 'ally' : 'enemy')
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
      if (!u.path || side === 'enemy') continue
      // Retain a blocked order so an enclosed worker cannot start work from afar.
      const obstacles = [...s.sites, ...walls.filter((w) => blocks(w, side))]
      const detour = route(from, goal, obstacles)
      if (detour.length && detour.at(-1)!.x === goal.x && detour.at(-1)!.z === goal.z) u.path = detour
      else if (!u.path.length) u.path = [goal]
    }
  }
}
