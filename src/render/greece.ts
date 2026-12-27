import { carriage, pivot, recurve, quiver } from './workshop'
import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
const marbleWhite = 0xfff5dc,
  stone = 0xc9beb4,
  gold = 0xf8bf47,
  clay = 0xd35d39,
  bronze = 0xb36a24,
  violet = 0x66318e,
  red = 0xc12c39,
  ink = 0x262443,
  wood = 0x7f4729
const signs = [-1, 1]
function column(g: Batch, x: number, z: number, y: number, h: number, r: number) {
  g.rod([x, y, z], [x, y + h, z], r, marbleWhite, 0.83 * r, 12)
  for (const d of [0, h - 0.16]) g.box([x, y + d + 0.08, z], [2.67 * r, 0.18, 2.67 * r], stone)
  g.rod([x, y + h - 0.29, z], [x, y + h - 0.18, z], 1.18 * r, gold)
}
export function marble(kind: string, seed: number, rival = false) {
  const root = new Group(),
    g = new Batch(),
    c = rival ? red : violet
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, t: number) =>
    g.box([x, y + h / 2, z], [w, h, d], t)
  function temple(w: number, d: number, h: number, n: number, x = 0, z = 0) {
    for (let j = 0; j < 3; j++)
      box(x, j * 0.16, z, w + 0.96 - j * 0.32, 0.16, d + 0.96 - j * 0.32, j === 1 ? stone : marbleWhite)
    box(x, 0.48, z, w * 0.69, h, d * 0.67, c)
    for (const s of signs) {
      for (let i = 0; i < n; i++) column(g, x + w * (i / (n - 1) - 0.5), z + s * d * 0.5, 0.48, h, 0.214)
      for (let j = -1; j <= 1; j++) column(g, x + s * w * 0.5, z + j * d * 0.25, 0.48, h, 0.214)
      for (let j = 0; j < 9; j++)
        box(
          x,
          h + 0.78 + j * w * 0.021,
          z + s * d * 0.5,
          w * (1 - j / 9),
          w * 0.022,
          0.27,
          j === 0 ? gold : marbleWhite,
        )
      g.box([x + s * w * 0.254, h + 0.88 + w * 0.092, z], [w * 0.58, 0.22, d + 0.74], clay, [0, 0, -s * 0.34])
      g.ball([x, h + 0.8 + w * 0.07, z + s * (d * 0.5 + 0.14)], [w * 0.074, w * 0.074, 0.117], gold)
    }
    box(x, h + 0.48, z, w + 0.61, 0.3, d + 0.56, marbleWhite)
  }
  function jar(x: number, z: number, r: number) {
    g.ball([x, r * 1.21, z], [r, r * 1.26, r], clay)
    g.rod([x, r * 1.6, z], [x, r * 1.84, z], r, ink)
    g.rod([x, r * 2.15, z], [x, r * 2.84, z], r * 0.4, bronze, r * 0.64)
  }
  if (kind === 'hall') {
    temple(5.64, 4, 3.55, 7)
    for (const s of signs) {
      column(g, s * 2.61, 3, 0, 1.42, 0.27)
      g.ball([s * 2.61, 1.65, 3], [0.38, 0.49, 0.38], gold)
    }
  } else if (kind === 'outpost') temple(3.47, 2.76, 2.69, 4)
  else if (kind === 'temple') temple(1.37, 1.14, 1.36, 2)
  else if (kind === 'road' || kind === 'bridge') {
    for (let j = -1; j <= 1; j++) box(j * 0.67, 0, 0, 0.65, 0.14, 2, marbleWhite)
    if (kind === 'bridge')
      for (const s of signs) {
        for (let j = -1; j <= 1; j++) column(g, s * 0.82, j * 0.81, 0.1, 0.76, 0.14)
        box(s * 0.82, 0.84, 0, 0.43, 0.15, 2, c)
      }
  } else if (kind === 'tower' || kind === 'obelisk' || kind === 'sanctum') {
    const round = kind === 'sanctum',
      r = round ? 1.82 : 0.94,
      h = round ? 2.16 : 3.88
    g.rod([0, 0, 0], [0, h, 0], r * 0.62, c)
    for (let i = 0; i < 8; i++) column(g, r * Math.sin(i * 0.785), r * Math.cos(i * 0.785), 0, h, 0.18)
    g.rod([0, h, 0], [0, h + 0.31, 0], r + 0.35, stone)
    g.rod([0, h + 0.31, 0], [0, h + 1.23, 0], r + 0.41, round ? gold : clay, 0.06, 12)
    if (!round) g.rod([0, h + 0.83, 0], [0, h + 1.9, 0], 0.09, bronze)
    else for (const s of signs) jar(s * 0.84, 1.84, 0.44)
  } else if (kind === 'farm') {
    for (const x of [-1.4, 0, 1.4])
      for (const z of [-1.28, 1.28]) {
        g.rod([x, 0, z], [x, 1.47, z], 0.18, wood)
        for (const s of signs)
          g.ball([x + s * 0.34, 1.36 + s * 0.23, z], [0.68, 0.74, 0.72], s > 0 ? 0x85962e : 0x557729)
      }
    box(0, 0.01, 0, 4, 0.09, 0.68, stone)
  } else if (kind === 'range' || kind === 'barracks') {
    for (let j = 0; j < 3; j++)
      for (let i = -5; i <= 5; i++) {
        const a = i * (kind === 'range' ? 0.22 : 0.39),
          r = 1.38 + j * 0.37
        g.box(
          [r * Math.sin(a), 0.26 + j * 0.26, -r * Math.cos(a)],
          [1, 0.54 + j * 0.52, 0.49],
          j === 2 ? c : marbleWhite,
          [0, -a, 0],
        )
      }
    if (kind === 'range')
      for (const x of [-1.36, 0, 1.36]) {
        g.box([x, 0.07, 0.24], [1.33, 0.16, 3.3], stone)
        for (const d of signs) {
          g.box([x + d * 0.57, 0.16, 0.63], [0.083, 0.04, 2.51], marbleWhite)
          g.rod([x + d * 0.42, 0.15, 1], [x, 1.07, 1.41], 0.083, bronze)
        }
        for (let j = 0; j < 4; j++)
          g.rod(
            [x, 1.07, 1.4 + j * 0.071],
            [x, 1.07, 1.48 + j * 0.071],
            0.59 - j * 0.143,
            [bronze, marbleWhite, c, gold][j]!,
          )
      }
    else
      for (const s of signs) {
        column(g, s * 1.42, 1.12, 0, 2.72, 0.24)
        g.ball([s * 1.42, 2.96, 1.12], [0.34, 0.44, 0.33], gold)
      }
  } else if (kind === 'harbour' || kind === 'boathouse') {
    for (const s of signs) {
      box(s * 1.72, 0, 0, 0.7, 0.41, 4.76, wood)
      for (let j = -1; j <= 1; j++) column(g, s * 1.72, j * 1.71, 0.41, 1.7, 0.18)
      box(s * 1.72, 2.08, 0, 0.76, 0.2, 4.61, clay)
    }
    if (kind === 'harbour') {
      column(g, 0, -1.7, 0, 3.56, 0.52)
      g.ball([0, 3.91, -1.71], [0.53, 0.81, 0.54], gold)
    }
  } else if (kind === 'library') {
    temple(3.2, 2.42, 2.16, 4)
    for (const s of signs) {
      column(g, s * 1.68, -1.23, 0, 3.8, 0.26)
      g.rod([s * 1.68, 3.88, -1.23], [s * 1.68, 4.05, -1.23], 0.59, gold)
    }
    for (const s of signs)
      for (let j = 0; j < 3; j++) box(s * 1.81, 0, 0.44 * j, 1.08, 1.62 - j * 0.25, 0.42, marbleWhite)
  } else {
    const home = kind === 'house',
      wide = home ? 2.18 : 3.5
    box(0, 0, -0.55, wide, 1.47, 1.86, marbleWhite)
    for (const s of signs) {
      g.box([s * wide * 0.25, 1.58, -0.55], [wide * 0.62, 0.17, 2.25], home && seed % 2 ? c : clay, [
        0,
        0,
        -s * 0.35,
      ])
      box(s * wide * 0.32, 0.67, 0.39, 0.39, 0.53, 0.12, c)
    }
    box(0, 0, 0.44, 0.58, 1.1, 0.13, wood)
    if (home) {
      column(g, -0.91, 1, 0, 1.29, 0.17)
      box(-0.54, 1.31, 0.86, 1.11, 0.16, 0.96, c)
      jar(0.78, 0.89, 0.26)
    }
    if (kind === 'store') for (let j = -1; j <= 1; j++) jar(j * 1.22, 1.32, 0.56)
    if (kind === 'yard')
      for (let i = 0; i < 6; i++)
        g.rod([-1.85, i * 0.31 + 0.23, 1.2], [1.85, i * 0.31 + 0.23, 1.2], 0.22, wood)
    if (kind === 'mine')
      for (let i = 0; i < 9; i++)
        box((i % 3) * 1.19 - 1.19, 0, 1 + Math.floor(i / 3) * 0.51, 1.14, 2.6 - i * 0.26, 0.48, stone)
    if (kind === 'forge')
      for (const s of signs) {
        g.rod([s, 0.1, 0], [s, 3.39, 0], 0.65, ink, 0.43)
        g.ball([s, 0.65, 1], [0.64, 0.77, 0.6], 0xff8200)
      }
    if (kind === 'workshop') {
      g.box([0, 1.21, 1.36], [2.37, 1.02, 0.92], wood)
      g.rod([0.85, 1.44, 1.36], [1.2, 2.85, 1.36], 0.36, wood)
      g.ball([1.36, 2.8, 1.36], [0.66, 0.35, 0.37], bronze)
      for (const s of signs) g.rod([s * 0.76, 0.45, 0.9], [s * 0.76, 0.45, 1.81], 0.43, gold)
    }
  }
  root.name = 'marble-' + kind
  root.add(g.mesh())
  return root
}
export function ibex(g: Batch) {
  g.ball([0, 0.71, 0], [0.36, 0.36, 0.78], 0xa16738)
  g.rod([0, 0.8, 0.42], [0, 1.32, 0.66], 0.26, wood, 0.18)
  g.ball([0, 1.36, 0.77], [0.23, 0.26, 0.39], 0xc08a59)
  g.rod([0, 1.28, 0.96], [0, 1, 0.96], 0.12, ink, 0.026)
  for (const s of signs) {
    g.ball([s * 0.19, 1.42, 0.89], [0.05, 0.06, 0.05], ink)
    g.rope(
      [
        [s * 0.12, 1.47, 0.73],
        [s * 0.28, 1.91, 0.54],
        [s * 0.34, 1.96, 0.14],
        [s * 0.33, 1.64, -0.09],
      ],
      0.079,
      gold,
    )
  }
}
export function bronzeGear(kind: Unit, rival: boolean, role: number) {
  const g = new Batch(!role && kind === 'mage'),
    c = rival ? red : violet
  if (kind === 'berserker') {
    g.ball([0, 0.92, 0], [0.59, 0.54, 0.39], wood)
    g.ball([0, 1.46, 0], [0.43, 0.44, 0.42], 0x592c2a)
    g.ball([0, 1.29, 0.38], [0.32, 0.19, 0.21], 0xd3846b)
    for (const s of signs) {
      g.rod([s * 0.24, 1.51, 0], [s * 0.67, 1.65, 0], 0.15, marbleWhite, 0.09)
      g.rod([s * 0.67, 1.65, 0], [s * 0.72, 1.96, 0], 0.095, marbleWhite, 0.01)
      g.ball([s * 0.18, 1.5, 0.39], [0.071, 0.058, 0.06], gold)
      g.ball([s * 0.54, 0.98, 0], [0.26, 0.26, 0.32], role === 4 ? gold : c)
    }
    g.rod([0, 0.57, 0], [0, 0.77, 0], 0.55, c)
    g.ball([0, 1.16, 0.55], [0.087, 0.092, 0.063], gold)
  } else if (kind === 'catapult') {
    const { g: base, arm } = carriage(wood, bronze, c)
    for (const d of signs) {
      arm.rod([0, -0.4, 0.64], [d * 0.218, 0.91, -0.92], 0.083, bronze, 0.057)
      arm.rod([0, 0.91, -0.92], [d * 0.13, 0.91, -0.92], 0.481, gold, 0.42, 12)
      arm.rod([d * 0.13, 0.91, -0.92], [d * 0.17, 0.91, -0.92], 0.337, c, 0.31, 12)
      arm.rod([d * 0.17, 0.91, -0.92], [d * 0.244, 0.91, -0.92], 0.164, bronze, 0.093)
      base.rod([d * 0.55, 1.29, 0], [d * 0.62, 1.29, 0], 0.25, c, 0.207)
    }
    arm.box([0, -0.38, 0.615], [0.46, 0.24, 0.218], bronze, [0.6, 0, 0])
    return pivot(base, arm)
  } else if (kind === 'ram') {
    g.box([0, 0.63, 0], [1, 0.52, 1.86], wood)
    for (const s of signs)
      for (const z of [-0.69, 0.69]) g.rod([s * 0.45, 0.37, z], [s * 0.73, 0.37, z], 0.39, bronze)

    g.rod([0, 0.64, 0.64], [0, 1.68, 0.86], 0.31, wood)
    g.ball([0, 1.72, 1.11], [0.32, 0.25, 0.58], bronze)
  } else if (kind === 'guard' || kind === 'warden' || kind === 'archer' || kind === 'scout') {
    g.ball([0, 1.17, 0], [0.28, 0.23, 0.26], bronze)
    g.ball([0, 1.44, -0.06], [0.093, 0.22, 0.36], c)
    if (!role && kind === 'archer') {
      recurve(g, bronze, gold, 0.711, 0.39)
      quiver(g, c, marbleWhite, true)
    } else if (kind === 'archer')
      g.rope(
        [
          [-0.21, 0.34, 0.36],
          [-0.64, 0.94, 0.37],
          [-0.2, 1.58, 0.36],
        ],
        0.065,
        gold,
      )
    else if (kind === 'scout') g.box([0, 0.81, -0.19], [0.62, 0.76, 0.16], c)
    else {
      const r = kind === 'guard' ? 0.43 : 0.61
      g.rod([0.26, 0.71, 0.22], [0.26, 0.71, 0.39], r, bronze, r, 16)
      g.rod([0.26, 0.71, 0.39], [0.26, 0.71, 0.42], r * 0.8, c, r * 0.8, 14)
      g.ball([0.26, 0.71, 0.44], [0.155, 0.155, 0.05], gold)
      g.rod([-0.41, 0.12, 0.19], [-0.41, 2.03, 0.22], 0.052, wood)
      g.rod([-0.41, 2.03, 0.22], [-0.41, 2.36, 0.22], 0.113, gold, 0)
      if (kind === 'warden') for (const s of signs) g.ball([s * 0.24, 1.42, 0], [0.18, 0.24, 0.21], gold)
    }
  } else {
    const k = ['seer', 'mage', 'warlock', 'wizard', 'witch'].indexOf(kind)
    g.rod([0, 0.17, 0], [0, 0.83, 0], 0.38, marbleWhite, 0.24)
    g.box([0, 0.67, -0.23], [0.68, 1.1, 0.13], c)
    for (let j = 0; j < 9; j++)
      g.ball([0.23 * Math.sin(j * 0.7), 1.24, 0.23 * Math.cos(j * 0.7)], [0.095, 0.11, 0.08], gold)
    g.rod([-0.38, 0.11, 0.19], [-0.38, 1.55, 0.19], 0.047, gold)
    if (k === 0) g.ball([0, 1.33, -0.27], [0.58, 0.58, 0.14], gold)
    if (k === 1 && !role) {
      for (const d of signs) {
        g.rod([-0.38, 1.32, 0.19], [-0.38 + d * 0.29, 1.89, 0.19], 0.085, 0x33bbee, 0.036)
        g.rod([d * 0.15, 1.21, 0], [d * 0.41, 1.61, -0.17], 0.127, 0x73dbff, 0)
      }
      g.box([-0.38, 1.79, 0.19], [0.59, 0.07, 0.09], gold)
      for (let j = -1; j <= 1; j++)
        g.rod([-0.38 + j * 0.079, 1.43, 0.19], [-0.38 + j * 0.119, 1.79, 0.19], 0.015, marbleWhite, 0.015, 3)
    } else if (k === 1)
      for (const s of signs) g.rod([s * 0.15, 1.16, 0], [s * 0.42, 1.88, 0], 0.14, 0x33bbee, 0.01)
    if (k === 2) for (const s of signs) g.ball([s * 0.46, 1.06, -0.21], [0.33, 0.53, 0.21], ink)
    if (k === 3) for (const s of signs) g.rod([s * 0.33, 0.56, 0.4], [s * 0.31, 1.18, 0.43], 0.071, bronze)
    if (k === 4) g.rod([0, 1.29, 0], [0, 1.74, 0], 0.21, 0x44a447, 0.43)
  }
  return g.mesh()
}
