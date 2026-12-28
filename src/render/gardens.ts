import * as T from 'three'
import { plateGrass } from './garden-grass'
import { gardenStyle, gardenRules as rules, soil, type Garden } from '../data/gardens'
import type { Architecture } from '../data/architecture'
import type { Point } from '../data/harbour'
import type { State } from '../sim/harbour'
import { coverage, grow, inSight, nearer, plotsOf, remember, type Patch, type CoastPlot } from './garden-plan'

type Paving = Point & { rival?: boolean }
const inks = new Map<Garden, T.Color[]>()
function colour(out: T.Color, style: Garden, x: number, z: number) {
  let shades = inks.get(style)
  if (!shades) {
    shades = soil[style].map((c) => new T.Color(c).multiplyScalar(1.48))
    inks.set(style, shades)
  }
  const [base, mid, tip] = shades as [T.Color, T.Color, T.Color]
  if (style === 'presswork') {
    const a = x / rules.plates,
      b = z / rules.plates
    const u = Math.round(a),
      v = Math.round(b)
    const gap = Math.min(Math.abs(a - u), Math.abs(b - v))
    out.copy((Math.floor(a) + Math.floor(b)) % 2 ? mid : base)
    if (gap < 0.08) {
      const cross = Math.max(Math.abs(a - u), Math.abs(b - v)) < 0.08
      const trace = (Math.abs(a - u) < 0.08 ? u : v) % 3 === 0
      out.lerp(cross || trace ? tip : base, cross ? 1 : 0.8)
    }
  } else if (style === 'upfall') {
    const ripple = Math.cos(((x - 0.8 * z + Math.cos(z * 1.6) * 0.45) * Math.PI) / rules.wave)
    out.copy(base).lerp(mid, 0.52 + 0.38 * ripple)
    if (ripple > 0.66) out.lerp(tip, (ripple - 0.66) * 1.68)
  } else {
    const leaf = Math.sin(((x + z) * 1.8) / rules.moss) * Math.cos(3 * z - 0.7 * x)
    out.copy(base).lerp(mid, 0.48 + 0.5 * leaf)
    if (leaf > 0.7) out.lerp(tip, (leaf - 0.7) * 2.95)
  }
  return out
}

// The detailed quay uses local coordinates. Outlying sectors already use
// world coordinates. Retain the exact seeded path paint from both meshes.
function field(mesh: T.Mesh<T.PlaneGeometry>, meadow: T.Mesh[], port?: Point, paths?: Uint8Array) {
  const geo = mesh.geometry
  const position = geo.getAttribute('position'),
    ink = geo.getAttribute('color')
  const { width, height, widthSegments, heightSegments } = geo.parameters
  const startX = position.getX(0) + (port?.x ?? 0)
  const startZ = position.getZ(0) + (port?.z ?? 0)
  const step = width / widthSegments
  const stride = widthSegments + 1
  const touches = (p: Patch) =>
    p.x + p.reach + step >= startX &&
    p.z + p.reach + step >= startZ &&
    p.x - p.reach - step <= startX + width &&
    p.z - p.reach - step <= startZ + height
  // Keep pristine colour values only for sectors a settlement actually touches.
  // There is no second ground plane or overlay in the depth or reflection pass.
  let buffer: ReturnType<typeof cache> | undefined
  let grass: ReturnType<typeof plateGrass> | undefined
  function cache() {
    return {
      base: ink.array.slice(),
      touched: [] as number[],
      intensity: new Float32Array(ink.count),
      owner: new Array<Patch | undefined>(ink.count),
    }
  }
  const c = new T.Color()
  function repaint(beds: Patch[], roads: Paving[]) {
    const local = beds.filter(touches)
    if (!buffer && !local.length) return
    const { base, touched, intensity, owner } = (buffer ??= cache())
    if (!grass && local.some((p) => p.style === 'presswork')) grass = plateGrass(mesh, port ? meadow : [])
    const changed = touched.length > 0
    for (const j of touched) {
      ink.setXYZ(j, base[j * 3]!, base[j * 3 + 1]!, base[j * 3 + 2]!)
      intensity[j] = 0
      owner[j] = undefined
      if (grass) grass.covered[j] = 0
    }
    touched.length = 0
    for (const patch of local) {
      const x0 = Math.max(0, Math.floor((patch.x - patch.reach - startX) / step))
      const x1 = Math.min(widthSegments, Math.ceil((patch.x + patch.reach - startX) / step))
      const z0 = Math.max(0, Math.floor((patch.z - patch.reach - startZ) / step))
      const z1 = Math.min(heightSegments, Math.ceil((patch.z + patch.reach - startZ) / step))
      for (let row = z0; row <= z1; row++)
        for (let col = x0; col <= x1; col++) {
          const j = col + row * stride
          const x = startX + step * col,
            z = startZ + step * row
          const a = coverage(patch, x, z, step)
          if (!a) continue
          const y = position.getY(j)
          if (y < rules.low || y > rules.high) continue
          const old = owner[j]
          if (!old) touched.push(j)
          if (!old || nearer(patch, old, x, z)) owner[j] = patch
          // Two half-covered edge samples make a continuous seam. A competing
          // owner keeps its own surface on its side of the nearest footprint.
          intensity[j] = Math.min(1, intensity[j]! + a)
        }
    }
    const paving = roads.filter(
      (p) =>
        p.x >= startX - rules.pavement &&
        p.x <= startX + width + rules.pavement &&
        p.z >= startZ - rules.pavement &&
        p.z <= startZ + height + rules.pavement,
    )
    for (const j of touched) {
      const p = owner[j]!,
        x = startX + (j % stride) * step,
        z = startZ + Math.floor(j / stride) * step
      if (paving.some((w) => Math.max(Math.abs(x - w.x), Math.abs(z - w.z)) <= rules.pavement)) continue
      const track = (paths?.[j] ?? 0) / 255
      const amount = intensity[j]! * (1 - T.MathUtils.smoothstep(track, rules.pathFade, rules.pathClear))
      if (amount === 0) continue
      if (grass && p.style === 'presswork' && amount >= rules.plateOpacity) grass.covered[j] = 1
      colour(c, p.style, x, z)
      ink.setXYZ(
        j,
        base[j * 3]! * (1 - amount) + c.r * amount,
        base[j * 3 + 1]! * (1 - amount) + c.g * amount,
        base[j * 3 + 2]! * (1 - amount) + c.b * amount,
      )
    }
    if (changed || touched.length) {
      ink.needsUpdate = true
      grass?.update()
    }
  }
  return { touches, repaint }
}

function difference(before: Map<string, Patch>, after: Map<string, Patch>) {
  const dirty: Patch[] = []
  for (const [key, p] of after) {
    const old = before.get(key)
    if (!old) dirty.push(p)
    else if (
      p.x !== old.x ||
      p.z !== old.z ||
      p.style !== old.style ||
      p.half !== old.half ||
      p.reach !== old.reach ||
      p.rival !== old.rival
    )
      dirty.push(p, old)
  }
  for (const [key, p] of before) if (!after.has(key)) dirty.push(p)
  return dirty
}

export function bedsFor(
  world: T.Group,
  homeStyle: Architecture,
  rivalStyle: Architecture,
  extra: number = rules.extra,
) {
  const home = gardenStyle(homeStyle) ? homeStyle : undefined,
    rival = gardenStyle(rivalStyle) ? rivalStyle : undefined
  if (!home && !rival) return
  const meadow: T.Mesh[] = [],
    fields: ReturnType<typeof field>[] = [],
    coast: CoastPlot[] = [],
    flowers: T.Object3D[] = []
  world.traverse((o) => {
    if (o instanceof T.Mesh && o.geometry instanceof T.PlaneGeometry && o.userData.soil)
      fields.push(field(o, meadow, o.userData.soil.port, o.userData.soil.paths))
    if (o instanceof T.Mesh && o.userData.meadowGrass) meadow.push(o)
    if (o.userData.coastPlot) {
      coast.push(o.userData.coastPlot)
      const flower = o.getObjectByName('court-ground')
      if (flower) flowers.push(flower)
    }
  })
  let last = -1,
    previous = new Map<string, Patch>(),
    paving = new Map<string, Paving>()
  return (s: State) => {
    const step = Math.floor(s.tick / rules.interval)
    if (step === last) return
    last = step
    // The player knows the captured capital has fallen. Keep independent
    // settlements at their last observation until they come back into sight.
    const next = remember(
      previous,
      plotsOf(s, coast, home, rival),
      s.tick,
      (p) => (s.captured && !!p.northern) || inSight(s, p),
      extra,
    )
    // Keep an observed route where it was until that ground is visible again.
    const roads = new Map<string, Paving>()
    for (const [k, p] of paving) if (p.rival && !s.captured && !inSight(s, p)) roads.set(k, p)
    for (const p of s.realm.works) {
      if (p.kind !== 'road' && p.kind !== 'bridge' && p.kind !== 'gate') continue
      if (p.rival && !inSight(s, p)) continue
      roads.set(p.x + ',' + p.z, { x: p.x, z: p.z, rival: p.rival })
    }
    const repaved = roads.size !== paving.size || [...roads.keys()].some((k) => !paving.has(k))
    const dirty = difference(previous, next)
    if (dirty.length || repaved) {
      const plots = [...next.values()],
        routes = [...roads.values()]
      for (const field of fields) if (repaved || dirty.some(field.touches)) field.repaint(plots, routes)
    }
    const age = grow(s.tick, 0)
    for (const flower of flowers) decorate(flower, age, 1)
    previous = next
    paving = roads
  }
}

// Upgrades enlarge the flowers and fittings inside the bed, never its reach.
export function decorate(model: T.Object3D, age: number, level: number) {
  const extent = (rules.initial + (1 - rules.initial) * age) * (1 + 0.045 * (level - 1))
  model.scale.set(extent, Math.min(1, extent * 1.35), extent)
}

const ornaments = new WeakMap<T.Object3D, T.Object3D | null>()
export function flowersOn(model: T.Object3D, tick: number, at?: number, level = 1, seen = true) {
  if (!ornaments.has(model)) {
    const flower = model.getObjectByName('court-ground')
    if (flower) flower.visible = false
    ornaments.set(model, flower ?? null)
  }
  const flower = ornaments.get(model)
  if (flower && seen) {
    flower.visible = true
    decorate(flower, grow(tick, at), level)
  }
}
