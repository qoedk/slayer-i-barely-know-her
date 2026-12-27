import { pivot } from './workshop'
import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
const pearl = 0xffedcd,
  ink = 0x25335c,
  coral = 0xff7668,
  mint = 0x38eed2,
  deep = 0x066078,
  purple = 0xb42571,
  gold = 0xffbe41
const signs = [-1, 1]
function fan(g: Batch, x: number, y: number, z: number, r: number, c: number) {
  for (let j = -4; j <= 4; j++) {
    const a = j * 0.33
    g.rod(
      [x, y, z],
      [x + r * Math.sin(a), y + r * Math.cos(a), z - 0.31 * r],
      0.12 * r,
      j % 2 ? c : pearl,
      0.2 * r,
      8,
    )
  }
  g.ball([x, y, z + 0.12 * r], [0.32 * r, 0.32 * r, 0.32 * r], pearl)
}
function branch(g: Batch, x: number, z: number, h: number, c: number) {
  g.rod([x, 0, z], [x, h, z], 0.18, c, 0.09)
  for (const s of signs) {
    const y = h * (0.55 + s * 0.13)
    g.rod([x, y - 0.35, z], [x + s * 0.43, y, z], 0.11, c)
    g.rod([x + s * 0.43, y, z], [x + s * 0.43, y + 0.53, z], 0.115, c, 0.07)
    g.ball([x + s * 0.43, y + 0.53, z], [0.12, 0.13, 0.12], pearl)
  }
}
export function reef(kind: string, seed: number, rival = false) {
  const root = new Group(),
    g = new Batch(),
    c = rival ? purple : deep,
    b = rival ? coral : mint
  const disc = (x: number, y: number, z: number, r: number, h: number, t: number) =>
    g.rod([x, y, z], [x, y + h, z], r, t, r * 0.94, 14)
  function shell(x: number, z: number, r: number, h: number) {
    disc(x, 0, z, r * 1.14, 0.28, pearl)
    disc(x, 0.28, z, r, h, c)
    for (let i = 0; i < 10; i++) {
      const a = i * 0.628
      g.ball(
        [x + r * 0.94 * Math.sin(a), h * 0.61, z + r * 0.94 * Math.cos(a)],
        [r * 0.14, h * 0.29, r * 0.14],
        b,
      )
      g.ball(
        [x + 0.49 * r * Math.sin(a), h + 0.22, z + 0.49 * r * Math.cos(a)],
        [0.61 * r, 0.55 * r, 0.61 * r],
        i % 2 ? pearl : b,
      )
    }
    g.ball([x, h + 0.55 * r, z], [0.41 * r, 0.42 * r, 0.41 * r], coral)
  }
  if (kind === 'road' || kind === 'bridge') {
    g.box([0, 0.05, 0], [2.04, 0.14, 2.04], deep)
    for (const s of signs) {
      g.ball([s * 0.51, 0.11, 0], [0.44, 0.05, 0.79], mint)
      if (kind === 'bridge') branch(g, s * 0.83, 0, 0.92, coral)
    }
  } else if (kind === 'temple') fan(g, 0, 0.29, 0, 1.42, b)
  else if (kind === 'hall' || kind === 'outpost') {
    const main = kind === 'hall'
    shell(0, -0.66, main ? 2.54 : 1.75, main ? 2.71 : 1.76)
    fan(g, 0, main ? 3.5 : 2.32, -1, main ? 3.37 : 2.06, coral)
    for (const s of signs) {
      shell(s * (main ? 2.41 : 1.63), 1, 0.86, main ? 1.82 : 1.08)
      branch(g, s * 2, -1.62, main ? 4.5 : 2.81, b)
    }
    for (let j = 0; j < 4; j++) disc(0, j * 0.18, 1.92, 1.19 - j * 0.16, 0.18, pearl)
  } else if (kind === 'tower' || kind === 'obelisk') {
    for (let j = 0; j < 6; j++) disc(0, j * 0.54, 0, 1 - j * 0.096, 0.51, j % 2 ? b : c)
    g.rod([0, 2.81, 0], [0, 3.8, 0], 0.38, pearl, 1.18)
    g.ball([0, 4.14, 0], [0.77, 0.77, 0.77], b)
  } else if (kind === 'house') {
    shell(0, 0, 1.18, 1.17)
    branch(g, 1.13, -0.61, 1.6 + (seed % 3) * 0.19, coral)
  } else if (kind === 'farm') {
    disc(0, 0, 0, 2.36, 0.18, c)
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        g.rod(
          [i * 0.71, 0.1, j * 0.71],
          [i * 0.71 + 0.31, 0.8 + 0.37 * Math.cos(j + i), j * 0.71],
          0.21,
          (j + i) % 2 ? mint : 0x419c45,
          0.08,
        )
  } else if (kind === 'mine' || kind === 'forge') {
    disc(0, 0, 0, 2, 0.47, c)
    for (let i = 0; i < 8; i++) {
      const x = 1.18 * Math.sin(i * 0.785),
        z = 1.18 * Math.cos(i * 0.785)
      g.rod(
        [x, 0.32, z],
        [x * 1.54, 1.88 + 1.23 * Math.cos(i * 3), z * 1.54],
        0.54,
        kind === 'mine' ? 0x9284fc : ink,
        kind === 'mine' ? 0.01 : 0.42,
        5,
      )
    }
    g.ball([0, 1, 0], [0.91, 1.47, 0.91], kind === 'mine' ? b : 0xff690d)
  } else if (kind === 'harbour' || kind === 'boathouse') {
    for (const s of signs) {
      g.box([s * 1.52, 0.23, 0], [0.86, 0.42, 4.3], c)
      branch(g, s * 1.53, 1.62, 1.41, coral)
    }
    shell(0, -1.27, 1.22, kind === 'harbour' ? 2.31 : 0.87)
    if (kind === 'harbour') {
      fan(g, 0, 3.01, -1.25, 1.97, b)
      for (const s of signs) branch(g, s * 1.52, -1.15, 3.48, coral)
    }
  } else if (kind === 'sanctum') {
    disc(0, 0, 0, 2.02, 0.52, pearl)
    disc(0, 0.52, 0, 1.79, 0.16, b)
    for (let i = 0; i < 8; i++)
      branch(
        g,
        1.66 * Math.sin(i * 0.785),
        1.66 * Math.cos(i * 0.785),
        2.23 - 0.95 * Math.cos(i * 0.785),
        coral,
      )
    g.ball([0, 2.54, 0], [0.77, 0.77, 0.77], pearl)
  } else {
    shell(0, -0.77, 1.54, kind === 'library' ? 2.88 : 1.45)
    if (kind === 'store') for (let j = -1; j <= 1; j++) fan(g, j * 1.32, 0.32, 1.41, 0.84, b)
    if (kind === 'range')
      for (const x of [-1.35, 0, 1.35]) {
        g.rod([x, 0, 1.52], [x, 0.29, 1.52], 0.57, pearl, 0.719, 10)
        g.rod([x, 0.29, 1.52], [x, 0.33, 1.52], 0.629, deep, 0.629, 10)
        for (const d of signs)
          g.rod([x + d * 0.37, 0.28, 1.48], [x + d * 0.56, 1.19, 1.27], 0.16, coral, 0.01)
        g.rod([x, 0.2, 1.35], [x, 1.83, 1.35], 0.29, coral, 0.01)
        for (let j = 0; j < 3; j++)
          g.rod(
            [x, 1.05, 1.45 + j * 0.079],
            [x, 1.05, 1.54 + j * 0.079],
            0.446 - j * 0.14,
            [pearl, deep, mint][j]!,
          )
      }
    if (kind === 'library')
      for (let j = 0; j < 14; j++)
        g.ball(
          [1.62 * Math.sin(j * 0.5), 0.44 + j * 0.25, 1.62 * Math.cos(j * 0.5)],
          [0.49, 0.18, 0.48],
          pearl,
        )
    if (kind === 'barracks')
      for (const s of signs) {
        g.rod([s * 1.87, 0, 0.59], [s * 1.87, 3.37, 0.59], 0.13, gold)
        fan(g, s * 1.87, 2.95, 0.59, 0.78, coral)
      }
    if (kind === 'workshop')
      for (const s of signs) g.rod([s * 1.3, 1, 0.54], [s * 1.3, 1, 1.88], 1.02, b, 0.42, 10)
    if (kind === 'yard')
      for (let j = -2; j <= 2; j++) g.rod([-1.9, 1 + j * 0.35, 1], [1.9, 1 + j * 0.35, 1], 0.21, 0x865036)
  }
  root.name = 'reef-' + kind
  root.add(g.mesh())
  return root
}
export function walrus(g: Batch) {
  g.ball([0, 0.62, 0], [0.54, 0.48, 1.03], 0x83505a)
  g.ball([0, 1, 0.66], [0.45, 0.42, 0.45], 0x784053)
  for (const s of signs) {
    g.ball([s * 0.16, 0.92, 1.05], [0.21, 0.19, 0.16], 0xefad88)
    g.ball([s * 0.21, 1.14, 1], [0.069, 0.07, 0.07], ink)
    g.rod([s * 0.2, 0.87, 1.13], [s * 0.29, 0.22, 1.32], 0.113, pearl, 0.02)
    g.ball([s * 0.52, 0.31, 0.29], [0.29, 0.1, 0.56], 0x874957)
  }
}
export function tidalGear(kind: Unit, rival: boolean, role: number) {
  const g = new Batch(),
    c = rival ? purple : deep,
    b = rival ? coral : mint
  if (kind === 'berserker') {
    g.ball([0, 1, 0], [0.62, 0.81, 0.56], c)
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785,
        x = Math.sin(a),
        z = Math.cos(a)
      g.rope(
        [
          [x * 0.35, 0.8, z * 0.37],
          [x * 0.65, 0.22, z * 0.69],
          [x, 0.44, z],
          [x * 0.97, 0.85 + 0.3 * Math.cos(a * 3), z * 0.89],
        ],
        0.126,
        i % 2 ? b : c,
      )
    }
    for (const s of signs) {
      g.ball([s * 0.24, 1.09, 0.49], [0.19, 0.18, 0.11], pearl)
      g.ball([s * 0.25, 1.09, 0.59], [0.08, 0.1, 0.04], ink)
    }
    if (role === 4) fan(g, 0, 1.45, -0.3, 0.77, gold)
  } else if (kind === 'catapult') {
    const arm = new Batch()
    for (const d of signs) {
      g.rod([d * 0.44, 0.34, -0.88], [d * 0.44, 0.34, 0.92], 0.24, c, 0.18)
      for (const z of [-0.61, 0.61]) {
        g.rod([d * 0.39, 0.32, z], [d * 0.69, 0.32, z], 0.314, coral, 0.286)
        g.rod([d * 0.69, 0.32, z], [d * 0.75, 0.32, z], 0.203, pearl, 0.108)
        g.rod([d * 0.43, 0.46, z], [d * 0.38, 1.29, 0], 0.134, c, 0.097)
      }
      for (let i = -2; i <= 2; i++)
        g.rod([d * 0.46, 0.46, 0], [d * 0.65, 1.56 - 0.102 * i * i, i * 0.36], 0.122, i % 2 ? c : b, 0.029, 5)
      arm.rod([0, -0.45, 0.65], [d * 0.226, 0.58, -0.92], 0.082, gold, 0.068)
    }
    g.rod([-0.57, 1.29, 0], [0.57, 1.29, 0], 0.109, gold)
    for (let i = -3; i <= 3; i++)
      arm.rod(
        [0, 0.53, -0.92],
        [Math.sin(i * 0.89) * 0.4, 0.84, -0.92 + Math.cos(i * 0.89) * 0.4],
        0.128,
        coral,
        0.081,
        5,
      )
    arm.ball([0, 0.94, -0.92], [0.361, 0.361, 0.361], pearl)
    return pivot(g, arm)
  } else if (kind === 'ram') {
    g.ball([0, 0.54, 0], [0.76, 0.46, 1.08], c)
    for (const s of signs)
      for (const z of [-0.61, 0.61]) g.ball([s * 0.61, 0.31, z], [0.28, 0.31, 0.32], coral)
    g.ball([0, 0.78, 1], [1.12, 0.34, 0.43], b)
  } else {
    fan(g, 0, 1.12, -0.15, kind === 'warden' ? 0.7 : 0.32, b)
    g.ball([0, 0.76, 0], [0.32, 0.29, 0.26], c)
    if (kind === 'guard' || kind === 'warden') {
      g.rod([-0.44, 0.17, 0.23], [-0.44, 1.87, 0.23], 0.038, gold)
      for (const d of signs)
        g.rope(
          [
            [-0.44, 1.43, 0.23],
            [-0.44 + d * 0.23, 1.52, 0.23],
            [-0.44 + d * 0.23, 1.83, 0.23],
          ],
          0.046,
          gold,
        )
      if (kind === 'warden') fan(g, 0.39, 0.45, 0.32, 0.54, coral)
    } else if (!role && kind === 'archer') {
      for (const d of signs) {
        g.rod([-0.35, 0.77, 0.49], [-0.35 + d * 0.38, 0.77 + d * 0.51, 0.32], 0.097, coral, 0.046, 5)
        g.rod([-0.35 + d * 0.38, 0.77 + d * 0.51, 0.32], [0.11, 0.77, 0.17], 0.016, pearl, 0.016, 3)
      }
      for (let j = 0; j < 3; j++)
        g.rod(
          [0.13, 0.53, -0.24],
          [0.31 + j * 0.141, 1.42 - j * 0.12, -0.36],
          0.089,
          j === 1 ? coral : pearl,
          0,
          5,
        )
      g.rod([0.11, 0.77, 0.17], [-0.76, 0.77, 0.85], 0.067, pearl, 0, 5)
    } else if (!role && kind === 'mage') {
      g.rod([-0.44, 0.1, 0.21], [-0.44, 1.63, 0.21], 0.054, c)
      for (let i = -1; i <= 1; i++) {
        g.rod(
          [-0.44, 1.32, 0.21],
          [-0.44 + i * 0.264, 1.97 - 0.22 * Math.abs(i), 0.21],
          0.119,
          i ? pearl : 0x44baff,
          0,
          5,
        )
        g.rock([i * 0.29, 0.83, -0.2], [0.214, 0.239, 0.21], 0x64cfff)
      }
      g.rod([0, 1.18, 0], [0, 1.87, -0.3], 0.24, b, 0, 5)
    } else if (kind === 'archer')
      g.rope(
        [
          [-0.21, 0.38, 0.31],
          [-0.68, 0.78, 0.34],
          [-0.21, 1.38, 0.31],
        ],
        0.09,
        coral,
      )
    else if (kind === 'scout') g.rod([-0.25, 0.76, 0.35], [-0.67, 1.02, 0.71], 0.1, gold, 0.19)
    else {
      const k = ['seer', 'mage', 'warlock', 'wizard', 'witch'].indexOf(kind)
      g.rod([-0.44, 0.11, 0.21], [-0.44, 1.66, 0.21], 0.046, c)
      g.ball([-0.44, 1.64, 0.21], [0.23, 0.25, 0.23], [coral, 0x4abaff, purple, gold, 0x75ed55][k] ?? b)
      for (let j = 0; j <= k; j++)
        g.rod([0, 0.93, -0.21], [(j - k / 2) * 0.36, 1.53 + 0.25 * (j % 2), -0.36], 0.1, b, 0.02)
      if (k === 0) for (const s of signs) fan(g, s * 0.46, 0.74, -0.32, 0.47, coral)
      if (k === 1) g.rod([0, 1.21, 0], [0, 2.1, 0], 0.28, b, 0.01)
      if (k === 2) g.ball([0, 1.44, -0.3], [0.58, 0.65, 0.14], purple)
      if (k === 4) g.rod([0, 0.12, 0], [0, 0.91, 0], 0.52, pearl, 0.18)
      if (k === 3) fan(g, 0.38, 0.52, 0.33, 0.32, gold)
    }
  }
  return g.mesh()
}
