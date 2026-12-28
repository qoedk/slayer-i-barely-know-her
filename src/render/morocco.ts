import { carriage, pivot, throwingBeam, recurve, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink } from './atelier'

const p = [0xce734a, 0x126773, 0xffcb37, 0x9a2966] as const
export function kasbah(kind: string, seed: number, rival = false) {
  return settlement('kasbah', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        g.box([lane, 0.106, 1.31], [1.358, 0.218, 1.757], p[0])
        for (let i = -2; i <= 2; i++)
          g.box([lane + i * 0.265, 0.226, 1.32], [0.25, 0.04, 1.64], i % 2 ? c : linen)
        for (const d of both) {
          g.rod([lane + 0.51 * d, 0.26, 1.87], [lane, 1.14, 1.34], 0.059, ink)
          g.rod([lane + 0.48 * d, 0.22, 0.71], [lane + 0.48 * d, 0.543, 0.71], 0.152, p[0], 0.218)
          g.rod([lane + 0.48 * d, 0.543, 0.71], [lane + 0.48 * d, 0.7, 0.71], 0.218, c, 0.084)
        }
      }

    const d = r * 0.84
    g.box([x, h * 0.44, z], [2 * d, 0.88 * h, 2 * d], p[0])
    g.box([x, h * 0.83, z], [d * 2.13, 0.14, d * 2.13], c)
    for (let j = -3; j <= 3; j++)
      for (const s of both) {
        const X = (d * j) / 3
        g.box([x + X, h * 0.72, z + d * s], [d * 0.33, h * 0.105, 0.1], j % 2 ? 0x1762af : linen)
        if (j % 2) g.box([x + X, h * 0.94, z + d * s], [0.25 * r, h * 0.16, 0.18 * r], p[0])
      }
    for (const s of both)
      for (const t of both) {
        g.box([x + s * d, h * 0.54, z + t * d], [0.37 * r, h * 1.08, 0.37 * r], p[0])
        g.box([x + s * d, h * 1.05, z + t * d], [0.45 * r, 0.16, 0.45 * r], c)
      }
    g.box([x, h * 0.23, z + d], [0.51 * r, 0.46 * h, 0.21], ink)
    g.ball([x, h * 0.44, z + d], [0.36 * r, h * 0.215, 0.125], ink)
    for (let j = -6; j <= 6; j++) {
      const a = (j * Math.PI) / 10
      g.box(
        [x + 0.4 * r * Math.sin(a), h * (0.44 + 0.25 * Math.cos(a)), z + d + 0.12],
        [0.125 * r, 0.12 * r, 0.1],
        j % 2 ? c : p[2],
        [0, 0, -a],
      )
    }
    if (kind === 'hall' || kind === 'sanctum')
      g.rod([x, h * 0.89, z], [x, h * 1.29, z], r * 0.85, c, 0.077, 4)
  })
}
export function sandCat(g: Batch) {
  g.ball([0, 0.66, 0], [0.38, 0.33, 0.74], 0xcb9049)
  g.ball([0, 0.92, 0.6], [0.42, 0.37, 0.45], 0xe9b560)
  for (const s of both) {
    g.rod([s * 0.22, 1.08, 0.66], [s * 0.52, 1.35, 0.61], 0.19, 0xc8894f, 0.03)
    g.ball([s * 0.18, 0.99, 0.99], [0.066, 0.068, 0.07], ink)
    g.ball([s * 0.077, 0.87, 1.03], [0.1, 0.07, 0.07], linen)
  }
  g.rope(
    [
      [0, 0.66, -0.5],
      [0.4, 0.91, -1],
      [0.5, 1.23, -1],
      [0.34, 1.2, -1],
    ],
    0.085,
    0xbb8142,
  )
}
export function caravanGear(kind: Unit, rival: boolean, role: number) {
  if (kind === 'seer' && role === 1) {
    // The healer carries mint and a stoppered bottle instead of the Tile Reader's disc.
    const g = new Batch(true)
    const cloth = rival ? p[3] : p[1]
    g.rod([0, 0.12, 0], [0, 0.81, 0], 0.392, linen, 0.229)
    g.rod([0, 1.28, 0], [0, 1.47, 0], 0.362, cloth, 0.246)
    g.rod([-0.38, 0.21, 0.17], [-0.38, 1.43, 0.17], 0.048, ink)
    g.rod([-0.38, 1.34, 0.17], [-0.38, 1.6, 0.17], 0.213, 0x86c64e, 0.106)
    g.rod([-0.38, 1.59, 0.17], [-0.38, 1.67, 0.17], 0.106, brass)
    for (const d of both) {
      g.rock([d * 0.15, 1.56, -0.084], [0.138, 0.312, 0.089], 0x659939, [0.42, 0, -d * 0.69])
    }
    return g.mesh()
  }
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1]
    const { g: base, arm } = carriage(0x653422, brass, team)
    throwingBeam(arm, ink, linen)
    arm.rod([0, 0.647, -0.92], [0, 0.94, -0.92], 0.127, p[0], 0.355, 10)
    arm.rod([0, 0.94, -0.92], [0, 1.158, -0.92], 0.355, p[0], 0.159, 10)
    arm.rod([0, 1.149, -0.92], [0, 1.227, -0.92], 0.173, team, 0.208)
    arm.rod([0, 1.222, -0.92], [0, 1.233, -0.92], 0.139, ink)
    for (const d of both) {
      for (let j = -1; j <= 1; j++)
        base.box([d * 0.534, 0.761, j * 0.193], [0.12, 0.389, 0.193], j ? team : linen)
      arm.rod([d * 0.279, 0.91, -0.92], [d * 0.366, 1.16, -0.92], 0.045, brass)
      arm.rod([d * 0.366, 1.16, -0.92], [d * 0.142, 1.16, -0.92], 0.045, brass)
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
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4
          g.rod(
            [-0.43, 1.71, 0.21],
            [-0.43 + 0.392 * Math.sin(a), 1.71 + 0.392 * Math.cos(a), 0.21],
            0.097,
            brass,
            0,
            4,
          )
        }
        g.rod([0, 0.21, 0], [0, 0.31, 0], 0.439, linen, 0.391)
      }
      if (!role && kind === 'archer') {
        recurve(g, ink, brass, 0.648, -0.42)
        quiver(g, c, linen, true)
        for (const d of both)
          g.box([0.19 * d, 1.07, -0.37], [0.137, 0.159, 0.64], linen, [0.32, -d * 0.437, 0])
      }

      if (kind === 'ram') {
        for (const s of both)
          for (let j = -1; j < 2; j++) g.box([s * 0.55, 0.56, j * 0.49], [0.14, 0.28, 0.44], j ? c : linen)
        return
      }
      g.ball([0, 1.35, 0], [0.31, 0.21, 0.31], c)
      g.rod([0, 1.27, 0], [0, 1.35, 0], 0.33, linen)
      g.box([-0.18, 0.79, -0.23], [0.59, 0.66, 0.16], c, [0, 0, 0.26])
      if (role === 4 || kind === 'berserker')
        for (const s of both) g.ball([s * 0.4, 0.88, 0], [0.23, 0.2, 0.24], brass)
    },
    !role,
    true,
  )
}
