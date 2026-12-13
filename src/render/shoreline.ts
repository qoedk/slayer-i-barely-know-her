import { Batch, dice, tint, type V } from './craft'
import { settings as cfg } from '../data/harbour'

export function coastline(b: Batch) {
  const r = dice(180)
  // A few sheltered crevices support clumps of thrift, with longer greenery
  // overhanging the ledge between the timber posts.
  for (const [x, z, count] of [
    [2.97, -0.42, 14],
    [4.09, -0.54, 8],
    [8.49, 0.12, 18],
    [10.61, -0.23, 9],
    [-2.56, -0.52, 6],
    [-6.23, 0.03, 10],
    [-9.26, -0.04, 8],
  ] as const) {
    for (let n = 0; n < count; n++) {
      const u = x + r(-0.42, 0.42),
        v = z + r(-0.25, 0.25)
      const size = r(0.13, 0.41),
        h = r(0.54, 0.79)
      b.rock([u, h, v], [size, size * 0.68, size], tint(n % 2 ? 0x718033 : 0x9b9e31, r(0.7, 1.12)), [
        0,
        r(0, 6),
        0.2,
      ])
      for (let j = 0; j < 3; j++) {
        const a = r(-1.3, 1.3)
        const p: V = [u + Math.sin(a) * 0.14, h + size * 0.74 + r(0.01, 0.19), v + 0.07]
        b.rod([u, h, v], p, 0.027, 0x69762f, 0.008, 4)
        if (n % 3) b.rock(p, [0.048, 0.052, 0.044], j % 2 ? 0xf9bd57 : 0xffe6aa)
      }
    }
    for (let n = 0; n < 6; n++) {
      const u = x + r(-0.32, 0.32),
        len = r(0.32, 0.68)
      for (let j = 0; j < 7; j++) {
        const t = j / 7
        b.rock(
          [u + 0.09 * Math.sin(6 * t + n), 0.78 - t * len, z + 0.21 + Math.sqrt(t) * 0.55],
          [0.09 - t * 0.045, 0.075, 0.09],
          tint(0x697834, r(0.54, 1.3)),
          [0, j, t],
        )
      }
    }
  }
  for (const [x, z] of [
    [-2.15, -3.18],
    [0.9, -2.63],
    [4.67, -2.74],
    [7.45, -2.56],
    [-7.23, -2.44],
    [-2.24, -2.73],
  ] as const) {
    for (let i = 0; i < 20; i++) {
      const u = x + r(-0.5, 0.5),
        v = z + r(-0.32, 0.15)
      const height = r(0.08, 0.51)
      const shade = tint(i % 3 ? 0x78628e : 0xc2a5bf, r(0.84, 1.24))
      b.rod([u, 0.65, v], [u, 1 + height, v + 0.11], 0.026, 0x586730, 0.012, 4)
      for (let j = 0; j < 4; j++)
        b.rock([u, 1 + height * (0.73 + j * 0.09), v + 0.11], [0.067 - j * 0.009, 0.077, 0.061], shade, [
          0,
          r(0, 6),
          0,
        ])
    }
  }
}
export function fishingRack(b: Batch) {
  const wood = 0x714225,
    twine = 0xd4aa6b
  const x = 8.84,
    z = -0.21,
    y = cfg.height
  for (const s of [-1, 1]) {
    const u = x + s * 0.76
    for (const a of [-1, 1])
      b.rod([u, y - 0.18, z + 0.38 * a], [u, y + 1.6, z - 0.06 * a], 0.055, wood, 0.047)
    for (let j = 0; j < 3; j++)
      b.rod([u - 0.088, y + 1.32 + 0.045 * j, z], [u + 0.088, y + 1.32 + 0.045 * j, z], 0.05, twine)
  }
  b.rod([x - 0.98, y + 1.38, z], [x + 0.98, y + 1.38, z], 0.055, wood)
  for (let j = 0; j < 6; j++) {
    const u = x + (j - 2.5) * 0.242
    const v = z + 0.05,
      level = y + 0.79 + 0.12 * Math.cos(j * 2.7)
    b.rod([u, y + 1.41, z], [u, level + 0.13, v], 0.012, twine)
    b.ball([u, level, v], [0.085, 0.242, 0.056], 0xa9b8ab, [0, -0.2, 0.03])
    for (const s of [-1, 1])
      b.ball([u + 0.036 * s, level + 0.245, v], [0.034, 0.093, 0.017], 0x526d6a, [0, 0, -0.53 * s])
    b.ball([u, level - 0.143, v + 0.047], [0.021, 0.021, 0.014], 0x20201f)
  }
}
