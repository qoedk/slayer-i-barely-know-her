import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, cream, gold, glint, tau, type Era } from './sculpt'
const navy = 0x102863,
  blue = 0x163faf,
  wine = 0xa91142,
  steel = 0x9ca6c5
export const franceColours = [0x8e5145, steel, gold, blue] as const
const sides = [-1, 1]
export function bonnet(head: Group, age: Era, wig: QueenDesign['wig']) {
  const g = new Sculpt(),
    hair = { raven: 0x241527, copper: 0x963c1e, silver: 0xd9d8e6 }[wig]
  g.ball([0, 5, -4], [13, 10, 12], hair)
  for (const s of sides)
    for (let i = 0; i < 5 + age; i++)
      g.ball([s * (10 + i * 0.74), 6 - i * 3, -1 - i * 0.61], [4.4, 4, 5], hair)
  if (!age) {
    g.ball([0, 7, -5], [15, 11, 14], cream)
    for (let i = -6; i <= 6; i++) g.ball([i * 2.35, 12 - i * i * 0.28, 6], [3, 3, 3], cream)
  }
  if (age === 1) {
    g.ball([0, 6, -3], [14, 11, 13], steel)
    g.line(
      [
        [0, 15, 0],
        [0, 22, -9],
        [0, 17, -24],
      ],
      [2, 5, 0.3],
      wine,
    )
  }
  if (age >= 2) {
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12,
        x = 12 * Math.sin(a),
        z = 11 * Math.cos(a),
        y = age === 2 ? 18 + 4 * (i % 2) : 19 + 11 * (i % 3 === 0 ? 1 : 0)
      g.line(
        [
          [x, 8, z],
          [x, y, z],
        ],
        [3.6, 0.18],
        gold,
      )
      g.ball([x, y, z], [1.6, 2.4, 1.6], glint)
      g.ball([x, 11, z], [2, 2.4, 2], i % 2 ? wine : blue)
    }
  }
  g.addTo(head)
}
export function franceRobe(g: Sculpt, age: Era, skin: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.ball([0, 68, 0], [18, 15, 14], franceColours[age])
  for (const s of sides) {
    g.line(
      [
        [s * 16, 79, 3],
        [s * 7, 72, 13],
        [0, 58, 14],
      ],
      2,
      age ? gold : cream,
    )
    if (age)
      for (let j = 0; j < 3; j++)
        g.ball([s * (16 + j * 3), 76 - j * 2, 0], [6, 5, 10], j === 1 ? navy : franceColours[age])
    if (age >= 2)
      g.line(
        [
          [s * 17, 76, -4],
          [s * 23, 49, -17],
          [s * 37, 9, -29],
        ],
        [6, 10, 14],
        age === 2 ? wine : blue,
      )
  }
  for (let i = 0; i < 7; i++) g.ball([0, 59 + i * 2, 14], [1, 1, 1], glint)
}
export function franceSilk(age: Era) {
  const g = new Sculpt()
  g.surface(
    96,
    28,
    (u, v) => {
      const a = tau * u,
        r = 16 + (1 - v) ** (age === 2 ? 0.55 : 1) * [10, 5, 22, 32][age]! + 1.5 * Math.cos(a * 16)
      return [r * Math.sin(a), 2 + 58 * v, r * 0.84 * Math.cos(a) - (age >= 2 ? 12 : 2) * (1 - v)]
    },
    (u, v) =>
      v < 0.04 || v > 0.94
        ? age
          ? gold
          : cream
        : !age
          ? Math.cos(u * tau) > 0.7
            ? cream
            : 0x753831
          : age === 1
            ? Math.cos(u * tau) > 0.66
              ? blue
              : Math.floor(v * 30) % 2
                ? steel
                : navy
            : age === 2
              ? Math.cos(u * tau) > 0.71
                ? gold
                : blue
              : Math.floor(u * 32) % 4 === 0
                ? gold
                : Math.floor(u * 16) % 2
                  ? navy
                  : wine,
    true,
  )
  return g
}
export function franceLegend(parent: Group) {
  const wings = sides.map((s) => {
    const g = new Sculpt()
    for (let j = 0; j < 5; j++) {
      const x = s * (16 + j * 11),
        h = 111 - j * 6 + 8 * Math.sin(j),
        low = 31 + j * 6
      g.surface(
        8,
        18,
        (u, v) => [x + (u - 0.5) * 11, low + (h - low) * v - 12 * Math.abs(u - 0.5) * v, -20 - j * 2],
        (u, v) =>
          Math.floor(u * 8) % 4 === 0 || Math.floor(v * 18) % 5 === 0
            ? navy
            : [0x1da7ff, wine, 0xff9834, 0x793add][(Math.floor(v * 5) + j + Math.floor(u * 2)) % 4]!,
      )
      for (const d of sides)
        g.line(
          [
            [x + d * 5.5, low, -19 - j * 2],
            [x + d * 5.5, h - 6, -19 - j * 2],
            [x, h + 5, -19 - j * 2],
          ],
          [1.2, 1.5, 0.7],
          gold,
        )
      g.ball([x, h + 5, -19 - j * 2], [1.6, 3, 1.6], glint)
    }
    return { s, j: g.addTo(parent) }
  })
  const g = new Sculpt()
  g.ball([0, 0, 0], [6, 6, 12], cream)
  g.line(
    [
      [0, 0, 6],
      [0, 10, 10],
      [0, 11, 16],
    ],
    [5, 4, 3],
    cream,
  )
  g.ball([0, 10, 16], [3.7, 3.8, 5], cream)
  g.line(
    [
      [0, 1, -9],
      [0, 0, -18],
      [0, -9, -24],
    ],
    [2, 4, 0.2],
    gold,
  )
  g.line(
    [
      [0, 14, 12],
      [0, 11, 5],
      [0, 4, 1],
    ],
    [2, 3, 1],
    gold,
  )
  for (const s of sides) {
    g.ball([s * 3, 11, 16], [0.9, 1, 1], navy)
    g.line(
      [
        [s * 2, 13, 13],
        [s * 3, 18, 11],
      ],
      [1.47, 0.12],
      cream,
    )
  }
  const horse = g.addTo(parent)
  horse.name = 'celestial-pegasus'
  const pinions = sides.map((s) => {
    const w = new Sculpt()
    for (let i = 0; i < 7; i++)
      w.line(
        [
          [s * 3, 2, 4 - i],
          [s * 11, 7, -i],
          [s * (22 - i * 2), 9, -4 - i * 2],
        ],
        [1.8, 2, 0.16],
        i % 3 ? cream : gold,
      )
    return { s, j: w.addTo(horse) }
  })
  const legs = sides.flatMap((s) =>
    sides.map((d) => {
      const l = new Sculpt()
      l.line(
        [
          [0, 0, 0],
          [0, -6, 2 * d],
          [0, -10, 5 * d],
        ],
        [2, 1.15, 0.85],
        cream,
      )
      l.ball([0, -10, 5 * d], [1.44, 1.47, 1.6], gold)
      const j = l.addTo(horse)
      j.position.set(s * 3, -2, d * 7)
      return { s, d, j }
    }),
  )
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const a = 1.44 - (t * tau) / 7
    for (const { s, j } of wings)
      j.rotation.y = s * ((1 - reveal) * 1.21 + 0.08 * Math.sin(t * 2) + walk * 0.11)
    horse.position.set(
      65 * Math.sin(a),
      78 - 43 * Math.cos(a) + 5 * Math.sin(t * 4) + flourish * 6,
      62 * Math.cos(a),
    )
    horse.rotation.set(0.24 * Math.sin(t * 3) - 0.22, -Math.PI / 2 + a, 0, 'YXZ')
    horse.scale.setScalar(reveal)
    for (const { s, j } of pinions) j.rotation.z = s * 0.74 * Math.sin(t * 7)
    for (const { s, d, j } of legs) j.rotation.x = 0.52 * Math.sin(t * 7 + s + d)
  }
}
