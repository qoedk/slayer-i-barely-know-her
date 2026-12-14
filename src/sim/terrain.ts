import { lots } from '../data/expansion'
import { battle, plots, district, wildResources, towers, inVillage } from '../data/battle'
import { region as r, homeTerritory, posts, caches, trails, waters } from '../data/realm'
import type { Point } from '../data/harbour'

export const cols = 1 + (r.east - r.west) / r.unit,
  rows = 1 + (r.south - r.north) / r.unit
export const length = cols * rows
export const cell = (p: Point) =>
  Math.round((p.x - r.west) / r.unit) + cols * Math.round((p.z - r.north) / r.unit)
export const centre = (i: number) => ({
  x: r.west + (i % cols) * r.unit,
  z: r.north + Math.floor(i / cols) * r.unit,
})
export const sq = (a: Point, b: Point) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2
export function hash(x: number, z: number) {
  let a = Math.imul(x, 11258731) ^ Math.imul(z, 43412317)
  a = Math.imul(a ^ (a >>> 13), 0x45d9f3b)
  return ((a ^ (a >>> 16)) >>> 0) / 4294967296
}
let seed = -1,
  bridged = false
function noise(x: number, z: number, scale: number) {
  x = x / scale + (seed % 1000)
  z = z / scale + (Math.floor(seed / 1000) % 1000)
  const i = Math.floor(x),
    j = Math.floor(z),
    u = x - i,
    v = z - j
  return (
    ((1 - u) * hash(i, j) + u * hash(i + 1, j)) * (1 - v) +
    ((1 - u) * hash(i, j + 1) + u * hash(i + 1, j + 1)) * v
  )
}
export function road(x: number, z: number) {
  let d = Infinity
  for (const trail of trails) {
    for (let i = 1; i < trail.length; i++) {
      const [a, b] = trail[i - 1]!,
        [c, e] = trail[i]!
      const u = c - a,
        v = e - b
      const t = Math.max(0, Math.min(1, ((x - a) * u + (z - b) * v) / (u * u + v * v)))
      d = Math.min(d, (x - a - u * t) ** 2 + (z - b - v * t) ** 2)
    }
  }
  return Math.sqrt(d)
}
export type Tile = 'village' | 'road' | 'grass' | 'sea' | 'ridge' | 'forest' | 'fort'
function tile(p: Point): Tile {
  const { x, z } = p
  if (x === r.gate.x && z === r.gate.z) return 'road'
  if (homeTerritory(p)) return 'village'
  if (lots.some((q) => sq(q, p) < 4)) return 'fort'
  if (inVillage(p)) {
    if (Math.abs(x - battle.keep.x) <= 2 && Math.abs(z - battle.keep.z) <= 2) return 'fort'
    if ([...plots, ...district, ...wildResources, ...towers].some((q) => sq(q, p) < 4)) return 'fort'
    return road(x, z) < 2 ? 'road' : 'grass'
  }
  if (lots.some((q) => sq(q, p) <= 16)) return road(x, z) < 2 ? 'road' : 'grass'
  if (posts.some((a) => sq(a, p) < 5)) return 'fort'
  const path = road(x, z)
  if (path < 2.8) return 'road'
  if (posts.some((a) => sq(a, p) < 86) || caches.some((a) => sq(a, p) < 25)) return 'grass'
  const rough = noise(x, z, 7)
  if (
    z > 2 + noise(x, z, 16) * 7 ||
    x >= r.east - 2 ||
    x <= r.west + 2 ||
    z < r.north + 3 ||
    waters.some(([a, b, w, h]) => ((x - a) / w) ** 2 + ((z - b) / h) ** 2 < 0.7 + rough * 0.64)
  )
    return 'sea'
  if (x <= 29 && z >= -20) return 'ridge'
  const n = noise(x, z, 16) * 0.63 + rough * 0.37
  if (n > 0.71) return 'ridge'
  if (n < 0.37 || (n < 0.59 && rough > 0.59)) return 'forest'
  return 'grass'
}
export const atlas = Array.from({ length }, (_, i) => tile(centre(i)))
export const passable = (i: number) => atlas[i] === 'grass' || atlas[i] === 'road'
const gate = cell(r.gate)
function neighbours(i: number) {
  const next: number[] = []
  for (const d of [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -cols - 1]) {
    const j = i + d
    if (!passable(j) || Math.abs((i % cols) - (j % cols)) > 1) continue
    if (Math.abs(d) !== 1 && Math.abs(d) !== cols) {
      const step = Math.sign(d) * cols
      if (!passable(i + step) || !passable(j - step)) continue
    }
    next.push(j)
  }
  return next
}
const neighboursByCell: number[][] = []
const reachable = new Uint8Array(length)
const flood: number[] = []
export let totalLand = 0
export const clearings: Point[] = []
export function generate(value: number, bridges: Point[] = []) {
  if (seed === value && totalLand && !bridges.length && !bridged) return
  bridged = !!bridges.length
  seed = value
  for (let i = 0; i < length; i++) atlas[i] = tile(centre(i))
  for (const p of bridges) atlas[cell(p)] = 'road'
  for (let i = 0; i < length; i++) neighboursByCell[i] = passable(i) ? neighbours(i) : []
  reachable.fill(0)
  flood.length = clearings.length = 0
  flood.push(gate)
  reachable[gate] = 1
  for (let n = 0; n < flood.length; n++) {
    for (const j of neighboursByCell[flood[n]!]!) {
      if (reachable[j]) continue
      flood.push(j)
      reachable[j] = 1
    }
  }
  totalLand = flood.length
  // Spread harvestable clearings across the connected mainland, away from travel objectives.

  for (const i of flood) {
    const p = centre(i)
    if (p.x < 31 || inVillage(p) || road(p.x, p.z) < 3 || atlas[i] !== 'grass' || hash(i, 29) > 0.19) continue
    if ([...posts, ...caches, ...lots].some((q) => sq(q, p) < 56) || clearings.some((q) => sq(q, p) < 155))
      continue
    clearings.push(p)
  }
}
generate(0)
export function nearest(p: Point) {
  let best = gate,
    dd = Infinity
  const start = cell(p)
  if (reachable[start] && sq(centre(start), p) <= r.unit ** 2) return centre(start)
  for (const i of flood) {
    const distance = sq(p, centre(i))
    if (distance < dd) {
      best = i
      dd = distance
    }
  }
  return centre(best)
}
export function journey(from: Point, to: Point, sites: Point[] = []): Point[] {
  const blocked = new Set(sites.map(cell))
  const a = cell(nearest(from)),
    b = cell(nearest(to))
  const previous = new Int16Array(length).fill(-1)
  previous[a] = a
  const queue = [a]
  for (let n = 0; n < queue.length && previous[b] === -1; n++) {
    const i = queue[n]!
    for (const j of neighboursByCell[i]!) {
      if (previous[j] !== -1 || (j !== b && blocked.has(j))) continue
      queue.push(j)
      previous[j] = i
    }
  }
  if (previous[b] === -1) return sites.length ? journey(from, to) : []
  const route: Point[] = []
  let last = 0
  for (let i = b; i !== a; i = previous[i]!) {
    const d = i - previous[i]!
    if (d !== last) route.push(centre(i))
    last = d
  }
  route.push(centre(a))
  return route.reverse()
}
