import { seat } from '../sim/terrain'
import { meadow } from '../data/settlement'
import * as T from 'three'
import { Batch, glow, type V } from './craft'
import { durability, type Site } from '../sim/settlement'
import type { State } from '../sim/harbour'

const { sin, cos, PI } = Math
const gold = 0xffc15d
function designs() {
  const timber = new Batch(),
    stone = new Batch(),
    myth = new Batch(),
    runes = new Batch()
  for (const s of [-1, 1]) {
    for (const z of [-1, 1]) {
      const x = s * 1.56,
        y = z * 1.42
      timber.rod([x, -0.1, y], [x, 0.83, y], 0.108, 0x603827)
      timber.rod([x, 0.71, y], [x, 0.77, y], 0.118, 0xbb925d)
      for (let i = 0; i < 5; i++)
        stone.box(
          [x, i * 0.19 + 0.1, y],
          [0.32, 0.19, 0.32],
          i % 2 ? 0x756969 : 0x95816e,
          [0, i * 0.05, 0],
          0.025,
        )
      stone.rod([x, 0.94, y], [x, 1.08, y], 0.21, gold, 0.17, 6)
      stone.rock([x, 1.2, y], [0.12, 0.24, 0.12], 0x389795)
      myth.rod([x, 1, y], [x, 2.38, y], 0.11, 0x164550, 0.069, 6)
      for (const h of [1.36, 2.13, 2.25]) myth.rod([x, h, y], [x, h + 0.07, y], 0.136, gold)
      for (const d of [-1, 1])
        myth.rope(
          [
            [x, 2.23, y],
            [x + d * 0.23, 2.51, y],
            [x + d * 0.13, 2.78, y],
          ],
          0.038,
          gold,
        )
      myth.rock([x, 2.63, y], [0.142, 0.32, 0.142], 0x67ffed)
    }
    for (const h of [0.31, 0.63]) timber.rod([s * 1.56, h, -1.47], [s * 1.56, h, 1.47], 0.055, 0xad6e3e)
    for (let i = 0; i < 10; i++)
      stone.box([s * 1.56, 0.14, i * 0.29 - 1.3], [0.23, 0.3, 0.28], i % 2 ? 0x625756 : 0x8c8173)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * PI) / 6
    const p = (u: number, h: number): V => [cos(a) * 1.12 - sin(a) * u, h, sin(a) * 1.12 + cos(a) * u]
    for (const s of [-1, 1]) {
      runes.rod(p(0, -0.17), p(s * 0.099, 0), 0.018, 0xbcfff1)
      runes.rod(p(0, 0.17), p(s * 0.099, 0), 0.018, 0x9beafa)
    }
    runes.rock(p(0, 0), [0.04, 0.069, 0.04], gold)
  }
  myth.add(new T.TorusGeometry(1.81, 0.027, 6, 56), gold, [0, 0.1, 0], [1, 1, 1], [PI / 2, 0, 0])
  return [
    timber.mesh(),
    stone.mesh(),
    myth.mesh(),
    runes.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false),
  ]
}
const pieces = designs()
export function regalia(root: T.Group, model: T.Group, scale = 1) {
  const trim = new T.Group()
  root.add(trim)
  trim.scale.setScalar(scale)
  const [rail, wall, spire, halo] = pieces.map((m) => m.clone()) as [T.Mesh, T.Mesh, T.Mesh, T.Mesh]
  const aura = glow(0, 3.8, 0, 3, 0x48ffe9)
  trim.add(rail, wall, spire, halo, aura)
  const original = model.scale.clone()
  const height = new T.Box3().setFromObject(model).getSize(new T.Vector3()).y / scale
  const colours: T.Material[] = []
  model.traverse((o) => {
    if (o instanceof T.Mesh && !Array.isArray(o.material)) colours.push(o.material)
  })
  let previous = -1
  return (age: number, time: number, level = 1) => {
    trim.visible = model.visible
    if (!trim.visible) return
    if (previous !== age) {
      previous = age
      model.scale.copy(original).multiplyScalar([0.84, 0.93, 1, 1.04][age]!)
      if (age === 0) model.scale.y *= 0.87
      for (const mat of colours)
        if (mat instanceof T.MeshStandardMaterial)
          mat.color.setHex([0xd6ac82, 0xf2d9be, 0xffffff, 0xe3faff][age]!)
    }
    rail.visible = age < 2
    wall.visible = age >= 2 || level >= 2
    spire.visible = halo.visible = aura.visible = age === 3
    halo.position.y = height + 0.12 + 0.11 * sin(time * 1.55)
    halo.rotation.y = time * 0.34
    aura.position.y = height
    aura.material.opacity = 0.26 + 0.12 * sin(time * 2.7)
  }
}
export function scars(root: T.Group) {
  const g = new Batch()
  for (let i = 0; i < 10; i++)
    g.rock(
      [cos(i * 2.4) * 0.79, 0.16, sin(i * 2.4) * 0.79],
      [0.23, 0.32, 0.68],
      i % 2 ? 0x534135 : 0x423e3e,
      [0.2, i, 0.12],
    )
  const ruins = g.mesh(),
    fire = glow(0, 1.6, 0, 3, 0xff6419),
    smoke = glow(0, 2, 0, 2, 0x908077)
  smoke.material.blending = T.NormalBlending
  root.add(ruins, fire, smoke)
  return (v: Site | undefined, t: number) => {
    ruins.visible = !v
    const damage = v ? (v.loss ?? 0) / durability(v) : 0
    fire.visible = smoke.visible = damage > 0
    fire.material.opacity = 0.42 + damage * 0.53 + 0.16 * sin(t * 16)
    smoke.position.set(0.5 * sin(t), 1.7 + ((t * 1.6) % 2.5), 0)
    smoke.material.opacity = 0.6 * damage * (1 - ((t * 1.6) % 2.5) / 2.5)
  }
}
export function volleys(world: T.Group) {
  const pool: T.Mesh[] = []
  const arrow = new T.ConeGeometry(0.084, 0.94, 5).rotateX(PI / 2),
    orb = new T.IcosahedronGeometry(0.23, 1)
  return (s: State) => {
    for (const m of pool) m.visible = false
    s.war.shots.forEach((v, i) => {
      let m = pool[i]
      if (!m) {
        m = new T.Mesh(arrow, new T.MeshBasicMaterial())
        pool.push(m)
        world.add(m)
      }
      m.visible = true
      m.geometry = (v.tier ?? 1) > 1 ? orb : arrow
      const f = (s.tick - v.tick) / 10
      const lift = v.from.x === meadow.hall.x && v.from.z === meadow.hall.z ? seat.lift : 0
      m.position.set(
        v.from.x + (v.to.x - v.from.x) * f,
        4.6 + lift - f * (3 + lift) + sin(PI * f),
        v.from.z + (v.to.z - v.from.z) * f,
      )
      m.quaternion.setFromUnitVectors(
        new T.Vector3(0, 0, 1),
        new T.Vector3(v.to.x - v.from.x, -3 - lift + PI * cos(PI * f), v.to.z - v.from.z).normalize(),
      )
      ;(m.material as T.MeshBasicMaterial).color.setHex(
        v.tier === 3 ? 0xff591e : v.tier === 2 ? 0x434357 : v.enemy ? 0xff8047 : 0xffe684,
      )
    })
  }
}
