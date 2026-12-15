import { landscapes, type Landscape } from '../data/landscapes'
import { crane } from '../data/crane'
import { campaignRules as c } from '../data/saga'
import { lots, north, areas, berths, east } from '../data/expansion'
import {
  battle,
  sentrySpots,
  harvesters,
  plots,
  district,
  wildResources,
  towers,
  inVillage,
} from '../data/battle'
import { delta, region as r, homeTerritory, posts, caches, trails, waters } from '../data/realm'
import { settings, type Point } from '../data/harbour'
import { meadow, sources, economy } from '../data/settlement'
import { starts, homeZ } from '../data/realm'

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
// The atlas is shared for one match. Keep pre-expansion saves on their original roads.
// Always project from the authored coordinates. Repeated rematches and bridge
// rebuilds must never accumulate rounding errors or move a settlement twice.
const homePoints: Point[] = [
  settings.spawn, r.gate, r.home, r.meadow, meadow.gate, meadow.hall, meadow.drop,
  meadow.centre, ...sources, ...economy.arrivals, ...berths, ...east, battle.homeRally,
  areas.meadow, areas.east, areas.berths,
]
const { north: meadowNorth, south: meadowSouth } = meadow
const originalZ = homePoints.map(p => p.z)
const originalCamps = c.camps.map(p => ({...p}))
function positionStarts(value: number, legacy: boolean) {
  function pick<T>(choices: readonly T[], stream: number) {
    return choices[value ? Math.floor(hash(value, stream) * choices.length) : 0]!
  }
  const offset = pick(starts.home, 1)
  homePoints.forEach((p,i) => { p.z = originalZ[i]! + offset })
  const bounds: { north: number; south: number } = meadow
  bounds.north = offset + meadowNorth
  bounds.south = offset + meadowSouth
  for (const [i, camp] of c.camps.entries()) {
    const [x,z] = pick<readonly [number, number]>(i ? starts.ally : starts.enemy, 3+i)
    Object.assign(camp, value ? {x,z} : originalCamps[i])
  }
  positionCourt(legacy ? 57 : pick(starts.rival, 2))
}
function positionCourt(x: number) {
  const b = battle,
    dx = x - b.keep.x
  if (!dx) return
  const points: Point[] = [
    b.builderStart,
    b.clash,
    b.gate,
    b.keep,
    b.throne,
    b.door,
    b.camera,
    b.rivalSpawn,
    ...plots,
    ...district,
    ...towers,
    ...sentrySpots,
    ...wildResources,
    ...harvesters.flatMap((h) => [h.from, h.to]),
    ...north,
    areas.north,
  ]
  for (const p of points) p.x += dx
  const bounds: { west: number; east: number }[] = [b.lane, b.courtyard]
  for (const box of bounds) {
    box.west += dx
    box.east += dx
  }
  const lane: { grove: number } = b.lane
  lane.grove += dx
  for (const trail of trails.slice(0, 3)) for (const point of trail) (point as [number, number])[0] += dx
}
const routes = new Map<string, Point[]>()
let seats = 0
export let deltaMap = false
export let japanMap=false
export let landscape: Landscape | undefined
let terrainId = 0

// Bend only the middle of long legs. Junctions and both ends of a pass stay connected.
function scenicRoads(map: Landscape, value: number) {
  return map.trails.map((line, index) => {
    const points: [number, number][] = []
    for (const [j, [x, z]] of line.entries()) {
      if (j && value) {
        const [u, v] = line[j - 1]!
        const dx = x - u, dz = z - v
        const distance = Math.sqrt(dx * dx + dz * dz)
        if (distance > map.bends * 3) {
          const bend = (hash(value + index, j) * 2 - 1) * map.bends / distance
          points.push([(x + u) / 2 - dz * bend, (z + v) / 2 + dx * bend])
        }
      }
      points.push([x, z])
    }
    return points
  })
}

// A continuous summit profile gives the renderer the same ridge outlines as the simulation.
export function summit(x: number, z: number) {
  let profile = 0
  if (landscape) for (const [u, v, w, h] of landscape.shelves)
    profile = Math.max(profile, 1 - ((x-u)/w)**2 - ((z-v)/h)**2)
  return profile
}
export let roads: typeof trails=trails
export function channelDistance(x:number,z:number){
  let d=Infinity
  for(const path of crane.channels)for(let i=1;i<path.length;i++){
    const [a,b]=path[i-1]!,[c,e]=path[i]!
    if(z>=b&&z<=e)d=Math.min(d,Math.abs(x-a-(c-a)*(z-b)/(e-b)))
  }
  return d
}
export function riverDistance(x: number, z: number) {
  const centre = delta.source + delta.bend * (noise(0, z, 22) - 0.5)
  return Math.abs(Math.abs(x - centre) - Math.max(0, z - delta.fork) * delta.spread)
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
  for (const trail of roads) {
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
  if (x <= r.gate.x && z > homeZ() + 12) return 'sea'
  if (lots.some((q) => sq(q, p) < 4)) return 'fort'
  if (inVillage(p)) {
    if (Math.abs(x - battle.keep.x) <= 2 && Math.abs(z - battle.keep.z) <= 2) return 'fort'
    if ([...plots, ...district, ...wildResources, ...towers].some((q) => sq(q, p) < 4)) return 'fort'
    return road(x, z) < 2 ? 'road' : 'grass'
  }
  if (lots.some((q) => sq(q, p) <= 16)) return road(x, z) < 2 ? 'road' : 'grass'
  if (posts.some((a) => sq(a, p) < 5)) return 'fort'
  const path = road(x, z)
  if (path < (landscape?.roadWidth ?? 2.8)) return 'road'
  for (let i = 0; i < seats; i++) if (sq(c.camps[i]!, p) <= 100) return 'grass'
  if (posts.some((a) => sq(a, p) < 86) || caches.some((a) => sq(a, p) < 25)) return 'grass'
  const rough = noise(x, z, 7)
  const island = landscape?.islands?.some(([u,v,w,h]) =>
    ((x-u)/w)**2 + ((z-v)/h)**2 < .83 + rough * .34)
  const pools = landscape?.lakes ?? (japanMap ? crane.lakes : waters)
  const shore = landscape?.coastalForest
  const byPool = (scale: number) => pools.some(([a,b,w,h]) =>
    ((x-a)/w)**2 + ((z-b)/h)**2 < (.7 + rough * .64) * scale)
  if (
    z > 2 + noise(x, z, 16) * 7 ||
    x >= r.east - 2 ||
    x <= r.west + 2 ||
    z < r.north + 3 ||
    (japanMap && channelDistance(x,z)<crane.width+rough) ||
    (!island && (deltaMap ? riverDistance(x, z) < delta.width + rough : byPool(1)))
  )
    return 'sea'
  if (x <= 29 && z >= homeZ() - 20) return 'ridge'
  const n = noise(x, z, 16) * 0.63 + rough * 0.37
  if (landscape) {
    if (path < landscape.verge || landscape.glades.some(([u,v,w,h]) =>
      ((x-u)/w)**2 + ((z-v)/h)**2 < .8 + rough * .45)) return 'grass'
    if (summit(x,z) > rough * .25 || n > landscape.ridge) return 'ridge'
    const cover = shore && byPool(1.34) && !island ? shore : landscape.forest
    return n < cover ? 'forest' : 'grass'
  }
  if(japanMap){
    if(sq(crane.peak,p)<crane.peak.radius**2 || n>crane.ridge)return 'ridge'
    if(channelDistance(x,z)<crane.bank)return n<.52?'forest':'grass'
    return n<crane.grove || rough>.75?'forest':'grass'
  }
  if (deltaMap) {
    if (riverDistance(x, z) < delta.width + delta.bank) return n < delta.grove ? 'forest' : 'grass'
    return n > delta.ridge ? 'ridge' : n < delta.oasis ? 'forest' : 'grass'
  }
  if (n > 0.71) return 'ridge'
  if (n < 0.37 || (n < 0.59 && rough > 0.59)) return 'forest'
  return 'grass'
}
export const atlas = Array.from({ length }, (_, i) => tile(centre(i)))
export const passable = (i: number) => atlas[i] === 'grass' || atlas[i] === 'road'
let gate = cell(r.gate)
let randomStarts = false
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
// Movement orders can request hundreds of blocked or out-of-map formation slots.
// Keep the original breadth-first tie order even when searching the nearest rows first.
const landRows = Array.from({ length: rows }, () => [] as number[])
const floodOrder = new Int32Array(length)
export let totalLand = 0
export const clearings: Point[] = []
export function generate(value: number, bridges: Point[] = [], count = 0, legacy = false, terrain = 0, shuffled = false) {
  if (
    randomStarts === shuffled && seed === value && terrainId === terrain &&
    totalLand &&
    !bridges.length &&
    !bridged &&
    seats === count &&
    legacy === (battle.keep.x === 57)
  )
    return
  terrainId = terrain
  landscape = landscapes[terrain]
  deltaMap = terrain === 1
  japanMap=terrain===2
  randomStarts = shuffled
  positionStarts(shuffled ? value : 0, legacy)
  gate = cell(r.gate)
  roads = landscape ? [...trails.slice(0,3), ...scenicRoads(landscape, value)]
    : japanMap ? [...trails.slice(0,3), ...crane.trails] : trails
  if (shuffled || landscape) {
    const z = r.gate.z
    roads = [...roads,
      [[27,z],[37,z],[39,-6]],
      landscape ? [[battle.gate.x,battle.gate.z],[battle.gate.x,-24],[153,-32]] : [[battle.gate.x,battle.gate.z],[battle.gate.x,-26],[153,-32]],
      ...c.camps.slice(0,count).map((p,i): typeof trails[number] => [[p.x,p.z],i ? [85,-96] : [133,-66]]),
    ]
  }
  routes.clear()
  seats = count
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
  for (const row of landRows) row.length = 0
  for (const [order, i] of flood.entries()) {
    landRows[Math.floor(i / cols)]!.push(i)
    floodOrder[i] = order
  }
  // Spread harvestable clearings across the connected mainland, away from travel objectives.

  for (const i of flood) {
    const p = centre(i)
    if (p.x < 31 || inVillage(p) || road(p.x, p.z) < 3 || atlas[i] !== 'grass' || hash(i, 29) > 0.19) continue
    if ([...posts, ...caches, ...lots].some((q) => sq(q, p) < 56) || clearings.some((q) => sq(q, p) < 155))
      continue
    if (c.camps.some((a, i) => i < seats && sq(a, p) < 144)) continue
    clearings.push(p)
  }
}
generate(0)
export function nearest(p: Point) {
  let best = gate,
    dd = Infinity
  const start = cell(p)
  if (reachable[start] && sq(centre(start), p) <= r.unit ** 2) return centre(start)
  const first = Math.max(0, Math.min(rows - 1, Math.round((p.z - r.north) / r.unit)))
  function search(row: number) {
    const dz = (p.z - (r.north + row * r.unit)) ** 2
    if (dz > dd) return false
    for (const i of landRows[row]!) {
      const distance = (p.x - (r.west + (i % cols) * r.unit)) ** 2 + dz
      if (distance < dd || (distance === dd && floodOrder[i]! < floodOrder[best]!)) {
        best = i
        dd = distance
      }
    }
    return true
  }
  for (let row = first; row >= 0; row--) if (!search(row)) break
  for (let row = first + 1; row < rows; row++) if (!search(row)) break
  return centre(best)
}
export function journey(from: Point, to: Point, sites: Point[] = []): Point[] {
  const blocked = new Set(sites.map(cell))
  const a = cell(nearest(from)),
    b = cell(nearest(to))
  const key = [a, b, ...blocked].join(',')
  const known = routes.get(key)
  if (known) return known.map((p) => ({ ...p }))
  const previous = new Int16Array(length).fill(-1)
  previous[a] = a
  const queue = [a]
  let goal = a,
    best = sq(centre(a), to)
  for (let n = 0; n < queue.length && previous[b] === -1; n++) {
    const i = queue[n]!
    for (const j of neighboursByCell[i]!) {
      if (previous[j] !== -1 || blocked.has(j)) continue
      // Do not cut diagonally across the corner of a four-unit plot.
      const dz = Math.sign(j - i) * cols
      if (Math.abs(j - i) > 1 && Math.abs(j - i) !== cols && (blocked.has(i + dz) || blocked.has(j - dz)))
        continue
      if (blocked.has(b)) {
        const d = sq(centre(j), to)
        if (d < best) {
          best = d
          goal = j
        }
      }
      queue.push(j)
      previous[j] = i
    }
  }
  // A blocked goal ends at its edge. Never retry by ignoring all buildings.
  if (previous[b] === -1 && !blocked.has(b)) return []
  if (previous[b] !== -1) goal = b
  const route: Point[] = []
  let last = 0
  for (let i = goal; i !== a; i = previous[i]!) {
    const d = i - previous[i]!
    if (d !== last) route.push(centre(i))
    last = d
  }
  route.push(centre(a))
  route.reverse()
  if (routes.size >= 512) routes.clear()
  routes.set(
    key,
    route.map((p) => ({ ...p })),
  )
  return route
}

// True when nothing but open ground lies between two points, ignoring the
// last stretch before the goal, where a building or tree is the target itself.
export function openLine(a: Point, b: Point, stop: number, sites: Point[] = []) {
  const d = Math.sqrt(sq(a, b))
  const n = Math.ceil(d / 0.5)
  const first = cell(a)
  const blocked = sites.filter((q) => !homeTerritory(q)).map(cell)
  for (let i = 1; i < n; i++) {
    const t = i / n
    if (d * (1 - t) < stop) break
    const p = { x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }
    if (homeTerritory(p)) continue
    const c = cell(p)
    if (c === first) continue
    if (!passable(c) || blocked.includes(c)) return false
  }
  return true
}

// The closest walkable cell, by travel distance, that satisfies a test.
// The scout uses it to find the nearest ground nobody has seen yet.
export function seek(
  from: Point,
  wanted: (i: number) => boolean,
  avoid: (p: Point) => boolean = () => false,
) {
  const a = cell(nearest(from))
  const seen = new Uint8Array(length)
  seen[a] = 1
  const queue = [a]
  for (let n = 0; n < queue.length; n++) {
    const i = queue[n]!
    if (n && wanted(i) && !avoid(centre(i))) return centre(i)
    for (const j of neighboursByCell[i]!) {
      if (seen[j]) continue
      seen[j] = 1
      queue.push(j)
    }
  }
}
