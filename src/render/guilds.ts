import * as T from 'three'
import { Batch, glow, dice } from './craft'
import { building } from './buildings'
import { workshop } from './industry'

export function guild(kind: 'library' | 'forge' | 'sanctum') {
  const root = new T.Group(),
    trim = new Batch()
  const gold = 0xffce73,
    oak = 0x663829
  const hall = kind === 'forge' ? workshop() : building(kind === 'library' ? 'hall' : 'tower', 73)
  hall.scale.multiplyScalar(kind === 'library' ? 0.53 : kind === 'forge' ? 0.78 : 0.75)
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
  } else {
    for (const d of [-1, 1]) {
      trim.rod([1.21 * d, 0, 1.24], [1.21 * d, 1.88, 1.24], 0.19, 0x453951, 0.11, 7)
      trim.rod([1.21 * d, 1.8, 1.24], [1.21 * d, 2, 1.24], 0.15, gold, 0.3, 7)
      trim.rod([1.21 * d, 2, 1.24], [1.21 * d, 2.75, 1.24], 0.26, 0x80e8ea, 0.01, 6)
      root.add(glow(1.21 * d, 2.29, 1.24, 1.4, 0x69daff))
    }
    for (let j = 0; j < 18; j++) {
      const a = (j * Math.PI) / 9
      trim.box([Math.cos(a) * 1.6, 0.12, Math.sin(a) * 1.6], [0.22, 0.13, 0.44], j % 3 ? 0x745485 : gold, [
        0,
        -a,
        0,
      ])
    }
  }
  root.add(trim.mesh())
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
