import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, cream, gold, glint, tau, type Era, type P } from './sculpt'

const jade = 0x07887e,
  ink = 0x21172e,
  red = 0xb52446,
  orange = 0xff7822
export const cotton = [cream, red, jade, ink] as const

export function coils(head: Group, age: Era, wig: QueenDesign['wig']) {
  const g = new Sculpt(),
    hair = { raven: 0x20182b, silver: 0xc2bed8, copper: 0x913823 }[wig]
  g.ball([0, 5, -3], [12, 8, 11], hair)
  for (const s of [-1, 1]) {
    g.ball([s * 9, 2, -3], [4, 9, 8], hair)
    for (let i = 0; i < 5; i++)
      g.ball([s * (8 + age * 1.6), 7 + age * 2 - i * 3, -7], [5 + age, 5, 5], hair, 12)
    if (age === 1)
      g.line(
        [
          [s * 12, 5, -6],
          [s * 19, 3, -8],
          [s * 16, -12, -9],
        ],
        [3, 4, 1],
        red,
      )
    if (age >= 2)
      for (let i = 0; i < 4; i++) {
        const x = s * (2 + i * 3)
        g.line(
          [
            [x, 7, 5],
            [x * 1.25, 21 - i * 2 + age, 1],
          ],
          [2.5, 1.7],
          gold,
        )
        g.ball([x * 1.25, 21 - i * 2 + age, 1], [1.9, 3, 2], jade, 10)
      }
    if (age === 3)
      g.line(
        [
          [s * 5, 10, 1],
          [s * 9, 24, 0],
          [s * 17, 29, -1],
        ],
        [1.3, 1, 0.6],
        ink,
      )
    if (age || s === 1) {
      for (let j = 0; j < 9; j++) {
        const a = (tau * j) / 9
        g.ball(
          [s * 11 + 3 * Math.sin(a), 6 + 3 * Math.cos(a), 4],
          [1.8, 2.1, 2],
          j % 2 ? orange : gold,
          8,
          -a,
        )
      }
      g.ball([s * 11, 6, 6], [2, 2, 1.6], red)
    }
  }
  g.addTo(head)
}

export function mantle(g: Sculpt, age: Era, skin: number, dye?: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.surface(
    64,
    18,
    (u, v) => [(15 + 4 * v) * Math.sin(tau * u), 55 + 23 * v, (13 + 3 * v) * Math.cos(tau * u)],
    (u, v) => (v < 0.22 ? jade : v > 0.83 ? gold : (dye ?? cotton[age])),
    true,
  )
  g.ball([0, 76, 0], [19, 5, 16], (dye ?? cotton[age]))
  for (const side of [-1, 1])
    for (let row = 0; row < 3; row++)
      g.ball([side * (8 + row * 2), 74 - row * 2, 14 - row], [1.9, 1.9, 1.6], gold, 8)
  for (let i = -5; i <= 5; i++) {
    const x = i * 2.7
    g.ball([x, 72 + 0.036 * x * x, 16 - 0.028 * x * x], [1.8, age + 1.6, 1.6], i % 2 ? gold : jade, 9)
  }
  if (age === 1 || age === 2) {
    const edge = (u: number, v: number): P => {
      // Let both arms pass in front of the cape as they rise.
      const a = 0.48 + u * (tau - 0.96)
      const r = 12 + v * (age === 1 ? 21 : 27)
      return [
        r * Math.sin(a),
        81 - v * (age === 1 ? 17 : 7) - v * 6 * Math.abs(Math.sin(a)),
        r * 0.59 * Math.cos(a) - v * 14,
      ]
    }
    g.surface(80, 10, edge, (u, v) => (v > 0.84 ? gold : Math.floor(u * 32) % 2 ? (dye ?? cotton[age]) : jade), false)
    for (let i = 0; i <= 40; i++) {
      const p = edge(i / 40, 1)
      g.line(
        [p, [p[0] * 1.05, p[1] - (age === 1 ? 14 : 6), p[2] * 1.05]],
        [1.6, 0.6],
        i % 2 ? gold : cream,
        6,
      )
    }
  }
}

export function wrap(age: Era, dye?: number) {
  const g = new Sculpt()
  g.surface(
    144,
    72,
    (u, v) => {
      const a = tau * u,
        f = 1 - v
      const r = 16 + [4, 12, 24, 16][age]! * f + Math.sin(20 * a) * f + (age === 2 ? 3 * Math.sin(v * 10) : 0)
      return [
        r * Math.sin(a),
        2 + 60 * v,
        0.85 * r * Math.cos(a) - (age === 3 ? 28 * f * f * (1 - Math.cos(a)) : 0),
      ]
    },
    (u, v) => {
      const stripe = v + 0.046 * Math.abs(Math.sin(8 * tau * u))
      if (stripe < 0.11 || v > 0.9) return gold
      if (stripe < 0.21) return jade
      if (dye !== undefined && Math.abs(stripe - 0.33) < 0.055) return Math.floor(u * 24) % 2 ? cream : ink
      if (age === 2 && Math.abs(stripe - 0.49) < 0.05) return gold
      if (age === 1 && Math.abs(stripe - 0.66) < 0.06) return orange
      if (age === 3) return Math.floor(u * 22) % 2 ? (dye ?? ink) : orange
      return Math.floor(u * 24) % 4 ? (dye ?? cotton[age]) : age === 2 ? ink : red
    },
    true,
  )
  return g
}

// Two wing hinges open from the spine. The patterned surfaces read from either side.
export function monarch(upper: Group) {
  const wings = [-1, 1].map((s) => {
    const g = new Sculpt()
    for (const high of [true, false]) {
      const at = (u: number, v: number): P => {
        const a = u * tau
        const lobe = 1 + 0.034 * Math.cos(8 * a)
        const x = (high ? 34 : 29) + (high ? 30 : 24) * Math.cos(a) * v * lobe
        return [
          s * x,
          (high ? 69 + 0.71 * x : 62 - 0.51 * x) + (high ? 27 : 23) * Math.sin(a) * v * lobe,
          (high ? -19 : -16) - 0.22 * x,
        ]
      }
      g.surface(
        96,
        24,
        at,
        (u, v) =>
          v > 0.88
            ? v > 0.91 && Math.cos(18 * tau * u) > 0.38
              ? glint
              : ink
            : Math.abs(Math.sin(6 * tau * u)) < 0.2
              ? ink
              : v < 0.35
                ? jade
                : v < 0.59
                  ? gold
                  : orange,
        true,
      )
      if (!high)
        g.line(
          [
            [s * 46, 41, -26],
            [s * 53, 18, -28],
            [s * 50, 4, -33],
          ],
          [6, 4, 0.4],
          jade,
        )
    }
    const joint = g.addTo(upper, [s * 5, 67, -16])
    joint.name = 'monarch'
    return { joint, s }
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    for (const { joint, s } of wings)
      joint.rotation.y =
        s * (1.34 * (1 - reveal) + 0.22 + 0.13 * Math.sin(2 * t) + walk * 0.09 - flourish * 0.19)
  }
}
