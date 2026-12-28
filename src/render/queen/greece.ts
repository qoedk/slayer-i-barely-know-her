import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, flex, cream, gold, glint, tau, type Era } from './sculpt'
const grape = 0x5c187f,
  berry = 0x982675,
  white = 0xfff9f1,
  sky = 0x72bdfa,
  olive = 0x69812e,
  orange = 0xff630c,
  scarlet = 0xe22e13
export const greeceColours = [cream, grape, white, gold] as const
const sides = [-1, 1]
export function curls(head: Group, age: Era, wig: QueenDesign['wig']) {
  const hair = { raven: 0x261533, copper: 0x813420, silver: 0xcacadc }[wig],
    g = new Sculpt()
  g.ball([0, 6, -5], [13.5, 10.1, 12], hair)
  for (let row = 0; row <= age; row++)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12,
        r = 11 - row * 1.1
      g.ball([r * Math.sin(a), 6.56 + row * 4 + 3.5 * Math.cos(a), r * Math.cos(a) - 3], [4, 4, 4.4], hair)
    }
  for (const s of sides) {
    for (let j = 0; j < 4 + age; j++) {
      g.ball([s * (12 + j * 0.6), 3 - j * 3, -5 - j], [4, 4, 4], hair)
      g.ball(
        [s * (2 + j * 2.21), 11.3 + j * 1.16, 11 - j * 1.31],
        [1.94, 4 + age, 0.97],
        age >= 2 ? gold : olive,
        10,
        -s * 0.85,
      )
      if (age === 3)
        g.ball([s * (2 + j * 2.21), 11.3 + j * 1.16, 12 - j * 1.31], [0.73, 2, 0.8], glint, 9, -s * 0.85)
    }
    g.ball([s * 11, -5, 2], [1.67, 2 + age, 1.56], gold)
  }
  g.ball([0, 11.84, 11.29], [2.4, 2.91, 1.4], age >= 2 ? glint : olive)
  if (age >= 2) g.ball([0, 12, 12.21], [1.73, 2.16, 1.3], berry)
  if (age === 2)
    for (const s of sides)
      for (let i = 0; i < 9; i++) {
        const a = i * 0.26 - 0.4
        g.ball(
          [s * 21 * Math.cos(a), 4 + 21 * Math.sin(a), -9],
          [3.1, 6.6, 1.8],
          i % 2 ? gold : glint,
          10,
          s * (a + 0.77),
        )
      }
  g.addTo(head)
}
export function greeceRobe(g: Sculpt, age: Era, skin: number, dye?: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.ball([0, 69, 0], [18, 14, 14], dye ?? (age === 3 ? white : cream))
  for (let j = 0; j < 5; j++)
    g.line(
      [
        [-16 + j * 1.59, 80, -7],
        [-16 + j * 1.59, 81, 5],
        [-10 + j * 1.8, 73, 14],
        [12, 56 + j * 2.2, 12],
      ],
      [2.5, 2.61, 2.83, 1.5],
      j === 0 || j === 4 ? gold : (dye ?? (age === 1 ? grape : white)),
    )
  g.ball([-13, 77, 12], [4.4, 4.35, 2.14], gold)
  g.ball([-13, 77, 13.89], [2.98, 3.03, 1.2], glint)
  g.ball([-13, 77, 14.56], [2.31, 2.36, 1.69], age === 0 ? olive : grape)
  if (age === 1)
    for (let j = 0; j < 5; j++)
      g.ball([-13 + j, 74 - 1.08 * j, 14.4 + j * 0.62], [1.32, 1.42, 1.14], j % 2 ? glint : gold)
  if (age === 3)
    for (let j = -4; j <= 4; j++)
      g.ball([j * 1.12, 73.24 + j * j * 0.16, 15.26], [0.85, 1.25, 1.24], j % 2 ? grape : glint)
  if (age >= 2)
    for (const s of sides) {
      g.ball([s * 8, 68, 11], [8.6, 7, 5], gold)
      for (let j = 0; j < 4; j++)
        g.line(
          [
            [s * (4 + j), 68, 16],
            [s * (9 + j * 2), 71 + j, 15],
            [s * (16 + j * 3), 74 + j * 3, 6],
          ],
          [0.78, 1.47, 0.24],
          glint,
        )
    }
}
export function greeceSilk(age: Era, dye?: number) {
  const g = new Sculpt()
  g.surface(
    104,
    32,
    (u, v) => {
      const a = tau * u,
        r = 16 + (1 - v) ** 1.5 * [5, 11, 17, 26][age]! + 1.62 * Math.sin(a * 20 + 0.71 * v)
      return [r * Math.sin(a), 3 + v * 56 + Math.sin(a * 2) * (1 - v) * 3, r * Math.cos(a) * 0.82]
    },
    (u, v) =>
      v > 0.91 || v < 0.05
        ? gold
        : v < 0.13
          ? Math.floor(u * 32) % 2
            ? grape
            : gold
          : age === 1 && Math.sin(tau * u + v * 3) > 0.1
            ? grape
            : Math.floor(u * 40) % 2
              ? (dye ?? white)
              : cream,
    true,
  )
  if (age >= 2)
    for (const s of sides)
      g.surface(
        18,
        20,
        (u, v) => [
          s * (9 + 28 * v + 14 * Math.sin(Math.PI * v) + 9 * u),
          56 - 48 * v,
          -6 - 23 * u + 4 * Math.sin(13 * v + 9 * u),
        ],
        (u) => (u < 0.1 || u > 0.9 ? gold : (dye ?? grape)),
      )
  return g
}
export function greeceLegend(parent: Group) {
  const disc = new Sculpt()
  for (let j = 0; j < 40; j++) {
    const a = (tau * j) / 40,
      x = Math.sin(a),
      y = Math.cos(a),
      r = j % 2 ? 54 : 63
    disc.line(
      [
        [x * 24, 76 + y * 24, -25],
        [x * 37, 76 + y * 37, -25],
        [x * r, 76 + y * r, -25],
      ],
      [2.44, 3.04, 0.09],
      j % 2 ? glint : gold,
    )
    disc.line(
      [
        [x * 40, 76 + y * 40, -24],
        [40 * Math.sin(a + 0.16), 76 + 40 * Math.cos(a + 0.16), -24],
      ],
      1.64,
      gold,
    )
  }
  // The royal seal faces the following army as the sun turns.
  disc.ball([0, 76, -24], [27, 27, 2.3], gold)
  disc.ball([0, 76, -26], [22.8, 22.8, 1.31], grape)
  disc.ball([0, 76, -27.15], [6.8, 6.8, 2.72], glint)
  for (let k = 0; k < 12; k++) {
    const a = k * tau / 12
    disc.ball([14 * Math.sin(a), 76 + 14 * Math.cos(a), -27.31], [2, k % 2 ? 4.9 : 7.24, 1.13], gold, 9, -a)
  }
  const halo = disc.addTo(parent, [0, 76, -25])
  const cloud = new Sculpt()
  for (let j = 0; j < 15; j++) {
    const a = (j * tau) / 15
    cloud.ball(
      [36 * Math.sin(a), 5 + 3 * Math.cos(3 * a), 26 * Math.cos(a)],
      [16, 10 + 4 * Math.sin(5 * a), 16],
      j % 3 ? white : 0xb8cbe8,
    )
  }
  cloud.ball([0, 3, 0], [46, 12, 38], white)
  const mist = cloud.addTo(parent)
  const bolts = sides.map((s) => {
    const l = new Sculpt()
    l.line(
      [
        [s * 52, 92, -21],
        [s * 62, 65, -21],
        [s * 51, 69, -21],
        [s * 60, 42, -21],
      ],
      [2.14, 2.59, 2.22, 0.04],
      sky,
    )
    return l.addTo(parent)
  })
  const g = new Sculpt()
  g.ball([0, 0, 0], [5.3, 6.1, 10], orange)
  g.line(
    [
      [0, 1, 6],
      [0, 6, 9],
      [0, 8, 12],
    ],
    [4, 3.71, 3.41],
    gold,
  )
  g.line(
    [
      [0, 8, 13],
      [0, 8, 18],
      [0, 6, 19],
    ],
    [2.4, 1.1, 0.08],
    orange,
  )
  for (const s of sides) {
    g.ball([s * 2.7, 9, 13], [0.94, 0.97, 0.99], grape)
    g.line(
      [
        [0, 10, 12],
        [s * 2, 15, 7],
        [s * 5, 18, 4],
      ],
      [1.77, 1.29, 0.08],
      scarlet,
    )
  }
  g.ball([0, 0.6, 5], [3.18, 3.37, 5.26], glint)
  for (const s of sides)
    g.line([[s * 2, 4, 9], [s * 4.3, 0.5, 3], [s * 2.8, 1, -8]], [0.2, 1.75, 0.18], 0x9b183d)
  const bird = g.addTo(parent)
  bird.name = 'solar-phoenix'
  const wings = sides.map((s) => {
    const w = new Sculpt()
    for (let j = 0; j < 9; j++)
      w.line(
        [
          [s * 2, 2, 7 - j],
          [s * (15 - j), 5, 7 - 1.6 * j],
          [s * (28 - 2 * j), 16 - j * 2.36, -6 - j * 1.7],
        ],
        [2.1, 2.47, 0.12],
        [scarlet, orange, gold][j % 3]!,
      )
    w.line(
      [[s * 2, 2, 7], [s * 15, 5.4, 7], [s * 28, 16, -6]],
      [2.4, 2.63, 0.23], 0x95123e,
    )
    const j = w.addTo(bird, [s * 2, 2, 3])
    j.name = 'phoenix-wing'
    return { s, j }
  })
  const plume = new Sculpt()
  for (let j = -3; j <= 3; j++)
    plume.line(
      [
        [0, 0, -6],
        [j * 2, -2, -18],
        [j * 3, 2, -28],
        [j * 5, 4, -47 + Math.abs(j) * 6],
      ],
      [1.77, 2.14, 1.55, 0.08],
      j % 2 ? gold : scarlet,
    )
  const tail = plume.addTo(bird, [0, 0, -6])
  tail.name = 'phoenix-train'
  const fan = flex(tail, (x, _y, z) => {
    const bend = Math.max(0, -z / 41) ** 2
    return [1.45 * x * bend, (16 - 0.89 * Math.abs(x)) * bend, 3 * bend]
  })
  // Keep the low pass close to the cloud. Swing wide of the rays at both sides.
  const radius = (c: number) => 106 - 30 * Math.max(0, c) ** 2 - 11 * Math.max(0, -c) ** 2
  const height = (c: number) => 80 - 46 * c + 16 * Math.max(0, -c)
  const sparks = Array.from({ length: 24 }, (_, i) => {
    const h = new Sculpt()
    h.ball([0, 0, 0], [1.09, 2.41, 1.16], i % 2 ? orange : glint, 7)
    const spark = h.addTo(parent)
    spark.children[0]!.name = 'companion-trail'
    return spark
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const a = 1.48 - (t * tau) / 7,
      back = Math.max(0, -Math.cos(a)),
      burst = back ** 10
    halo.scale.setScalar(reveal)
    halo.rotation.z = 0.12 * t
    mist.position.y = 2 * Math.sin(t * 2) + walk
    mist.rotation.y = 0.13 * Math.sin(t)
    bolts.forEach((b, i) => (b.visible = Math.sin(9 * t + i * 3) > 0.84))
    const c = Math.cos(a),
      s = Math.sin(a),
      r = radius(c)
    bird.position.set(r * s, height(c) + 4 * Math.sin(t * 4) + flourish * 4, r * c)
    bird.rotation.set(0.44 * s - 0.09 * Math.cos(t * 4), a - Math.PI / 2, 0.31 * s + 0.11 * Math.sin(t * 3), 'YXZ')
    bird.scale.setScalar(reveal * (1 - burst))
    tail.rotation.y = 0.21 * Math.sin(5 * t)
    fan(0.4 + 0.34 * Math.sin(t * 4 - 0.83) + 0.26 * back)
    for (const { s, j } of wings) j.rotation.z = s * (0.28 * back + 0.72 * Math.sin(t * 7))
    sparks.forEach((j, i) => {
      const v = i / 24,
        p = a + v * 0.93,
        d = burst * (12 + 16 * v)
      j.position.set(
        radius(Math.cos(p)) * Math.sin(p) + d * Math.sin(i * 9),
        height(Math.cos(p)) + 6 * Math.sin(i) + d * Math.cos(i * 9),
        radius(Math.cos(p)) * Math.cos(p),
      )
      j.scale.setScalar(reveal * (0.25 + burst + v * 0.46))
    })
  }
}
