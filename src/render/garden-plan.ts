import type { Point } from '../data/harbour'
import { gardenRules as rules, type Garden } from '../data/gardens'
import { battle } from '../data/battle'
import { cell } from '../sim/terrain'
import type { State } from '../sim/harbour'
import { complete } from '../sim/settlement'

export type Bed = Point & {
  key: string
  kind: string
  factor: number
  style: Garden
  rival: boolean
  at?: number
  northern?: boolean
}
export type Patch = Bed & { half: number; reach: number }
export type CoastPlot = Point & { kind: string; factor: number }
export function grow(tick: number, at?: number) {
  // Completed buildings in earlier saves lack a planting date.
  if (at === undefined || at < 0) return 1
  const p = Math.min(1, Math.max(0, (tick - at) / rules.ticks))
  return p * p * (3 - 2 * p)
}

export function spread(bed: Bed, tick: number, extra: number = rules.extra): Patch {
  const half = (bed.kind === 'hall' ? rules.hallHalf : rules.half) * bed.factor
  return { ...bed, half, reach: half * (rules.initial + grow(tick, bed.at) * (1 + extra - rules.initial)) }
}

// Calculate the skirt distance from a rounded rectangular footprint. The
// shoulders of neighbouring plots meet along a strip, including between houses.
export function coverage(p: Patch, x: number, z: number, step: number) {
  const inset = p.reach * rules.corner[p.style]
  const u = Math.max(0, Math.abs(x - p.x) - p.reach + inset),
    v = Math.max(0, Math.abs(z - p.z) - p.reach + inset)
  return Math.min(1, Math.max(0, 0.5 + (inset - Math.sqrt(u * u + v * v)) / step))
}

export function nearer(a: Patch, b: Patch, x: number, z: number) {
  const dist = (p: Patch) =>
    Math.max(0, Math.abs(x - p.x) - p.half) ** 2 + Math.max(0, Math.abs(z - p.z) - p.half) ** 2
  const delta = dist(a) - dist(b)
  return delta < 0 || (delta === 0 && a.key < b.key)
}

// Keep observed enemy coverage fixed when vision is lost, including if a
// building disappears. Neither time passing nor a hidden replacement exposes it.
export function remember(
  previous: Map<string, Patch>,
  beds: Bed[],
  tick: number,
  seen: (p: Bed) => boolean,
  extra: number = rules.extra,
) {
  const next = new Map<string, Patch>()
  for (const p of previous.values()) if (p.rival && !seen(p)) next.set(p.key, p)
  for (const bed of beds) {
    if (bed.rival && !seen(bed)) continue
    next.set(bed.key, spread(bed, tick, extra))
  }
  return next
}

export function plotsOf(s: State, coast: CoastPlot[], home?: Garden, opponent?: Garden) {
  const beds: Bed[] = []
  function add(
    p: Point,
    style: Garden | undefined,
    key: string,
    kind: string,
    rival: boolean,
    at?: number,
    factor = 1,
    northern = false,
  ) {
    if (style) beds.push({ x: p.x, z: p.z, kind, key, rival, at, factor, style, northern })
  }
  if (home) for (const [i, p] of coast.entries()) add(p, home, 'coast' + i, p.kind, false, 0, p.factor)
  const north = s.captured ? undefined : opponent
  if (s.captured) add(battle.keep, home, 'keep', 'hall', false, s.war.defeatedAt)
  else if (s.war.town.hall) add(battle.keep, opponent, 'keep', 'hall', true, 0, 1, true)
  for (const [list, style, rival] of [
    [s.sites, home, false],
    [s.war.town.sites, north, true],
  ] as const) {
    if (style)
      for (const p of list)
        if (complete(p)) add(p, style, (rival ? 'r' : 'p') + p.id, p.kind, rival, p.rooted, 1, rival)
  }
  if (north)
    for (const p of s.war.town.perimeter)
      if (complete(p)) add(p, north, 'outer' + p.id, p.kind, true, p.rooted ?? 0, 1, true)
  for (const [i, town] of s.realm.towns.entries()) {
    if (!town.hp) continue
    const style = town.ally ? home : opponent
    if (!style) continue
    add(town, style, 'town' + i, 'hall', !town.ally, town.garden?.[0] ?? (town.outpost ? undefined : 0))
    for (let j = 0; j < town.buildings; j++) {
      const p = frontierPlot(town, j)
      add(p, style, 'town' + i + '-' + j, 'annex', !town.ally, town.garden?.[j + 1], 0.78)
    }
  }
  return beds
}
export function frontierPlot(town: Point, index: number): Point {
  return { x: town.x + (index % 2 ? 5 : -5), z: town.z + (index < 2 ? 4 : -4) }
}

export function inSight(s: State, p: Point) {
  return s.chart[cell(p)] === 255
}
