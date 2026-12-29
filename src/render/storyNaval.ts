import * as T from 'three'
import { settings as cfg, type Point } from '../data/harbour'
import { district, locationOf as at } from '../data/storyMaps'
import { breakout, departure, pools } from '../data/stories'
import { courtFor } from '../i18n/registry'
import { dramatis } from '../i18n/storyCast'
import type { State } from '../sim/harbour'
import type { Run } from '../sim/stories'
import type { Battle } from '../sim/storyBattle'
import { crew } from '../sim/storyEvents'
import { guns } from '../sim/storyNaval'
import { cell } from '../sim/terrain'
import { Batch, glow } from './craft'
import { makeQueen } from './queen'
import { makeVillager, type VillagerRole } from './villagers'
import { enamel, propModel } from './storyProps'
import { landmark } from './storyLandmarks'
import { onDeck } from './storyDeck'

const { light, teak, gold, ice, bronze, mint, ruby } = enamel
const y: number = cfg.height

// A cable is drawn from live endpoints. The scene never moves a ship, an
// objective or a casualty. Restore at any tick, including just after impact.
export function rope(group: T.Group) {
  const fibre = new Batch(true)
  fibre.rod([0, 0, 0], [0, 0, 1], 0.058, light)
  const cord = fibre.mesh()
  group.add(cord)
  return (a: Point, z: number, b: Point, h: number, visible = true) => {
    cord.visible = visible
    if (!visible) return
    cord.position.set(a.x, z, a.z)
    cord.scale.z = Math.hypot(a.x - b.x, z - h, a.z - b.z)
    cord.lookAt(b.x, h, b.z)
  }
}
export function volley(group: T.Group, b: Battle, s: State, muzzles?: T.Vector3[]) {
  const plume = glow(0, 0, 0, 5)
  const sparks = new Batch(true)
  for (let i = 0; i < 11; i++) {
    const a = i * 0.571
    sparks.rod(
      [0, 0, 0],
      [Math.cos(a), i % 3 ? 1.367 : 0.656, Math.sin(a)],
      0.122,
      i % 2 ? light : ice,
      0.043,
    )
  }
  const impact = sparks.mesh()
  const shots = (muzzles ?? [-1, 0, 1]).map(() => {
    const g = new Batch(true)
    g.rock([0, 0, 0], [0.219, 0.237, 0.235], bronze)
    g.rod([0, 0, -0.062], [0, 0, -1.198], 0.144, gold, 0.019)
    return g.mesh()
  })
  group.add(impact, plume, ...shots)
  return () => {
    const shot = b.pools?.last ?? b.departure?.shell ?? b.postHouse?.shot ?? b.breakout?.shot
    const age = shot
      ? (s.tick - shot.tick) /
        (b.breakout ? breakout.flight : b.departure || b.postHouse ? departure.flight : pools.impactTicks)
      : Infinity
    impact.visible = plume.visible = age >= 0.78 && age < 1.97
    for (const [i, ball] of shots.entries()) {
      ball.visible = age <= 1
      if (!shot || !ball.visible) continue
      const { from, to } = shot
      // A paired shore battery fires one ball per barrel on the same
      // tick. Other battles keep their staggered, three-shot broadside.
      const port = muzzles?.[i]
      const q = port ? age : Math.min(1, age + 0.056 * i)
      const origin = port ?? from
      ball.position.set(
        origin.x + (to.x - origin.x) * q + (port ? 0 : (i - 1) * 0.672),
        1.299 + (port ? (port.y - 1.299) * (1 - q) : 0) + 16.27 * q * (1 - q),
        origin.z + (to.z - origin.z) * q,
      )
      ball.lookAt(to.x, 0.786, to.z)
    }
    if (!shot || !impact.visible) return
    const t = age - 0.78
    impact.position.set(shot.to.x, 0.511 + t * 0.531, shot.to.z)
    impact.scale.set(0.221 + 1.545 * t, Math.max(0.043, 1.818 - t * 1.508), 0.221 + 1.545 * t)
    plume.position.copy(impact.position)
    plume.scale.setScalar(Math.max(0.12, 1.147 - t))
  }
}
export function lotusBattle(group: T.Group, s: State, r: Run, b: Battle) {
  const sea = b.pools!,
    cast = dramatis(r)
  const events: ((t: number) => void)[] = [volley(group, b, s)]
  function put<TObject extends T.Object3D>(node: TObject, p: Point, height: number, angle = 0) {
    node.position.set(p.x, height, p.z)
    node.rotation.y = angle
    group.add(node)
    return node
  }
  function guest(role: VillagerRole, x: number, z: number, angle: number, h = y) {
    const a = makeVillager(role, events.length + 127, false, 'muslin', true)
    const f = put(a.root, { x, z }, h, angle)
    events.push((t) => {
      if (f.visible) a.animate(t, b.landed || (sea.rescued && z < -17) ? 'celebrate' : 'wave')
    })
    return f
  }
  if (s.realm.setup.theatre === 'culvert') {
    put(landmark('culvert', true), { x: district.river, z: district.culvert }, 0.011)
  } else {
    const p = at('drum')
    guest('weaver', p.x - 1.837, p.z - 1.19, 0.327)
    const drum = put(landmark('barrel', true), { x: p.x - 1.59, z: p.z - 0.563 }, y)
    drum.scale.set(0.838, 0.788, 0.838)
    const stick = put(propModel('hammer', true), { x: p.x - 1.593, z: p.z - 0.527 }, y + 0.786)
    events.push((t) => {
      stick.rotation.z = sea.guard.length ? 1.49 * Math.sin(t * 7.52) : 0.332
    })
  }
  // Silk box, actual judges and the ice bucket remain together, including
  // on the cheap seats route where they wait behind the northern lock.
  const box = new T.Group()
  box.add(landmark('pavilion', true))
  const bucket = landmark('champagne', true)
  bucket.position.set(0.604, 0.535, 1.001)
  bucket.scale.setScalar(0.632)
  box.add(bucket)
  const hawser = rope(group)
  group.add(box)
  for (const [i, id] of [cast.never, cast.yumi, cast.joan].entries()) {
    const q = makeQueen(1, courtFor(id).queen.design)
    q.root.scale.setScalar(0.554)
    q.root.position.set((i - 1) * 1.246, 0.535, 0.102)
    q.root.rotation.y = (1 - i) * 0.211
    box.add(q.root)
    events.push((t) => q.animate(t, 0, 0.364))
  }
  const arms = propModel('pennon', true)
  arms.scale.setScalar(0.736)
  group.add(arms)
  events.push((t) => {
    const ship = crew(s, b)
    const aqua = guns(s, b)
    arms.visible = !!aqua && s.chart[cell(aqua)] === 255
    if (arms.visible && aqua) onDeck(aqua, arms, 1.778, 0.863, -0.173)
    box.position.set(sea.pavilion.x, 0.092 + 0.062 * Math.sin(t * 1.528), sea.pavilion.z)
    box.rotation.x = 0.024 * Math.sin(t * 2.381)
    box.rotation.z = 0.045 * Math.sin(t * 1.927)
    bucket.rotation.z = -box.rotation.z
    if (ship) hawser({ x: sea.pavilion.x, z: sea.pavilion.z + 1.38 }, 0.641, ship, 0.833, !!sea.wake)
  })
  const seats = at('seats')
  for (const [i, role] of (['child', 'fisher', 'weaver', 'child', 'baker'] as const).entries()) {
    const x = seats.x - 1.857 + i * 0.801
    const person = guest(role, x, seats.z - 2.013, 1.061, i === 0 || i === 4 ? y : y + 0.524)
    events.push((t) => {
      if (b.landed) person.position.y = y + 0.182 + 0.419 * Math.abs(Math.sin(t * 5.96 + i))
      if (sea.wake) person.rotation.y = 2.706
    })
  }
  // The cheap seats empty into the shallows on a successful landing.
  for (let i = 0; i < 6; i++) {
    const p = guest(i % 2 ? 'fisher' : 'weaver', seats.x - 1.511 + i * 0.732, seats.z - 0.773, 0.226)
    events.push((t) => {
      p.visible = !!b.landed
      if (!p.visible) return
      p.position.z = seats.z - 0.792 + Math.min(1, b.held / 62) * 2.175
      p.position.y = y + 0.23 * Math.abs(Math.sin(t * 6.91 + i))
    })
  }
  if (r.orders[3] === 'A') {
    const sling = rope(group)
    const people = Array.from({ length: 5 }, (_, i) =>
      guest(i % 2 ? 'fisher' : 'weaver', 41.58 + i * 0.923, pools.wreck.z - 0.128 * i, 1.387),
    )
    events.push((t) => {
      const raft = s.realm.ships.find((a) => a.id === sea.raft)
      const pull = sea.rescued ? 1 : 0.265 * Math.sin(3.783 * t)
      for (const [i, person] of people.entries()) {
        person.position.x = 41.58 + i * 0.923 - 0.324 * pull
        person.rotation.z = sea.rescued ? 0 : 0.148 * pull
        person.rotation.y = sea.rescued ? 0.35 : 1.387
      }
      sling({ x: 41.59, z: pools.wreck.z }, y + 0.884, raft ?? pools.wreck, 0.779, !!raft && !sea.rescued)
    })
  } else {
    const shield = put(landmark('boom', true), pools.barricade, 0.179)
    const boards = [-1, 0, 1].map((n) => {
      const g = new Batch(true)
      g.box([0, 0, 0], [0.311, 0.17, 1.686], n ? teak : gold)
      return put(g.mesh(), pools.barricade, 0.136, n)
    })
    events.push((t) => {
      shield.visible = b.phase === 0 || sea.timber || !sea.enemy
      shield.position.y = 0.171 + 0.068 * Math.sin(t * 2.913)
      for (const [i, part] of boards.entries()) {
        part.visible = !shield.visible
        if (!part.visible) continue
        const elapsed = sea.last?.hit === 'timber' ? Math.min(1, (s.tick - sea.last.tick) / cfg.tick) : 1
        part.position.set(
          pools.barricade.x - 0.416 * i * elapsed,
          0.144 + Math.sin(elapsed * Math.PI) * 0.725,
          pools.barricade.z + (i - 1) * elapsed * 2.165,
        )
        part.rotation.y = (i - 1.306) * 1.217 * elapsed
      }
    })
  }
  // Small, bright lotus beds at both edges leave the navigable channel clear.
  const petals = new Batch(true)
  for (const z of [-33.034, -29.804, -21.683, -17.593, -9.173])
    for (const d of [-1, 1]) {
      const x = district.river + 2.271 * d
      petals.rock([x, 0.168, z], [0.581, 0.069, 0.738], mint)
      for (let i = 0; i < 5; i++) {
        const a = i * 1.257
        petals.rock(
          [x + 0.167 * Math.sin(a), 0.348, z + 0.184 * Math.cos(a)],
          [0.111, 0.249, 0.167],
          i % 2 ? light : ruby,
          [0.726, a, 0],
        )
      }
    }
  group.add(petals.mesh())
  return (t: number) => {
    for (const move of events) move(t)
  }
}
