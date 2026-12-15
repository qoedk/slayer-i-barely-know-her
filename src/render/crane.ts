import * as T from 'three'
import { crane } from '../data/crane'
import type { Point } from '../data/harbour'
import { homeX, homeZ, posts } from '../data/realm'
import { Batch, dice } from './craft'

// Decks sit on the same plane as the simulation roads. Only the rails arch.
function crossing() {
  const g = new Batch()
  for (let n = -12; n <= 12; n++) {
    const x = n * 0.49
    g.box([x, 0, 0], [0.477, 0.19, 5.98], n % 3 === 0 ? 0xab6546 : 0xc98656)
    for (const s of [-1, 1]) {
      const z = s * 2.9
      if (n % 4 === 0) {
        g.box([x, -0.15, z], [0.18, 2.52, 0.18], 0xa12924)
        g.box([x, 1.12, z], [0.23, 0.1, 0.23], 0x32253d)
        g.ball([x, 1.23, z], [0.1, 0.15, 0.1], 0xffc15e)
        if (Math.abs(n) === 12) {
          g.rod([x, 1.1, z], [x, 2.62, z], 0.05, 0x522737)
          g.ball([x, 1.96, z], [0.28, 0.4, 0.28], 0xffac60)
          for (const y of [1.6, 2.3]) g.rod([x, y, z], [x, y + 0.07, z], 0.19, 0x631c2b)
        }
      }
      if (n < 12)
        for (const h of [0.31, 0.73])
          g.rod(
            [x, h + 0.29 * (1 - (n / 12) ** 2), z],
            [x + 0.49, h + 0.29 * (1 - ((n + 1) / 12) ** 2), z],
            0.068,
            0xdb4431,
          )
    }
  }
  return g.mesh()
}
export function bamboo() {
  const g = new Batch()
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.11,
      z = 0.1 * Math.sin(j * 3),
      h = 0.73 + 0.1 * j
    g.rod([x, 0, z], [x, h, z], 0.026, 0x66823e, 0.015, 6)
    for (let i = 1; i <= 5; i++) {
      const y = (h * i) / 5
      g.rod([x, y, z], [x, y + 0.014, z], 0.026, 0xb7bd67, 0.024, 6)
      if (i > 2)
        for (const d of [-1, 1])
          g.rock([x + d * 0.078, y, z], [0.123, 0.032, 0.06], i === 5 ? 0x92ad50 : 0x326241, [0, i, 0.46 * d])
    }
  }
  return g.mesh()
}

export function strait(world: T.Group) {
  const model = crossing()
  for (const { x, z } of crane.bridges) {
    const deck = model.clone()
    deck.position.set(x, 0.72, z)
    world.add(deck)
  }
  return driftingPetals(world, crane.bridges)
}

export function driftingPetals(world: T.Group, spots: readonly Point[]) {
  // Small windblown clusters around known groves and the four lookout paths.
  const rand = dice(319)
  const anchors = [{ x: homeX()+3, z: homeZ()-5 }, { x: homeX()+17, z: homeZ()-10 }, ...posts, ...spots]
  const field = new T.InstancedMesh(
    new T.CircleGeometry(0.066, 5),
    new T.MeshBasicMaterial({ color: 0xffcedb, side: T.DoubleSide }),
    anchors.length * 22,
  )
  field.frustumCulled = false
  const leaf = new T.Object3D()
  const petals = Array.from({ length: field.count }, (_, i) => ({
    p: anchors[i % anchors.length]!,
    offset: rand(0, 1),
    x: rand(-6, 6),
    z: rand(-4, 4),
  }))
  world.add(field)
  return (time: number) => {
    for (const [i, { p, offset, x, z }] of petals.entries()) {
      const f = (time * 0.16 + offset) % 1
      leaf.position.set(p.x + x + f * 4, 0.83 + 4 * (1 - f), p.z + z + 0.42 * Math.sin(time * 1.6 + i))
      leaf.rotation.set(time * 2 + i, time + i * 0.8, time * 0.65 + i)
      leaf.scale.set(0.64, 1, 1).multiplyScalar(Math.sin(Math.PI * f))
      leaf.updateMatrix()
      field.setMatrixAt(i, leaf.matrix)
    }
    field.instanceMatrix.needsUpdate = true
  }
}
