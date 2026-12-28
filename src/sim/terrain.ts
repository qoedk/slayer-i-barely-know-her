import { atPools, district as storyLand, deckHeight, groves, inChannel, onDeck, surveyLots, type Theatre } from '../data/storyMaps'
import { geography, type Geography } from '../data/geography'
import { houses, type Faction } from '../data/dynasty'
import { ports, type Port } from '../data/waterfront'
import { landscapes, type Landscape } from '../data/landscapes'
import { crane } from '../data/crane'
import { campaignRules as c } from '../data/saga'
import { lots, north, areas, berths, east } from '../data/expansion'
import {
  battle,
  warlord,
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
import { starts, homeX, homeZ } from '../data/realm'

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
export let port: Port = ports.fjord
const homePoints: Point[] = [
  settings.spawn, r.gate, r.home, r.meadow, meadow.gate,
  meadow.centre, ...economy.arrivals, ...berths, ...east, battle.homeRally,
  areas.meadow, areas.east, areas.berths,
]
const { north: meadowNorth, south: meadowSouth } = meadow
const originals = homePoints.map(p => ({ ...p }))
const originalCamps = c.camps.map(p => ({...p}))
const objectives = [...posts, ...caches]
const firstPost = { ...posts[0] }
const originalAnnexes = east.map(p => ({ ...p }))
export let seat: Geography = geography.fjord
const originalKeep = { ...battle.keep }

// Draw on the navigation grid. Reserve the actual footprints before stamping
// either town so a cache, crossing or extra camp never ends up under a building.
type Bounds = readonly [number, number, number, number]
function drawStarts(value: number, count: number) {
  let stream = 0
  const coordinate = (min: number, max: number) =>
    min + r.unit * Math.floor(hash(value, ++stream) * (1 + (max - min) / r.unit))
  function draw([left, right, top, bottom]: Bounds, valid: (p: Point) => boolean) {
    for (let i = 0; i < starts.draws; i++) {
      const p = { x: coordinate(left, right), z: coordinate(top, bottom) }
      if (valid(p)) return p
    }
  }
  const landmarks = japanMap ? [...objectives, ...crane.bridges] : objectives
  function fits(at: Point, [left, right, top, bottom]: Bounds) {
    return landmarks.every(p => p.x < at.x + left || p.x > at.x + right ||
      p.z < at.z + top || p.z > at.z + bottom)
  }
  function clearsAnnexes(at: Point, p: Point, gap: number) {
    return originalAnnexes.every(q => sq(p, { x: q.x + at.x, z: q.z + at.z }) >= gap ** 2)
  }
  const harbour = draw(starts.harbourBounds, h => fits(h, starts.harbourClearance) &&
    landmarks.every(p => clearsAnnexes(h, p, starts.annexGap)))
  if (!harbour) return
  const hall = { x: harbour.x + seat.hall.x, z: harbour.z + seat.hall.z }
  const keep = draw(starts.keepBounds, k =>
    sq(hall, k) >= starts.hallGap ** 2 && fits(k, starts.keepClearance))
  if (!keep) return
  const camps: Point[] = []
  for (let i = 0; i < count; i++) {
    const camp = draw(starts.campBounds, p =>
      [hall, keep, ...camps].every(q => sq(p, q) >= starts.campGap ** 2) &&
      landmarks.every(q => sq(p, q) >= starts.landmarkGap ** 2) &&
      clearsAnnexes(harbour, p, starts.landmarkGap))
    if (!camp) return
    camps.push(camp)
  }
  return { harbour, keep, camps }
}
function positionStarts(value: number, legacy: boolean, layout?: ReturnType<typeof drawStarts>) {
  function pick<T>(choices: readonly T[], stream: number) {
    return choices[value ? Math.floor(hash(value, stream) * choices.length) : 0]!
  }
  const { x, z } = layout?.harbour ?? { x: 0, z: pick(starts.home, 1) }
  homePoints.forEach((p,i) => {
    p.x = originals[i]!.x + x
    p.z = originals[i]!.z + z
  })
  Object.assign(settings.spawn, { x: x + port.royal[0] })
  Object.assign(meadow.hall, { x: x + seat.hall.x, z: z + seat.hall.z })
  Object.assign(meadow.drop, { x: x + Math.round(seat.hall.x * 2) / 2, z: z - 1.5 })
  port.deposits.forEach(([u, v], i) => {
    const source: Point = sources[i]!
    source.x = x + u
    source.z = z + v
  })
  const bounds: { north: number; south: number; east: number } = meadow
  bounds.north = z + meadowNorth
  bounds.south = z + meadowSouth
  bounds.east = r.gate.x
  for (const [i, camp] of c.camps.entries()) {
    const [x,z] = pick<readonly [number, number]>(i ? starts.ally : starts.enemy, 3+i)
    Object.assign(camp, layout?.camps[i] ?? (value ? {x,z} : originalCamps[i]))
  }
  positionCourt(layout?.keep ?? { x: legacy ? originalKeep.x : pick(starts.rival, 2), z: originalKeep.z })
}
function positionCourt({ x, z }: Point) {
  const b = battle, dx = x - b.keep.x, dz = z - b.keep.z
  if (!dx && !dz) return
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
    ...warlord.estates,
    areas.north,
  ]
  for (const p of points) {
    p.x += dx
    p.z += dz
  }
  const court: {north: number; south: number} = b.courtyard
  court.north += dz
  court.south += dz
  const bounds: { west: number; east: number }[] = [b.lane, b.courtyard]
  for (const box of bounds) {
    box.west += dx
    box.east += dx
  }
  const lane: { grove: number; z: number } = b.lane
  lane.grove += dx
  lane.z += dz
  for (const trail of trails.slice(0, 3)) for (const point of trail) {
    const street = point as [number, number]
    street[0] += dx
    street[1] += dz
  }
}
const routes = new Map<string, Point[]>()
let seats = 0
export let deltaMap = false
export let japanMap=false
export let landscape: Landscape | undefined
let terrainId = 0
let theatre: Theatre | undefined
export const storyCrossing = (x: number,z: number) => !!theatre && onDeck(x,z,theatre)
export const crossingHeight = (x:number,z:number) =>
  !theatre ? 0 : atPools(theatre) ? -fordDepth(x,z) : deckHeight(x,z)
// At the lotus pools the foot routes are fords. Keep the terrain below the
// water, with a gradual step down from either bank for the feet and rings.
export function fordDepth(x: number, z: number) {
  if (!atPools(theatre) || z < storyLand.head || z > storyLand.beach) return 0
  const inside = storyLand.halfWidth + 1 - Math.abs(x - storyLand.river)
  return Math.max(0, Math.min(1, inside)) * storyLand.fordDepth
}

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
  if (!scattered && x <= r.gate.x && z > homeZ() + 12) return 'sea'
  if(theatre && x>=storyLand.west&&x<=storyLand.east&&z>=storyLand.north){
    if(z>storyLand.beach)return 'sea'
    if(inChannel(x,z))return onDeck(x,z,theatre)?'road':'sea'
    if(posts.some(a=>sq(a,p)<5))return 'fort'
    if (groves[theatre==='culvert'?'lotus':theatre].some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b))return 'forest'
    return road(x,z)<1.9?'road':'grass'
  }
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
  if (!scattered && x <= 29 && z >= homeZ() - 20) return 'ridge'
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
export let scattered = false
export const atlas = Array.from({ length }, (_, i) => tile(centre(i)))
export const passable = (i: number) => atlas[i] === 'grass' || atlas[i] === 'road'
let gate = cell(r.gate)
let layoutVersion = 0, oldMap = false
// A single cell of water next to open land is wadeable. Deep water, cliffs
// and forest stay closed, including on the two sides of a diagonal step.
export function coastal(i:number){
  return passable(i) || (atlas[i]==='sea' &&
    (passable(i+cols)||passable(i-cols)||(i%cols>0&&passable(i-1))||(i%cols<cols-1&&passable(i+1))))
}
function neighbours(i: number, canEnter=passable) {
  const next: number[] = []
  for (const d of [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -cols - 1]) {
    const j = i + d
    if (!canEnter(j) || Math.abs((i % cols) - (j % cols)) > 1) continue
    if (Math.abs(d) !== 1 && Math.abs(d) !== cols) {
      const step = Math.sign(d) * cols
      if (!canEnter(i + step) || !canEnter(j - step)) continue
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
// A saved path can end anywhere on the old pier. Keep that footprint and
// the original hall coordinates, including when a bridge rebuilds the map.
const classicPorts = houses.map(({ id }): Port => {
  const { landings, deposits, fish, west } = ports[id]
  const royal = settings.deck[0]
  return { royal, deposits, fish, west, landings: [royal, ...landings.slice(1)] }
})
export function generate(value: number, bridges: Point[] = [], count = 0, legacy = false, terrain = 0, version = 0, portId: Faction = 0, waterfront = true, board?:Theatre) {
  const next = waterfront ? ports[houses[portId].id] : classicPorts[portId]!
  if (
    theatre===board && port === next && layoutVersion === version && seed === value && terrainId === terrain &&
    totalLand &&
    !bridges.length &&
    !bridged &&
    seats === count &&
    legacy === oldMap
  )
    return
  theatre=board
  // Keep the neutral speed bonus and its banner off the firing line.
  // Restore the authored address before the next start or layout draw.
  Object.assign(posts[0],board?storyLand.gardenPost:firstPost)
  port = next
  seat = waterfront ? geography[houses[portId].id] : geography.fjord
  terrainId = terrain
  landscape = landscapes[terrain]
  deltaMap = terrain === 1
  japanMap=terrain===2
  layoutVersion = version
  oldMap = legacy
  routes.clear()
  seats = count
  bridged = !!bridges.length
  seed = value
  const base = landscape ? [...trails.slice(0,3), ...scenicRoads(landscape, value)]
    : japanMap ? [...trails.slice(0,3), ...crane.trails] : trails
  scattered = version === starts.version && !!value && !legacy
  if (board) {
    scattered=false
    positionStarts(0,false)
    positionCourt(storyLand.keep)
    roads=[...base,...storyLand.roads]
    buildAtlas(bridges)
    return
  }
  if (scattered) {
    // Validate the unmodified map first. Player-built bridges must never
    // change which candidate wins when regenerating a save.
    for (let attempt = 0; attempt < starts.attempts; attempt++) {
      const layout = drawStarts(value + attempt * starts.seedStride, count)
      if (!layout) continue
      positionStarts(value, false, layout)
      const exit = { x: r.gate.x + starts.approach, z: r.gate.z }
      const connect = (p: Point): typeof trails[number] => {
        const q = objectives.reduce((a, b) => sq(p, a) <= sq(p, b) ? a : b)
        return [[p.x, p.z], [q.x, q.z]]
      }
      roads = [...base, [[r.gate.x,r.gate.z],[exit.x,exit.z]], connect(exit),
        connect(battle.gate), ...layout.camps.map(connect)]
      buildAtlas([])
      if ([...objectives, battle.door, ...layout.camps].some(p => sq(nearest(p), p) > starts.approach ** 2)) continue
      if (terrain === 6 && !capeRoute()) continue
      if (bridges.length) buildAtlas(bridges)
      return
    }
    scattered = false
  }
  positionStarts(version ? value : 0, legacy)
  roads = base
  if (version || landscape) {
    const z = r.gate.z
    roads = [...roads,
      [[27,z],[37,z],[39,-6]],
      landscape ? [[battle.gate.x,battle.gate.z],[battle.gate.x,-24],[153,-32]] : [[battle.gate.x,battle.gate.z],[battle.gate.x,-26],[153,-32]],
      ...c.camps.slice(0,count).map((p,i): typeof trails[number] => [[p.x,p.z],i ? [85,-96] : [133,-66]]),
    ]
  }
  buildAtlas(bridges)
}

function buildAtlas(bridges: Point[]) {
  gate = cell(r.gate)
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
    if ((!scattered && p.x < 31) || inVillage(p) || road(p.x, p.z) < 3 || atlas[i] !== 'grass' || hash(i, 29) > 0.19) continue
    if (theatre && (
      (Math.abs(p.x - storyLand.river) < storyLand.bankClearance && p.z >= storyLand.head - storyLand.halfDeck) ||
      surveyLots.some((q) => sq(q, p) < storyLand.farmClearance ** 2)
    )) continue
    if ([...posts, ...caches, ...lots].some((q) => sq(q, p) < 56) || clearings.some((q) => sq(q, p) < 155))
      continue
    if (c.camps.some((a, i) => i < seats && sq(a, p) < 144)) continue
    clearings.push(p)
  }
}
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
// Synchronous breadth-first searches never expose scratch storage to callers.
// Generation stamps avoid clearing a whole map for each formation slot.
const frontier = new Uint16Array(length)
const parentCell = new Int16Array(length)
const visited = new Uint32Array(length)
const obstacles = new Uint32Array(length)
let searchId = 0
export function journey(from: Point, to: Point, sites: Point[] = [], wade = false): Point[] {
  const blocked = new Set(sites.map(cell))
  const a = wade && coastal(cell(from)) ? cell(from) : cell(nearest(from)),
    b = cell(nearest(to))
  const key = [Number(wade),a, b, ...blocked].join(',')
  const known = routes.get(key)
  if (known) return known.map((p) => ({ ...p }))
  if (++searchId > 0xffffffff) {
    visited.fill(0)
    obstacles.fill(0)
    searchId = 1
  }
  for (const i of blocked) obstacles[i] = searchId
  const previous = parentCell
  const blockedEnd = obstacles[b] === searchId
  visited[a] = searchId
  frontier[0] = a
  let tail = 1,
    goal = a,
    best = sq(centre(a), to)
  for (let n = 0; n < tail && visited[b] !== searchId; n++) {
    const i = frontier[n]!
    for (const j of wade ? neighbours(i,coastal) : neighboursByCell[i]!) {
      if (visited[j] === searchId) continue
      if (blocked.size) {
        if (obstacles[j] === searchId) continue
        const dz = Math.sign(j - i) * cols
        if (
          Math.abs(j - i) > 1 &&
          Math.abs(j - i) !== cols &&
          (obstacles[i + dz] === searchId || obstacles[j - dz] === searchId)
        )
          continue
        if (blockedEnd) {
          const d = sq(centre(j), to)
          if (d < best) {
            best = d
            goal = j
          }
        }
      }
      frontier[tail++] = j
      visited[j] = searchId
      previous[j] = i
    }
  }
  if (visited[b] !== searchId && !blockedEnd) return []
  if (visited[b] === searchId) goal = b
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
export function openLine(a: Point, b: Point, stop: number, sites: Point[] = [],wade=false) {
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
    if (!(wade?coastal(c):passable(c)) || blocked.includes(c)) return false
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

export function water(p: Point) {
  return (
    p.x >= (scattered ? r.west : 13) && p.x <= r.east && p.z >= r.north && p.z <= r.south &&
    ((theatre && onDeck(centre(cell(p)).x,centre(cell(p)).z,theatre)) || p.z >= 10 || (homeTerritory(p) && p.x >= homeX() + 13 && p.z >= homeZ() + 4) || atlas[cell(p)] === 'sea')
  )
}

// The water cell nearest to a point, within reach. Ships stop here to land
// troops on a beach or to close on a target ashore.
export function offshore(p: Point, reach = c.landing - 1) {
  let best: Point | undefined,
    d = reach * reach
  const x0 = Math.round(p.x / r.unit) * r.unit,
    z0 = Math.round(p.z / r.unit) * r.unit
  for (let dz = -reach; dz <= reach; dz += r.unit)
    for (let dx = -reach; dx <= reach; dx += r.unit) {
      const q = { x: x0 + dx, z: z0 + dz }
      if (!water(q)) continue
      const e = sq(q, p)
      if (e < d) {
        best = centre(cell(q))
        d = e
      }
    }
  return best
}
export function voyage(v: Point, p: Point) {
  const a = cell(v),
    b = cell(p)
  if (!water(p) || !water(centre(b))) return []
  const prev = new Int16Array(atlas.length).fill(-1),
    queue = [a]
  prev[a] = a
  for (let n = 0; n < queue.length && prev[b] === -1; n++)
    for (const d of [1, -1, cols, -cols]) {
      const j = queue[n]! + d
      if (prev[j] !== -1 || Math.abs((j % cols) - (queue[n]! % cols)) > 1 || !water(centre(j))) continue
      queue.push(j)
      prev[j] = queue[n]!
    }
  if (prev[b] === -1) return []
  const path = [p]
  for (let i = b; i !== a; i = prev[i]!) path.push(centre(i))
  return path.reverse()
}

function capeRoute() {
  const port = berths[0]!
  const beach = offshore(caches[3]!)
  return beach && voyage({ x: port.x, z: port.z + 4 }, beach).length
}
generate(0)
