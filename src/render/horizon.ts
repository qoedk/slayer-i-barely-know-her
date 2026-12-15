import * as T from 'three'
import { Batch, dice, glow, type V } from './craft'
import { Sculpt, gold, glint, type P } from './queen/sculpt'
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
export function courtyard(kind: string, seed: number) {
  const root = new T.Group(),
    g = new Batch(),
    r = dice(seed)
  const palace = kind === 'hall' || kind === 'outpost',
    tall = kind === 'tower',
    height = tall ? 3.9 : palace ? 2.45 : 1.55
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
    if (palace || tall) {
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
  } else if (!tall) {
    for (let i = 0; i < 4; i++) g.ball([r(-1, 1), height + 0.69, r(-1, 0.43)], [0.18, 0.22, 0.18], red)
  }
  if (kind === 'sanctum') {
    // Keep the sun court's lapis roof and carry its colours into the magic.
    const stars = new Batch()
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      stars.box([0.72 * Math.cos(a), 0.72 * Math.sin(a), 0], [0.26, 0.105, 0.12], brass, [0, 0, a])
    }
    stars.add(new T.TorusGeometry(0.51, 0.047, 5, 20), brass)
    stars.add(new T.OctahedronGeometry(0.31), 0xffd457, [0, 0, 0], [1, 1.4, 1])
    const ring = new T.Group()
    ring.name = 'sigil'
    ring.position.set(0, 4.46, -0.3)
    ring.add(stars.mesh(), glow(0, 0, 0, 2.1, 0xffb52f))
    root.add(ring)
  }
  if (tall || kind === 'sanctum')
    g.rod([0, height + 0.59, -0.3], [0, height + 1.62, -0.3], 1.26, lapis, 0.03, 4)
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
export function crown(head: T.Group, upper: T.Group, age: number) {
  const ornament = new Sculpt(),
    collar = new Sculpt()
  const blue = 0x116584
  for (let n = 0; n < 5; n++) {
    const arc = (a: number): P => [
      Math.sin(a) * (12 + n * 0.94),
      80 - n * 1.27 - Math.cos(a) * 3.2,
      Math.cos(a) * (8 + n * 0.76) + 1.2,
    ]
    collar.line(
      Array.from({ length: 21 }, (_, j) => arc((j - 10) * 0.15)),
      0.86,
      n % 2 ? blue : glint,
      7,
    )
  }
  for (let j = 0; j < 21; j++) {
    const a = (Math.PI * j) / 10
    ornament.ball([Math.sin(a) * 11.8, 9, Math.cos(a) * 9.4], [2.25, 1.28, 1.72], j % 2 ? gold : blue)
  }
  const h = 12 + age * 1.85
  ornament.ball([0, h, 10], [3 + age, 3 + age, 0.75], glint, 24)
  ornament.ball([0, h, 10.6], [2 + age, 2 + age, 0.5], 0xd77423, 24)
  for (let j = -4 - age; j <= 4 + age; j++) {
    const a = j * 0.21,
      L = 7 + age * 3
    ornament.line(
      [
        [Math.sin(a) * 8, 9 + Math.cos(a) * 4, 1],
        [Math.sin(a) * (9 + L), 8 + Math.cos(a) * (6 + L), -1],
      ],
      [1.7, 0.3],
      j % 2 ? blue : gold,
      8,
    )
  }
  if (age === 3)
    for (let j = -12; j <= 12; j++) {
      const a = j * 0.121
      collar.line(
        [
          [0, 61, -15],
          [Math.sin(a) * 43, 62 + Math.cos(a) * 55, -19],
          [Math.sin(a) * 58, 65 + Math.cos(a) * 65, -20],
        ],
        [1.7, 3.7, 0.25],
        j % 2 ? blue : gold,
        8,
      )
    }
  collar.addTo(upper)
  ornament.addTo(head)
}
