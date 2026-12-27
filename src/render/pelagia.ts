import { TorusGeometry } from 'three'
import { Batch } from './craft'

const ink = 0x211c47,
  periwinkle = 0x7774ff,
  lemon = 0xffea65,
  pearl = 0xdcfaff,
  violet = 0x5135ae
const sides = [-1, 1]
export function pelagiaModel(
  kind: 'archer' | 'mage' | 'range' | 'catapult',
  rival = false,
  compact = false,
) {
  const g = new Batch(compact),
    silk = rival ? 0xe53b79 : periwinkle
  function orbit(x: number, y: number, z: number, r: number, c: number, tilt = 0, roll = 0) {
    g.add(
      new TorusGeometry(r, Math.min(0.056, r * 0.136), 4, compact ? 10 : 16),
      c,
      [x, y, z],
      [1, 1, 1],
      [tilt, 0, roll],
    )
  }
  function drop(x: number, y: number, z: number, r: number, h: number, c: number) {
    g.rod([x, y, z], [x, y - h, z], r, c, 0.006, 6)
    g.rock([x, y, z], [r, r * 0.75, r], c)
  }
  if (kind === 'range') {
    for (const s of sides) {
      for (const f of sides) {
        const x = s * 1.72,
          z = f * 1.42
        g.rod([x, 0.08, z], [x, 0.25, z], 0.234, ink, 0.19, 6)
        const h = f === 1 ? 0.79 : 2.33
        g.rod([x, 0.25, z], [x, h, z], 0.042, silk, 0.091, 5)
        drop(x, h, z, 0.198, 0.56, lemon)
      }
      g.box([s * 1.72, 0.26, 0], [0.105, 0.089, 2.88], silk)
    }
    for (let i = -1; i <= 1; i++) {
      const x = i * 1.11,
        y = i ? 1.14 : 1.75
      g.box([x, 0.16, 0.13], [0.789, 0.13, 2.85], ink)
      for (let j = 0; j < 4; j++)
        g.box([x, 0.234, j * 0.45], [0.59 - j * 0.1, 0.02, 0.061], j === 3 ? lemon : silk)
      for (let j = 0; j < 3; j++) orbit(x, y, -1 + j * 0.109, 0.49 - j * 0.146, [ink, silk, pearl][j]!)
      g.rock([x, y, -0.61], [0.118, 0.118, 0.12], lemon)
      drop(x, y - 0.56, -1, 0.123, 0.36, silk)
      orbit(x, 0.37, 1.31, 0.312, silk, 1.57)
    }
  } else if (kind === 'catapult') {
    for (const s of sides) {
      g.rod([s * 0.62, 0.58, -0.82], [s * 0.62, 0.58, 0.82], 0.177, ink, 0.12, 6)
      for (const f of sides) {
        drop(s * 0.62, 0.63, f * 0.72, 0.195, 0.51, silk)
        orbit(s * 0.62, 0.34, f * 0.72, 0.179, lemon, 1.57)
      }
      g.rod([s * 0.62, 0.54, 0.42], [s * 0.39, 1.18, -0.21], 0.12, silk, 0.074, 5)
      orbit(0, 1.33, -0.24, 0.704, s > 0 ? silk : ink, 0.73, s * 0.85)
    }
    orbit(0, 0.64, 0, 0.62, periwinkle, 1.57)
    orbit(0, 1.33, -0.24, 0.504, lemon, -0.3)
    g.rock([0, 1.33, -0.24], [0.346, 0.346, 0.346], pearl, undefined, true)
    for (let j = -1; j <= 1; j++) drop(j * 0.24, 0.73, 0.68, 0.119, j ? 0.27 : 0.49, lemon)
  } else {
    const frost = kind === 'mage'
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3
      const x = 0.26 * Math.sin(a),
        z = 0.26 * Math.cos(a)
      g.rope(
        [
          [x, 0.99, z],
          [x * 1.46, 0.56, z * 1.46],
          [x * 0.86 + 0.103, 0.25, z * 0.91],
        ],
        0.046,
        i % 2 ? silk : violet,
        5,
      )
      drop(x * 0.86 + 0.103, 0.25, z * 0.91, 0.06, 0.12, lemon)
    }
    g.ball([0, 1, 0], [0.357, 0.26, 0.357], ink)
    g.rod([0, 1.06, 0], [0, 1.36, 0], 0.462, silk, 0.246, 10)
    g.ball([0, 1.34, 0], [0.249, 0.108, 0.249], pearl)
    orbit(0, 1.06, 0, 0.445, frost ? pearl : lemon, 1.57)
    for (const i of [-1, 0, 1])
      g.rock([i * 0.147, 0.964, i ? 0.308 : 0.36], [0.048, i ? 0.062 : 0.092, 0.04], lemon)
    if (frost) {
      orbit(0, 1.68, 0, 0.456, silk, 1.57)
      for (let j = 0; j < 7; j++) {
        const a = (j * 2 * Math.PI) / 7
        drop(0.47 * Math.cos(a), 1.72, 0.47 * Math.sin(a), 0.082, j % 2 ? 0.227 : 0.41, pearl)
      }
      for (const s of sides) drop(s * 0.493, 0.846, 0, 0.133, 0.465, 0x71eaff)
    } else {
      for (const s of sides) {
        g.rod([-0.43, 0.78, 0.28], [-0.65, 0.78 + s * 0.642, 0.31], 0.052, ink, 0.08, 5)
        g.rod([-0.65, 0.78 + s * 0.642, 0.31], [-0.58, 0.78 + s * 0.788, 0.46], 0.083, lemon, 0.008, 5)
        g.rod([-0.65, 0.78 + s * 0.642, 0.31], [-0.62, 0.78, 0.19], 0.012, pearl, 0.012, 3)
      }
      orbit(-0.54, 0.78, 0.353, 0.197, lemon)
      g.rod([-0.54, 0.78, 0.19], [-0.54, 0.78, 0.853], 0.028, pearl)
      g.rod([-0.54, 0.78, 0.79], [-0.54, 0.78, 0.99], 0.095, silk, 0.005, 4)
    }
  }
  return g.mesh()
}
