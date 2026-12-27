import { carriage, pivot, throwingBeam, recurve, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink, timber } from './atelier'

const p = [timber, 0x99381a, 0xe89b38, 0x6a296e] as const
export function bark(kind: string, seed: number, rival = false) {
  return settlement('bark', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        g.rock([lane, 0.09, 1.31], [0.731, 0.19, 0.91], 0x52632b)
        for (const d of both) {
          g.rod([lane + 0.51 * d, 0.07, 1.83], [lane, 0.98, 1.29], 0.092, timber)
          g.rock([lane + 0.42 * d, 0.27, 1.68], [0.29, 0.27, 0.39], 0x788332)
          g.rock([lane + 0.39 * d, 0.49, 1.79], [0.14, 0.135, 0.14], 0xd63c1f)
        }
        g.rod([lane, 1.36, 1.55], [lane, 1.36, 1.66], 0.155, 0xd63c1f)
      }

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
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1]
    const { g: base, arm } = carriage(timber, ink, team)
    throwingBeam(arm, timber, linen)
    for (let i = 0; i < 3; i++)
      arm.rod(
        [0, 0.66 + i * 0.15, -0.92],
        [0, 0.91 + i * 0.15, -0.92],
        0.346 - 0.044 * i,
        i === 1 ? timber : p[2],
        0.2 - 0.084 * i,
        7,
      )
    for (const d of both) {
      base.rod([d * 0.49, 0.53, -0.85], [d * 0.49, 0.58, 0.88], 0.113, linen)
      base.rod([d * 0.45, 0.68, 0.48], [d * 0.68, 1.64, 0.08], 0.092, timber, 0.031)
      for (let i = 0; i < 3; i++)
        base.rod(
          [d * 0.59, 1 + i * 0.192, 0.26],
          [d * 0.78, 1.23 + i * 0.192, 0.5 - i * 0.17],
          0.119,
          0x557733,
          0,
          5,
        )
    }
    return pivot(base, arm)
  }
  return regimentKit(
    kind,
    rival,
    role,
    p,
    (g, c) => {
      if (!role && kind === 'mage') {
        for (const d of both) {
          g.rod([-0.43, 1.36, 0.21], [-0.43 + d * 0.286, 1.73, 0.21], 0.046, timber)
          g.rod([-0.43 + d * 0.286, 1.73, 0.21], [-0.43 + d * 0.095, 2.01, 0.21], 0.055, linen, 0.016)
          g.rock([d * 0.38, 0.87, -0.2], [0.24, 0.148, 0.281], 0x9fe0d9)
        }
      }
      if (!role && kind === 'archer') {
        recurve(g, linen, ink, 0.768, 0.297)
        quiver(g, timber, 0x96c645, true)
        for (const d of both)
          g.rock([d * 0.16, 1.37, -0.11], [0.1, 0.234, 0.089], 0x7d9835, [0.41, 0, -d * 0.61])
      }

      if (kind === 'ram') {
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
    },
    !role,
    true,
  )
}
