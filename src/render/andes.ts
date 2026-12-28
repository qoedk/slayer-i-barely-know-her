import { carriage, throwingBeam, pivot } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink, timber } from './atelier'

const p = [0xb6a48b, 0xc83522, 0xffcb29, 0x126baa] as const
export function terraceHouse(kind: string, seed: number, rival = false) {
  return settlement('terraceHouse', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        for (let j = 0; j < 3; j++)
          g.box([lane, 0.095 + j * 0.178, 1.25 - j * 0.13], [1.35, 0.19, 2.1 - j * 0.36], j === 1 ? c : p[0])
        for (const d of both) {
          g.rod([lane + d * 0.44, 0.54, 1.68], [lane, 1.3, 1.3], 0.066, timber)
          g.rock([lane + d * 0.39, 0.309, 2.09], [0.163, 0.158, 0.146], ink)
        }
        g.rod([lane, 1.36, 1.55], [lane, 1.36, 1.61], 0.146, brass)
      }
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
  if (kind === 'seer' && role === 1) {
    // A broad wool hood and side tassels leave the gold disc to the Sun Reader.
    const g = new Batch(true)
    const cloth = rival ? p[3] : p[1]
    g.rod([0, 0.11, 0], [0, 0.99, 0], 0.38, linen, 0.236)
    g.rod([0, 1.24, 0], [0, 1.63, 0], 0.37, cloth, 0.106)
    g.ball([0, 1.67, 0], [0.119, 0.123, 0.122], linen)
    for (const d of both) {
      g.rod([d * 0.283, 1.29, 0], [d * 0.398, 0.88, 0], 0.039, brass, 0.101)
      g.box([d * 0.22, 0.942, 0], [0.45, 0.19, 0.48], cloth, [0, 0, -d * 0.42])
    }
    g.rod([-0.417, 0.28, 0.213], [-0.417, 1.33, 0.213], 0.052, timber)
    g.rock([-0.417, 1.427, 0.213], [0.18, 0.21, 0.138], 0x7dba4a)
    return g.mesh()
  }
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1],
      { g, arm } = carriage(timber, ink, team)
    throwingBeam(arm, timber, brass)
    arm.rock([0, 0.931, -0.92], [0.346, 0.314, 0.341], p[0])
    for (const d of both) {
      g.rod([d * 0.49, 1.29, 0], [d * 0.63, 1.29, 0], 0.246, brass, 0.19)
      for (let j = -1; j <= 1; j++) {
        g.box([d * 0.513, 0.69, j * 0.233], [0.072, j ? 0.34 : 0.53, 0.216], j ? team : brass)
        g.rock([d * 0.259, 0.606, j * 0.24], [0.146, 0.146, 0.119], p[0])
      }
      arm.rod([0, 0.37, -0.565], [d * 0.278, 0.955, -0.94], 0.043, linen)
    }
    return pivot(g, arm)
  }
  return regimentKit(
    kind,
    rival,
    role,
    p,
    (g, c) => {
      if (kind === 'ram') {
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
      if (!role && kind === 'mage') {
        for (let j = -1; j <= 1; j++) {
          g.ball([-0.43 + j * 0.218, 1.7, 0.212], [0.205, j ? 0.142 : 0.228, 0.188], j ? linen : 0x9fe5ff)
          g.rod(
            [-0.43 + j * 0.218, 1.59, 0.217],
            [-0.43 + j * 0.218, 1.31 + 0.084 * j, 0.217],
            0.019,
            0x50ccee,
            0.059,
          )
        }
      } else if (!role && kind === 'archer') {
        for (const d of both) {
          g.rod([-0.31, 0.81, 0.28 + d * 0.052], [-0.784, 1.523, 0.174 + d * 0.148], 0.031, linen)
          g.rod([-0.784, 1.523, 0.174 + d * 0.148], [-0.81, 1.638, 0.174], 0.054, timber)
        }
        g.rock([-0.799, 1.577, 0.174], [0.139, 0.145, 0.154], p[0])
        g.rock([0.343, 0.551, 0.097], [0.201, 0.24, 0.191], timber)
        for (let j = -1; j <= 1; j++) g.rock([0.338, 0.746, 0.079 + j * 0.106], [0.079, 0.083, 0.074], p[0])
        g.box([0, 0.792, 0.267], [0.091, 0.759, 0.044], ink, [0, 0, 0.673])
      } else if (kind === 'archer') {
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
    true,
  )
}
