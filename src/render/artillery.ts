import { TorusGeometry } from 'three'
import { Batch } from './craft'

const iron = 0x293345,
  oak = 0xa5522b,
  gold = 0xf5b94c,
  flax = 0xffe2a8,
  sides = [-1, 1]
const rim = new TorusGeometry(0.326, 0.047, 4, 12)
const bearing = new TorusGeometry(0.17, 0.032, 4, 10)

// Keep the axle at the local origin of the moving piece. Only the arm and
// its cup pivot so the wheels and footings stay planted during the throw.
export function artillery(egypt: boolean, rival: boolean) {
  const g = new Batch(),
    arm = new Batch()
  const team = rival ? 0xba3540 : egypt ? 0x147da0 : 0x14847e,
    trim = egypt ? gold : iron
  for (const s of sides) {
    const x = s * 0.42
    g.box([x, 0.48, 0], [0.17, 0.23, 2.02], egypt ? team : oak)
    g.box([x, 0.607, 0], [0.18, 0.039, 2.03], egypt ? gold : 0xe79548)
    for (const f of sides) {
      const z = f * 0.67
      if (s > 0) g.rod([-0.76, 0.36, z], [0.76, 0.36, z], 0.081, iron)
      g.add(rim, trim, [s * 0.646, 0.37, z], [1, 1, 1], [0, Math.PI / 2, 0])
      for (let j = 0; j < (egypt ? 4 : 3); j++)
        g.box([s * 0.646, 0.37, z], [0.071, 0.63, 0.057], egypt ? oak : 0xd98b47, [
          (j * Math.PI) / (egypt ? 4 : 3),
          0,
          0,
        ])
      g.rod([s * 0.58, 0.37, z], [s * 0.76, 0.37, z], 0.112, trim, 0.085)
      g.rod([s * 0.76, 0.37, z], [s * 0.8, 0.37, z], 0.06, gold)
      g.box([x, 0.51, f * 0.9], [0.202, 0.27, 0.12], trim)
      g.box([x, 0.96, f * 0.346], [0.139, 1.19, 0.157], egypt ? 0x20647d : oak, [-f * 0.655, 0, 0])
      g.box([x, 0.66, f * 0.58], [0.173, 0.14, 0.181], trim, [-f * 0.655, 0, 0])
    }
    g.rod([s * 0.29, 1.4, 0], [s * 0.56, 1.4, 0], 0.198, trim, 0.165, 10)
    g.add(bearing, gold, [s * 0.558, 1.4, 0], [1, 1, 1], [0, Math.PI / 2, 0])
    g.rod([s * 0.53, 1.4, 0], [s * 0.627, 1.4, 0], 0.092, team, 0.092, 6)
    if (egypt) {
      // Swept falcon wings over the two outriggers.
      for (let j = 0; j < 5; j++)
        g.box(
          [s * (0.56 + j * 0.123), 1.36 - j * 0.022, -0.09 - j * 0.086],
          [0.126, 0.078, 0.94 - j * 0.098],
          j % 2 ? gold : 0x21a8ac,
          [0.36, 0, 0],
        )
    } else {
      g.rod([x, 0.58, 0.9], [x, 0.97, 1.07], 0.112, oak, 0.075, 5)
      g.rod([x, 0.96, 1.07], [x, 1.13, 0.97], 0.08, flax, 0.012, 5)
    }
  }
  for (let i = -3; i <= 3; i++) g.box([0, 0.44, i * 0.245], [0.81, 0.1, 0.213], i % 2 ? 0x713421 : 0x924822)
  g.rod([-0.5, 1.4, 0], [0.5, 1.4, 0], 0.082, iron)
  g.rod([-0.36, 0.72, -0.78], [0.36, 0.72, -0.78], 0.113, iron)
  for (let j = -3; j <= 3; j++)
    g.rod([j * 0.067 - 0.03, 0.72, -0.78], [j * 0.067 + 0.03, 0.72, -0.78], 0.117, flax)
  if (egypt) {
    g.add(bearing, gold, [0, 0.875, 0.914])
    g.rod([0, 0.875, 0.87], [0, 0.875, 0.958], 0.126, 0xe15221)
  }
  g.box([0, 0.56, 0.926], [0.62, 0.26, 0.092], team)
  g.box([0, 0.56, 0.986], [0.155, 0.155, 0.05], gold, [0, 0, 0.785])
  arm.box([0, 0.148, -0.224], [0.16, 0.155, 1.84], egypt ? gold : 0xc87839, [0.58, 0, 0])
  for (const z of [-0.79, -0.67, 0.37]) arm.box([0, -z * 0.655, z], [0.189, 0.19, 0.09], trim, [0.58, 0, 0])
  arm.rod([0, 0.52, -0.934], [0, 0.66, -0.934], 0.157, trim, 0.35, 10)
  arm.rod([0, 0.65, -0.934], [0, 0.71, -0.934], 0.35, gold, 0.35, 10)
  if (egypt) arm.rock([0, 0.86, -0.934], [0.276, 0.276, 0.276], 0xca5c2a, undefined, true)
  else
    for (const s of sides)
      arm.rod([0, 1, -0.934], [0, 1 + s * 0.41, -0.934], 0.27, s === 1 ? 0x82fff0 : 0x18adbc, 0.012, 5)
  const base = g.mesh(),
    lever = arm.mesh()
  lever.name = 'throwing-arm'
  lever.position.y = 1.4
  base.add(lever)
  return base
}

// Equipment stays in the existing clothing batch, including the crowd rig.
export function bowKit(g: Batch, egypt: boolean, compact: boolean, team: number) {
  // Cant the upper limb outwards so the bow reads above a crowded shoulder.
  const tip = egypt ? -0.85 : -0.69
  const height = egypt ? 1.42 : 1.58
  const grip = egypt ? -0.43 : -0.34
  g.rope(
    [
      [-0.14, 0.12, 0.17],
      [-0.24, 0.32, 0.48],
      [grip, 0.74, 0.56],
      [tip + 0.12, 1.26, egypt ? 0.57 : 0.46],
      [tip, height, 0.19],
    ],
    0.043,
    egypt ? clayRed : gold,
    compact ? 5 : 8,
  )
  g.rod([-0.14, 0.12, 0.17], [tip, height, 0.19], 0.012, flax, 0.012, 3)
  g.rod([grip, 0.74, 0.18], [grip, 0.74, 0.878], 0.023, flax, 0.023, 4)
  g.rod([grip, 0.74, 0.846], [grip, 0.74, 1.014], 0.074, iron, 0.003, 4)
  const leather = egypt ? 0x873822 : 0x583323
  g.rod([0.11, 0.48, -0.24], [0.31, 1.11, -0.31], 0.101, leather, 0.147, 7)
  g.rod([0.29, 1.027, -0.305], [0.31, 1.11, -0.31], 0.155, gold, 0.155, 7)
  g.box([0, 0.69, 0.23], [0.087, 0.674, 0.055], leather, [0, 0, -0.7])
  g.box([0.01, 0.71, 0.265], [0.104, 0.104, 0.04], gold, [0, 0, 0.785])
  for (const s of sides) {
    g.box([s * 0.295, 0.72, 0], [0.174, 0.105, 0.36], team, [0, 0, s * 0.26])
    if (!compact) g.box([s * 0.295, 0.69, 0], [0.183, 0.038, 0.374], gold, [0, 0, s * 0.26])
  }
  if (egypt) {
    g.box([-0.43, 0.74, 0.56], [0.085, 0.21, 0.08], gold)
    g.rod([0, 1.14, -0.11], [0, 1.47, -0.25], 0.104, team, 0.038, 6)
    g.rock([0.02, 1.46, -0.27], [0.064, 0.231, 0.085], clayRed, [0.56, 0, -0.19])
  } else {
    g.rod([0, 1.07, -0.04], [0, 1.15, -0.04], 0.264, leather, 0.26, 9)
    g.rock([-0.16, 1.34, -0.16], [0.056, 0.25, 0.088], flax, [-0.56, 0, 0.44])
  }
}
const clayRed = 0xd94e27
export function focus(g: Batch, egypt: boolean, team: number) {
  const x = -0.521
  g.rod([x, 0.09, 0.23], [x, 1.45, 0.23], 0.038, egypt ? gold : oak, 0.051, 6)
  for (const y of [0.23, 0.7, 1.28]) g.rod([x, y, 0.23], [x, y + 0.084, 0.23], 0.061, gold, 0.061, 6)
  if (egypt) {
    g.add(bearing, gold, [x, 1.593, 0.23])
    g.rock([x, 1.593, 0.23], [0.11, 0.11, 0.11], 0x40f6ff)
    for (let j = -2; j <= 2; j++)
      g.rock([j * 0.101, 1.355, -0.12], [0.099, 0.28, 0.112], j % 2 ? gold : team, [0.12, 0, -j * 0.3])
  } else {
    for (const s of sides) {
      g.rod([x, 1.31, 0.23], [x + s * 0.15, 1.66, 0.23], 0.072, iron, 0.018, 5)
      g.rod([x, 1.625, 0.23], [x, 1.625 + s * 0.24, 0.23], 0.119, 0x89ffff, 0.004, 4)
      g.rock([s * 0.262, 0.864, 0.032], [0.207, 0.112, 0.29], flax)
      g.box([s * 0.202, 0.518, -0.306], [0.158, 0.77, 0.081], team, [0.14, 0, s * 0.18])
    }
  }
}
