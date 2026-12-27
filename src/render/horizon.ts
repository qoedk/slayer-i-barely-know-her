import { airfield } from './airfields'
import { nileCourt } from './nile'
import * as T from 'three'
import { Batch, dice, glow, type V } from './craft'
const stone = 0xe6bf83,
  cream = 0xffe6ae,
  lapis = 0x1a5268,
  brass = 0xeeb452,
  red = 0xad5038
export function monument() {
  const root = new T.Group(),
    g = new Batch()
  for (let j = 0; j < 4; j++)
    g.box([0, 0.12 + j * 0.23, 0], [3.3 - j * 0.51, 0.24, 3.3 - j * 0.51], j === 2 ? lapis : stone)
  g.rod([0, 0.91, 0], [0, 5.25, 0], 0.85, cream, 0.46, 4)
  for (let j = 0; j < 4; j++) {
    const a = Math.PI * (0.25 + j * 0.5)
    for (let n = 0; n < 9; n++) {
      const r = 0.596 - n * 0.027
      g.box(
        [r * Math.sin(a), 1.25 + n * 0.43, r * Math.cos(a)],
        [n % 2 ? 0.13 : 0.24, 0.15, 0.043],
        n % 3 ? lapis : brass,
        [0, a, 0.18 * n],
      )
    }
  }
  g.rod([0, 5.25, 0], [0, 5.97, 0], 0.48, brass, 0.01, 4)
  root.add(g.mesh())
  const cap = glow(0, 5.58, 0, 1.8, 0xffdc79)
  cap.name = 'radiance'
  root.add(cap)
  return root
}
export function courtyard(kind: string, seed: number, rival = false) {
  if (kind === 'hangar') return airfield('courtyard', rival)
  if (kind === 'obelisk') return monument()
  if (kind !== 'hall' && kind !== 'house' && kind !== 'annex') return nileCourt(kind)
  const root = new T.Group(),
    g = new Batch(),
    r = dice(seed)
  root.name = 'nile-' + kind
  const palace = kind !== 'house',
    height = palace ? 2.45 : 1.55
  const band = seed % 2 ? lapis : red
  for (let j = 0; j < 3; j++)
    g.box([0, 0.07 + 0.14 * j, 0], [3.84 - 0.18 * j, 0.15, 3.64 - j * 0.14], j === 0 ? 0xab7750 : stone)
  g.box([0, height * 0.5 + 0.22, -0.31], [3.15, height, 2.38], stone)
  for (let i = 0; i < 4; i++)
    g.box(
      [0, height + 0.16 + i * 0.106, -0.31],
      [3.31 + i * 0.053, 0.114, 2.54 + i * 0.05],
      [cream, band, brass, cream][i]!,
    )
  g.box([0, 1, 0.91], [0.95, 1.62, 0.1], 0x453031)
  for (const side of [-1, 1]) {
    const x = side * 1.12,
      h = height + (palace ? 1.13 : 0.4)
    if (kind === 'annex') {
      for (const z of [1.32, 0.64]) {
        g.rod([x, 0.38, z], [x, 2.9, z], 0.23, cream, 0.17, 12)
        g.rod([x, 2.42, z], [x, 2.87, z], 0.19, lapis, 0.42, 12)
        g.rod([x, 2.8, z], [x, 2.92, z], 0.39, brass, 0.39, 12)
      }
    } else if (palace) {
      for (let j = 0; j < 10; j++)
        g.box(
          [x, 0.44 + ((j + 0.5) * h) / 10, 1.01],
          [1.14 - 0.03 * j, h / 10 + 0.01, 0.97 - 0.017 * j],
          j === 8 ? lapis : j === 9 ? brass : j % 3 ? cream : stone,
        )
      g.box([x, h + 0.44, 1], [1.08, 0.14, 1.03], cream)
      for (let n = 0; n < 6; n++)
        g.box(
          [x, 0.92 + n * 0.29, 1.52 - n * 0.009],
          [0.16, 0.16, 0.052],
          n % 2 ? brass : band,
          [0, 0, 0.785],
        )
    } else {
      g.rod([x, 0.35, 1.37], [x, 1.95, 1.37], 0.152, cream, 0.12, 12)
      for (const y of [0.48, 1.66, 1.84]) g.rod([x, y, 1.37], [x, y + 0.11, 1.37], 0.195, band, 0.2, 12)
      for (let i = 0; i < 6; i++)
        g.box([side * (0.14 + i * 0.23), 1.98, 1.19], [0.24, 0.06, 0.98], i % 2 ? cream : band, [0.22, 0, 0])
    }
    for (let i = 0; i < 3; i++) g.box([side * 1.589, 1.3, -1 + i * 0.7], [0.06, 0.54, 0.27], lapis)
    g.ball([side * 0.7, 0.56, 1.55], [0.16, 0.24, 0.14], red)
  }
  if (palace) {
    g.box([0, 2.34, 1.04], [1.74, 0.44, 0.67], lapis)
    g.ball([0, 2.42, 1.41], [0.36, 0.36, 0.078], brass)
    for (let j = 0; j < 9; j++) g.box([(j - 4) * 0.3, height + 0.65, -1.46], [0.18, 0.37, 0.31], cream)
  } else {
    for (let i = 0; i < 4; i++) g.ball([r(-1, 1), height + 0.69, r(-1, 0.43)], [0.18, 0.22, 0.18], red)
  }
  if (palace) {
    if (kind === 'annex') {
      g.box([0, 3, 1], [3.56, 0.31, 1.52], cream)
      for (let j = 0; j < 8; j++)
        g.box(
          [0, 3.32 + j * 0.26, 0],
          [3.36 - j * 0.407, 0.28, 3.36 - j * 0.407],
          j === 7 ? brass : j === 1 ? lapis : stone,
        )
      for (const s of [-1, 1]) {
        g.rod([s * 1.13, 3.14, 1], [s * 1.13, 5.25, 1], 0.047, brass)
        g.box([s * 0.81, 4.92, 1], [0.68, 0.54, 0.06], red)
      }
    }
    for (let i = 0; i < 3; i++) {
      if (kind === 'hall')
        g.box([0, 3.35 + i * 0.32, -0.53], [2.67 - i * 0.52, 0.32, 1.58 - i * 0.31], i === 1 ? lapis : stone)
      g.box([0, 0.17 + i * 0.12, 1.86 - i * 0.23], [1.77, 0.16, 0.51], cream)
    }
    if (kind === 'hall') g.ball([0, 4.52, -0.51], [0.53, 0.53, 0.18], brass)
    for (const s of [-1, 1]) {
      if (kind === 'annex') continue
      g.box([s * 1.12, 3.1, 1.51], [0.49, 1.05, 0.055], lapis)
      g.ball([s * 1.12, 3.18, 1.58], [0.18, 0.18, 0.05], brass)
      g.box([s * 1.15, 0.42, 1.74], [0.81, 0.16, 0.39], 0x389da7)
    }
  } else {
    for (const x of [-1.47, -0.96]) g.rod([x, 0.23, 1.81], [x, 2.38, 0.69], 0.04, 0x895530)
    for (let i = 0; i < 7; i++)
      g.rod(
        [-1.47, 0.36 + i * 0.3, 1.73 - i * 0.156],
        [-0.96, 0.36 + i * 0.3, 1.73 - i * 0.156],
        0.03,
        0x895530,
      )
  }
  root.add(g.mesh())
  root.userData.smoke = []
  if (kind === 'hall') root.scale.setScalar(1.47)
  return root
}
export function palms() {
  const g = new Batch(),
    rand = dice(115)
  for (let i = 0; i < 68; i++) {
    const x = rand(-15, 14),
      z = i < 48 ? rand(-19, -11) : rand(-11, -5),
      h = rand(3, 6)
    if (z > -11 && x > -12 && x < 11) continue
    for (let n = 0; n < 10; n++)
      g.rod(
        [x + 0.04 * n, 0.63 + (h * n) / 10, z],
        [x + 0.04 * (n + 1), 0.64 + (h * (n + 1)) / 10, z],
        0.17,
        n % 2 ? 0xa47648 : 0x976438,
        0.145,
        7,
      )
    const tip: V = [x + 0.4, 0.63 + h, z]
    for (let j = 0; j < 10; j++) {
      const angle = j * 2.4 + i,
        L = rand(1.1, 2.25)
      const leaf = (f: number): V => [
        tip[0] + L * Math.cos(angle) * f,
        tip[1] + Math.sin(f * Math.PI) * 0.52 + f * (j * 0.09 - 0.57),
        z + L * Math.sin(angle) * f,
      ]
      for (let n = 0; n < 5; n++)
        g.rod(leaf(n * 0.2), leaf((n + 1) * 0.2), 0.14, j % 2 ? 0x548043 : 0x396947, n === 4 ? 0.01 : 0.13, 4)
    }
  }
  return g.mesh()
}
