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

// A stepped observatory with a glowing entrance and a rotating brass orrery.
function hexHall() {
  const root = new T.Group(),
    masonry = new Batch(),
    lit = new Batch(),
    orbit = new Batch()
  const indigo = 0x32304e,
    brass = 0xe6a751,
    timber = 0x54283a,
    aqua = 0x5cfce9
  const tiles = [0x23575f, 0x297780, 0x193e57, 0x498b8a]
  const stone = [0x847b91, 0x67637d, 0x535575, 0x787589]
  // Alternating masonry courses wrap around the central tower.
  for (let j = 0; j < 10; j++)
    for (let i = 0; i < 16; i++) {
      const a = ((i + (j % 2) * 0.5) * Math.PI) / 8,
        x = Math.sin(a),
        z = Math.cos(a)
      const r = j < 2 ? 1.57 : 1.32
      masonry.box([x * r, 0.115 + 0.23 * j, z * r], [0.39 * r, 0.22, 0.33], stone[(i * 3 + j) % 4]!, [
        0,
        a,
        0,
      ])
    }
  for (const [h, r] of [
    [0.42, 1.77],
    [2.28, 1.58],
    [2.48, 1.7],
  ] as const)
    masonry.rod([0, h, 0], [0, h + 0.12, 0], r, brass, r, 16)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      x = Math.sin(a),
      z = Math.cos(a)
    masonry.box([x * 1.48, 1.37, z * 1.48], [0.5, 1.54, 0.18], timber, [0, a, 0])
    lit.box([x * 1.59, 1.44, z * 1.59], [0.28, 0.92, 0.07], aqua, [0, a, 0])
    masonry.box([x * 1.64, 1.44, z * 1.64], [0.38, 0.06, 0.08], brass, [0, a, 0])
    for (const d of [-1, 1])
      masonry.box([x * 1.57 + d * 0.2 * z, 1.99, z * 1.57 - d * 0.2 * x], [0.14, 0.63, 0.18], brass, [
        0,
        a,
        d * 0.67,
      ])
  }
  for (let j = 0; j < 4; j++)
    masonry.box([0, 0.075 + j * 0.135, 2.1 - j * 0.16], [1.68 - j * 0.12, 0.15, 0.46], stone[j]!)
  masonry.box([0, 1.24, 1.62], [1.18, 1.63, 0.18], indigo)
  lit.box([0, 1.2, 1.74], [0.78, 1.48, 0.08], 0x7736db)
  for (const d of [-1, 1]) {
    masonry.box([d * 0.49, 1.2, 1.78], [0.16, 1.55, 0.24], brass)
    masonry.box([d * 0.25, 1.99, 1.78], [0.16, 0.83, 0.24], brass, [0, 0, d * 0.8])
    const x = d * 1.32,
      z = 0.98
    for (let j = 0; j < 8; j++) masonry.box([x, 0.15 + j * 0.3, z], [0.69, 0.294, 0.69], stone[(j + 1) % 4]!)
    for (const side of [-1, 1]) lit.box([x + side * 0.16, 1.81, z + 0.35], [0.13, 0.53, 0.04], aqua)
    for (let j = 0; j < 5; j++)
      masonry.box(
        [x, 2.4 + j * 0.21, z],
        [1.04 - 0.19 * j, 0.24, 1.04 - 0.19 * j],
        j === 0 ? brass : tiles[j % 4]!,
      )
    lit.add(new T.OctahedronGeometry(0.17), aqua, [x, 3.54, z], [1, 1.7, 1])
    root.add(glow(x, 3.52, z, 0.92, aqua))
  }
  for (let j = 0; j < 5; j++) {
    const r = 1.84 - j * 0.21
    masonry.rod([0, 2.6 + j * 0.16, 0], [0, 2.79 + j * 0.16, 0], r, tiles[j % 4]!, r - 0.27, 16)
  }
  masonry.rod([0, 3.36, 0], [0, 3.5, 0], 0.84, brass, 0.89, 12)
  const sigil = new T.Group()
  sigil.name = 'sigil'
  for (const tilt of [0.43, -0.69, 1.57])
    orbit.add(new T.TorusGeometry(0.92, 0.048, 5, 24), brass, [0, 0, 0], [1, 1, 1], [tilt, 0, 0])
  for (let i = 0; i < 8; i++)
    orbit.box(
      [0.92 * Math.cos((i * Math.PI) / 4), 0, 0.92 * Math.sin((i * Math.PI) / 4)],
      [0.16, 0.16, 0.16],
      i % 2 ? brass : aqua,
      [0, (i * Math.PI) / 4, 0.78],
    )
  orbit.add(new T.OctahedronGeometry(0.42), aqua, [0, 0, 0], [1, 1.6, 1])
  sigil.add(orbit.mesh(), glow(0, 0, 0, 2.2, aqua))
  sigil.position.y = 4.46
  root.add(
    masonry.mesh(),
    lit.mesh(new T.MeshBasicMaterial({ vertexColors: true }), false),
    sigil,
    glow(0, 1.23, 1.94, 1.58, 0xb484ff),
  )
  root.scale.setScalar(0.85)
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
