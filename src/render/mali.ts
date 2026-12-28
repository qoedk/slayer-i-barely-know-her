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
  if (role === 1 && kind === 'seer') {
    // The healer carries a gourd and a woven sling. The Scribe keeps the full disc.
    const cloth = rival ? p[3] : p[1]
    const g = new Batch(true)
    g.rod([0, 0.12, 0], [0, 0.91, 0], 0.412, cloth, 0.233)
    g.box([0, 0.734, 0.296], [0.119, 0.836, 0.098], linen, [0, 0, 0.69])
    g.rod([0, 1.28, 0], [0, 1.44, 0], 0.402, linen, 0.246)
    g.rod([-0.415, 0.16, 0.24], [-0.415, 1.386, 0.24], 0.048, ink)
    g.ball([-0.415, 1.39, 0.24], [0.228, 0.241, 0.22], 0x94bb4b)
    g.rod([-0.415, 1.547, 0.24], [-0.415, 1.794, 0.24], 0.12, brass, 0.067)
    return g.mesh()
  }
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
  if (kind === 'ram') {
    // The Debt Collector hangs from two straps between the trestles.
    const g = new Batch(true),
      team = rival ? p[3] : p[1],
      wood = 0x874624
    g.rod([0, 0.813, -1.08], [0, 0.813, 1.423], 0.238, wood, 0.257, 8)
    for (const z of [-1.03, 1.151]) g.rod([0, 0.813, z], [0, 0.813, z + 0.13], 0.278, ink, 0.278, 8)
    for (const d of both) {
      g.box([d * 0.478, 0.438, 0], [0.19, 0.201, 2.013], wood)
      g.box([d * 0.574, 0.45, 0], [0.041, 0.09, 1.991], brass)
    }
    for (const z of [-0.625, 0.625]) {
      g.rod([-0.667, 0.335, z], [0.667, 0.335, z], 0.097, ink)
      g.rod([0, 0.813, z - 0.07], [0, 0.813, z + 0.07], 0.27, brass, 0.27, 8)
      for (const d of both) {
        g.box([d * 0.244, 1.06, z], [0.063, 0.511, 0.129], brass)
        g.rod([d * 0.57, 0.335, z], [d * 0.716, 0.335, z], 0.334, ink, 0.334, 10)
        g.rod([d * 0.716, 0.335, z], [d * 0.733, 0.335, z], 0.267, wood, 0.267, 10)
        for (let j = 0; j < 3; j++)
          g.box([d * 0.733, 0.335, z], [0.036, 0.066, 0.487], team, [(j * Math.PI) / 3, 0, 0])
        g.rod([d * 0.734, 0.335, z], [d * 0.812, 0.335, z], 0.105, brass, 0.078)
      }
    }
    return g.mesh()
  }
  return regimentKit(
    kind,
    rival,
    role,
    p,
    (g, c) => {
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
