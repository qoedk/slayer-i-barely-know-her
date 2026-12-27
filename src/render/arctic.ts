import { pivot, throwingBeam, recurve, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, brass, ink } from './atelier'

const p = [0xfafefe, 0x1c7194, 0x83edff, 0xa12b67] as const
export function snowhouse(kind: string, seed: number, rival = false) {
  return settlement('snowhouse', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        g.rock([lane, 0.09, 1.35], [0.77, 0.24, 1.02], p[0])
        for (const d of both) {
          const u = lane + d * 0.38
          g.box([u, 0.27, 1.31], [0.126, 0.14, 1.62], ink)
          g.rod([u, 0.27, 2.1], [u, 0.55, 2.29], 0.074, c)
          g.rod([u, 0.34, 1.72], [lane, 1.32, 1.29], 0.087, p[2])
        }
        g.box([lane, 0.38, 1.35], [0.96, 0.14, 1.08], c)
      }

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
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1]
    const base = new Batch(),
      arm = new Batch()
    for (const d of both) {
      const x = d * 0.488
      base.box([x, 0.11, 0], [0.159, 0.154, 2.18], ink)
      base.rod([x, 0.11, 1.04], [x, 0.43, 1.38], 0.093, ink)
      base.rod([x, 0.43, 1.38], [x, 0.51, 1.41], 0.095, p[2])
      base.box([x, 0.414, 0], [0.17, 0.179, 2], team)
      for (const z of both) {
        base.rod([x, 0.08, z * 0.78], [x, 0.44, z * 0.73], 0.067, p[0])
        base.rod([x, 0.38, z * 0.698], [x, 1.29, 0], 0.083, team)
        base.rod([x, 0.38, z * 0.698], [x, 0.5, z * 0.6], 0.103, p[2])
      }
    }
    for (let j = -3; j <= 3; j++)
      base.box([0, 0.374, j * 0.238], [0.97, 0.103, 0.207], j % 2 ? 0x674230 : p[0])
    base.rod([-0.64, 1.29, 0], [0.64, 1.29, 0], 0.128, p[2])
    throwingBeam(arm, ink, team)
    arm.rock([0, 0.926, -0.92], [0.32, 0.37, 0.31], p[2])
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
          g.rod([-0.43 + d * 0.27, 1.42, 0.21], [-0.43 - d * 0.27, 2, 0.21], 0.036, p[0])
          g.rod([-0.43 + d * 0.34, 1.71, 0.21], [-0.43, 1.71, 0.21], 0.045, p[2])
          g.rock([d * 0.34, 0.73, -0.22], [0.17, 0.36, 0.15], p[2], [0.24, 0, d * 0.28])
        }
      }
      if (!role && kind === 'archer') {
        recurve(g, p[2], ink, 0.685, -0.41)
        quiver(g, ink, p[0], true)
        g.rod([0, 0.75, 0], [0, 0.917, 0], 0.38, p[0], 0.329)
      }

      if (kind === 'ram') {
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
    },
    !role,
    true,
  )
}
