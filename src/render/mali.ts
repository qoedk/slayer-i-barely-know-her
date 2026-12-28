import { carriage, throwingBeam, pivot, recurve, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink } from './atelier'

const p = [0xc48652, 0x362a88, 0xeeb837, 0x9c2735] as const
export function banco(kind: string, seed: number, rival = false) {
  return settlement('banco', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        g.box([lane, 0.112, 1.36], [1.359, 0.224, 1.73], p[0])
        for (const d of both) {
          g.rod([lane + d * 0.44, 0.2, 1.9], [lane, 1.26, 1.31], 0.084, ink)
          g.box([lane + d * 0.565, 0.431, 1.32], [0.144, 0.499, 1.65], p[0])
          g.box([lane + d * 0.565, 0.697, 1.32], [0.153, 0.063, 1.65], linen)
        }
        for (let i = -1; i <= 1; i++)
          g.box([lane + 0.237 * i, 0.235, 1.99], [0.151, 0.034, 0.151], i ? c : brass, [0, 0.785, 0])
        g.rod([lane, 1.36, 1.55], [lane, 1.36, 1.62], 0.145, brass)
      }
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
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1],
      { g, arm } = carriage(0x653922, ink, team)
    throwingBeam(arm, ink, brass)
    for (let j = 0; j < 3; j++)
      arm.rod([0, 0.66 + j * 0.123, -0.92], [0, 0.77 + j * 0.123, -0.92], 0.346, brass, 0.346, 10)
    arm.rod([0, 1.018, -0.92], [0, 1.04, -0.92], 0.238, team)
    arm.box([0, 1.046, -0.92], [0.224, 0.032, 0.224], brass, [0, 0.785, 0])
    for (const d of both) {
      g.rod([d * 0.49, 1.29, 0], [d * 0.63, 1.29, 0], 0.261, brass, 0.203)
      g.rod([d * 0.63, 1.29, 0], [d * 0.68, 1.29, 0], 0.151, team, 0.092)
      for (let i = -1; i <= 1; i++)
        g.box([d * 0.49, 0.694, i * 0.237], [0.109, 0.302, 0.13], i ? team : brass, [0.71, 0, 0])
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
        for (const s of both) g.rod([s * 0.59, 0.58, 0], [s * 0.69, 0.58, 0], 0.28, brass)
        return
      }
      if (!role && kind === 'archer') {
        recurve(g, ink, brass, 0.723, 0.357)
        quiver(g, c, linen, true)
        g.box([0.29, 0.56, 0.27], [0.28, 0.337, 0.089], ink, [0, 0, -0.3])
        g.box([0.29, 0.56, 0.32], [0.212, 0.257, 0.034], linen, [0, 0, -0.3])
      } else if (!role && kind === 'mage') {
        g.rod([-0.43, 1.46, 0.21], [-0.43, 1.81, 0.21], 0.101, brass, 0.248)
        g.rod([-0.43, 1.81, 0.21], [-0.43, 2.185, 0.21], 0.204, ink, 0)
        for (const d of both) {
          g.box([d * 0.302, 0.73, -0.302], [0.211, 0.916, 0.084], linen, [0.2, 0, d * 0.28])
          g.box([d * 0.302, 0.73, -0.354], [0.073, 0.92, 0.032], ink, [0.2, 0, d * 0.28])
        }
      }
      g.rod([0, 0.29, 0], [0, 0.91, 0], 0.41, c, 0.31, 8)
      g.box([0, 0.61, 0.342], [0.115, 0.46, 0.033], brass)
      for (let i = 0; i < 3; i++)
        g.ball([0, 1.27 + 0.088 * i, 0], [0.316 - 0.02 * i, 0.115, 0.31], i === 1 ? brass : c)
      if (kind === 'berserker' || role === 4)
        for (const s of both) g.ball([s * 0.32, 0.96, 0], [0.26, 0.24, 0.31], brass)
    },
    !role,
    true,
  )
}
