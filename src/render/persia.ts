import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink, timber } from './atelier'
const p = [0xfed79d, 0x027b91, brass, 0xa31f57] as const
export function turquoise(kind: string, seed: number, rival = false) {
  return settlement('turquoise', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    g.box([x, h / 2, z], [r * 1.86, h, r * 1.8], p[0])
    for (const s of both) {
      g.box([x + s * r * 0.82, h * 0.51, z], [0.19, h, 1.94 * r], c)
      if (kind === 'hall' || kind === 'sanctum') {
        const X = x + s * r * 0.89,
          Z = z - r * 0.83
        g.rod([X, 0, Z], [X, h + 1.43, Z], 0.28, p[0])
        g.rod([X, h, Z], [X, h + 0.28, Z], 0.43, brass)
        g.ball([X, h + 1.43, Z], [0.41, 0.63, 0.41], c)
      }
    }
    for (let j = -1; j <= 1; j++) {
      const X = x + j * r * 0.53
      g.box([X, 0.33 * h, z + 0.92 * r], [0.37 * r, 0.66 * h, 0.12], c)
      g.ball([X, 0.64 * h, z + 0.92 * r], [0.19 * r, 0.23 * h, 0.09], c)
      g.ball([X, 0.47 * h, z + 0.96 * r], [0.12 * r, 0.28 * h, 0.08], ink)
    }
    g.rod([x, h, z], [x, h + 0.29, z], r, brass)
    g.ball([x, h + 0.25, z], [0.94 * r, 0.87 * r, 0.94 * r], c)
    g.rod([x, h + 0.38 * r, z], [x, h + 1.39 * r, z], 0.79 * r, c, 0.03)
    g.ball([x, h + 1.36 * r, z], [0.13, 0.22, 0.13], brass)
    if (kind === 'hall' && r > 2)
      for (let k = 0; k < 8; k++)
        g.ball(
          [x + 1.9 * Math.sin(k * 0.785), h + 1.43, z + 1.9 * Math.cos(k * 0.785)],
          [0.14, 0.36, 0.14],
          brass,
        )
  })
}
export function onager(g: Batch) {
  g.ball([0, 0.71, 0], [0.32, 0.37, 0.82], 0xbe8150)
  g.rod([0, 0.83, 0.47], [0, 1.36, 0.71], 0.24, timber, 0.17)
  g.ball([0, 1.33, 0.87], [0.25, 0.25, 0.44], 0xbe8951)
  g.ball([0, 1.25, 1.13], [0.2, 0.15, 0.23], linen)
  for (const s of both) {
    g.ball([s * 0.19, 1.41, 0.98], [0.062, 0.062, 0.07], ink)
    g.rod([s * 0.11, 1.39, 0.71], [s * 0.27, 1.97, 0.45], 0.093, ink, 0.048)
    g.box([s * 0.3, 0.66, 0], [0.12, 0.41, 0.62], p[1])
  }
}
export function satrapGear(kind: Unit, rival: boolean, role: number) {
  return regimentKit(kind, rival, role, p, (g, c) => {
    if (kind === 'ram' || kind === 'catapult') {
      g.ball([0, 0.94, 0], [0.62, 0.49, 0.7], c)
      return
    }
    if (kind === 'berserker') {
      for (const s of both) {
        g.rod([s * 0.22, 0.8, 0], [s * 0.87, 1.55, -0.52], 0.22, brass, 0.05)
        g.ball([s * 0.31, 1.2, 0], [0.22, 0.39, 0.26], 0xad4b28)
      }
      if (role === 4)
        g.rope(
          [
            [0, 0.55, -0.24],
            [0, 1.1, -0.95],
            [0, 2.1, -0.7],
            [0, 2.23, -0.33],
          ],
          0.1,
          brass,
        )
    }
    g.rod([0, 1.16, 0], [0, 1.54, 0], 0.28, c, 0.086)
    g.ball([0, 1.32, 0.19], [0.11, 0.12, 0.08], brass)
    if (kind === 'guard' || kind === 'warden')
      g.rope(
        [
          [0, 1.46, 0],
          [0, 1.86, -0.11],
          [0, 1.73, -0.49],
        ],
        0.096,
        brass,
      )
  })
}
