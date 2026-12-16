import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink, timber } from './atelier'

const p = [0xb6a48b, 0xc83522, 0xffcb29, 0x126baa] as const
export function terraceHouse(kind: string, seed: number, rival = false) {
  return settlement('terraceHouse', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    const steps = kind === 'tower' ? 6 : 4
    for (let j = 0; j < steps; j++) {
      const w = r * (1.34 - (j * 0.76) / steps),
        y = (h * 0.66 * j) / steps
      g.box([x, y + (h * 0.33) / steps, z], [w * 2, (h * 0.66) / steps, w * 1.72], j % 2 ? p[0] : 0x958371)
      g.box([x, y + (h * 0.66) / steps, z], [w * 2.04, 0.071, w * 1.76], j === steps - 1 ? brass : 0x779141)
    }
    g.box([x, h * 0.84, z], [r * 1.28, h * 0.4, r * 1.05], 0xe9c277)
    g.box([x, h * 0.85, z + r * 0.53], [0.44 * r, 0.36 * h, 0.13], ink)
    g.rod([x, h * 1.04, z], [x, h * 1.42, z], r * 1.04, c, r * 0.46, 4)
    for (const s of both)
      g.box([x + s * 0.37 * r, h * 0.86, z + r * 0.52], [0.116 * r, 0.38 * h, 0.18], brass)
    if (kind === 'hall' || kind === 'outpost')
      g.rod([x, h * 1.36, z], [x, h * 1.36, z + 0.23], r * 0.28, brass, r * 0.28, 12)
  })
}
export function vicuna(g: Batch) {
  g.ball([0, 0.79, 0], [0.38, 0.33, 0.79], 0xba6737)
  g.rod([0, 0.69, 0.49], [0, 1.56, 0.75], 0.23, 0xe39c4f, 0.13)
  g.ball([0, 1.61, 0.79], [0.23, 0.21, 0.31], 0xe39c4f)
  g.ball([0, 1.53, 1.02], [0.16, 0.14, 0.23], linen)
  for (const s of both) {
    g.rod([s * 0.11, 1.7, 0.67], [s * 0.17, 2.01, 0.57], 0.075, 0xb5754a, 0.02)
    g.ball([s * 0.176, 1.66, 0.92], [0.052, 0.05, 0.06], ink)
  }
  g.ball([0, 0.91, -0.76], [0.13, 0.14, 0.21], linen)
}
export function sunbirdsGear(kind: Unit, rival: boolean, role: number) {
  return regimentKit(
    kind,
    rival,
    role,
    p,
    (g, c) => {
      if (kind === 'ram' || kind === 'catapult') {
        for (const s of both) {
          g.box([s * 0.48, 0.6, 0], [0.24, 0.24, 1.78], p[0])
          g.box([s * 0.48, 0.75, 0], [0.15, 0.15, 1.22], brass)
        }
        return
      }
      g.box([0, 0.84, 0], [0.94, 0.34, 0.47], c)
      for (let i = -2; i <= 2; i++)
        g.box([i * 0.18, 0.73, 0.243], [0.125, 0.17, 0.058], i % 2 ? brass : linen, [0, 0, 0.76])
      g.rod([0, 1.27, 0], [0, 1.39, 0], 0.28, c)
      if (kind === 'archer') {
        g.rope(
          [
            [-0.31, 0.78, 0.28],
            [-0.66, 1.51, 0.19],
            [-0.27, 0.91, 0.3],
          ],
          0.038,
          timber,
        )
        g.ball([-0.66, 1.51, 0.19], [0.128, 0.128, 0.128], p[0])
      }
      if (kind === 'berserker' || role === 4)
        for (let i = -3; i <= 3; i++)
          g.rod([0, 1.31, 0], [i * 0.169, 1.92 - 0.07 * Math.abs(i), -0.11], 0.09, i % 2 ? brass : c, 0.021)
    },
    true,
  )
}
