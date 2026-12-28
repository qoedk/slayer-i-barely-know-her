import { meadow, meadowLegend, polly } from './meadow'
import { tailoring, cream, gold, sides, tau, type Dyes } from './regent'
import type { NewCourt } from '../newCourts'
export const skyColours: Record<NewCourt, Dyes> = {
  fae: meadow,
  pelagia: [0x7546e3, 0x29bfea, 0x4856cf, 0x7d52ed],
  axiom: [0x494656, 0x805242, 0xb86512, 0x342f40],
}
function dress(k: 'pelagia' | 'axiom') {
  const p = k === 'pelagia',
    dyes = skyColours[k]
  return tailoring(
    dyes,
    {
      width: p ? [16, 29, 25, 38] : [21, 26, 34, 41],
      pleats: p ? 14 : 4,
      sweep: p ? 1.6 : 1.28,
      tier: 1,
    },
    (g, a) => {
      if (p) {
        g.ball([0, 14, -5], [18 + a * 4, 9 + a * 2, 15 + a * 2], dyes[a])
        for (let j = 0; j < 12; j++) {
          const x = (17 + a * 4) * Math.sin((tau * j) / 12),
            z = (17 + a * 3) * Math.cos((tau * j) / 12)
          g.ball([x, 11, z - 6], [4, 2, 4], 0x75eeff)
          if (z < 2)
            g.line(
              [
                [x, 7, z],
                [x * 1.3, -8, z - 5],
                [x * 1.1, -21 - a * 7, z - 4],
                [x * 1.44, -24 - a * 8, z + 1],
              ],
              [2, 1.8, 1, 0.1],
              j % 2 ? 0xa669ee : 0x9fffff,
            )
        }
        g.ball([0, 14, 10 + a * 2], [3, 2, 2], gold)
        if (a === 1) for (const s of sides) g.ball([s * 23, 14, -4], [14, 4, 7], 0xa7fbff, 10, s * 0.42)
        if (a === 2)
          for (const s of sides)
            g.line(
              [
                [s * 13, 23, -7],
                [s * 24, 43, -5],
                [s * 33, 42, 0],
              ],
              [3, 1, 0.4],
              gold,
            )
        if (a === 3)
          for (let j = 0; j < 24; j++)
            g.ball(
              [40 * Math.sin((tau * j) / 24), 21 + 32 * Math.cos((tau * j) / 24), -22],
              [4, 4, 4],
              j % 2 ? 0xa9ffff : 0xb980ff,
            )

        if (a > 1) for (const s of sides) g.ball([s * 22, 23, -2], [3, 3, 3], cream)
      } else {
        for (const s of sides) g.ball([s * 14, 0, -2], [4, 10, 9], 0xc8803b, 6)
        for (let j = -a; j <= a; j++)
          g.line(
            [
              [j * 4, 8, -2],
              [j * 5, 19 + 3 * a - Math.abs(j) * 3, -3],
            ],
            [3.3, 3],
            j % 2 ? gold : cream,
          )
        g.ball([0, 9, 10], [14, 2, 4], 0xff972d, 6)
      }
    },
    (g, a) => {
      for (const s of sides) {
        if (p) {
          for (let j = 0; j <= a; j++)
            g.ball(
              [s * (16 + j * 5), 74 + j * 4, -9],
              [6, 10 + j * 3, 4],
              j % 2 ? 0xa88aff : 0x7dffff,
              9,
              -s * 0.41,
            )
        } else {
          g.ball([s * (17 + a * 3), 74, 0], [9 + a * 3, 8 + a * 2, 13], cream, 5)
          for (let j = 0; j < a * 2; j++)
            g.line(
              [
                [s * 11, 64, -16],
                [s * (17 + 5 * j), 101 - j * 4, -17],
              ],
              [3, 5],
              j % 2 ? gold : 0x494453,
            )
        }
      }
    },
    (u, v, a) =>
      v < 0.07
        ? gold
        : Math.cos(tau * u * (p ? 14 : 4) + v * (p ? 5 : 0)) > 0.75
          ? p
            ? 0x72eeff
            : 0xaba7a0
          : dyes[a],
  )
}
export const sky = { fae: polly, pelagia: dress('pelagia'), axiom: dress('axiom') }
import { creature } from '../critters'
import { Batch } from '../craft'
import type { Group } from 'three'
export function skyOrbit(parent: Group, k: NewCourt) {
  if (k === 'fae') return meadowLegend(parent)
  const g = new Batch()
  creature(g, k === 'pelagia' ? 'blip' : 'bat')
  const visitor = g.mesh()
  visitor.scale.setScalar(12)
  visitor.position.set(58, 57, 0)
  visitor.name = k + '-companion'
  parent.add(visitor)
  return (time: number) => {
    const a = time * 1.52
    visitor.position.set(58 * Math.sin(a), 57 + 11 * Math.cos(3 * a), 47 * Math.cos(a))
    visitor.rotation.set(0.11, a + Math.PI / 2, 0.12 * Math.sin(a * 4))
  }
}
