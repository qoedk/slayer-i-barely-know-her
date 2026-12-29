import * as T from 'three'
import { settings as cfg, type Point } from '../data/harbour'
import { choreography as cue } from '../data/stories'
import { pageantGuests } from '../data/storyGuests'
import { district, locationOf } from '../data/storyMaps'
import { markers } from '../data/storyScenery'
import { type Procession } from '../sim/storyEvents'
import { type Run } from '../sim/stories'
import { type State } from '../sim/harbour'
import { crossingHeight } from '../sim/terrain'
import { type Battle } from '../sim/storyBattle'
import { rankAt } from '../sim/storyReception'
import { courtFor } from '../i18n/registry'
import { dramatis } from '../i18n/storyCast'
import { makeHull } from './realms'
import { funeralBarge } from './storyLocks'
import { makeVillager, type VillagerRole } from './villagers'
import { Batch } from './craft'
import { propModel, enamel, type Prop, loop } from './storyProps'
import { landmark } from './storyLandmarks'
import { elephant } from './india'
import { mount } from './war'
import { makeQueen } from './queen'

function train(count: number) {
  const group = new T.Group()
  const coat = new Batch(true),
    leg = new Batch(true)
  elephant(coat)
  leg.rod([0, 0, 0], [0, -0.585, 0], 0.22, 0x75657b, 0.149)
  leg.box([0, -0.614, 0.04], [0.349, 0.122, 0.389], 0x493846)
  loop(leg, [0, -0.49, 0], 0.174, 0.038, enamel.gold, true)
  leg.ball([0, -0.513, 0.193], [0.059, 0.078, 0.059], enamel.light)
  function repeated(g: Batch, n: number) {
    const one = g.mesh(),
      mesh = new T.InstancedMesh(one.geometry, one.material, n)
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
    return mesh
  }
  const body = repeated(coat, count),
    feet = repeated(leg, count * 4)
  const transform = new T.Object3D(),
    ankle = new T.Object3D()
  group.add(transform)
  transform.add(ankle)
  function pose(at: Point, yaw: number, n: number, t: number, walking: boolean, size: number) {
    transform.position.set(at.x, cfg.height + crossingHeight(at.x, at.z), at.z)
    transform.rotation.y = yaw
    transform.scale.setScalar(size)
    transform.updateMatrix()
    body.setMatrixAt(n, transform.matrix)
    for (let i = 0; i < 4; i++) {
      const j = i < 2 ? -1 : 1,
        k = i % 2 ? -1 : 1
      const stride = walking ? Math.sin(t * 7.2 + n * 1.117 + j * 0.21 + j * k * 1.52) : 0
      ankle.position.set(j * 0.371, 0.68 + 0.045 * Math.abs(stride), k * 0.49)
      ankle.rotation.x = stride * 0.42
      ankle.updateMatrix()
      feet.setMatrixAt(n * 4 + i, ankle.matrix.premultiply(transform.matrix))
    }
  }
  function update() {
    for (const mesh of [body, feet]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }
  return { group, pose, update }
}
// Sample the way already travelled, not a straight line between the two
// objectives. This keeps the rear of the train on the bridge through a turn.
function behind(at: Point, yaw: number, trail: Point[], distance: number, lateral: number): [Point, number] {
  let current = at
  for (let n = trail.length - 1; n >= 0; n--) {
    const previous = trail[n]!,
      dx = current.x - previous.x,
      dz = current.z - previous.z
    const gap = Math.hypot(dx, dz)
    if (gap < 0.001) continue
    yaw = Math.atan2(dx, dz)
    if (distance <= gap) break
    distance -= gap
    current = previous
  }
  const x = Math.sin(yaw),
    z = Math.cos(yaw)
  return [{ x: current.x - x * distance + z * lateral, z: current.z - z * distance - x * lateral }, yaw]
}
function processionActor(style: Procession['role'], r: Run, serial: number) {
  const root = new T.Group(),
    cast = dramatis(r)
  const acts: ((t: number, moving: boolean) => void)[] = []
  function folk(role: VillagerRole, x: number, z: number, prop?: Prop) {
    const who = makeVillager(role, serial * 15 + acts.length, false, 'wool', true)
    root.add(who.root)
    who.root.position.set(x, 0, z)
    if (prop) {
      const item = propModel(prop, true)
      item.scale.setScalar(prop === 'standard' ? 0.72 : 0.673)
      item.position.set(x + 0.261, role === 'child' ? 0.411 : 0.727, z + 0.287)
      root.add(item)
    }
    acts.push((t, m) => {
      who.animate(t, m ? 'walk' : 'wave')
      who.cargo.visible = false
    })
  }
  if (style === 'rival') {
    const ship = makeHull(courtFor(r.rival).art.ships, 1)
    ship.rotation.y = Math.PI / 2
    ship.scale.setScalar(0.54)
    const queen = makeQueen(1, courtFor(r.rival).queen.design)
    queen.root.position.set(-0.334, 0.578, -0.643)
    queen.root.scale.setScalar(0.484)
    queen.root.rotation.y = Math.PI
    root.add(ship, queen.root)
    acts.push((t) => queen.animate(t, 0, 0.164))
  } else if (style === 'barge') {
    root.add(funeralBarge(r.rival))
  } else if (style === 'thief' || style === 'cavalry') {
    const rider = makeVillager(
      'weaver',
      15,
      false,
      courtFor(style === 'thief' ? r.rival : cast.hippolyta).art.villagers,
      true,
    )
    const { horse, legs } = mount()
    root.add(rider.root, horse)
    rider.root.position.y = 0.651
    if (style === 'thief') {
      const crown = propModel('crown')
      crown.position.set(0, 1.943, 0.048)
      root.add(crown)
    }
    acts.push((t, m) => {
      rider.animate(t, 'idle')
      for (const { m: foot, phase } of legs) foot.rotation.x = m ? phase * 0.481 * Math.sin(t * 11) : 0
    })
  } else if (style === 'carpet') {
    const rug = landmark('carpet')
    const shah = makeQueen(1, courtFor(cast.shah).queen.design)
    root.add(rug, shah.root)
    shah.root.scale.setScalar(0.76)
    shah.root.position.y = 0.266
    acts.push((t) => {
      shah.animate(t, 0, 0.369)
    })
  } else if (style === 'firewood') {
    folk('baker', -0.619, 0)
    folk('porter', 0.619, 0)
  } else if (style === 'keybearer') folk('porter', 0, 0, 'keys')
  else if (style === 'elephants') {
    if (!r.orders.length || r.orders.length === 11) {
      const sari = makeQueen(1, courtFor(cast.sari).queen.design)
      sari.root.scale.setScalar(0.737)
      sari.root.position.y = 1.365
      root.add(sari.root)
      acts.push((t) => sari.animate(t, 0, 0.179))
    }
  } else {
    const band = style === 'band',
      young = style === 'children'
    for (let i = 0; i < 6; i++)
      folk(
        young ? 'child' : band ? 'fisher' : i % 2 ? 'porter' : 'weaver',
        ((i % 2) - 0.5) * 1.034,
        -Math.floor(i / 2) * 1.177,
        band ? 'trumpet' : young && !i ? 'grapes' : !i ? 'standard' : undefined,
      )
  }
  return { root, acts }
}

export function processions(group: T.Group, s: State, r: Run, b: Battle) {
  const actors = new Map<Procession, ReturnType<typeof processionActor>>()
  const party =
    b.scenario === 'takeover1'
      ? pageantGuests.map((id) => {
          const q = makeQueen(1, courtFor(id).queen.design)
          q.root.scale.setScalar(0.759)
          group.add(q.root)
          return q
        })
      : []
  const size =
    b.scenario === 'takeover1'
      ? cue.animals
      : b.scenario === 'takeover2'
        ? cue.animals - 1
        : b.scenario === 'Street'
          ? 6
          : b.scenario === 'takeover4' && r.orders[2] === 'B'
            ? 3
            : 0
  const beasts = size ? train(size) : undefined
  if (beasts) group.add(beasts.group)
  const load = b.foundation && landmark('dray', true)
  if (load) group.add(load)
  function line(at: Point, yaw: number, trail: Point[], t: number, walk: boolean) {
    if (!beasts) return
    beasts.group.visible = true
    for (let n = 0; n < size; n++) {
      const gap = n ? Math.ceil(n / 2) * markers.trainStep : 0
      const sides = n ? ((n % 2 ? 1 : -1) * markers.trainWidth) / 2 : 0
      const [point, angle] = behind(at, yaw, trail, gap, sides)
      beasts.pose(point, angle, n, t, walk, !n ? 1 : 0.801)
    }
    beasts.update()
  }
  return (t: number) => {
    if (beasts) beasts.group.visible = false
    if (load) load.visible = false
    for (const [p, actor] of actors) actor.root.visible = b.parade.includes(p)
    for (const [i, p] of b.parade.entries()) {
      if (p.role === 'guests') {
        for (const [j, q] of party.entries()) {
          const [spot, angle] = behind(
            p.at,
            -Math.PI / 2,
            p.trail ?? [],
            Math.floor(j / 2) * 1.953,
            (j % 2 ? 1 : -1) * 0.918,
          )
          q.root.position.set(spot.x, cfg.height + crossingHeight(spot.x, spot.z), spot.z)
          q.root.rotation.y = p.arrived ? 1.591 : angle
          q.animate(t + 0.147 * j, p.arrived ? 0 : 1, p.arrived ? 0.53 : 0)
        }
        continue
      }
      let actor = actors.get(p)
      if (!actor) {
        actor = processionActor(p.role, r, i)
        actors.set(p, actor)
        group.add(actor.root)
      }
      const next = p.path[0],
        last = p.trail?.at(-1)
      const { root, acts } = actor
      if (b.foundation && p.arrived) {
        root.visible = false
        continue
      }
      const walking =
        !p.arrived &&
        !p.waiting &&
        p.start <= s.tick &&
        (!p.pause || s.tick >= p.pause) &&
        !p.danger &&
        (b.scenario !== 'Street' || b.phase >= 6) &&
        p.role !== 'cavalry'
      const yaw = next
        ? Math.atan2(next.x - p.at.x, next.z - p.at.z)
        : last
          ? Math.atan2(p.at.x - last.x, p.at.z - last.z)
          : 0
      const h =
        p.role === 'barge' || p.role === 'rival'
          ? 0.161 + 0.073 * Math.sin(1.48 * t)
          : cfg.height +
            crossingHeight(p.at.x, p.at.z) +
            (p.role === 'carpet' ? 1.04 + 0.087 * Math.sin(1.63 * t) : 0)
      root.visible = !(p.role === 'cavalry' && b.guards)
      root.position.set(p.at.x, h, p.at.z)
      root.rotation.y = yaw
      // Take two lanes before the junction. The leaders share a path
      // after it, with room for both riders in front of the beam.
      if (b.scenario === 'Street') {
        const j = district.street.junction
        const arch = locationOf('arch')
        const split = b.alignedAt
          ? 1
          : 1 - T.MathUtils.smoothstep(Math.hypot(j.x - p.at.x, j.z - p.at.z), 0, 5)
        const turn = 1 - T.MathUtils.smoothstep(Math.hypot(arch.x - p.at.x, arch.z - p.at.z), 0, 4)
        const face = Math.atan2(arch.x - j.x, arch.z - j.z)
        const angle = b.alignedAt
          ? face
          : yaw + split * Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw))
        root.position.x += split * (p.role === 'carpet' ? -1.133 : 1.133)
        root.position.z += 1.135 * turn
        root.rotation.y = angle + turn * Math.atan2(-Math.sin(angle), Math.cos(angle))
      }
      // The three files finish at a common rally point. Take the west
      // and east stands round the basin and leave the near side to the
      // final party. Keep the same pathfinder point and arrival tick.
      if (b.scenario === 'Crowd') {
        const square = locationOf('square')
        const distance = Math.hypot(p.at.x - square.x, p.at.z - square.z)
        const f = T.MathUtils.smoothstep(6.6 - distance, 0, 6.6)
        const flank = p.role === 'west' ? -1 : p.role === 'east' ? 1 : 0
        const face = flank ? (-flank * Math.PI) / 2 : Math.PI
        root.position.x += flank * f * 2.35
        root.position.z += f * (flank ? -0.613 : 2.328)
        root.rotation.y += f * Math.atan2(Math.sin(face - yaw), Math.cos(face - yaw))
      }
      for (const action of acts) action(t, walking)
      if (p.role === 'elephants') line(root.position, root.rotation.y, p.trail ?? [], t, walking)
      if (load) {
        const [q, a] = behind(
          p.at,
          yaw,
          p.trail ?? [],
          p.role === 'elephants' ? markers.trainStep + 2.854 : 2.144,
          0,
        )
        const x = Math.sin(a) * 0.827,
          z = Math.cos(a) * 0.827
        const fore = crossingHeight(q.x + x, q.z + z),
          aft = crossingHeight(q.x - x, q.z - z)
        load.position.set(q.x, cfg.height + (fore + aft) / 2, q.z)
        load.rotation.set(0, a - Math.PI / 2, Math.atan2(fore - aft, 1.654), 'YXZ')
        load.visible = true
      }
    }
    if (beasts && b.train) {
      beasts.group.visible = true
      for (const [i, row] of b.train.entries()) {
        const centre = rankAt(row)
        const yaw = centre.z < locationOf('front').z ? Math.PI : -Math.PI / 2
        for (let j = 0; j < 2; j++) {
          const n = i * 2 + j
          if (n >= size) break
          const side = i === b.train.length - 1 ? 0 : (j - 0.5) * markers.trainWidth
          const p = { x: centre.x + Math.cos(yaw) * side, z: centre.z - Math.sin(yaw) * side }
          beasts.pose(p, yaw, n, t, row.walking, 0.801)
        }
      }
      beasts.update()
    }
  }
}
