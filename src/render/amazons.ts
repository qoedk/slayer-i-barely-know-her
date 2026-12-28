import { carriage, pivot, throwingBeam, recurve, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink } from './atelier'

const p = [0x994826, 0x97102e, 0xf3b24c, 0x472daa] as const
export function arenaFort(kind: string, seed: number, rival = false) {
  return settlement('arenaFort', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        g.box([lane, 0.064, 1.35], [1.368, 0.131, 1.78], 0xcf904e)
        for (const d of both) {
          g.rod([lane + 0.48 * d, 0.117, 1.03], [lane, 1.16, 1.33], 0.069, ink)
          g.box([lane + d * 0.589, 0.417, 2.1], [0.101, 0.782, 0.116], p[0])
          g.box([lane, 0.381, 2.1], [1.23, 0.113, 0.103], c)
          g.box([lane, 0.619, 2.1], [1.23, 0.089, 0.092], linen)
        }
        g.rod([lane, 1.36, 1.55], [lane, 1.36, 1.66], 0.155, brass)
      }

    const ring = kind === 'hall' || kind === 'outpost' || kind === 'barracks'
    g.rod([x, 0, z], [x, h * 0.34, z], r, p[0], r * 1.04, 12)
    if (!ring) g.rod([x, h * 0.34, z], [x, h * 0.81, z], 0.81 * r, c, r * 0.87, 12)
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * i) / 6,
        X = x + 0.93 * r * Math.sin(a),
        Z = z + 0.93 * r * Math.cos(a)
      g.rod([X, h * 0.31, Z], [X, h * 0.85, Z], 0.1 * r, p[0], 0.115 * r)
      g.box([X, h * 0.83, Z], [0.55 * r, 0.21 * h, 0.29 * r], c, [0, a, 0])
      g.box([X, h * 0.95, Z], [0.54 * r, 0.067 * h, 0.29 * r], brass, [0, a, 0])
      if (i % 3 === 0) g.box([X, h * 1.08, Z], [0.29 * r, 0.27 * h, 0.23 * r], p[0])
    }
    if (!ring) g.rod([x, h * 0.84, z], [x, h * 1.31, z], r, 0xad6d32, 0.25 * r, 12)
    g.box([x, h * 0.23, z + r], [r * 0.53, h * 0.49, 0.14], ink)
    if (kind === 'hall' || kind === 'sanctum')
      for (const s of both) {
        const X = x + r * 0.73 * s
        g.rod([X, 0, z + r], [X, h * 0.91, z + r], r * 0.18, brass, r * 0.12)
        g.ball([X, h * 0.94, z + r], [0.16 * r, 0.17 * r, 0.16 * r], brass)
        for (const k of both)
          g.rod([X, h * 0.83, z + r], [X + k * r * 0.45, h * 1.2, z + r], 0.12 * r, brass, 0.012)
      }
  })
}
export function lioness(g: Batch) {
  g.ball([0, 0.71, 0], [0.41, 0.4, 0.92], 0xc4822d)
  g.ball([0, 1.02, 0.73], [0.41, 0.41, 0.42], 0xe9a64c)
  for (const s of both) {
    g.ball([s * 0.26, 1.31, 0.66], [0.12, 0.15, 0.11], 0xc4822d)
    g.ball([s * 0.21, 1.1, 1.05], [0.061, 0.05, 0.06], ink)
    g.ball([s * 0.1, 0.93, 1.13], [0.13, 0.14, 0.12], linen)
  }
  g.rope(
    [
      [0, 0.87, -0.71],
      [0.26, 0.59, -1.23],
      [0.21, 1.08, -1.64],
    ],
    0.073,
    0xc4822d,
  )
  g.ball([0.21, 1.08, -1.64], [0.1, 0.14, 0.14], ink)
}
export function hippodromeGear(kind: Unit, rival: boolean, role: number) {
  if (kind === 'seer' && role === 1) {
    // At riding distance the white veil and olive bough distinguish a healer from the Eagle Reader.
    const g = new Batch(true)
    const cloth = rival ? p[3] : p[1]
    g.rod([0, 0.18, 0], [0, 0.84, 0], 0.405, cloth, 0.24)
    g.rod([0, 1.27, 0], [0, 1.49, 0], 0.36, linen, 0.193)
    g.box([0, 1.12, -0.317], [0.42, 0.68, 0.09], linen, [0.28, 0, 0])
    g.rod([-0.42, 0.24, 0.19], [-0.38, 1.6, 0.19], 0.044, p[0])
    for (const d of both) {
      g.rock([-0.38 + d * 0.145, 1.517, 0.19], [0.127, 0.274, 0.064], 0x86ab48, [0, 0, -d * 0.716])
      g.rock([d * 0.263, 1.32, 0.162], [0.107, 0.204, 0.09], brass, [0, 0, -d * 0.63])
    }
    return g.mesh()
  }
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1]
    const { g: base, arm } = carriage(p[0], ink, team)
    throwingBeam(arm, p[0], brass)
    arm.rod([0, 0.66, -0.92], [0, 0.824, -0.92], 0.455, brass, 0.483, 12)
    arm.rod([0, 0.824, -0.92], [0, 0.876, -0.92], 0.369, team, 0.354, 12)
    arm.rock([0, 0.86, -0.92], [0.198, 0.099, 0.198], brass)
    for (const d of both) {
      base.rod([d * 0.49, 0.57, 0.6], [d * 0.63, 1.54, 0.41], 0.117, brass, 0.016)
      for (let j = 0; j < 3; j++)
        base.rod(
          [d * 0.51, 0.8 + j * 0.14, 0],
          [d * 0.71, 1.062 + j * 0.173, -0.55 + j * 0.093],
          0.123,
          j === 1 ? team : brass,
          0.018,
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
          g.rod([-0.43, 1.43, 0.21], [-0.43 + d * 0.276, 1.846, 0.21], 0.12, 0xff6829, 0.01)
          g.rod([d * 0.25, 0.73, -0.193], [d * 0.62, 1.38, -0.48], 0.158, 0xff9f22, 0.014)
        }
        g.rod([-0.43, 1.71, 0.21], [-0.361, 2.13, 0.21], 0.144, brass, 0)
      }
      if (!role && kind === 'archer') {
        recurve(g, p[0], brass, 0.39, 0.61)
        quiver(g, ink, linen, true)
        g.rod([-0.26, 0.76, 0.19], [-0.296, 0.814, 0.428], 0.102, brass, 0.074)
      }

      if (kind === 'ram') {
        for (const s of both) g.rod([s * 0.51, 0.51, 0.51], [s * 0.89, 1.22, 0.16], 0.19, brass, 0.01)
        return
      }
      g.rod([0, 0.33, 0], [0, 0.66, 0], 0.37, c, 0.19, 10)
      g.ball([0, 0.75, 0.03], [0.32, 0.24, 0.25], 0xc88244)
      g.ball([0, 1.29, 0], [0.28, 0.19, 0.3], brass)
      for (let i = 0; i < 6; i++) g.ball([0, 1.4 - i * 0.106, -0.25 - 0.084 * i], [0.13, 0.16, 0.13], ink)
      g.rod([0, 1.39, 0], [0, kind === 'berserker' || role === 4 ? 1.99 : 1.67, -0.29], 0.15, c, 0.04)
    },
    !role,
    true,
  )
}
