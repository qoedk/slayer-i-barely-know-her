import * as T from 'three'
import { Sculpt, gold, glint, cream, jewel, tau, type Era, type P } from './sculpt'

export function bobCut(head: T.Group, wig: 'copper' | 'silver' | 'raven') {
  // The cut follows the head, with a square fringe and two flared side panels.
  const bob = new Sculpt()
  const tone = new T.Color({ raven: 0x191528, copper: 0x973b20, silver: 0xb9b9cf }[wig])
  const strand = (angle: number, v: number): P => {
    const radius = 11.6 + 2.85 * (1 - v) ** 2 + 0.18 * Math.cos(angle * 48)
    return [
      Math.sin(angle) * radius,
      -13.6 + 23 * v + 1.8 * Math.cos(angle) * (1 - v),
      Math.cos(angle) * radius * 0.9 - 0.8,
    ]
  }
  const silk = new T.Color()
  bob.surface(
    160,
    20,
    (u, v) => strand(0.94 + u * (Math.PI * 2 - 1.88), v),
    (u, v) =>
      silk.copy(tone).multiplyScalar(1.1 + 0.45 * Math.sin(u * 82 * Math.PI) + 0.76 * Math.sin(v * Math.PI)),
  )
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = side * (0.94 + i * 0.103)
      bob.line([strand(a, 0), strand(a, 0.42), strand(a, 1)], 0.82, tone, 8)
      for (const t of [0.07, 0.14])
        bob.line([strand(a, t), strand(a, t + 0.038)], 0.88, i % 2 ? gold : glint, 8, 2)
    }
  }
  for (let i = -12; i <= 12; i++) {
    const a = i / 12
    bob.line(
      [
        [9.5 * a, 5.85 - 0.5 * a * a, 8.55 - 3.85 * a * a],
        [9.9 * a, 8, 8.35 - 3.92 * a * a],
        [8 * a, 10, 5.8],
      ],
      [0.55, 0.82, 1],
      i % 2 ? tone : silk.copy(tone).multiplyScalar(1.6),
      7,
    )
  }
  bob.addTo(head).name = 'bob'
}
const lapis = 0x143e6b,
  turquoise = 0x16a8ad,
  coral = 0xdd532b
export function crown(head: T.Group, upper: T.Group, age: Era, dye?: number) {
  const g = new Sculpt(),
    neck = new Sculpt()
  const height = [3, 7, 17, 13][age]!
  const rim = (u: number, v: number, pad = 0): P => {
    const a = u * tau,
      r = 12.4 + (age === 2 ? 4 : 1.6) * v + pad
    return [r * Math.sin(a), 7 + height * v, (r - 1.6) * Math.cos(a) - 1 - 3 * v]
  }
  g.surface(
    80,
    16,
    (u, v) => rim(u, v),
    (u, v) => (v < 0.16 || v > 0.89 ? gold : (dye ?? (age === 0 ? cream : age === 1 ? turquoise : lapis))),
    true,
  )
  g.ball(
    [0, 7 + height, -4],
    [age === 2 ? 16.4 : 14, 1.3, age === 2 ? 14.8 : 12.4],
    dye ?? (age === 0 ? 0x241624 : lapis),
  )
  jewel(g, rim(0, 0.35, 1), 2.3)
  if (age > 0)
    for (let j = -6; j <= 6; j++) {
      const u = j / 22
      g.line(
        [rim(u, 0.18, 0.27), rim(u, 0.46, 0.39), rim(u, 0.78, 0.28)],
        [0.19, 0.79, 0.08],
        j % 2 ? glint : gold,
      )
    }
  for (let n = 0; n < 2 + age * 2; n++) {
    const r = 10 + n * 1.52
    neck.line(
      Array.from({ length: 35 }, (_, i): P => {
        const a = (i - 17) * 0.103
        return [
          r * Math.sin(a),
          81 - 0.99 * n - Math.cos(a) * (2 + n * 0.78),
          1.4 + (10 + n * 1.25) * Math.cos(a),
        ]
      }),
      1.06,
      [gold, dye ?? turquoise, glint, dye ?? lapis, coral][n % 5]!,
    )
  }
  for (const s of [-1, 1]) {
    if (age >= 1) {
      for (let j = 0; j < age + 1; j++) {
        const x = s * (11.7 + j * 1.21),
          y = -13 - j * 2.7
        g.line(
          [
            [x, 5, 4],
            [x * 1.08, -7, 4],
            [x, y, 6],
          ],
          0.62,
          j % 2 ? gold : turquoise,
        )
        g.ball([x, y, 6], [1.04, 2, 1.1], glint, 8)
      }
    }
    if (age === 1) {
      neck.ball([s * 18, 77, 0], [8.8, 4.3, 11], turquoise, 16, s * 0.24)
      neck.ball([s * 19, 78, 0], [8.9, 3.8, 11], gold, 16, s * 0.24)
    }
    if (age >= 2) {
      for (let j = 0; j < 4; j++) {
        const y = 76 - j * 3
        neck.line(
          [
            [s * 10, y, 6],
            [s * 22, y + 1, 2],
            [s * (32 - j * 1.3), y + 9 - j, -5],
          ],
          [3.3, 4, 0.37],
          j % 2 ? (dye ?? lapis) : gold,
        )
      }
      jewel(neck, [s * 20, 76, 6], 3)
    }
  }
  if (age === 2) {
    g.ball([0, 22, 12], [5.3, 5.3, 1.14], gold)
    g.ball([0, 22, 13], [3.9, 3.9, 0.65], coral)
  }
  if (age === 3) {
    // A sculpted double lotus diadem with a suspended sunstone.
    for (let i = 0; i < 16; i++) {
      const a = (i * tau) / 16,
        x = Math.sin(a),
        z = Math.cos(a)
      g.line(
        [
          [x * 12, 15, z * 10 - 3],
          [x * 16, 23, z * 13 - 3],
          [x * 19, 30 + 4 * Math.cos(4 * a), z * 16 - 3],
        ],
        [1.1, 3.34, 0.1],
        i % 2 ? gold : turquoise,
        10,
      )
      g.ball([x * 19, 30 + 4 * Math.cos(4 * a), z * 16 - 3], [0.99, 1.53, 0.99], glint, 8)
    }
    g.ball([0, 34, -3], [9.4, 9.4, 5.3], gold, 24)
    for (const s of [-1, 1]) g.ball([0, 34, -3 + s * 3], [7.5, 7.5, 3.1], coral, 22)
    jewel(g, [0, 17, 12], 4)
  }
  g.addTo(head, [0, 0, 0], 0.28).name = 'diadem'
  neck.addTo(upper, [0, 0, 0], 0.29)
}

export function coronation(upper: T.Group) {
  // Hinges at the shoulder blades. The separate flight feathers sweep down behind the hands.
  const wings = [-1, 1].map((s) => {
    const g = new Sculpt()
    const edge = (u: number): P => [s * (10 + 58 * u), 71 + 31 * u + 8 * Math.sin(u * Math.PI), -12 - u * 15]
    for (let j = 0; j < 13; j++) {
      const u = j / 12,
        p = edge(u),
        length = 39 + 13 * Math.sin(u * Math.PI) - 21 * u
      const feather = (v: number): P => [
        p[0] + s * (5 + u * 5) * Math.sin(v * 2),
        p[1] - length * v,
        p[2] - 10 * v,
      ]
      g.line(
        [p, feather(0.39), feather(0.78), feather(1)],
        [2.65, 4.68, 3.11, 0.11],
        j % 2 ? lapis : 0x155d80,
        10,
      )
      for (const d of [-1, 1])
        g.line(
          [0.16, 0.5, 0.89].map((v) => {
            const [x, y, z] = feather(v)
            return [x, y, z + d * 4.32 * (1 - v * 0.5)] as P
          }),
          0.69,
          j % 2 ? turquoise : glint,
        )
      g.line([p, feather(0.18), feather(0.44)], [3.32, 4.84, 0.12], j % 2 ? gold : turquoise)
    }
    g.line(
      Array.from({ length: 14 }, (_, j) => edge(j / 13)),
      3.1,
      gold,
    )
    for (let j = 0; j < 9; j++) {
      const [x, y, z] = edge(j / 9)
      jewel(g, [x, y, z + 2], 2.08)
    }
    const joint = g.addTo(upper, [s * 10, 71, -12], 0.28)
    joint.name = 'flight'
    return { joint, s }
  })
  const halo = new Sculpt()
  for (const radius of [34, 37])
    halo.line(
      Array.from({ length: 81 }, (_, i): P => [
        radius * Math.sin((i * tau) / 80),
        98 + radius * Math.cos((i * tau) / 80),
        -29,
      ]),
      radius === 34 ? 1.26 : 0.58,
      gold,
    )
  for (let j = 0; j < 24; j++) {
    const a = (j * tau) / 24
    halo.ball(
      [37 * Math.sin(a), 98 + 37 * Math.cos(a), -29],
      [1.53, j % 3 ? 2.36 : 4.7, 1.42],
      j % 3 ? glint : turquoise,
      8,
      -a,
    )
  }
  const orbit = halo.addTo(upper, [0, 98, -29], 0.24)
  orbit.name = 'sunwheel'
  return (t: number, walk: number, flourish: number, reveal: number) => {
    orbit.rotation.z = t * 0.24 + flourish * 0.27
    const open = Math.min(1, reveal * 1.46)
    orbit.scale.setScalar(0.68 + 0.32 * open)
    for (const { joint, s } of wings) {
      joint.rotation.y = s * (0.22 + 0.42 * walk + 0.08 * Math.sin(t * 2) + 1.04 * (1 - open))
      joint.rotation.z = s * (0.16 * flourish + 0.038 * Math.cos(t * 2) - 0.08 * walk)
    }
  }
}
export function deltaSilk(age: Era, dye?: number) {
  const g = new Sculpt()
  const point = (u: number, v: number, pad = 0): P => {
    const a = u * tau,
      f = 1 - v,
      back = (1 - Math.cos(a)) * 0.5
    const pleat = Math.cos(28 * a + 0.5 * v)
    const flare =
      age === 1 ? 8 * f * f : age === 2 ? 16 * f * f : 29 * Math.pow(f, 5) + 6 * Math.sin(v * Math.PI * 1.61)
    const r = 17 + flare + pleat * (0.56 + f * 0.9) + pad
    return [
      r * Math.sin(a),
      2 + 60 * v,
      0.84 * r * Math.cos(a) - back * f ** 3 * (age === 3 ? 55 : age === 2 ? 19 : 3),
    ]
  }
  g.surface(
    168,
    52,
    (u, v) => point(u, v),
    (u, v) => {
      const a = tau * u
      if (v < 0.04 || v > 0.95) return gold
      if (age === 1) return v < 0.11 ? turquoise : (dye ?? cream)
      if (age === 2) return Math.cos(a * 18) > 0.69 ? gold : v < 0.18 ? lapis : (dye ?? 0x1b929b)
      const inlay = v + 0.025 * Math.cos(14 * a)
      if (inlay < 0.29) return [gold, lapis, turquoise, glint, lapis][Math.floor(inlay * 32) % 5]!
      return Math.cos(a * 14 + Math.cos(v * 10) * 1.3) > 0.61 ? gold : (dye ?? lapis)
    },
    true,
  )
  if (age === 1) {
    g.surface(
      96,
      10,
      (u, v) =>
        point(u, 0.44 + 0.21 * Math.sin(tau * u) + (0.55 - 0.21 * Math.sin(tau * u)) * v, 1.25 + 3 * (1 - v)),
      (u, v) => (v < 0.1 ? gold : lapis),
      true,
    )
  }
  if (age > 1)
    for (let j = 0; j < 18; j++) {
      const a = j / 18
      const chain = Array.from({ length: 9 }, (_, i) =>
        point(a + i / 144, 0.93 - (age === 3 ? 0.35 : 0.18) * Math.sin((i * Math.PI) / 8), 2.2),
      )
      g.line(chain, 0.5, glint)
      g.ball(chain[4]!, [1.28, 1.88, 1.28], j % 2 ? coral : turquoise, 8)
    }
  const panel = (u: number, v: number) => point((u - 0.5) * (0.064 + 0.058 * (1 - v)), 0.06 + 0.93 * v, 2.1)
  g.surface(22, 48, panel, (u, v) =>
    u < 0.1 || u > 0.9 || (v * 16) % 1 < 0.17 ? gold : age === 3 ? coral : lapis,
  )
  for (let i = 0; i < 6; i++) jewel(g, panel(0.5, 0.2 + i * 0.125), 1.57)
  return g
}
