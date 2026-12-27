import { carriage, pivot, throwingBeam, recurve, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink, timber } from './atelier'

const p = [0xf3f9ff, 0xb1143c, 0xefaf29, 0x423999] as const
export function kremlin(kind: string, seed: number, rival = false) {
  return settlement('kremlin', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        for (const d of both) {
          g.rod([lane + d * 0.48, 0.05, 1.76], [lane, 1.32, 1.29], 0.097, timber)
          g.box([lane + d * 0.321, 2.053, 1.35], [0.762, 0.15, 0.701], c, [0, 0, -d * 0.414])
          g.box([lane + d * 0.321, 2.139, 1.35], [0.769, 0.071, 0.73], p[0], [0, 0, -d * 0.414])
        }
        for (let j = -2; j <= 2; j++)
          g.box([lane, 0.092, 1.37 + j * 0.268], [1.32, 0.19, 0.246], j % 2 ? timber : 0xae724d)
        g.box([lane, 1.94, 1.36], [0.14, 0.55, 0.13], timber)
      }

    const dome = (X: number, Y: number, Z: number, R: number, col: number) => {
      g.rod([X, Y, Z], [X, Y + R * 0.61, Z], 0.65 * R, col, R, 12)
      g.rod([X, Y + R * 0.61, Z], [X, Y + R * 1.41, Z], R, col, R * 0.16, 12)
      g.rod([X, Y + R * 1.32, Z], [X, Y + R * 1.9, Z], 0.1 * R, brass, 0.03)
      g.ball([X, Y + R * 0.63, Z], [1.02 * R, 0.106 * R, 1.02 * R], p[0])
    }
    g.box([x, h * 0.36, z], [1.68 * r, h * 0.72, 1.68 * r], kind === 'house' ? timber : 0xc55c41)
    g.box([x, h * 0.74, z], [1.94 * r, 0.19, 1.94 * r], p[0])
    dome(x, h * 0.75, z, 0.64 * r, c)
    for (const s of both) {
      g.box([x + s * 0.52 * r, h * 0.41, z + 0.85 * r], [0.28, 0.45, 0.15], brass)
      if (kind === 'hall' || kind === 'sanctum') {
        g.rod([x + s * r, 0, z], [x + s * r, h * 0.66, z], 0.41 * r, p[0])
        dome(x + s * r, h * 0.66, z, r * 0.42, s > 0 ? 0x12785c : brass)
      }
    }
    g.box([x, h * 0.22, z + 0.87 * r], [r * 0.5, h * 0.44, 0.2], ink)
  })
}
export function iceLynx(g: Batch) {
  g.ball([0, 0.66, 0], [0.4, 0.32, 0.79], 0xba895f)
  g.ball([0, 1.02, 0.58], [0.39, 0.33, 0.41], 0xc4996f)
  for (const s of both) {
    g.rod([s * 0.19, 1.18, 0.56], [s * 0.27, 1.66, 0.52], 0.13, ink, 0.01)
    g.ball([s * 0.23, 0.99, 0.86], [0.17, 0.16, 0.18], linen)
    g.ball([s * 0.14, 1.14, 0.91], [0.069, 0.05, 0.06], ink)
  }
  g.ball([0, 0.8, -0.81], [0.14, 0.15, 0.22], ink)
}
export function streltsyGear(kind: Unit, rival: boolean, role: number) {
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1]
    const { g: base, arm } = carriage(timber, ink, team)
    throwingBeam(arm, timber, brass)
    arm.rod([0, 0.71, -0.92], [0, 1.125, -0.92], 0.335, brass, 0.163, 10)
    arm.rod([0, 0.718, -0.92], [0, 0.79, -0.92], 0.378, team, 0.354, 10)
    arm.rock([0, 1.142, -0.92], [0.123, 0.133, 0.123], brass)
    for (const d of both) {
      base.rod([d * 0.498, 0.997, 0], [d * 0.498, 1.57, 0], 0.111, team)
      base.rod([d * 0.498, 1.49, 0], [d * 0.498, 1.71, 0], 0.175, brass, 0.024)
      base.rod([d * 0.54, 1.29, 0], [d * 0.686, 1.29, 0], 0.16, linen, 0.094)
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
          g.rock([d * 0.38, 0.44, -0.144], [0.208, 0.327, 0.331], p[0], [0, 0, d * 0.5])
          g.rod([-0.43, 1.31, 0.21], [-0.43 + d * 0.298, 1.71, 0.21], 0.046, brass)
          g.rod([-0.43 + d * 0.298, 1.71, 0.21], [-0.43, 2.112, 0.21], 0.046, brass)
        }
      }
      if (!role && kind === 'archer') {
        recurve(g, p[0], brass, 0.721, 0.429)
        quiver(g, ink, c, true)
        g.box([0, 0.98, 0], [0.714, 0.129, 0.538], linen)
        g.box([-0.199, 0.721, -0.34], [0.17, 0.648, 0.076], linen, [0.2, 0, -0.413])
      }

      if (kind === 'ram') {
        g.box([0, 0.59, -0.34], [1.3, 0.24, 0.31], c)
        g.ball([0, 0.77, -0.34], [0.24, 0.33, 0.24], brass)
        return
      }
      g.rod([0, 1.24, 0], [0, 1.47, 0], 0.28, ink, 0.29)
      g.ball([0, 1.45, 0], [0.28, 0.15, 0.28], c)
      g.ball([0, 1.37, 0.28], [0.066, 0.07, 0.07], brass)
      for (const s of both) {
        g.box([s * 0.31, 0.82, 0], [0.23, 0.14, 0.42], brass)
        if (role === 4 || kind === 'berserker')
          g.rod([s * 0.22, 1.39, 0], [s * 0.34, 1.82, -0.26], 0.091, p[0], 0.02)
      }
    },
    !role,
    true,
  )
}
