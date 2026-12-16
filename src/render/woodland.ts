import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink, timber } from './atelier'

const p = [timber, 0x99381a, 0xe89b38, 0x6a296e] as const
export function bark(kind: string, seed: number, rival = false) {
  return settlement('bark', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    const d = r * 1.52,
      w = r * 0.78
    g.box([x, h * 0.36, z], [2 * w, h * 0.72, d * 2], 0xb57541)
    g.rod([x, h * 0.71, z - d], [x, h * 0.71, z + d], w, timber, w, 12)
    for (let j = -3; j <= 3; j++) {
      const Z = z + (j * d) / 3
      g.rod([x, h * 0.71, Z - 0.044], [x, h * 0.71, Z + 0.044], w + 0.05, j % 3 ? 0xd49d61 : c, w + 0.05, 12)
      for (const s of both) g.rod([x + s * w, 0, Z], [x + s * w, h * 0.73, Z], 0.058, timber)
    }
    g.box([x, h * 0.32, z + d], [w * 0.73, h * 0.64, 0.22], ink)
    g.box([x, h * 0.75, z + d], [1.52 * w, 0.17, 0.22], c)
    if (kind === 'hall' || kind === 'outpost')
      for (const s of both) g.box([x, h * 0.71 + w, z + s * d * 0.51], [w * 0.48, 0.18, r * 0.44], ink)
  })
}
export function greywolf(g: Batch) {
  g.ball([0, 0.72, 0], [0.35, 0.31, 0.79], 0x777777)
  g.ball([0, 1.08, 0.67], [0.29, 0.34, 0.36], 0x898781)
  g.ball([0, 0.99, 0.97], [0.19, 0.18, 0.3], linen)
  for (const s of both) {
    g.rod([s * 0.14, 1.29, 0.63], [s * 0.27, 1.68, 0.56], 0.13, ink, 0.01)
    g.ball([s * 0.17, 1.15, 0.93], [0.056, 0.058, 0.06], brass)
  }
  g.rod([0, 0.87, -0.59], [0, 1.11, -1.67], 0.21, 0x716966, 0.06)
}
export function trailGear(kind: Unit, rival: boolean, role: number) {
  return regimentKit(kind, rival, role, p, (g, c) => {
    if (kind === 'ram' || kind === 'catapult') {
      for (const s of both) g.rod([s * 0.42, 0.63, -0.82], [s * 0.42, 0.74, 0.87], 0.153, timber)
      return
    }
    g.box([0, 0.85, -0.16], [0.73, 0.27, 0.39], c)
    g.rod([0, 1.21, 0], [0, 1.31, 0], 0.26, c)
    if (kind === 'berserker' || kind === 'warden')
      for (const s of both) {
        g.rod([s * 0.18, 1.16, 0], [s * 0.5, 1.76, -0.22], 0.093, role === 4 ? brass : timber, 0.03)
        g.rod([s * 0.32, 1.36, -0.09], [s * 0.74, 1.62, -0.13], 0.066, linen, 0.016)
      }
  })
}
