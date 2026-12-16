import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, gold, glint, tau, type Era, type P } from './sculpt'
export const chinaColours = [0x159c87, 0xb51b2b, 0x541a54, 0x961520] as const
export function phoenix(head: Group, age: Era, wig: QueenDesign['wig']) {
  const g = new Sculpt(),
    hair = { raven: 0x170f20, copper: 0x933320, silver: 0xc9bdc2 }[wig]
  g.ball([0, 5, -4], [12, 9, 11], hair)
  g.ball([0, 14, -4], [6 + age, 6 + age, 6], hair)
  g.line(
    [
      [-11, 12, -2],
      [14, 15, -2],
    ],
    0.78,
    gold,
  )
  g.ball([14, 15, -2], [2, 2, 2], 0x18bda4)
  for (const s of [-1, 1]) {
    g.ball([s * 9, 0, -4], [3.6, 8, 7], hair)
    if (age) {
      g.ball([s * 9, 11, -4], [5, 4, 5], hair)
      for (let j = 0; j < age; j++) {
        g.line(
          [
            [s * 6, 10 + j * 3, 2],
            [s * (14 + age * 2), 13 + j * 4, 1],
          ],
          1.18,
          gold,
        )
        g.ball([s * (14 + age * 2), 13 + j * 4, 1], [2, 2, 2], chinaColours[age])
      }
      for (let i = 0; i < 7; i++)
        g.ball([s * (14 + age * 2), 11 - i * 2.23, 1], [0.8, 1, 0.8], i % 2 ? glint : gold)
    }
    if (age >= 2)
      for (let k = 0; k < 6; k++) {
        g.line(
          [
            [0, 10, 5],
            [s * (4 + k * 2), 15, 4],
            [s * (6 + k * 3), 26 - k * 1.6 + age, 1],
          ],
          [1.5, 2.1, 0.2],
          k % 2 ? gold : 0x14ac98,
        )
      }
  }
  if (age >= 2) {
    g.ball([0, 19, 5], [3.5, 6, 3], gold)
    g.ball([0, 18, 8], [2, 3, 1], 0xcf1234)
  }
  g.addTo(head)
}
export function chinaRobe(g: Sculpt, age: Era, skin: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.ball([0, 68, 0], [18, 14, 14], chinaColours[age])
  for (const s of [-1, 1]) {
    g.line(
      [
        [s * 7, 81, 8],
        [s * 3, 73, 14],
        [-s * 9, 61, 12],
      ],
      2,
      gold,
    )
    if (age > 0)
      g.surface(
        24,
        16,
        (u, v) => [s * (16 + 14 * u + 9 * v), 73 - 46 * v + 6 * u, -3 + 5 * Math.sin(u * 3.14) - 11 * v],
        (u, v) => (v > 0.91 || u > 0.95 ? gold : chinaColours[age]),
        false,
      )
    if (age >= 2)
      for (let j = 0; j < 5; j++)
        g.line(
          [
            [s * 12, 74, -3],
            [s * 25, 81 - j * 2, -6],
            [s * (36 - j), 88 - j * 4, -8],
          ],
          [3, 3, 0.4],
          j % 2 ? gold : glint,
        )
  }
  if (age === 3) {
    const path: P[] = []
    for (let j = 0; j < 49; j++) {
      const a = -0.59 + j * 0.09
      path.push([(46 + 6 * Math.cos(5 * a)) * Math.cos(a), 76 + 43 * Math.sin(a), -20 + 6 * Math.cos(3 * a)])
    }
    g.line(path, 5.3, 0x0d8576)
    for (let j = 1; j < path.length; j += 2) {
      const [x, y, z] = path[j]!
      g.line(
        [
          [x, y, z],
          [x * 1.23, y + (y - 77) * 0.22, z - 4],
        ],
        [2.5, 0.1],
        gold,
      )
      g.ball([x, y, z + 4], [2, 2, 2], gold)
    }
    for (const s of [-1, 1]) {
      g.line(
        [
          [42 + s * 6, 48, -4],
          [42 + s * 14, 49, 1],
          [42 + s * 15, 43, 3],
          [42 + s * 18, 44, 4],
        ],
        [1.1, 0.8, 0.55, 0.18],
        gold,
      )
      g.ball([42 + s * 3, 48, 1], [1, 0.65, 1], 0x52211c)
      for (let j = 0; j < 4; j++)
        g.line(
          [
            [42 + s * 5, 53 - j * 3, -16],
            [42 + s * 15, 58 - j * 3, -20],
          ],
          [3, 0.25],
          0xce361e,
        )
    }
    g.ball([42, 50, -15], [9, 9, 12], 0x12ab89)
    g.ball([42, 47, -5], [8, 5, 7], gold)
    for (const s of [-1, 1]) {
      g.ball([42 + s * 5, 53, -7], [2.4, 2.4, 2.4], glint)
      g.ball([42 + s * 5, 53, -5], [1, 1, 1], 0x241022)
      g.line(
        [
          [42 + s * 5, 56, -14],
          [42 + s * 10, 66, -20],
        ],
        [2, 0.1],
        gold,
      )
    }
  }
}
export function chinaSilk(age: Era) {
  const g = new Sculpt()
  g.surface(
    80,
    24,
    (u, v) => {
      const a = tau * u,
        r = 16 + (1 - v) * (9 + age * 5) + Math.cos(a * 16) * 0.94
      return [Math.sin(a) * r, 3 + 60 * v, Math.cos(a) * r * 0.89 - age * (1 - v) * 4]
    },
    (u, v) =>
      v > 0.89 || v < 0.04 || Math.abs(u - 0.5) < 0.013
        ? gold
        : Math.cos(u * tau * 12 + v * 5) > 0.84 && v < 0.29
          ? 0xf27a26
          : chinaColours[age],
  )
  return g
}
