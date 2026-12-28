import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, cream, glint, gold, tau, type Era, type P } from './sculpt'

export const indigo = 0x293f78
export const brocade = [indigo, 0xb02b51, 0x08746e, 0x652584] as const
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
  if (age === 3) {
    for (let j = -4; j <= 4; j++) {
      const a = j * 0.27,
        x = 23 * Math.sin(a),
        y = 8 + 19 * Math.cos(a)
      g.line(
        [
          [0, 10, 0],
          [x, y, -3],
        ],
        0.56,
        gold,
      )
      bloom(g, x, y, -2, 1.39)
    }
  }
  g.addTo(head).name = 'hairpins'
}

export function robe(g: Sculpt, age: Era, skin: number, dye?: number) {
  g.ball([0, 79, 1], [7, 11, 7], skin)
  g.ball([0, 69, 0], [18, 13, 15], (dye ?? brocade[age]))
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
  if (age === 1) {
    // Wide hanging sleeves lined with a second layer of lighter silk.
    for (const s of [-1, 1]) {
      const sleeve = (u: number, v: number): P => [
        s * (11 + u * 20 + v * 3),
        75 - 42 * v + 6 * u * v,
        1 + 7 * u + 3 * Math.sin(u * tau),
      ]
      g.surface(36, 12, sleeve, (u, v) => (v > 0.91 ? gold : u > 0.82 ? cream : (dye ?? plum)))
      bloom(g, s * 28, 49, 11, 2.83)
    }
  }
  if (age === 2)
    for (const s of [-1, 1]) {
      // Stepped over-robe with corded shoulders and a folded obi bow.
      for (let i = 0; i < 4; i++) {
        g.line(
          [
            [s * 10, 78 - i * 3, 2],
            [s * 20, 77 - i * 3, 2],
            [s * (29 - i), 81 - i * 4, 1],
          ],
          [3.3, 3.8, 1.9],
          i % 2 ? gold : 0x184954,
        )
      }
      g.ball([s * 16, 60, -13], [17, 9, 5], gold, 14, s * 0.47)
      bloom(g, s * 13, 68, 12, 2.37)
    }
  if (age === 3) {
    // Pleated fan mounted behind the shoulders, with a raised rib at each fold.
    const fold = (u: number, v: number): P => {
      const a = (u - 0.5) * 2.85,
        r = 8 + v * 59
      return [Math.sin(a) * r, 57 + Math.cos(a) * r, -22 + 2 * Math.cos(tau * 16 * u)]
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = s * (36 + i * 6)
        g.line(
          [
            [s * 12, 56, -23],
            [x, 40 + i * 3, -23],
            [x * 0.87, 10 + i * 5, -32],
          ],
          [3, 4, 1],
          i % 2 ? gold : plum,
        )
        bloom(g, x * 0.87, 10 + i * 5, -29, 2.15)
      }
    }
    g.surface(128, 8, fold, (u, v) => (v > 0.88 ? gold : Math.floor(u * 16) % 2 ? plum : (dye ?? indigo)))
    for (let i = 0; i <= 16; i++) g.line([fold(i / 16, 0), fold(i / 16, 1)], 0.59, glint)
    for (const i of [1, 2, 3, 4, 12, 13, 14, 15]) {
      const [x, y] = fold(i / 16, 0.81)
      bloom(g, x, y, -18, 1.86)
    }
  }
}
export function silk(age: Era, dye?: number) {
  const g = new Sculpt()
  const point = (u: number, v: number): P => {
    const a = tau * u,
      r = 17 + [5, 10, 16, 24][age]! * (1 - v) ** 3 + Math.cos(a * 16) * 0.62
    return [r * Math.sin(a), 2 + 60 * v, 0.87 * r * Math.cos(a) - (age === 3 ? 29 * (1 - v) ** 3 : 0)]
  }
  g.surface(
    128,
    40,
    point,
    (u, v) => {
      const wave = v + 0.026 * Math.cos(tau * u * 12)
      if (dye !== undefined && Math.abs(wave - 0.21) < 0.045) return cream
      if (age >= 2 && wave < 0.3) return Math.floor(wave * 30) % 3 === 0 ? gold : age === 2 ? indigo : plum
      if (age === 3 && Math.cos(tau * 16 * u + v * 4) > 0.78) return gold
      return v < 0.05 ? plum : v < 0.09 ? gold : u < 0.032 ? cream : (dye ?? brocade[age])
    },
    true,
  )
  for (let j = 0; j < 12; j++) {
    const u = (j + 0.5) / 12,
      [x, y, z] = point(u, 0.21 + 0.072 * Math.sin(j * 4))
    bloom(g, x * 1.04, y, z * 1.06, 1.6)
  }
  return g
}
