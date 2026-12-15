import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, cream, glint, gold, tau, type Era, type P } from './sculpt'

export const indigo = 0x293f78
const plum = 0x9c2244,
  petal = 0xff9cae

function bloom(g: Sculpt, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 5; i++) {
    const a = (tau * i) / 5
    g.ball([x + r * Math.sin(a), y + r * Math.cos(a), z], [r * 0.75, r * 0.93, r * 0.46], petal, 8, -a)
  }
  g.ball([x, y, z + 0.45 * r], [r * 0.63, r * 0.63, r * 0.5], glint, 8)
}

export function pins(head: Group, age: Era, wig: QueenDesign['wig']) {
  const g = new Sculpt(),
    ink = { raven: 0x191423, silver: 0xc2bed8, copper: 0x913823 }[wig]
  g.ball([0, 4, -3], [11.8, 9, 10.4], ink)
  g.ball([0, 12, -5], [8.5, 6.6, 7.3], ink)
  for (const s of [-1, 1]) {
    g.ball([s * 9, 3, -2], [4.4, 8.5, 8], ink, 18, -s * 0.2)
    g.line(
      [
        [0, 8, 7.7],
        [s * 6, 7, 6.9],
        [s * 10, 3, 4],
        [s * 10, -6, 2],
      ],
      [1.8, 2.4, 2, 0.6],
      ink,
    )
    if (s === 1 || age) {
      g.line(
        [
          [0, 7, -1],
          [s * 16, 13, 1],
        ],
        0.46,
        gold,
      )
      bloom(g, s * 13, 12, 2, 1.9)
      for (let i = 0; i < age; i++) {
        const x = s * (12 + i * 1.35)
        g.line(
          [
            [x, 11, 2],
            [x, 4 - i * 2, 2],
          ],
          0.2,
          gold,
        )
        g.ball([x, 3 - i * 2, 2], [0.64, 1.3, 0.64], i % 2 ? glint : plum, 8)
      }
    }
  }
  if (age >= 2) {
    for (let i = -6; i <= 6; i++)
      g.line(
        [
          [i, 9, 6],
          [1.3 * i, 16 - 0.094 * i * i, 4],
        ],
        0.65,
        i % 2 ? gold : glint,
      )
    bloom(g, 0, 12, 6, 1.45)
  }
  g.addTo(head).name = 'hairpins'
}

export function robe(g: Sculpt, age: Era, skin: number) {
  g.ball([0, 79, 1], [7, 11, 7], skin)
  g.ball([0, 69, 0], [18, 13, 15], indigo)
  for (const s of [1, -1]) {
    g.line(
      [
        [s * 8, 81, 5],
        [s * 5, 75, 13],
        [0, 70, 15],
        [-s * 9, 62, 12],
      ],
      2.25,
      cream,
    )
  }
  g.surface(48, 3, (u, v) => [18.5 * Math.sin(tau * u), 55 + 11 * v, 16 * Math.cos(tau * u)], plum, true)
  for (const y of [56, 61, 65])
    g.surface(48, 1, (u, v) => [18.7 * Math.sin(tau * u), y + v, 16.3 * Math.cos(tau * u)], gold, true)
  bloom(g, 0, 61, 16.6, 2.1)
  if (age === 3) {
    // Pleated fan mounted behind the shoulders, with a raised rib at each fold.
    const fold = (u: number, v: number): P => {
      const a = (u - 0.5) * 2.85,
        r = 8 + v * 47
      return [Math.sin(a) * r, 57 + Math.cos(a) * r, -22 + 2 * Math.cos(tau * 16 * u)]
    }
    g.surface(128, 8, fold, (u, v) => (v > 0.88 ? gold : Math.floor(u * 16) % 2 ? plum : indigo))
    for (let i = 0; i <= 16; i++) g.line([fold(i / 16, 0), fold(i / 16, 1)], 0.59, glint)
    for (const i of [1, 2, 3, 4, 12, 13, 14, 15]) {
      const [x, y] = fold(i / 16, 0.75)
      bloom(g, x, y, -18, 1.86)
    }
  }
}
export function silk(age: Era) {
  const g = new Sculpt()
  const point = (u: number, v: number): P => {
    const a = tau * u,
      r = 17 + (7 + age * 2) * (1 - v) ** 3 + Math.cos(a * 16) * 0.62
    return [r * Math.sin(a), 2 + 60 * v, 0.87 * r * Math.cos(a)]
  }
  g.surface(128, 16, point, (u, v) => (v < 0.05 ? plum : v < 0.09 ? gold : u < 0.032 ? cream : indigo), true)
  for (let j = 0; j < 12; j++) {
    const u = (j + 0.5) / 12,
      [x, y, z] = point(u, 0.21 + 0.072 * Math.sin(j * 4))
    bloom(g, x * 1.04, y, z * 1.06, 1.6)
  }
  return g
}
