import { carriage, pivot, throwingBeam, recurve, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'
import { settlement, regimentKit, both, linen, brass, ink, timber } from './atelier'
const p = [0xfed79d, 0x027b91, brass, 0xa31f57] as const
export function turquoise(kind: string, seed: number, rival = false) {
  return settlement('turquoise', kind, seed, rival, p, (g, c) => (x, z, r, h) => {
    if (kind === 'range')
      for (const lane of [-1.37, 0, 1.37]) {
        g.box([lane, 0.09, 1.33], [1.343, 0.18, 1.9], p[0])
        g.box([lane, 0.19, 1.33], [1.21, 0.04, 1.77], c)
        for (const d of both) {
          g.rod([lane + 0.47 * d, 0.2, 1.79], [lane, 1.2, 1.28], 0.067, brass)
          g.box([lane, 0.221, 1.4 + d * 0.49], [0.44, 0.028, 0.44], linen, [0, 0.785, 0])
        }
        g.rod([lane, 1.36, 1.56], [lane, 1.36, 1.61], 0.128, brass)
      }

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
function satrapHelmet(g: Batch, c: number = p[1], plume = true) {
  g.rod([0, 1.16, 0], [0, 1.54, 0], 0.28, c, 0.086)
  g.ball([0, 1.32, 0.19], [0.11, 0.12, 0.08], brass)
  if (plume)
    g.rope(
      [
        [0, 1.46, 0],
        [0, 1.86, -0.11],
        [0, 1.73, -0.49],
      ],
      0.096,
      brass,
    )
}

export function satrapBearer(g: Batch) {
  g.box([0, 0.69, -0.21], [0.57, 0.72, 0.15], p[1])
  satrapHelmet(g)
}

export function satrapGear(kind: Unit, rival: boolean, role: number) {
  if (kind === 'catapult') {
    const team = rival ? p[3] : p[1]
    const { g: base, arm } = carriage(timber, ink, team)
    throwingBeam(arm, brass, team)
    arm.rock([0, 0.91, -0.92], [0.33, 0.33, 0.33], p[0])
    for (const d of both) {
      base.box([d * 0.49, 0.9, 0], [0.09, 0.73, 0.73], brass, [0.785, 0, 0])
      base.box([d * 0.547, 0.9, 0], [0.032, 0.61, 0.61], team, [0.785, 0, 0])
      for (const z of [-0.21, 0, 0.21])
        base.box([d * 0.572, 0.9, z], [0.04, 0.136, 0.136], linen, [0.785, 0, 0])
      arm.rod([0, 0.91, -0.92], [d * 0.328, 0.91, -0.92], 0.23, team, 0.139)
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
        g.rod([-0.43, 1.71, 0.12], [-0.43, 1.71, 0.32], 0.367, brass, 0.341, 8)
        g.rod([-0.43, 1.71, 0.32], [-0.43, 1.71, 0.36], 0.293, 0x68dffb, 0.264, 8)
        g.box([-0.43, 1.71, 0.365], [0.21, 0.029, 0.028], linen, [0, 0, 0.79])
        for (const d of both) g.box([d * 0.28, 0.77, -0.27], [0.18, 0.88, 0.114], brass, [0.26, 0, d * 0.28])
      }
      if (!role && kind === 'archer') {
        recurve(g, ink, brass, 0.636, 0.446)
        quiver(g, brass, c, true)
        g.rod([0, 1.45, 0], [0.26, 1.76, -0.28], 0.082, c, 0, 4)
      }

      if (kind === 'ram') {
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
      satrapHelmet(g, c, kind === 'guard' || kind === 'warden')
    },
    !role,
    true,
  )
}
