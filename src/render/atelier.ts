import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
export const both = [-1, 1],
  brass = 0xf2bc42,
  ink = 0x251d31,
  linen = 0xffe6bc,
  timber = 0x834326
export type Palette = readonly [number, number, number, number]
type Pavilion = (x: number, z: number, r: number, h: number) => void

// Workshops, crops, boats and goods stay identifiable across architectural families.
export function settlement(
  style: string,
  kind: string,
  seed: number,
  rival: boolean,
  colours: Palette,
  make: (g: Batch, c: number) => Pavilion,
) {
  const root = new Group(),
    g = new Batch(),
    [wall, roof, accent, enemy] = colours,
    c = rival ? enemy : roof
  const build = make(g, c)
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, t: number) =>
    g.box([x, y + h / 2, z], [w, h, d], t)
  if (kind === 'hall' || kind === 'outpost') {
    const big = kind === 'hall'
    build(0, -0.55, big ? 2.54 : 1.55, big ? 3.31 : 2.1)
    if (big) for (const s of both) build(s * 2.35, 1.21, 0.86, 1.62)
    for (let j = 0; j < 3; j++)
      box(0, j * 0.16, big ? 2.26 : 1.3, 2.1 - j * 0.25, 0.16, 1.33 - j * 0.32, wall)
  } else if (kind === 'house') build(0, 0, 1.12, 1.26 + (seed % 3) * 0.07)
  else if (kind === 'tower' || kind === 'obelisk') build(0, 0, 0.91, 3.54)
  else if (kind === 'temple') build(0, 0, 0.69, 1.16)
  else if (kind === 'road' || kind === 'bridge') {
    box(0, 0, 0, 2.02, 0.12, 2.02, wall)
    for (const s of both) {
      box(s * 0.82, 0.12, 0, 0.16, 0.06, 2, c)
      if (kind === 'bridge') {
        for (let i = -1; i <= 1; i++) box(0.83 * s, 0, i * 0.87, 0.17, 0.89, 0.16, timber)
        box(0.83 * s, 0.76, 0, 0.22, 0.14, 2, accent)
      }
    }
  } else if (kind === 'farm') {
    for (let j = -2; j <= 2; j++) {
      box(j * 0.87, 0.02, 0, 0.81, 0.19, 4, 0x714126)
      for (let i = -3; i <= 3; i++)
        g.ball(
          [j * 0.87, 0.38, i * 0.56],
          [0.37, 0.37 + 0.12 * Math.sin(i + j), 0.39],
          i % 2 ? 0xa9b63b : 0x68822d,
        )
    }
    build(-1.3, -1.23, 0.71, 1)
  } else if (kind === 'sanctum') {
    build(0, 0, 1.56, 2.48)
    for (let j = 0; j < 8; j++) {
      const x = 2 * Math.sin(j * 0.785),
        z = 2 * Math.cos(j * 0.785)
      g.rod([x, 0, z], [x, 1.47, z], 0.13, accent)
      g.ball([x, 1.52, z], [0.23, 0.35, 0.23], brass)
    }
  } else if (kind === 'library') {
    for (const s of both) build(s * 1.12, -0.42, 0.97, 2.57)
    for (let j = 0; j < 5; j++) box(0, 0.27 * j, 1.39 - j * 0.29, 2.26, 0.27, 0.39, wall)
  } else if (kind === 'barracks') {
    for (const s of both) {
      build(s * 1.27, 0, 0.93, 1.62)
      g.rod([s * 0.64, 0, 1.29], [s * 0.64, 3.09, 1.29], 0.063, timber)
      box(s * 1, 2.34, 1.31, 0.84, 0.68, 0.07, c)
      g.rod([s * 1.34, 0.86, 1], [s * 1.34, 0.86, 1.32], 0.55, brass)
    }
  } else if (kind === 'harbour' || kind === 'boathouse') {
    for (const s of both) {
      box(1.71 * s, 0.03, 0, 0.73, 0.32, 4.4, timber)
      for (let j = -2; j <= 2; j++) box(s * 1.89, 0, j, 0.16, 0.69, 0.15, wall)
      if (kind === 'harbour') build(s * 1.6, -1.5, 0.75, 2.2)
    }
    box(0, 0, -1.75, 3.2, 0.37, 1, timber)
    if (kind === 'boathouse') build(0, -1.35, 0.96, 0.91)
  } else {
    build(0, -0.96, 1.24, kind === 'store' ? 2.17 : 1.34)
    if (kind === 'range')
      for (let j = -1; j <= 1; j++) {
        box(j * 1.37, 0, 1.35, 0.16, 1.46, 0.17, timber)
        for (let k = 0; k < 3; k++)
          g.rod(
            [j * 1.37, 1.36, 1.31 + k * 0.073],
            [j * 1.37, 1.36, 1.4 + k * 0.073],
            0.59 - 0.19 * k,
            k === 1 ? linen : c,
          )
      }
    if (kind === 'mine') {
      for (const s of both) g.rod([s * 1.58, 0, 0.56], [0, 3.34, 0.56], 0.13, timber)
      for (let j = -3; j <= 3; j++)
        g.rock([0.48 * j, 0.54, 1.34], [0.61, 0.71 + 0.34 * (j % 2), 0.59], j % 2 ? stone : accent)
    }
    if (kind === 'forge')
      for (const s of both) {
        g.rod([s * 1.34, 0, 0.23], [s * 1.34, 3.47, 0.23], 0.57, ink, 0.38)
        g.ball([s * 0.88, 0.63, 1.21], [0.76, 0.76, 0.76], 0xef5917)
      }
    if (kind === 'store')
      for (let j = -1; j <= 1; j++) g.rod([j * 1.36, 0, 1.21], [j * 1.36, 1.38, 1.21], 0.57, timber, 0.49, 9)
    if (kind === 'yard')
      for (let j = 0; j < 6; j++)
        g.rod(
          [-1.98, 0.25 + j * 0.37, 0.94 + (j % 2) * 0.34],
          [1.98, 0.25 + j * 0.37, 0.94 + (j % 2) * 0.34],
          0.24,
          timber,
        )
    if (kind === 'workshop')
      for (const s of both) {
        g.rod([s * 1.21, 1.1, 1.05], [s * 1.21, 1.1, 1.51], 1.08, c)
        for (let j = 0; j < 4; j++) g.box([s * 1.21, 1.12, 1.56], [2, 0.14, 0.12], accent, [0, 0, j * 0.785])
      }
  }
  root.name = style + '-' + kind
  root.add(g.mesh())
  return root
}
const stone = 0x928ba0
export function regimentKit(
  kind: Unit,
  rival: boolean,
  role: number,
  p: Palette,
  dress: (g: Batch, c: number) => void,
  customArcher = false,
  compactRanged = false,
) {
  const g = new Batch(compactRanged && !role && (kind === 'archer' || kind === 'mage')),
    c = rival ? p[3] : p[1],
    t = p[2]
  if (kind === 'catapult' || kind === 'ram') {
    g.box([0, 0.53, 0], [1.2, 0.43, 1.91], c)
    for (const s of both)
      for (const z of [-0.6, 0.6]) g.rod([s * 0.57, 0.34, z], [s * 0.76, 0.34, z], 0.34, timber)
    if (kind === 'ram') {
      g.rod([0, 0.82, -0.63], [0, 0.82, 1.47], 0.26, timber)
      g.ball([0, 0.82, 1.45], [0.42, 0.42, 0.3], t)
    } else {
      g.rod([0, 0.7, 0.56], [0, 1.95, -0.91], 0.123, timber)
      g.ball([0, 1.92, -0.9], [0.36, 0.37, 0.31], t)
    }
  } else {
    g.box([0, 0.69, -0.21], [0.57, 0.72, 0.15], c)
    if (kind === 'guard' || kind === 'warden') {
      const r = kind === 'guard' ? 0.32 : 0.5
      g.rod([0.3, 0.73, 0.22], [0.3, 0.73, 0.39], r, c, r, 7)
      g.ball([0.3, 0.73, 0.4], [0.16, 0.16, 0.06], t)
      g.rod([-0.39, 0.18, 0.13], [-0.42, 1.51, 0.25], 0.065, t, 0.022)
      if (kind === 'warden') for (const s of both) g.ball([s * 0.32, 0.94, 0], [0.28, 0.24, 0.34], t)
    } else if (kind === 'archer') {
      if (!customArcher)
        g.rope(
          [
            [-0.25, 0.25, 0.33],
            [-0.68, 0.89, 0.33],
            [-0.22, 1.59, 0.33],
          ],
          0.064,
          t,
        )
    } else if (kind === 'scout') {
      g.rod([-0.31, 0.23, 0.09], [-0.31, 1.87, 0.09], 0.03, timber)
      g.box([-0.51, 1.67, 0.08], [0.43, 0.34, 0.08], t)
    } else if (kind === 'berserker') {
      for (const s of both) g.ball([s * 0.33, 0.91, 0], [0.23, 0.24, 0.3], role === 4 ? brass : c)
      g.rod([-0.48, 0.16, 0.12], [-0.51, 1.92, 0.17], 0.074, t)
    } else {
      const witch = kind === 'witch',
        mage = kind === 'mage',
        seer = kind === 'seer'
      g.rod([0, 0.08, 0], [0, 0.83, 0], 0.41, witch ? linen : c, 0.23)
      g.rod([-0.43, 0.11, 0.21], [-0.43, 1.71, 0.21], 0.045, timber)
      g.ball(
        [-0.43, 1.71, 0.21],
        [0.18, 0.21, 0.18],
        witch ? 0x72dd62 : mage ? 0x79deff : seer ? t : 0xc367f7,
      )
      if (witch) for (const s of both) g.ball([s * 0.42, 1, -0.28], [0.29, 0.49, 0.18], linen)
      if (mage) g.rod([0, 1.3, 0], [0, 2.08, 0], 0.25, 0x63cbee, 0.01)
      if (seer) g.ball([0, 1.32, -0.27], [0.58, 0.58, 0.13], t)
      if (kind === 'warlock')
        for (const s of both) g.rod([s * 0.22, 1, -0.22], [s * 0.68, 1.84, -0.26], 0.21, ink, 0.02)
      if (kind === 'wizard') g.box([0.31, 0.71, 0.31], [0.59, 0.47, 0.23], t)
    }
  }
  dress(g, c)
  return g.mesh()
}
