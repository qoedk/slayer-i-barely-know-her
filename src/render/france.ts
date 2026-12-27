import { carriage, flanks, pivot, throwingBeam, recurve, quiver } from './workshop'
import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
const blue = 0x1841a0,
  stone = 0xffeac3,
  gold = 0xffbf3a,
  ink = 0x222849,
  red = 0xb01c47,
  wood = 0x894627
function turret(g: Batch, x: number, z: number, y: number, r: number, c: number) {
  g.rod([x, 0, z], [x, y, z], r, stone, r, 10)
  for (const h of [0.14, y * 0.7, y]) g.rod([x, h, z], [x, h + 0.12, z], r * 1.14, gold)
  g.rod([x, y + 0.1, z], [x, y + r * 2.7, z], r * 1.32, c, 0.01, 10)
  g.ball([x, y + r * 2.7, z], [0.1, 0.14, 0.1], gold)
  for (let i = 0; i < 6; i++)
    g.ball([x + r * Math.sin(i * 1.047), y * 0.82, z + r * Math.cos(i * 1.047)], [0.095, 0.27, 0.09], ink)
}
export function gothic(kind: string, seed: number, rival = false) {
  const root = new Group(),
    g = new Batch(),
    c = rival ? red : blue
  const box = (x: number, y: number, z: number, w: number, h: number, d: number, t: number) =>
    g.box([x, y + h / 2, z], [w, h, d], t)
  if (kind === 'temple') turret(g, 0, 0, 1.56, 0.68, c)
  else if (kind === 'road' || kind === 'bridge') {
    box(0, 0, 0, 2.04, 0.12, 2.04, stone)
    for (const s of [-1, 1]) {
      box(s * 0.8, 0.12, 0, 0.1, 0.04, 2, c)
      if (kind === 'bridge') turret(g, s * 0.82, 0, 0.62, 0.18, c)
    }
  } else if (kind === 'tower') {
    turret(g, 0, 0, 3.8, 1, c)
    box(0, 3.98, 0, 1.6, 0.68, 1.6, c)
  } else if (kind === 'farm') {
    for (let j = -2; j <= 2; j++) {
      for (const s of [-1, 1]) box(s * 1.9, 0, j * 0.84, 0.14, 0.94, 0.13, wood)
      for (let i = -4; i <= 4; i++)
        g.ball([i * 0.41, 0.72, j * 0.84], [0.39, 0.38, 0.31], i % 2 ? 0x72933b : 0x507026)
      g.rod([-2, 0.75, j * 0.84], [2, 0.75, j * 0.84], 0.09, wood)
    }
    turret(g, -1.7, -1.6, 1.16, 0.47, red)
  } else {
    const main = kind === 'hall',
      keep = kind === 'outpost',
      port = kind === 'harbour' || kind === 'boathouse',
      chapel = kind === 'sanctum'
    const w = main ? 5.3 : keep ? 3.5 : kind === 'house' ? 2.4 : chapel ? 2.16 : 3.58,
      h = main ? 3.53 : keep ? 2.69 : chapel ? 3.25 : kind === 'library' ? 2.62 : 1.55,
      d = main ? 4.3 : port ? 1.52 : 2.33,
      z = main ? 0 : -0.6
    box(0, 0, z, w, h, d, stone)
    for (const s of [-1, 1]) {
      g.box(
        [s * w * 0.253, h + w * 0.19, z],
        [w * 0.73, 0.24, d + 0.46],
        kind === 'house' && seed % 2 ? red : c,
        [0, 0, -s * 0.73],
      )
      for (let i = 0; i < 4; i++) box(s * w * 0.5, 0, z + d * (i / 3 - 0.5), 0.22, h + 0.18, 0.22, 0xc4a687)
      for (let i = 1; i <= 2; i++)
        g.ball([s * w * i * 0.19, h * 0.66, z + d / 2], [0.16, h * 0.23, 0.08], ink)
    }
    box(0, h, z, 0.16, w * 0.4, d + 0.34, gold)
    box(0, 0, z + d / 2, 0.72, 1.06, 0.16, wood)
    g.ball([0, 1, z + d / 2], [0.36, 0.41, 0.09], wood)
    if (main || keep || chapel || kind === 'library') {
      for (const s of [-1, 1])
        turret(g, s * w * 0.5, z + d * 0.52, h + (main ? 1 : 0.1), main ? 0.75 : 0.46, c)
      if (main || keep) for (const s of [-1, 1]) turret(g, s * w * 0.5, z - d * 0.5, h + 0.3, 0.56, c)
      if (chapel || main) turret(g, 0, z - d * 0.42, h + 1.6, 0.55, c)
      for (let i = 0; i < 10; i++)
        g.ball(
          [0.44 * Math.sin(0.628 * i), h * 0.81 + 0.44 * Math.cos(0.628 * i), z + d / 2 + 0.06],
          [0.18, 0.18, 0.1],
          i % 2 ? red : c,
        )
      g.ball([0, h * 0.81, z + d / 2], [0.32, 0.32, 0.14], gold)
    }
    if (kind === 'mine') {
      for (const sign of [-1, 1]) g.rod([sign * 1.25, 0, 1.3], [0, 3.8, 1.3], 0.15, wood)
      g.rod([0, 3.67, -1], [0, 3.67, 2.1], 0.16, wood)
      g.rod([0, 2.56, 2], [0, 3.67, 2], 0.04, ink)
      g.box([0, 2.31, 2], [0.86, 0.52, 0.73], gold)
    }
    if (kind === 'workshop')
      for (const s of [-1, 1]) {
        g.rod([s * 1.26, 1.24, 1.6], [s * 1.26, 1.24, 1.95], 1.13, c)
        for (let j = 0; j < 4; j++) g.box([s * 1.26, 1.24, 1.98], [2.22, 0.11, 0.08], gold, [0, 0, j * 0.785])
      }
    if (port) {
      box(0, 0, 1, 4.6, 0.29, 2.6, wood)
      for (const s of [-1, 1]) turret(g, 1.97 * s, 1.81, kind === 'harbour' ? 2.56 : 0.71, 0.31, c)
    }
    if (kind === 'barracks')
      for (const s of [-1, 1]) {
        box(s * 1.35, 0, 1.25, 1.25, 1.4, 1.5, wood)
        g.rod([s * 1.35, 1.4, 1.25], [s * 1.35, 2.77, 1.25], 1, red, 0, 4)
        box(s * 1.35, 0, 2, 0.61, 1.09, 0.22, ink)
      }
    if (kind === 'range')
      for (const x of [-1.4, 0, 1.4]) {
        box(x, 0, 1.52, 1.36, 0.15, 1.51, 0x598343)
        for (const d of flanks) {
          g.rod([x + d * 0.44, 0.14, 1.86], [x, 1.23, 1.35], 0.075, wood)
          box(x + d * 0.59, 0.15, 1.59, 0.094, 0.1, 1.39, stone)
        }
        g.rod([x, 1.24, 1.67], [x + 0.34, 1.42, 2.19], 0.029, wood)
        box(x + 0.34, 1.32, 2.19, 0.052, 0.19, 0.16, blue)
        box(x, 0, 1.42, 0.15, 1.27, 0.15, wood)
        for (let i = 0; i < 3; i++)
          g.rod([x, 1.25, 1.4 + i * 0.1], [x, 1.25, 1.5 + i * 0.1], 0.6 - i * 0.2, i % 2 ? stone : red)
      }
    if (kind === 'forge')
      for (const s of [-1, 1]) {
        box(s, 0, -0.8, 0.74, 3.8, 0.72, ink)
        g.ball([s, 0.6, 0.71], [0.57, 0.82, 0.39], 0xff6420)
      }
    if (kind === 'yard')
      for (let j = 0; j < 7; j++)
        g.rod([-2, 0.24 + j * 0.32, 1 + (j % 2) * 0.51], [2, 0.24 + j * 0.32, 1 + (j % 2) * 0.51], 0.26, wood)
    if (kind === 'workshop' || kind === 'mine') {
      for (const s of [-1, 1]) g.rod([s * 1.38, 1.04, 1.28], [s * 1.68, 1.04, 1.28], 1.06, wood)
      if (kind === 'mine')
        for (let i = -3; i <= 3; i++)
          g.rock([i * 0.46, 0.48, 1.81], [0.58, i % 2 ? 0.87 : 1.52, 0.62], 0x717384)
      else g.rod([0, 0.6, 1], [0, 3.3, 1.94], 0.25, gold)
    }
    if (kind === 'store')
      for (let j = -1; j <= 1; j++) g.rod([j * 1.22, 0, 1.3], [j * 1.22, 1.62, 1.3], 0.57, wood, 0.5)
  }
  root.name = 'gothic-' + kind
  root.add(g.mesh())
  return root
}
export function boar(g: Batch) {
  g.ball([0, 0.7, 0], [0.48, 0.46, 0.88], wood)
  g.ball([0, 0.81, 0.76], [0.41, 0.4, 0.5], wood)
  g.ball([0, 0.7, 1.17], [0.24, 0.18, 0.17], 0xda886b)
  for (let j = -4; j <= 2; j++)
    g.rod([0, 0.95, j * 0.17], [0, 1.44 + j * 0.06, j * 0.17 - 0.2], 0.16, ink, 0.02)
  for (const s of [-1, 1]) {
    g.rod([s * 0.18, 0.62, 1], [s * 0.39, 0.95, 1.24], 0.1, stone, 0.01)
    g.ball([s * 0.29, 0.94, 1], [0.08, 0.08, 0.08], ink)
    g.rod([s * 0.23, 1, 0.65], [s * 0.37, 1.35, 0.49], 0.16, wood, 0.01)
  }
}
export function coutureGear(kind: Unit, rival: boolean, role: number) {
  const g = new Batch(),
    c = rival ? red : blue
  if (kind === 'catapult') {
    const { g: base, arm } = carriage(wood, ink, c)
    throwingBeam(arm, wood, gold)
    arm.rock([0, 0.91, -0.92], [0.29, 0.29, 0.29], gold)
    for (const d of flanks) {
      const x = d * 0.49
      base.rod([x, 0.58, 0], [x, 1.49, 0], 0.16, stone, 0.186)
      base.rod([x, 1.49, 0], [x, 2.05, 0], 0.237, c, 0)
      base.rod([x, 1.97, 0], [x, 2.12, 0], 0.056, gold, 0)
      base.rod([x, 1.29, 0], [d * 0.73, 1.29, 0], 0.106, gold)
      base.box([x, 0.82, 0.59], [0.108, 0.51, 0.51], c)
      base.box([x, 0.85, 0.59], [0.12, 0.074, 0.51], gold)
    }
    return pivot(base, arm)
  }
  if (kind === 'ram') {
    g.box([0, 0.42, 0], [1.27, 0.32, 2], wood)
    for (const s of [-1, 1]) {
      for (const z of [-0.67, 0.67]) g.rod([s * 0.55, 0.39, z], [s * 0.83, 0.39, z], 0.41, gold)
    }
    g.rod([0, 0.97, -0.7], [0, 0.97, 1.53], 0.33, c)
    g.rod([0, 0.97, 1.5], [0, 0.97, 1.98], 0.44, gold, 0.04)
    return g.mesh()
  }
  const knight = kind === 'berserker' || kind === 'guard' || kind === 'warden'
  g.box([0, 0.67, -0.23], [0.68, 0.78, 0.14], c)
  if (knight) {
    g.rod([0, 1, 0], [0, 1.38, 0], 0.26, 0x939ba8, 0.22)
    g.box([0, 1.15, 0.237], [0.4, 0.067, 0.067], ink)
    g.ball([0, 1.46, -0.14], [0.113, 0.23, 0.35], role === 4 ? gold : red)
    const r = kind === 'warden' ? 0.49 : 0.31
    g.box([0.34, 0.73, 0.34], [1.44 * r, 1.8 * r, 0.13], c)
    g.rod([0.34, 0.8, 0.42], [0.34, 0.26, 0.42], 0.16, gold, 0.01, 4)
    g.rod([-0.4, 0.31, 0.14], [-0.44, kind === 'berserker' ? 2.19 : 1.45, 0.36], 0.067, gold, 0.018)
    if (kind === 'berserker') for (const s of [-1, 1]) g.ball([s * 0.32, 0.92, 0], [0.26, 0.19, 0.3], gold)
  } else if (!role && kind === 'archer') {
    recurve(g, wood, gold, 0.792, -0.4)
    quiver(g, ink, red, true)
    g.rod([0, 1.15, 0], [0, 1.55, -0.23], 0.34, c, 0.01)
    g.rod([0.13, 1.23, 0], [0.4, 1.59, -0.3], 0.084, red, 0, 5)
  } else if (!role && kind === 'mage') {
    g.rod([0, 1.15, 0], [0, 1.67, -0.17], 0.34, c, 0.02)
    g.rod([0, 0.78, 0], [0, 0.94, 0], 0.41, stone, 0.27)
    g.rod([-0.45, 0.11, 0.21], [-0.45, 1.52, 0.21], 0.046, gold)
    for (const d of flanks) {
      g.rod([-0.45, 1.36, 0.21], [-0.45 + d * 0.253, 1.6, 0.21], 0.059, gold)
      g.rod([-0.45 + d * 0.253, 1.6, 0.21], [-0.45 + d * 0.178, 1.91, 0.21], 0.079, 0x88ddff, 0, 5)
    }
    g.rock([-0.45, 1.71, 0.21], [0.139, 0.34, 0.139], 0x2698fb)
  } else if (kind === 'archer' || kind === 'scout') {
    g.rod([0, 1.15, 0], [0, 1.55, -0.23], 0.34, c, 0.01)
    g.rod([-0.44, 0.32, 0.23], [-0.44, 1.52, 0.23], 0.042, wood)
    if (kind === 'archer') g.rod([-0.86, 0.93, 0.32], [0.13, 0.93, 0.32], 0.075, gold)
    else g.box([-0.68, 1.46, 0.21], [0.48, 0.36, 0.09], red)
  } else {
    const k = ['seer', 'mage', 'warlock', 'wizard', 'witch'].indexOf(kind)
    g.rod([0, 1.17, 0], [0, 1.59 + k * 0.09, 0], 0.32, c, k === 2 ? 0.35 : 0.02)
    g.rod([-0.42, 0.14, 0.21], [-0.42, 1.61, 0.21], 0.04, gold)
    for (let i = 0; i < k + 2; i++)
      g.ball(
        [-0.42 + 0.23 * Math.sin((i * 6.28) / (k + 2)), 1.57 + 0.23 * Math.cos((i * 6.28) / (k + 2)), 0.22],
        [0.136, 0.14, 0.12],
        [gold, 0x52ceff, red, 0xc087ff, 0x35cc67][k] ?? gold,
      )
    if (k === 3) g.box([0.34, 0.84, 0.27], [0.56, 0.46, 0.23], wood)
    if (k === 4) for (const s of [-1, 1]) g.ball([s * 0.42, 1, -0.28], [0.29, 0.49, 0.18], stone)
  }
  return g.mesh()
}
