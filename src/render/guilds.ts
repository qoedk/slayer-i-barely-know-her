import * as T from 'three'
import { Batch, glow, dice } from './craft'
import { building } from './buildings'
import { workshop } from './industry'

export function guild(kind: 'library' | 'forge' | 'sanctum') {
  const root = new T.Group(),
    trim = new Batch()
  const gold = 0xffce73,
    oak = 0x663829
  if (kind === 'sanctum') return hexHall()
  const hall = kind === 'forge' ? workshop() : building('hall', 73)
  hall.scale.multiplyScalar(kind === 'library' ? 0.53 : 0.78)
  root.add(hall)
  if (kind === 'library') {
    for (const d of [-1, 1]) {
      trim.box([1.13 * d, 0.75, 1.42], [0.94, 1.48, 0.29], oak)
      for (let i = 0; i < 3; i++) {
        trim.box([1.13 * d, 0.19 + i * 0.42, 1.59], [0.98, 0.08, 0.28], gold)
        for (let j = 0; j < 6; j++)
          trim.box(
            [1.13 * d - 0.36 + j * 0.145, 0.4 + i * 0.42, 1.61],
            [0.12, 0.28 + 0.045 * ((i + j) % 3), 0.15],
            [0x936348, 0xa43438, 0x1b6965, 0xd1a568][(i + j) % 4]!,
          )
      }
      trim.box([d * 0.27, 2.1, 1.38], [0.55, 0.65, 0.09], 0xffedb2, [0, -d * 0.35, 0])
      for (let n = 0; n < 3; n++)
        trim.box([d * 0.27, 2.22 - n * 0.12, 1.44], [0.36, 0.026, 0.03], oak, [0, -d * 0.35, 0])
    }
  } else if (kind === 'forge') {
    for (let n = 0; n < 10; n++)
      trim.box([1.04, 0.22 + n * 0.34, -0.6], [0.73, 0.34, 0.73], n % 2 ? 0x564549 : 0x735051, [
        0,
        (n % 2) * 0.16,
        0,
      ])
    trim.rod([1.04, 3.54, -0.6], [1.04, 3.66, -0.6], 0.52, 0x3e373c, 0.51, 8)
    for (let j = 0; j < 3; j++)
      trim.box([-0.86, 0.14 + 0.23 * j, 1.34], [1.2 - j * 0.13, 0.23, 0.7], 0x55474a)
    trim.ball([-0.86, 0.75, 1.34], [0.51, 0.13, 0.29], 0xff7735)
    root.add(glow(-0.86, 0.86, 1.34, 1.65, 0xff682f))
  }
  root.add(trim.mesh())
  return root
}

// Hex Appeal: every line of the mage hall has six sides, from the stepped
// plinth to the spire, and a ring of runes turns slowly above the roof.
function hexHall() {
  const root = new T.Group()
  const stone = new Batch(),
    glass = new Batch()
  const hex = (top: number, bottom: number, height: number) => new T.CylinderGeometry(top, bottom, height, 6)
  const violet = 0x4b2f6e,
    plum = 0x3d2766,
    gold = 0xffce73,
    slate = 0x3a3446,
    teal = 0x7ff6ff
  stone.add(hex(1.86, 1.98, 0.22), slate, [0, 0.11, 0])
  stone.add(hex(1.62, 1.7, 0.2), 0x544b5e, [0, 0.32, 0])
  stone.add(hex(1.22, 1.32, 1.85), violet, [0, 1.34, 0])
  stone.add(hex(1.46, 1.46, 0.12), gold, [0, 2.3, 0])
  stone.add(hex(0.06, 1.38, 2.5), plum, [0, 3.6, 0])
  stone.add(hex(0.62, 0.7, 0.42), violet, [0, 4.1, 0])
  stone.add(hex(0.04, 0.6, 0.9), plum, [0, 4.75, 0])
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3,
      c = Math.cos(a),
      n = Math.sin(a)
    // Gilded ribs on every corner, and a tall glowing lancet on every face.
    stone.rod([1.3 * c, 0.42, 1.3 * n], [1.24 * c, 2.26, 1.24 * n], 0.07, gold, 0.05, 6)
    const f = a + Math.PI / 6
    glass.box([1.17 * Math.cos(f), 1.38, 1.17 * Math.sin(f)], [0.3, 1.05, 0.05], teal, [
      0,
      -f + Math.PI / 2,
      0,
    ])
    glass.add(
      hex(0.17, 0.17, 0.04),
      teal,
      [1.18 * Math.cos(f), 2.02, 1.18 * Math.sin(f)],
      [1, 1, 1],
      [Math.PI / 2, 0, -f + Math.PI / 2],
    )
    // Six obelisks stand at the corners of the plot, each capped with a crystal.
    stone.add(hex(0.1, 0.17, 1.1), plum, [1.95 * c, 0.55, 1.95 * n])
    glass.add(new T.OctahedronGeometry(0.16), teal, [1.95 * c, 1.25, 1.95 * n], [1, 1.6, 1])
  }
  glass.add(new T.OctahedronGeometry(0.3), teal, [0, 5.42, 0], [1, 1.7, 1])
  const lit = new T.MeshStandardMaterial({
    vertexColors: true,
    emissive: 0x2fb7c4,
    emissiveIntensity: 1.1,
    roughness: 0.35,
  })
  root.add(stone.mesh(), glass.mesh(lit), glow(0, 5.42, 0, 1.9, 0x8ffcff), glow(0, 1.4, 0, 3.6, 0x9a6bff))
  const sigil = new T.Group()
  sigil.name = 'sigil'
  const ring = new T.Mesh(
    new T.TorusGeometry(2.05, 0.035, 4, 6),
    new T.MeshBasicMaterial({ color: teal, transparent: true, opacity: 0.85 }),
  )
  ring.rotation.x = Math.PI / 2
  const runes = new Batch()
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    runes.add(
      hex(0.16, 0.16, 0.05),
      i % 2 ? gold : 0xd5a6ff,
      [2.05 * Math.cos(a), 0, 2.05 * Math.sin(a)],
      [1, 1, 1],
      [Math.PI / 2, 0, a],
    )
  }
  sigil.add(ring, runes.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false))
  sigil.position.y = 2.95
  const floor = new T.Mesh(
    new T.RingGeometry(1.7, 1.82, 6),
    new T.MeshBasicMaterial({
      color: 0xb98cff,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = 0.43
  root.add(sigil, floor)
  root.scale.setScalar(0.86)
  return root
}
// Local ballistic debris keeps the collapse independent of camera angle.
export function collapse(root: T.Group, id: number) {
  const rand = dice(977 + id),
    dummy = new T.Object3D()
  const rubble = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ roughness: 1 }), 40)
  const dust = new T.InstancedMesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({ color: 0xb6a28e, transparent: true, opacity: 0.2, depthWrite: false }),
    14,
  )
  rubble.castShadow = true
  root.add(rubble, dust)
  rubble.frustumCulled = dust.frustumCulled = false
  const parts = Array.from({ length: 40 }, (_, i) => {
    const a = rand(0, Math.PI * 2),
      r = rand(0.4, 1.6)
    rubble.setColorAt(i, new T.Color([0x745037, 0x966841, 0x5e493c, 0x636065, 0xab8063][i % 5]))
    return {
      x: r * Math.cos(a),
      z: r * Math.sin(a),
      y: rand(0.8, 3.1),
      speed: rand(0.35, 1.2),
      spin: rand(-5, 5),
      length: i % 3 === 0 ? rand(0.75, 1.5) : rand(0.26, 0.56),
      delay: rand(0, 0.27),
    }
  })
  return (time: number) => {
    if (time >= 2) {
      for (const m of [rubble, dust]) {
        m.removeFromParent()
        m.dispose()
        m.geometry.dispose()
        m.material.dispose()
      }
      return
    }
    const fade = Math.min(1, (2 - time) * 2.8)
    dust.material.opacity = Math.max(0, Math.min(0.22, time * 0.8, (1.75 - time) * 0.22))
    for (const [i, p] of parts.entries()) {
      const t = Math.max(0, time - p.delay),
        fall = (p.speed + Math.sqrt(p.speed ** 2 + 20 * p.y)) / 10
      const f = Math.min(t, fall),
        dist = 0.78 + f * p.speed
      const bounce = Math.max(0, t - fall)
      dummy.position.set(
        p.x * dist,
        0.14 + Math.max(0, p.y + p.speed * f - 5 * f * f) + Math.max(0, 1.4 * bounce - 5 * bounce * bounce),
        p.z * dist,
      )
      dummy.rotation.set(f * p.spin, f * p.spin * 2, (1 - f / fall) * p.spin)
      dummy.scale.set(p.length, 0.21, 0.26).multiplyScalar(t ? fade : 0)
      dummy.updateMatrix()
      rubble.setMatrixAt(i, dummy.matrix)
      if (i < 14) {
        dummy.position.set(p.x * (1 + t * 0.54), 0.24 + t * p.speed, p.z * (1 + t * 0.54))
        dummy.scale.setScalar(Math.min(1.18, t * 1.65))
        dummy.updateMatrix()
        dust.setMatrixAt(i, dummy.matrix)
      }
    }
    rubble.instanceMatrix.needsUpdate = dust.instanceMatrix.needsUpdate = true
  }
}
