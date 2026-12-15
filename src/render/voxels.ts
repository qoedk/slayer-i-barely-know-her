import * as T from 'three'
import { frames, sequences, type Sequence } from '../data/voxels'
import type { State } from '../sim/harbour'
import type { Point } from '../data/harbour'
import { complete } from '../sim/settlement'
import { fisher } from '../sim/realm'
import { cell } from '../sim/terrain'

type Cue = Point & { kind: Sequence; start?: number }
const cues: Cue[] = []
export function voxelBurst(kind: Sequence, x: number, z: number) {
  cues.push({ kind, x, z })
}

// One camera-facing batch for the whole map. UVs select the pose without
// uploading another texture or allocating a draw call for every worker.
export function voxelLayer(world: T.Group, camera: T.OrthographicCamera) {
  cues.length = 0
  const map = new T.TextureLoader().load(import.meta.env.BASE_URL + 'voxel-atlas.png')
  map.colorSpace = T.SRGBColorSpace
  map.magFilter = T.NearestFilter
  map.minFilter = T.LinearFilter
  map.generateMipmaps = false
  const capacity = 512
  const g = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(capacity * 12), 3).setUsage(T.DynamicDrawUsage)
  const uv = new T.BufferAttribute(new Float32Array(capacity * 8), 2).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', positions)
  g.setAttribute('uv', uv)
  g.setIndex(Array.from({ length: capacity }, (_, i) => [0, 1, 2, 0, 2, 3].map((j) => i * 4 + j)).flat())
  const layer = new T.Mesh(
    g,
    new T.MeshBasicMaterial({ map, transparent: true, alphaTest: 0.1, depthWrite: false }),
  )
  layer.frustumCulled = false
  layer.renderOrder = 5
  world.add(layer)
  const rotation = new T.Quaternion(),
    right = new T.Vector3(),
    up = new T.Vector3(),
    v = new T.Vector3()
  let count = 0
  function pose(kind: Sequence, p: Point, y: number, scale: number, f: number) {
    if (count >= capacity) return
    const row = sequences.indexOf(kind)
    for (let i = 0; i < 4; i++) {
      const a = i === 1 || i === 2 ? 1 : 0,
        b = i > 1 ? 1 : 0
      v.set(p.x, y, p.z)
        .addScaledVector(right, (a - 0.5) * scale)
        .addScaledVector(up, (b - 0.5) * scale)
      positions.setXYZ(count * 4 + i, v.x, v.y, v.z)
      uv.setXY(count * 4 + i, (f + a) / frames, 1 - (row + 1 - b) / sequences.length)
    }
    count++
  }
  let ships: State['realm']['ships'] = []
  let queen = true,
    rival = true
  return (s: State, t: number, selected: number[], hidden: boolean) => {
    count = 0
    world.getWorldQuaternion(rotation).invert().multiply(camera.quaternion)
    right.set(1, 0, 0).applyQuaternion(rotation)
    up.set(0, 1, 0).applyQuaternion(rotation)
    const phase = Math.floor(t * 6) % frames
    if (queen && !s.war.yrsa.hp && s.war.crown) voxelBurst('crown', s.war.crown.x, s.war.crown.z)
    if (rival && !s.war.hilda.hp && s.chart[cell(s.war.hilda.position)] === 255)
      voxelBurst('crown', s.war.hilda.position.x, s.war.hilda.position.z)
    queen = !!s.war.yrsa.hp
    rival = !!s.war.hilda.hp
    for (const boat of ships)
      if (!s.realm.ships.some((v) => v.id === boat.id)) voxelBurst('sinking', boat.x, boat.z)
    ships = s.realm.ships
    for (let i = cues.length - 1; i >= 0; i--) {
      const c = cues[i]!
      c.start ??= t
      const elapsed = t - c.start
      if (elapsed >= 1) {
        cues.splice(i, 1)
        continue
      }
      const collapse = c.kind === 'rubble' || c.kind === 'sinking' || c.kind === 'wreck'
      pose(c.kind, c, collapse ? 1.35 : 1.75 + elapsed, collapse ? 2.45 : 1.56, Math.floor(elapsed * frames))
    }
    if (!hidden) {
      for (const w of s.workers) {
        if (w.aboard) continue
        const job = w.job
        const chosen = selected.includes(w.id)
        const kind = w.cargo
          ? 'haul'
          : w.path.length
            ? 'walk'
            : job.type === 'gather'
              ? job.resource
              : job.type === 'build' || job.type === 'mend'
                ? job.type
                : 'idle'
        if (!chosen && (kind === 'idle' || kind === 'walk' || kind === 'haul')) continue
        pose(kind, w.position, 2.52, 0.88, (phase + w.id) % frames)
      }
      for (const v of s.sites) if (!complete(v)) pose(v.kind, v, 4.12, 1.56, phase)
      for (const v of s.realm.ships) {
        if (v.kind === fisher && !v.path.length && v.timer) pose('fish', v, 2.12, 1.4, phase)
      }
    }
    g.setDrawRange(0, count * 6)
    layer.visible = count > 0
    if (count) {
      positions.needsUpdate = true
      uv.needsUpdate = true
    }
  }
}
