import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, brass, ink } from './atelier'

const p = [0xfafefe, 0x1c7194, 0x83edff, 0xa12b67] as const
export function snowhouse(kind: string, seed: number, rival = false) {
  return settlement('snowhouse', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    const turf = kind === 'house' || kind === 'store',
      base = turf ? 0x726043 : 0xaad7e7
    for (let j = 0; j < 6; j++) {
      const w = (i: number) => r * Math.sqrt(1 - (i / 6) ** 2)
      g.rod(
        [x, (h * j) / 6, z],
        [x, (h * (j + 1)) / 6 - 0.018, z],
        w(j),
        j === 1 ? c : turf && j >= 3 ? 0x859153 : j % 2 ? p[0] : base,
        w(j + 1),
        14,
      )
    }
    g.rod([x, 0.11, z + r * 0.56], [x, 0.11, z + r * 1.42], r * 0.47, p[0], r * 0.47, 12)
    g.rod([x, 0.11, z + r * 1.42], [x, 0.11, z + r * 1.44], r * 0.33, ink)
    for (const s of both) g.box([x + s * r * 0.69, h * 0.48, z + r * 0.56], [0.28, 0.32, 0.32], brass)
  })
}
export function frostFox(g: Batch) {
  g.ball([0, 0.72, 0], [0.34, 0.32, 0.68], p[0])
  g.ball([0, 1.02, 0.58], [0.39, 0.38, 0.42], p[0])
  g.ball([0, 0.98, 1.01], [0.12, 0.1, 0.13], ink)
  for (const s of both) {
    g.rod([s * 0.18, 1.27, 0.61], [s * 0.3, 1.54, 0.48], 0.14, p[0], 0.02)
    g.ball([s * 0.19, 1.1, 0.92], [0.062, 0.056, 0.06], ink)
  }
  g.ball([0, 0.77, -0.88], [0.31, 0.31, 0.81], 0xcceeff)
}
export function floeGear(kind: Unit, rival: boolean, role: number) {
  return regimentKit(kind, rival, role, p, (g, c) => {
    if (kind === 'ram' || kind === 'catapult') {
      for (const s of both)
        g.rope(
          [
            [s * 0.48, 0.18, -1],
            [s * 0.48, 0.18, 0.94],
            [s * 0.48, 0.51, 1.32],
          ],
          0.082,
          p[2],
        )
      return
    }
    g.ball([0, 1.13, -0.1], [0.36, 0.41, 0.29], c)
    for (let i = 0; i < 12; i++)
      g.ball(
        [0.287 * Math.cos(i * 0.524), 1.14 + 0.291 * Math.sin(i * 0.524), 0.094],
        [0.09, 0.1, 0.12],
        p[0],
      )
    if (kind === 'berserker' || role === 4)
      for (const s of both) g.rod([s * 0.22, 1.32, 0], [s * 0.52, 1.84, 0], 0.112, p[2], 0.01)
  })
}
