import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, cream, gold, glint, tau, type Era } from './sculpt'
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
  g.ball([0, 5, -4], [14, 11, 13], hair)
  for (let row = 0; row <= age; row++)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12,
        r = 11 - row * 1.1
      g.ball([r * Math.sin(a), 6 + row * 4 + 3 * Math.cos(a), r * Math.cos(a) - 3], [4, 4, 4.4], hair)
    }
  for (const s of sides) {
    for (let j = 0; j < 4 + age; j++) {
      g.ball([s * (12 + j * 0.6), 3 - j * 3, -5 - j], [4, 4, 4], hair)
      g.ball(
        [s * (2 + j * 2.21), 10 + j * 1.16, 11 - j * 1.31],
        [1.94, 4 + age, 0.97],
        age >= 2 ? gold : olive,
        10,
        -s * 0.85,
      )
      if (age === 3)
        g.ball([s * (2 + j * 2.21), 10 + j * 1.16, 12 - j * 1.31], [0.73, 2, 0.8], glint, 9, -s * 0.85)
    }
    g.ball([s * 11, -5, 2], [1.67, 2 + age, 1.56], gold)
  }
  if (age >= 2) g.ball([0, 12, 11], [2, 2.77, 1.3], berry)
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
export function greeceRobe(g: Sculpt, age: Era, skin: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.ball([0, 69, 0], [18, 14, 14], age === 3 ? white : cream)
  for (let j = 0; j < 5; j++)
    g.line(
      [
        [-16 + j * 1.59, 80, -7],
        [-16 + j * 1.59, 81, 5],
        [-10 + j * 1.8, 73, 14],
        [12, 56 + j * 2.2, 12],
      ],
      [2.5, 2.61, 2.83, 1.5],
      j === 0 || j === 4 ? gold : age === 1 ? grape : white,
    )
  g.ball([-13, 77, 11], [4.4, 4.35, 2.14], gold)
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
export function greeceSilk(age: Era) {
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
              ? white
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
        (u) => (u < 0.1 || u > 0.9 ? gold : grape),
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
    return { s, j: w.addTo(bird) }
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
  const sparks = Array.from({ length: 24 }, (_, i) => {
    const h = new Sculpt()
    h.ball([0, 0, 0], [1.09, 2.41, 1.16], i % 2 ? orange : glint, 7)
    return h.addTo(parent)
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
    bird.position.set(
      65 * Math.sin(a),
      77 - 43 * Math.cos(a) + 14 * back + 6 * Math.sin(t * 4) + flourish * 4,
      63 * Math.cos(a),
    )
    bird.rotation.set(-0.32 * Math.sin(a), a - Math.PI / 2, 0.27 * Math.sin(t * 3), 'YXZ')
    bird.scale.setScalar(reveal * (1 - burst))
    tail.rotation.y = 0.36 * Math.sin(5 * t)
    for (const { s, j } of wings) j.rotation.z = s * 0.74 * Math.sin(t * 7)
    sparks.forEach((j, i) => {
      const v = i / 24,
        p = a + v * 0.93,
        d = burst * (12 + 16 * v)
      j.position.set(
        64 * Math.sin(p) + d * Math.sin(i * 9),
        77 - 43 * Math.cos(p) + 14 * back + 6 * Math.sin(i) + d * Math.cos(i * 9),
        63 * Math.cos(p),
      )
      j.scale.setScalar(reveal * (0.25 + burst + v * 0.46))
    })
  }
}
