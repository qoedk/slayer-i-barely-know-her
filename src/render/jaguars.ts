import { carriage, flanks, pivot, throwingBeam, quiver } from './workshop'
import type { Unit } from '../data/battle'
import { Batch } from './craft'

const ink = 0x251d30,
  coat = 0xe9952c,
  ivory = 0xffe6af,
  jade = 0x079a84,
  wood = 0x79402b
export function spotted(g: Batch) {
  g.ball([0, 0.79, 0], [0.4, 0.35, 0.84], coat)
  g.ball([0, 1, 0.77], [0.36, 0.33, 0.36], coat)
  g.ball([0, 0.88, 1.04], [0.27, 0.18, 0.18], ivory)
  g.ball([0, 0.96, 1.2], [0.092, 0.064, 0.05], ink)
  g.rope(
    [
      [0, 0.81, -0.61],
      [0, 0.52, -1.13],
      [0.3, 0.46, -1.44],
      [0.47, 0.72, -1.47],
    ],
    0.067,
    coat,
  )
  g.ball([0.47, 0.72, -1.47], [0.08, 0.11, 0.08], ink)
  for (const s of [-1, 1]) {
    g.ball([s * 0.245, 1.26, 0.68], [0.117, 0.124, 0.08], ink)
    g.ball([s * 0.161, 1.09, 1.054], [0.053, 0.06, 0.044], ink)
    for (let i = 0; i < 8; i++)
      g.ball(
        [s * (0.35 - 0.004 * (i - 4) ** 2), 0.73 + 0.16 * (i % 2), i * 0.15 - 0.54],
        [0.077, 0.067, 0.067],
        ink,
      )
    g.box([s * 0.4, 0.92, 0], [0.062, 0.38, 0.52], jade)
    g.box([s * 0.44, 0.83, 0], [0.04, 0.065, 0.51], ivory)
    g.rope(
      [
        [s * 0.22, 0.83, 1.11],
        [s * 0.38, 0.86, 0.54],
        [s * 0.2, 1.33, 0.16],
      ],
      0.021,
      wood,
    )
  }
}
export function jaguarGear(kind: Unit, rival: boolean, role: number, compact = false) {
  const g = new Batch(compact),
    cloth = rival ? 0xce303f : jade
  if (kind === 'catapult') {
    const { g: frame, arm } = carriage(wood, ink, cloth)
    throwingBeam(arm, coat, cloth)
    arm.rock([0, 0.915, -0.92], [0.329, 0.321, 0.337], ink)
    for (const side of flanks) {
      frame.box([side * 0.57, 0.735, 0.57], [0.166, 0.315, 0.741], coat)
      for (let j = 0; j < 4; j++) {
        frame.rod(
          [side * 0.53, 0.876, 0.31 + j * 0.17],
          [side * (0.8 + 0.085 * j), 1.221 - j * 0.054, 0.147 + j * 0.144],
          0.097,
          j % 2 ? cloth : ivory,
          0.015,
          4,
        )
        frame.box([side * 0.66, 0.742, 0.323 + j * 0.163], [0.034, 0.095, 0.089], ink, [0.785, 0, 0])
      }
      arm.rod([0, 0.315, -0.46], [side * 0.259, 0.865, -0.996], 0.027, ivory, 0.027, 4)
    }
    frame.box([0, 0.571, 0.9], [0.67, 0.311, 0.163], cloth)
    frame.box([0, 0.59, 1.005], [0.225, 0.225, 0.07], coat, [0, 0, 0.785])
    return pivot(frame, arm)
  }
  if (kind === 'ram') {
    for (const s of [-1, 1]) {
      g.box([s * 0.45, 0.45, 0], [0.22, 0.31, 1.85], wood)
      for (const z of [-0.61, 0.61]) g.rod([s * 0.45, 0.32, z], [s * 0.69, 0.32, z], 0.33, ink, 0.33, 12)
      for (let j = 0; j < 3; j++)
        g.box([s * (0.54 - 0.15 * j), 0.65 + j * 0.25, 0], [0.34, 0.3, 2], j % 2 ? cloth : coat)
    }
    g.box([0, 1.33, 0], [0.34, 0.16, 2], cloth)
    g.ball([0, 0.81, 1.18], [0.43, 0.37, 0.45], coat)
    for (const s of [-1, 1]) {
      g.ball([s * 0.25, 1.08, 1.12], [0.15, 0.16, 0.12], ink)
      g.ball([s * 0.15, 0.9, 1.58], [0.043, 0.051, 0.041], ink)
    }
    return g.mesh()
  }
  g.box([0, 0.73, -0.17], [0.57, 0.52, 0.11], cloth)
  g.rod([0, 1.08, 0], [0, 1.18, 0], 0.223, cloth, 0.218)
  if (kind === 'guard' || kind === 'berserker' || kind === 'warden') {
    if (kind === 'warden') {
      g.box([0.26, 0.64, 0.31], [0.59, 0.98, 0.14], cloth)
      for (const y of [0.22, 0.64, 1.06]) g.box([0.26, y, 0.4], [0.59, 0.07, 0.07], coat)
    } else {
      g.rod([0.29, 0.68, 0.21], [0.29, 0.68, 0.34], 0.34, coat, 0.34, 14)
      g.rod([0.29, 0.68, 0.34], [0.29, 0.68, 0.39], 0.27, cloth, 0.27, 14)
      for (let j = -2; j <= 2; j++) g.box([0.29 + j * 0.095, 0.36, 0.33], [0.069, 0.29, 0.04], ivory)
    }
    if (kind === 'berserker') {
      g.ball([0, 1.2, 0], [0.278, 0.22, 0.29], coat)
      for (const s of [-1, 1]) {
        g.ball([s * 0.194, 1.35, 0], [0.096, 0.11, 0.075], ink)
        for (let i = 0; i < 3; i++) g.ball([s * 0.24, 1.24, 0.12 * i - 0.12], [0.049, 0.045, 0.045], ink)
      }
    }
    g.box([-0.37, 0.96, 0.19], [0.15, 0.89, 0.12], ink, [0.16, 0, 0.19])
  } else if (kind === 'archer') {
    g.ball([0, 1.16, -0.11], [0.23, 0.15, 0.25], cloth)
    g.rod([0, 1.16, -0.2], [0, 1.5, -0.51], 0.122, coat, 0.015)
    if (!role) {
      quiver(g, wood, cloth, compact)
      g.rope(
        [
          [-0.145, 0.128, 0.145],
          [-0.275, 0.32, 0.479],
          [-0.47, 0.76, 0.484],
          [-0.67, 1.28, 0.457],
          [-0.83, 1.552, 0.152],
        ],
        0.046,
        coat,
        compact ? 5 : 9,
      )
      g.rod([-0.145, 0.128, 0.145], [-0.83, 1.552, 0.152], 0.013, ivory, 0.013, 3)
      g.rod([-0.47, 0.765, 0.15], [-0.47, 0.765, 0.903], 0.025, wood, 0.025, 4)
      g.rod([-0.47, 0.765, 0.879], [-0.47, 0.765, 1.045], 0.069, ink, 0.002, 4)
      for (const side of flanks)
        g.rock([side * 0.129, 1.356, -0.273], [0.074, 0.243, 0.101], cloth, [-0.6, 0, -side * 0.533])
    } else {
      g.rope(
        [
          [0.28, 0.19, 0.3],
          [0.54, 0.74, 0.58],
          [0.28, 1.36, 0.3],
        ],
        0.038,
        wood,
      )
      g.rod([0.28, 0.19, 0.3], [0.28, 1.36, 0.3], 0.012, ivory)
      for (let i = 0; i < 4; i++) g.rod([-0.19, 0.52, -0.21], [-0.26 - i * 0.065, 1.24, -0.26], 0.028, coat)
    }
  } else if (kind === 'scout') {
    g.rod([0, 1.14, 0], [0, 1.25, 0], 0.361, coat, 0.12)
  } else {
    g.rod([-0.34, 0.06, 0.24], [-0.34, 1.54, 0.24], 0.035, wood)
    if (kind === 'witch') for (const s of [-1, 1]) g.ball([s * 0.23, 1.16, 0], [0.13, 0.14, 0.12], ink)
    if (kind === 'wizard') g.rod([0, 1.13, 0], [0, 1.49, 0], 0.22, coat, 0.02, 5)
    if (kind === 'mage') {
      g.box([0, 1.24, 0], [0.59, 0.12, 0.43], cloth)
      for (const side of flanks) {
        for (let i = 0; i < 3; i++)
          g.rod(
            [side * 0.178, 1.18, -0.21],
            [side * (0.34 + 0.121 * i), 1.78 - 0.152 * i, -0.3],
            0.089,
            i === 1 ? ivory : 0x4bdede,
            0.009,
            5,
          )
        g.box([side * 0.312, 0.641, -0.146], [0.213, 0.68, 0.193], cloth, [0, 0, side * 0.37])
      }
      g.box([-0.34, 1.6, 0.341], [0.228, 0.228, 0.045], ivory, [0, 0, 0.785])
      g.rock([-0.34, 1.6, 0.382], [0.092, 0.127, 0.069], 0x40f9ff)
    }
    if (kind === 'warlock')
      for (const s of [-1, 1]) g.rod([s * 0.11, 1.09, 0], [s * 0.38, 1.41, -0.09], 0.107, ink, 0.012)
    if (role === 1) g.ball([0.29, 0.57, 0.29], [0.29, 0.24, 0.21], coat)
    else if (kind === 'witch') {
      g.rod([-0.34, 1.58, 0.22], [-0.34, 1.58, 0.31], 0.32, coat, 0.32, 16)
      g.rod([-0.34, 1.58, 0.31], [-0.34, 1.58, 0.34], 0.25, ink, 0.25, 16)
    } else if (kind === 'mage') g.box([-0.34, 1.6, 0.24], [0.39, 0.39, 0.17], cloth, [0, 0, 0.785])
    else if (kind === 'warlock')
      g.rope(
        [
          [-0.65, 1.83, 0.24],
          [-0.49, 1.54, 0.24],
          [-0.19, 1.54, 0.24],
          [-0.03, 1.83, 0.24],
        ],
        0.083,
        ink,
      )
    else if (kind === 'wizard')
      for (const s of [-1, 1]) g.rod([-0.34, 1.41, 0.24], [-0.34 + s * 0.24, 1.95, 0.24], 0.095, coat, 0.01)
    else
      for (let j = -2; j <= 2; j++)
        g.rod([0, 1.1, 0], [j * 0.18, 1.84 - j * j * 0.091, -0.26], 0.089, j % 2 ? cloth : coat, 0.018)
  }
  if (role === 3) {
    g.rod([0, 0.58, -0.26], [0, 1.91, -0.26], 0.042, wood)
    g.box([0.23, 1.72, -0.26], [0.46, 0.32, 0.045], cloth)
  }
  if (role === 2) g.box([0, 0.55, -0.29], [0.61, 0.68, 0.13], coat)
  if (role === 4)
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++)
        g.rod(
          [0, 0.76, -0.23],
          [s * (1 - i * 0.11), 1.75 - i * 0.21, -0.41],
          0.148,
          i % 2 ? coat : cloth,
          0.015,
        )
  return g.mesh()
}
