import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink } from './atelier'

const p = [0xc48652, 0x362a88, 0xeeb837, 0x9c2735] as const
export function banco(kind: string, seed: number, rival = false) {
  return settlement('banco', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    const d = r * 0.84
    g.box([x, h * 0.36, z], [1.84 * r, h * 0.72, 1.52 * r], p[0])
    g.box([x, h * 0.72, z], [1.86 * r, 0.13, 1.56 * r], c)
    for (let i = -1; i <= 1; i++) {
      const X = x + i * 0.73 * r,
        H = h * (i === 0 ? 1.26 : 0.96)
      for (let j = 0; j < 4; j++)
        g.box(
          [X, ((j + 0.51) * H) / 4, z + (i === 0 ? 0.71 : 0.6) * r],
          [r * (0.57 - 0.076 * j), H * 0.26, r * (0.66 - 0.08 * j)],
          j % 2 ? p[0] : 0xb57541,
        )
      g.ball([X, H, z + (i === 0 ? 0.71 : 0.6) * r], [r * 0.11, 0.18, r * 0.11], brass)
      for (let j = 1; j <= 4; j++)
        g.rod([X, (H * j) / 5, z + 0.76 * r], [X, (H * j) / 5, z + r * 1.23], 0.055 * r, ink)
    }
    for (const s of both)
      for (let i = -1; i <= 1; i++)
        for (let j = 1; j <= 3; j++)
          g.rod(
            [x + s * d, j * h * 0.18, z + i * r * 0.52],
            [x + s * 1.2 * r, j * h * 0.18, z + i * r * 0.52],
            r * 0.048,
            ink,
          )
    g.box([x, h * 0.19, z + r * 1.06], [r * 0.41, h * 0.38, 0.17], c)
    g.box([x, h * 0.39, z + r * 1.11], [r * 0.51, 0.09, 0.19], brass)
    if (kind === 'hall' || kind === 'library')
      for (const s of both) g.box([x + s * r * 0.47, h * 0.43, z + r * 0.79], [r * 0.24, h * 0.38, 0.09], c)
  })
}
export function savannaBuffalo(g: Batch) {
  g.ball([0, 0.81, -0.05], [0.5, 0.51, 0.92], 0x33262b)
  g.ball([0, 1.04, 0.71], [0.47, 0.47, 0.47], 0x2a2221)
  g.ball([0, 0.86, 1.09], [0.32, 0.23, 0.25], 0x695751)
  for (const s of both) {
    g.rod([0, 1.33, 0.81], [s * 0.54, 1.22, 0.71], 0.14, 0xbda381, 0.093)
    g.rod([s * 0.54, 1.22, 0.71], [s * 0.72, 1.55, 0.59], 0.093, linen, 0.016)
    g.ball([s * 0.21, 1.13, 1.11], [0.07, 0.05, 0.058], brass)
  }
  g.rod([0, 1, -0.65], [0.24, 0.41, -1.23], 0.081, ink, 0.05)
}
export function goldCourtGear(kind: Unit, rival: boolean, role: number) {
  return regimentKit(kind, rival, role, p, (g, c) => {
    if (kind === 'ram' || kind === 'catapult') {
      for (const s of both) g.rod([s * 0.59, 0.58, 0], [s * 0.69, 0.58, 0], 0.28, brass)
      return
    }
    g.rod([0, 0.29, 0], [0, 0.91, 0], 0.41, c, 0.31, 8)
    g.box([0, 0.61, 0.342], [0.115, 0.46, 0.033], brass)
    for (let i = 0; i < 3; i++)
      g.ball([0, 1.27 + 0.088 * i, 0], [0.316 - 0.02 * i, 0.115, 0.31], i === 1 ? brass : c)
    if (kind === 'berserker' || role === 4)
      for (const s of both) g.ball([s * 0.32, 0.96, 0], [0.26, 0.24, 0.31], brass)
  })
}
