import * as T from 'three'
import type { Landscape } from '../data/landscapes'
import { Batch, dice, gradient, tint, type V } from './craft'

// Unit-height prototypes shared by the forest instances and the working groves.
export function nativeTree(kind: Landscape['tree'], seed: number) {
  const b = new Batch(),
    r = dice(seed)
  if (kind === 'cedar' || kind === 'cypress') {
    b.rod([0, -0.08, 0], [0, 0.91, 0], 0.042, 0x56372e, 0.015, 6)
    if (kind === 'cedar') {
      for (let i = 0; i < 4; i++) {
        const w = 0.265 - i * 0.043,
          y = 0.28 + i * 0.16
        b.rod([0, y, 0], [0, y + 0.34, 0], w, [0x123e40, 0x205847, 0x306c51, 0x47835a][i]!, 0, 8)
      }
    } else {
      b.rock([0.02, 0.52, 0], [0.15, 0.42, 0.14], 0x173e40, [0, 0, -0.06])
      b.rock([0.06, 0.73, 0], [0.11, 0.34, 0.11], 0x36594f, [0, 0, -0.13])
    }
    return b.mesh()
  }
  if (kind === 'pine') {
    b.rod([0, -0.08, 0], [0.03, 0.96, 0], 0.035, 0x56372e, 0.009, 6)
    for (let j = 0; j < 5; j++) {
      const angle = j * 2.4,
        width = 0.21 - 0.025 * j
      const x = Math.cos(angle) * width * 0.45,
        z = Math.sin(angle) * width * 0.45,
        y = 0.4 + j * 0.135
      b.rod([0, y - 0.12, 0], [x, y, z], 0.017, 0x56372e, 0.01, 5)
      b.rock([x, y, z], [width, 0.083, width * 0.84], j % 2 ? 0x174d45 : 0x32705a, [0, angle, 0.15])
      b.rock([x, y + 0.045, z], [width * 0.85, 0.052, width * 0.79], j > 2 ? 0xdbeaed : 0x679672, [
        0,
        angle,
        0.12,
      ])
    }
    return b.mesh()
  }
  const olive = kind === 'olive'
  const trunk = olive ? 0x725142 : 0x56353a
  const fork: V = [olive ? 0.085 : -0.02, olive ? 0.31 : 0.58, 0]
  b.rod([0, -0.09, 0], fork, 0.073, trunk, 0.036, 7)
  for (let j = 0; j < 5; j++) {
    const a = j * 2.4,
      dx = Math.cos(a),
      dz = Math.sin(a)
    const radius = kind === 'flame' ? r(0.12, 0.22) : r(0.09, 0.19)
    const tip: V = [dx * radius + (olive ? 0.1 : 0), (olive ? 0.48 : 0.76) + r(0, 0.14), dz * radius]
    b.rod(fork, tip, 0.027, trunk, 0.011, 5)
    b.rock(tip, [0.19, olive ? 0.115 : 0.16, 0.153], tint(olive ? 0x8c994e : 0x126455, r(0.65, 1.1)), [
      0.15,
      a,
      0,
    ])
    b.rock(
      [tip[0], tip[1] + 0.077, tip[2]],
      [0.16, 0.087, 0.13],
      tint(olive ? 0xc4bd77 : kind === 'flame' ? (j % 2 ? 0xff932d : 0xef4425) : 0x4f9761, r(0.74, 1.15)),
      [0, a, 0.13],
    )
    if (kind === 'kapok') {
      b.rod([dx * 0.14, 0, dz * 0.14], [0, 0.32, 0], 0.035, 0x684638, 0.023, 4)
      if (j % 2) b.rod(tip, [tip[0], r(0.29, 0.55), tip[2]], 0.008, 0x719947, 0.003, 3)
    }
  }
  return b.mesh()
}

// Keep local stonework on the watchpost footprint so the roads stay clear.
export function sentryStone(b: Batch, kind: Landscape['tree'], x: number) {
  const z = -1.65
  if (kind === 'flame') {
    b.rod([x, 0, z], [x, 2.4, z], 0.37, 0xc55d39, 0.27, 8)
    b.rod([x, 2.4, z], [x, 2.63, z], 0.45, 0xffdb94, 0.55, 8)
    b.ball([x, 2.65, z], [0.34, 0.42, 0.34], 0xef9726)
  } else if (kind === 'olive') {
    for (const y of [0.2, 2.52]) b.box([x, y, z], [1, 0.3, 1], 0xefe1bf)
    b.rod([x, 0.32, z], [x, 2.4, z], 0.38, 0xcdb88d, 0.29, 10)
    b.rod([x, 2.63, z], [x, 2.89, z], 0.23, 0xb97134, 0.44)
  } else if (kind === 'kapok') {
    for (let i = 0; i < 5; i++)
      b.box([x, i * 0.42 + 0.21, z], [1.2 - i * 0.13, 0.43, 1.2 - i * 0.13], i % 2 ? 0x305954 : 0x38334d)
    b.rock([x, 2.35, z], [0.34, 0.52, 0.34], 0x66f0cb)
  } else {
    b.rod([x, 0, z], [x, 1.7, z], 0.32, 0x506273, 0.21, 6)
    b.box([x, 1.96, z], [0.5, 0.58, 0.5], 0xffc674)
    b.rod([x, 2.25, z], [x, 2.7, z], 0.72, 0x244e52, 0.08, 6)
    b.rock([x, 2.75, z], [0.09, 0.22, 0.09], 0xe9c478)
  }
}

export function lotus() {
  const b = new Batch()
  for (const [x, z, r] of [
    [0, 0, 0.4],
    [0.51, 0.35, 0.27],
    [-0.62, 0.21, 0.32],
    [-0.24, -0.58, 0.27],
  ] as const)
    b.rod([x, -0.06, z], [x, 0, z], r, x > 0 ? 0x9dbc39 : 0x468d4e, r, 9)
  for (let i = 0; i < 7; i++) {
    const a = (2 * Math.PI * i) / 7
    b.rock([0.15 * Math.sin(a), 0.12, 0.15 * Math.cos(a)], [0.085, 0.08, 0.19], i % 2 ? 0xff83bd : 0xffc7cf, [
      -0.6,
      a,
      0,
    ])
  }
  b.ball([0, 0.16, 0], [0.1, 0.12, 0.1], 0xffcc37)
  return b.mesh()
}

// Both lookout silhouettes fit inside the same capture ring.
export function localKeep(style: 'garden' | 'mount') {
  const garden = style === 'garden'
  const b = new Batch()
  const stone = garden ? 0xcc6242 : 0x929096,
    trim = garden ? 0xffdd97 : 0xd9cdb9,
    roof = garden ? 0x249799 : 0x323d61
  b.box([0, 1.15, 0], [3.6, 2.4, 2.62], stone)
  for (const y of [0.22, 2.29]) b.box([0, y, 0], [3.81, 0.22, 2.83], trim)
  function tower(x: number, z: number, r: number, h: number) {
    b.rod([x, 0, z], [x, h, z], r, stone, r, 10)
    for (const y of [h - 0.22, h]) b.rod([x, y, z], [x, y + 0.12, z], r * 1.1, trim, r * 1.16, 10)
    for (const side of [-1, 1])
      b.box([x + side * r * 0.35, h - 0.77, z + r * 0.93], [r * 0.24, 0.67, 0.09], 0x322c3b)
    if (garden) b.ball([x, h + 0.35 * r, z], [r, 1.04 * r, r], roof)
    else b.rod([x, h + 0.12, z], [x, h + r * 2.4, z], r * 1.28, roof, 0.02, 10)
    b.rod([x, h + r, z], [x, h + r * (garden ? 1.98 : 2.9), z], 0.09, 0xffbc47, 0.01)
  }
  tower(0, -0.35, 1.14, garden ? 3.29 : 4.97)
  for (const x of [-1.57, 1.57]) for (const z of [-1, 1]) tower(x, z, 0.51, z < 0 ? 3.9 : 2.82)
  for (const x of [-0.9, -0.45, 0, 0.45, 0.9]) b.box([x, 2.55, 1.29], [0.26, 0.39, 0.27], trim)
  for (const [z, r, c] of [
    [1.33, 0.79, trim],
    [1.41, 0.57, 0x462e33],
  ] as const) {
    b.box([0, 0.56, z], [2 * r, 1.12, 0.12], c)
    b.ball([0, 1.1, z], [r, r, 0.09], c)
  }
  return b.mesh()
}

// Low banks of mist cross the inlets without concealing units on the roads.
export function seaMist(world: T.Group, lakes: Landscape['lakes']) {
  const material = new T.SpriteMaterial({
    map: gradient(),
    color: 0xd9edff,
    opacity: 0.32,
    depthWrite: false,
  })
  const banks = lakes.flatMap(([x, z, w, h]) =>
    [-0.45, 0, 0.45].map((side) => {
      const cloud = new T.Sprite(material)
      cloud.scale.set(w * 1.6, 4.2, 1)
      cloud.position.set(x, 2.45, z + h * side)
      world.add(cloud)
      return { cloud, x }
    }),
  )
  return (time: number) => {
    for (const [i, { cloud, x }] of banks.entries())
      cloud.position.x = x + Math.sin(time * 0.12 + i * 2.7) * 6
  }
}
