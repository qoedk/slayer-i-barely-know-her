import { stairLift } from '../sim/paths'
import { settings } from '../data/harbour'
import { homeX, homeZ } from '../data/realm'
import * as T from 'three'
import { economy, meadow } from '../data/settlement'
import { locals, type Gesture } from '../data/life'
import type { State } from '../sim/harbour'
import type { Worker } from '../sim/settlement'
import { makeVillager, type VillagerRole } from './villagers'
import { crowd } from './folk/batching'
import { shadow, vec } from './craft'
import { burst, fallFx } from './effects'

const { workerBody } = settings.camera.input

function ring() {
  const m = new T.Mesh(
    new T.RingGeometry(0.437, 0.493, 48),
    new T.MeshBasicMaterial({
      color: 0xffe491,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
    }),
  )
  m.rotation.x = -Math.PI / 2
  m.position.y = 0.052
  return m
}
export function workforce(world: T.Group, folk: ReturnType<typeof makeVillager>[], fabric = 'wool', style = '') {
  const models: ReturnType<typeof makeVillager>[] = []
  const loops: ReturnType<typeof ring>[] = []
  const previous = new Map<number, T.Vector3>()
  const extra = [
    'weaver',
    'porter',
    'carpenter',
    'baker',
    'porter',
    'fisher',
    'weaver',
    'carpenter',
  ] as VillagerRole[]
  const draw: (() => void)[] = []
  const point = vec(0, 0, 0)
  function add(w: Worker) {
    const hired = !w.resident
    const model = w.resident
      ? folk[locals.indexOf(w.resident)]!
      : makeVillager(extra[(w.id - economy.workers.length) % extra.length]!, w.id + 37, true,fabric,false,style)
    if (hired) {
      const shade = shadow(0.84, 0.72, 0.72)
      shade.position.y = 0.016
      model.root.add(shade)
      world.add(model.root)
      draw.push(crowd(world, [model.root]))
    }
    const loop = ring()
    model.root.add(loop)
    loops.push(loop)
    models.push(model)
  }
  // Villagers who fall in a raid topple over before they disappear.
  const fallen = new Map<number, number>()
  const wasAway = new Map<number, boolean>()
  function animate(s: State, selected: number[], t: number, blend: number) {
    for (const w of s.workers) {
      if (!models[w.id]) add(w)
      const model = models[w.id]!,
        root = model.root
      const away = !!w.aboard
      if (away && wasAway.get(w.id) === false && w.aboard === -1 && w.struck !== undefined) {
        fallen.set(w.id, t)
        fallFx(root.position.x + homeX(), root.position.z + homeZ())
      }
      wasAway.set(w.id, away)
      const since = fallen.get(w.id)
      if (away && since !== undefined && t - since < 1.7) {
        const f = Math.min(1, (t - since) * 1.8)
        root.visible = true
        root.rotation.z = (Math.PI / 2) * f * f
        root.position.y = 0.789 - Math.max(0, t - since - 0.9) * 0.9
        loops[w.id]!.visible = false
        model.animate(0, 'idle')
        continue
      }
      if (since !== undefined && !away) fallen.delete(w.id)
      root.rotation.z = 0
      root.visible = !w.aboard
      if (w.aboard) continue
      loops[w.id]!.visible = selected.includes(w.id)
      if (w.job.type === 'home') continue
      const { x, z } = w.position
      const old = previous.get(w.id) ?? vec(x, 0, z)
      let dx = x - old.x,
        dz = z - old.z
      const walking = w.path.length > 0 || !!w.sidestep
      if (w.sidestep) {dx=w.sidestep.x; dz=w.sidestep.z}
      const working = !walking && (w.job.type === 'mend' || w.job.type === 'build' || w.job.type === 'gather')
      const target =
        w.job.type === 'mend' || w.job.type === 'build'
          ? s.sites.find((v) => (w.job.type === 'mend' || w.job.type === 'build') && v.id === w.job.site)
          : w.job.type === 'gather'
            ? w.job.target
            : undefined
      if (working && target) {
        dx = target.x - x
        dz = target.z - z
      }
      if (!walking && !working) {
        dx = 0.4
        dz = 1
      }
      const yaw = Math.atan2(dx, dz) - root.rotation.y
      if (dx || dz) root.rotation.y += Math.atan2(Math.sin(yaw), Math.cos(yaw)) * blend
      let action: Gesture = walking ? 'walk' : working ? 'work' : 'idle'
      if (w.cargo) action = 'carry'
      const lift = stairLift(w.position)
      const atPier = z > homeZ() - 0.76 && x < meadow.gate.x && z < homeZ() + 8
      // Separate shoulders in a shared lane without changing the route or delivery time.
      let offsetX = 0,
        offsetZ = 0
      for (const other of [s, ...s.workers]) {
        if (other === w || !walking || w.sidestep || !other.path.length) continue
        const a = x - other.position.x,
          b = z - other.position.z
        const distance = Math.hypot(a, b)
        const gap = other === s ? 1.07 : economy.separation
        if (distance >= gap) continue
        const side = other === s ? 1 : 'id' in other && w.id > other.id ? 1 : -1
        const shift = (gap - distance) * 0.46 * side
        if (atPier || lift) offsetX += shift
        else offsetZ += shift
      }
      const foot = vec(
        x - homeX() + T.MathUtils.clamp(offsetX, -0.38, 0.38),
        lift ? .84 + lift : atPier ? 0.835 : 0.789,
        z - homeZ() + T.MathUtils.clamp(offsetZ, -0.39, 0.39),
      )
      // Show the load on the doorstep even when the worker turns around on the next tick.
      if (previous.has(w.id) && !(lift && w.cargo && !walking)) root.position.lerp(foot, blend)
      else root.position.copy(foot)
      previous.set(w.id, old.set(x, 0, z))
      const impact = model.animate(
        t,
        action,
        0,
        w.cargo?.kind,
        working &&
          (w.job.type === 'mend' ||
            w.job.type === 'build' ||
            (w.job.type === 'gather' && w.job.resource !== 'grain')),
        walking,
        w.job.type==='gather' ? w.job.resource : undefined,
      )
      if (impact) {
        const job = w.job
        const hx = root.position.x + homeX() + Math.sin(root.rotation.y) * 0.82
        const hz = root.position.z + homeZ() + Math.cos(root.rotation.y) * 0.82
        if (job.type === 'gather' && job.resource === 'timber') burst('chips', hx, 1.3, hz, 4, 0.15)
        else if (job.type === 'gather' && job.resource === 'ore') burst('sparks', hx, 1, hz, 4, 0.15)
        else burst('dust', hx, 0.85, hz, 2, 0.2)
      }
    }
    for (const fn of draw) fn()
  }
  function project(id: number, camera: T.Camera, h: number = workerBody.h) {
    const obj = models[id]?.root
    if (!obj) return
    obj.getWorldPosition(point)
    point.y += h
    point.project(camera)
    return { x: ((1 + point.x) * innerWidth) / 2, y: ((1 - point.y) * innerHeight) / 2 }
  }
  function pick(x: number, y: number, camera: T.OrthographicCamera) {
    let best = 1,
      selected: number | undefined
    const unit = innerHeight / (2 * camera.top)
    for (let i = 0; i < models.length; i++) {
      if (!models[i]?.root.visible) continue
      const p = project(i, camera)!
      const d = ((p.x - x) / Math.max(14, unit * workerBody.rx)) ** 2 + ((p.y - y) / Math.max(18, unit * workerBody.ry)) ** 2
      if (d < best) {
        best = d
        selected = i
      }
    }
    return selected
  }
  return { animate, project, pick }
}
