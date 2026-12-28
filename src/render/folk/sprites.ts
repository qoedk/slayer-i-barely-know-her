import { type Sculpt, type P, tau } from '../queen/sculpt'
import type { Role } from '../../data/life'

const ink = 0x185358,
  nectar = 0xffc42c,
  pearl = 0xe2fff6
export const petals = {
  porter: 0x68991e,
  weaver: 0xa269cc,
  child: 0xf99529,
  fisher: 0x168f9b,
  baker: 0xf76f54,
  carpenter: 0xbc6028,
}

// Attach the two wing pairs to the moving shoulder blades, leaving both hands free.
// Curved opaque patches share the tunic draw and remain legible on dark ground.
export function lacewings(g: Sculpt, role: Role) {
  for (const d of [-1, 1]) {
    for (const upper of [true, false]) {
      function wing(u: number, v: number): P {
        const spread = Math.sin(Math.PI * u) ** 0.72
        const across = (2 * v - 1) * spread
        return [
          d * (7 + (upper ? 56 : 43) * u + (upper ? -13 : 11) * across),
          72 + (upper ? 58 : -18) * u + (upper ? 12 : 14) * across,
          -14 - u * (upper ? 26 : 21) - 6 * spread + across * across * 4,
        ]
      }
      g.surface(9, 5, wing, (u, v) =>
        v === 0 || v === 1 || u > 0.96 ? ink : u < 0.24 ? 0x3eaaa4 : upper ? pearl : 0x76d7e8,
      )
      for (const v of [0.09, 0.52])
        g.line([wing(0, v), wing(0.39, v), wing(0.76, v), wing(1, v)], [1.73, 1.51, 1.08, 0.48], ink, 4, 5)
      const [x, y, z] = wing(0.72, 0.69)
      g.ball([x, y, z], [5.3, 7.4, 1.6], ink, 6, d * (upper ? -0.75 : 0.95))
      g.ball([x, y, z], [3.3, 5.1, 2.1], upper ? petals[role] : nectar, 6, d * (upper ? -0.75 : 0.95))
    }
    g.ball([d * 11, 70, -16], [7, 13, 6], ink, 6, -d * 0.49)
  }
  g.ball([0, 72, -19], [7, 10, 7], nectar, 6)
}

export function sprout(g: Sculpt, role: Role, skin: number) {
  // Seed antennae, leaf ears and a different corolla for each occupation.
  const bud = role === 'child',
    cap = role === 'fisher' || role === 'baker'
  g.ball([0, 6, -5], [21, 13, 19], ink, 10)
  for (const d of [-1, 1]) {
    g.line(
      [
        [d * 14, 0, 1],
        [d * 24, 3, 0],
        [d * 33, 13, -4],
      ],
      [6.4, 5.1, 0.18],
      skin,
      6,
      4,
    )
    g.line(
      [
        [d * 18, -1, 5],
        [d * 23, 2, 4],
        [d * 29, 9, 0],
      ],
      [1.3, 2.7, 0.16],
      0x389378,
      5,
      3,
    )
    g.line(
      [
        [d * 6, 12, 2],
        [d * 9, 28, 5],
        [d * 18, bud ? 32 : 42, 6],
      ],
      [2.5, 1.75, 1.2],
      ink,
      5,
      4,
    )
    g.ball([d * 18, bud ? 32 : 42, 6], [4.4, 5.8, 4.4], nectar, 6, -d * 0.54)
  }
  for (let j = 0; j < 7; j++) {
    const a = (tau * j) / 7,
      r = cap ? 18 : 12
    g.ball(
      [r * Math.sin(a), cap ? 11 : 16, r * Math.cos(a)],
      [cap ? 12 : 9, cap ? 5 : 9, cap ? 12 : 8],
      j % 2 ? petals[role] : bud ? pearl : nectar,
      7,
      -0.32 * Math.sin(a),
    )
  }
  g.ball([0, 19, 0], [12, bud ? 11 : 7, 12], petals[role], 8)
}
