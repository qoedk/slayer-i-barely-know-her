import { Mesh } from 'three'
import { Sculpt, tailoring, gold, glint, cream, sides, tau, orbit, type Group } from './regent'
export const arcticColours = [0x815337, 0x114679, 0x327ea8, 0x96edff] as const
export const {
  wig: hoodTrim,
  robe: arcticRobe,
  skirt: arcticSilk,
} = tailoring(
  arcticColours,
  { width: [23, 26, 34, 46], pleats: 12, tier: 3, sweep: 1.55, hairline: [7, -5.7] },
  (g, a, hair) => {
    g.ball([0, 2, -9], [20, 20, 12], arcticColours[a])
    for (let i = 0; i < 32; i++) {
      const t = tau * i / 32
      if (Math.sin(t) < -0.91) continue
      const x = 15.54 * Math.cos(t), y = 14.22 * Math.sin(t)
      const r = 3.37 + 0.62 * Math.cos(13 * t)
      g.ball([x, y + 0.86, 2.19], [r, r, 4.24], i % 3 ? cream : 0xe7dcd3, 10)
      if (a) g.ball([x * 1.21, y * 1.21, -0.5], [2.28, 2.26, 3.44], i % 3 ? 0x254872 : 0x40b8ff, 8)
    }
    // One lock swept across the brow. The hood is also visible from the back.
    g.line([[-8, 6, 2], [-3.1, 9.2, 5.8], [5.4, 7.5, 6], [9.6, 4.4, 2.6]], [2, 3.21, 2.82, 0.53], hair, 12, 12)
    g.line([[1, 9, 6.22], [-5.76, 8.61, 6.2], [-8.43, 4.47, 5.2]], [1.71, 2.29, 0.19], hair, 10, 8)
    for (const s of sides) {
      g.line(
        [[s * 2.5, 13, -18.8], [s * 11.6, 7, -18.64], [s * 14.7, -2.54, -17.32], [s * 8.4, -10.3, -18.1]],
        0.78, a ? 0x85ecff : 0xe7be82,
      )
    }
    const point = (t: number, r: number): [number, number, number] =>
      [r * Math.cos(t), 2 + r * Math.sin(t), -21.14 + 0.017 * r * r]
    for (let k = 0; k < 4 + a * 2; k++) {
      const t = k * tau / (4 + a * 2)
      g.line([point(t, 1), point(t, 5), point(t, 8 + (k % 2) * 2)], [0.61, 1.17, 0.11], k % 2 ? glint : gold)
    }
    g.ball([0, 2, -21.11], [2.21, 2.24, 1.16], glint, 8)
    if (a >= 1)
      for (const s of sides) {
        g.ball([17.1 * s, -3.48, 4.87], [2.81, 3.8, 2.31], gold)
        g.ball([17.1 * s, -3.48, 6.7], [1.6, 2.47, 1.16], 0x036897, 7)
        if (a === 3)
          for (let i = 0; i < 4; i++)
            g.line(
              [[s * 14, i * 3, 0], [s * (23 + i), i * 5 + 2, 0], [s * (29 - i), i * 7 + 4, -4]],
              [3.23, 3.71, 0.08], i % 2 ? 0x36c8e8 : 0xaeffff, 6, 4,
            )
      }
    if (a > 1)
      for (let i = -3; i <= 3; i++)
        g.line(
          [
            [i * 4, 15, 0],
            [i * 6, 20 + 4 * a - 4 * Math.abs(i), 0],
          ],
          [3.5, 0.1],
          i % 2 ? glint : 0x42caff,
        )
  },
  (g, a) => {
    // Aurora's lamp clasp develops a cage and a fall of icicles.
    g.ball([0, 65.62, 16.7], [4.57, 4.54, 2.28], 0x254872, 10)
    g.ball([0, 66.32, 18.39], [2.96, 3.88, 1.47], gold, 8)
    g.ball([0, 66.96, 19.68], [1.57, 2.51, 0.62], glint, 8)
    for (const s of sides) {
      g.line(
        [
          [s * 19, 75, 3],
          [s * 9, 70, 12],
          [0, 62, 15],
        ],
        4,
        cream,
      )
      if (a >= 1) {
        g.line([[s * 1, 70, 18], [s * 3, 66, 19.43], [s * 1, 62, 18]], 0.67, 0x17427d)
        for (let i = 0; i < 2 * a; i++) {
          const x = s * (6 + 2.58 * i), y = 68 + i, z = 17 - i * 1.67
          g.line([[x, y, z], [x, y - 6 - a - (i % 3), z + 1.8]], [1.96, 0.14], i % 2 ? 0x40b8ff : 0xaaffff, 6, 4)
        }
      }
    }
  },
  (u, v, a) => (v < 0.17 ? cream : a === 3 && Math.cos(u * tau * 12) > v ? 0x28bbc9 : arcticColours[a]),
)
export function arcticLegend(parent: Group) {
  const curtains = Array.from({ length: 28 }, (_, i) => {
    const g = new Sculpt()
    g.line(
      [
        [0, 0, 0],
        [0, 21, 0],
        [3, 52 + 13 * Math.cos(i * 0.63), -6],
      ],
      [0.4, 4, 0.2],
      i % 8 < 3 ? 0x86ffc6 : i % 8 < 6 ? 0x18ced4 : 0x9f87ff,
    )
    return g.addTo(parent)
  })
  const ice = new Sculpt()
  ice.surface(
    48,
    4,
    (u, v) => {
      const a = tau * u,
        r = 49 - 28 * v
      return [r * Math.cos(a), 4 + v * (32 + 9 * Math.sin(a * 12)), 0.85 * r * Math.sin(a) - 5]
    },
    (u) => (Math.sin(tau * u * 12) > 0 ? 0xc2ffff : 0x66ccff),
    true,
  )
  const shell = ice.addTo(parent)
  shell.traverse((o) => {
    if (o instanceof Mesh) {
      o.material.transparent = true
      o.material.opacity = 0.47
      o.material.depthWrite = false
    }
  })
  const g = new Sculpt()
  g.ball([0, 0, 0], [8, 8, 17], 0x5076d5)
  g.ball([0, -3, 1], [7, 6, 15], 0xcdffff)
  g.line(
    [
      [0, 0, -6],
      [0, 0, -22],
    ],
    [7, 1.8],
    0x5076d5,
  )
  for (const s of sides) {
    g.ball([s * 6, 2, 9], [1.37, 1.39, 1.41], 0x101139)
    g.ball([s * 6.21, 2.41, 10.1], [0.41, 0.46, 0.48], cream)
    for (let j = 0; j < 5; j++) {
      const z = 3 - j * 2.4
      g.ball([s * (6.2 + j * 0.26), 4.69 - j * 0.26, z], [1.22, 1.07, 1.11], 0x142764, 8)
    }
  }
  g.line(
    [
      [0, 3, 14],
      [0, 7, 37],
    ],
    [2.4, 0.15],
    glint,
  )
  const spiral = Array.from({ length: 41 }, (_, i): [number, number, number] => {
    const t = i / 40, r = (1 - t) * 2.28 + 0.08
    return [r * Math.sin(t * tau * 5), 3 + 4 * t + r * Math.cos(t * tau * 5), 14 + 23 * t]
  })
  g.line(spiral, spiral.map((_, i) => 0.64 - i * 0.013), 0xb5752b, 6, 2)
  const pet = g.addTo(parent)
  pet.name = 'narwhal'
  const paddles = sides.map((s) => {
    const blade = new Sculpt()
    blade.line([[s * 5, -1, 4], [s * 11.6, -2.6, 2], [s * 15, -4, -5]], [2, 3.44, 0.21], 0x158ad1)
    blade.line([[s * 6, -2, 5.48], [s * 11.6, -3.1, 4.64], [s * 15, -4, -4.7]], [0.54, 0.83, 0.11], 0x17224a)
    const paddle = blade.addTo(pet, [s * 5, -1, 4])
    paddle.name = 'narwhal-fin'
    return { s, paddle }
  })
  const fins = new Sculpt()
  for (const s of sides)
    fins.line(
      [
        [0, 0, 0],
        [s * 6, 1, -1],
        [s * 12, 1, -5],
      ],
      [2, 3, 0.2],
      0x397cca,
    )
  const tail = fins.addTo(pet)
  tail.name = 'narwhal-flukes'
  tail.position.z = -21
  const flakes = Array.from({ length: 16 }, () => {
    const f = new Sculpt()
    for (let j = 0; j < 6; j++)
      f.line(
        [
          [0, 0, 0],
          [3 * Math.cos((tau * j) / 6), 3 * Math.sin((tau * j) / 6), 0],
        ],
        0.54,
        glint,
      )
    return f.addTo(parent)
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const angle = orbit(pet, t, reveal, { front: 74, flank: 105, rear: 86, low: 37, high: 119 })
    const beat = t * 5 + 0.29 * walk
    // Dip under the aurora and come up with the tusk leading the flukes.
    pet.position.y += 8.7 * Math.sin(2 * angle - 0.63) + 4 * flourish
    pet.rotation.x += 0.23 * Math.cos(2 * angle - 0.63) - 0.12 * Math.cos(beat)
    tail.rotation.x = Math.sin(beat - 0.71) * 0.81
    for (const { s, paddle } of paddles) {
      paddle.rotation.z = s * (0.25 * Math.sin(beat + s * 0.35) + 0.23 * Math.cos(angle))
      paddle.rotation.y = s * (0.12 + 0.35 * Math.cos(beat))
    }
    curtains.forEach((f, i) => {
      f.position.set((i - 13.5) * 5, 57 + 16 * Math.sin(t + i * 0.31), -31 + 8 * Math.cos(i * 0.4 + t))
      f.rotation.z = 0.14 * Math.sin(i * 0.27 + t)
      f.scale.setScalar(reveal)
    })
    flakes.forEach((f, i) => {
      f.position.set(57 * Math.sin(i * 2), 120 - ((13 * i + t * 20) % 120), 30 * Math.cos(i * 2))
      f.rotation.z = i + t
      f.scale.setScalar(reveal)
    })
  }
}
