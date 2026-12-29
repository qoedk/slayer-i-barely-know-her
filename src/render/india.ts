import { carriage, flanks, pivot, throwingBeam, recurve, quiver } from './workshop'
import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
const rose = 0xce2562,
  teal = 0x077a79,
  honey = 0xffb52f,
  cream = 0xffdfad,
  stone = 0xd77a4f,
  shade = 0x511f3c,
  dark = 0x252031
export function haveli(kind: string, seed: number, rival = false) {
  const root = new Group(),
    g = new Batch(),
    dye = rival ? 0x772558 : teal,
    trim = rival ? 0xb31f48 : 0xed921b
  const slab = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) =>
    g.box([x, y + h / 2, z], [w, h, d], c)
  function dome(x: number, y: number, z: number, r: number, c = dye) {
    g.rod([x, y, z], [x, y + r * 0.39, z], r * 0.94, cream, r * 0.89, 14)
    g.ball([x, y + r * 0.78, z], [r, r * 0.81, r], c)
    g.rod([x, y + r * 1.14, z], [x, y + r * 1.91, z], r * 0.83, c, r * 0.06, 14)
    g.ball([x, y + r * 1.91, z], [r * 0.14, r * 0.19, r * 0.14], honey)
  }
  function kiosk(x: number, y: number, z: number, r: number, h: number) {
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        g.rod(
          [x + i * r * 0.66, y, z + j * r * 0.66],
          [x + i * r * 0.66, y + h, z + j * r * 0.66],
          r * 0.18,
          stone,
          r * 0.145,
        )
    slab(x, y + h, z, 2.4 * r, 0.16, 2.4 * r, cream)
    dome(x, y + h + 0.13, z, r)
  }
  function court(x: number, y: number, z: number, w: number, d: number, h: number, n: number) {
    slab(x, y, z, w + 0.32, 0.23, d + 0.32, stone)
    slab(x, y + 0.22, z, w, h, d, 0xf2ab73)
    for (const s of [-1, 1]) {
      for (let j = 0; j < n; j++) {
        const a = x + ((j - (n - 1) * 0.5) * w) / n,
          l = z + (s * d) / 2,
          r = (w / n) * 0.31
        slab(a, y + 0.23, l, r * 2, h * 0.54, 0.06, shade)
        g.ball([a, y + 0.23 + h * 0.54, l], [r, h * 0.31, 0.07], shade)
        slab(a, y + 0.21, l, r * 1.94, 0.11, 0.14, honey)
      }
      slab(x + (s * w) / 2, y + 0.3, z, 0.065, h * 0.72, d * 0.71, dye)
      for (const i of [-1, 1]) slab(x + s * w * 0.49, y + 0.24, z + i * d * 0.49, 0.18, h, 0.18, cream)
    }
    slab(x, y + h + 0.23, z, w + 0.52, 0.16, d + 0.52, cream)
    slab(x, y + h + 0.39, z, w + 0.14, 0.12, d + 0.14, trim)
  }
  if (kind === 'hall') {
    court(0, 0, 0, 7.8, 5.3, 1.94, 7)
    court(0, 2.45, 0, 4.46, 3.98, 1.58, 3)
    dome(0, 4.5, 0, 1.64)
    for (const s of [-1, 1]) {
      for (const f of [-1, 1]) kiosk(s * 3.35, 2.42, f * 1.99, 0.84, 1.13)
      slab(s * 1.25, 0, 3.1, 0.33, 1.18, 1.6, stone)
    }
    for (let i = 0; i < 5; i++) slab(0, i * 0.16, 3.95 - i * 0.29, 2.28, 0.17, 0.31, cream)
    root.scale.setScalar(0.87)
  } else if (kind === 'tower' || kind === 'outpost') {
    const h = kind === 'tower' ? 3.26 : 1.55
    for (let j = 0; j < 4; j++)
      g.rod(
        [0, (j * h) / 4, 0],
        [0, ((j + 1) * h) / 4, 0],
        1.29 - j * 0.08,
        j % 2 ? stone : cream,
        1.21 - j * 0.08,
        8,
      )
    if (kind === 'outpost') for (const s of [-1, 1]) kiosk(s * 1.41, 0.2, 0, 0.62, 0.83)
    kiosk(0, h, 0, 1.03, 1.22)
    g.rod([0, h + 0.5, 0.8], [0, h + 0.5, 1.32], 0.47, trim, 0.47, 12)
  } else if (kind === 'farm' || kind === 'sanctum') {
    const well = kind === 'sanctum'
    for (let j = 0; j < 4; j++) {
      const a = 2.16 - j * 0.38
      for (const s of [-1, 1]) {
        slab(0, 0, s * a, a * 2 + 0.4, well ? 1.24 - j * 0.28 : 0.22, 0.39, well ? stone : 0x579442)
        slab(s * a, 0, 0, 0.39, well ? 1.24 - j * 0.28 : 0.22, a * 2 - 0.38, well ? cream : 0x92b639)
        if (!well)
          for (const t of [-1, 1])
            g.ball([s * (j - 0.9), 0.29, t * 1.8], [0.27, 0.23, 0.27], j % 2 ? rose : honey)
      }
    }
    slab(0, 0.15, 0, 1.91, 0.1, 1.91, 0x269da6)
    if (well) for (const s of [-1, 1]) kiosk(s * 1.86, 1.2, -1.7, 0.64, 0.85)
    else
      for (let j = 0; j < 7; j++)
        g.ball([0.47 * Math.cos(j * 0.898), 0.47, 0.47 * Math.sin(j * 0.898)], [0.24, 0.45, 0.24], rose)
  } else if (kind === 'harbour' || kind === 'boathouse') {
    for (let j = -5; j <= 5; j++) slab(0.43 * j, -0.23, 0, 0.39, 0.39, 4.78, 0x8b4637)
    if (kind === 'harbour') for (const s of [-1, 1]) kiosk(s * 1.32, 0.16, -0.95, 0.89, 1.01)
    else {
      court(0, 0.14, -0.96, 3.58, 1.7, 1.21, 3)
      g.ball([0, 0.5, 1.05], [0.62, 0.45, 1.43], trim)
    }
  } else if (kind === 'obelisk') {
    g.rod([0, 0, 0], [0, 4, 0], 0.72, stone, 0.29, 8)
    dome(0, 4, 0, 0.61, trim)
  } else {
    const house = kind === 'house'
    court(
      0,
      0,
      house ? 0 : -0.7,
      house ? 2.54 : kind === 'barracks' ? 4.44 : 3.34,
      house ? 2.3 : 2.06,
      house ? 1.29 : 1.56,
      house ? 2 : 3,
    )
    if (house) {
      dome(-0.47, 1.78, 0, 0.65, seed % 2 ? rose : dye)
      slab(0.69, 1.8, 0, 0.75, 0.32, 1, trim)
    }
    if (kind === 'barracks') {
      dome(0, 2, -0.7, 1.1, rose)
      for (const s of [-1, 1]) {
        g.rod([s * 1.61, 0, 1], [s * 0.96, 2.58, 1.44], 0.31, cream, 0.02)
        dome(s * 1.61, 2, -0.78, 0.53)
      }
    }
    if (kind === 'library') {
      court(0, 2, -0.7, 2.27, 1.78, 1.11, 2)
      dome(0, 3.62, -0.7, 0.87, trim)
    }
    if (kind === 'range')
      for (const x of [-1.34, 0, 1.34]) {
        slab(x, 0, 1.3, 0.16, 1.25, 0.16, stone)
        slab(x, 0, 1.52, 1.33, 0.16, 1.22, cream)
        slab(x, 0.16, 1.55, 1.18, 0.06, 1.09, teal)
        g.rod([x, 0.21, 1.34], [x, 0.44, 1.34], 0.38, rose, 0.21)
        for (const d of flanks) {
          g.rod([x, 0.91, 1.27], [x + d * 0.44, 0.24, 1.77], 0.065, shade)
          g.rock([x + d * 0.37, 0.26, 1.88], [0.22, 0.11, 0.14], 0x508531)
          g.rock([x + d * 0.37, 0.35, 1.88], [0.106, 0.094, 0.1], rose)
        }
        for (let j = 0; j < 3; j++)
          g.rod([x, 1.32, 1.3 + j * 0.06], [x, 1.32, 1.37 + j * 0.06], 0.57 - 0.17 * j, j % 2 ? rose : honey)
      }
    if (kind === 'workshop')
      for (const s of [-1, 1]) {
        g.rod([s * 1.82, 1, 1.17], [s * 1.57, 1, 1.17], 0.98, dye, 0.98, 14)
        g.rod([s * 1.5, 0, 1], [s * 0.79, 3.48, 0.46], 0.13, stone)
      }
    if (kind === 'forge') {
      for (const s of [-1, 1]) g.rod([s, 1.9, -0.85], [s, 3.38, -0.85], 0.54, shade, 0.33)
      g.ball([0, 0.5, 1], [1, 0.74, 0.72], honey)
    }
    if (kind === 'mine')
      for (let j = 0; j < 8; j++)
        g.rock(
          [Math.cos(j) * 1.42, 0.3 + j * 0.12, 0.91 + Math.sin(j) * 0.67],
          [0.74, 0.81, 0.62],
          j % 2 ? cream : 0xd9abc3,
        )
    if (kind === 'store')
      for (const x of [-1.25, 0, 1.25]) {
        g.rod([x, 0, 1.12], [x, 1.4, 1.12], 0.55, stone, 0.5)
        dome(x, 1.4, 1.12, 0.52, trim)
      }
    if (kind === 'yard')
      for (let j = 0; j < 9; j++)
        g.rod(
          [-1.9, 0.26 + 0.47 * (j % 3), 0.55 + Math.floor(j / 3) * 0.51],
          [1.9, 0.26 + 0.47 * (j % 3), 0.55 + Math.floor(j / 3) * 0.51],
          0.24,
          0x834528,
        )
  }
  if (kind === 'yard')
    for (let j = 0; j < 4; j++) g.rod([-1.81, 2.2, -1 + j * 0.35], [1.81, 2.2, -1 + j * 0.35], 0.15, 0x754028)
  if (kind === 'workshop')
    for (const s of [-1, 1]) g.rod([s * 0.75, 2.5, -1.34], [s * 0.75, 2.5, -0.87], 0.85, dye, 0.85, 12)
  if (kind === 'mine') for (const s of [-1, 1]) g.rock([s * 1.41, 1.64, 0.36], [0.74, 1.12, 0.73], cream)
  root.name = 'haveli-' + kind
  root.add(g.mesh())
  return root
}
export function blackbuck(g: Batch) {
  g.ball([0, 0.74, 0], [0.34, 0.34, 0.8], 0x592c20)
  g.ball([0, 0.6, 0], [0.32, 0.22, 0.71], cream)
  g.rod([0, 0.75, 0.45], [0, 1.31, 0.76], 0.26, 0x562922, 0.16)
  g.ball([0, 1.35, 0.86], [0.21, 0.2, 0.3], 0x34202b)
  for (const s of [-1, 1]) {
    g.ball([s * 0.14, 1.41, 1.02], [0.052, 0.058, 0.06], cream)
    for (let i = 0; i < 6; i++)
      g.rod(
        [s * (0.12 + i * 0.042), 1.46 + i * 0.112, 0.81 - i * 0.052],
        [s * (0.162 + i * 0.042), 1.572 + i * 0.112, 0.758 - i * 0.052],
        0.054,
        i % 2 ? dark : 0x925c41,
        0.035,
      )
  }
}
export function elephant(g: Batch, fixedTrunk = true) {
  const hide = 0x837784
  g.ball([0, 0.88, 0], [0.66, 0.61, 1.06], hide)
  g.ball([0, 1.07, 1], [0.55, 0.56, 0.58], hide)
  g.box([0, 1.31, -0.04], [1.28, 0.24, 1.29], rose)
  for (const s of [-1, 1]) {
    g.ball([s * 0.55, 1.12, 0.93], [0.32, 0.47, 0.16], 0x715f73)
    g.ball([s * 0.34, 1.19, 1.41], [0.063, 0.073, 0.06], dark)
    g.rod([s * 0.26, 0.91, 1.38], [s * 0.32, 0.63, 1.95], 0.095, cream, 0.024)
    g.box([s * 0.64, 0.98, -0.04], [0.08, 0.7, 1.34], teal)
    for (let j = 0; j < 4; j++) g.ball([s * 0.69, 0.62, j * 0.33 - 0.5], [0.07, 0.116, 0.067], honey)
  }
  if (fixedTrunk) {
    g.rod([0, 1.11, 1.35], [0, 0.35, 1.63], 0.21, hide, 0.14)
    g.rod([0, 0.35, 1.63], [0, 0.54, 1.95], 0.14, hide, 0.098)
  }
  g.ball([0, 1.42, 1.42], [0.17, 0.23, 0.089], honey)
}
export function processionUniform(g: Batch, c = teal) {
  for (let i = 0; i < 3; i++)
    g.ball([0, 1.17 + i * 0.077, 0], [0.283 - i * 0.033, 0.12, 0.28 - i * 0.033], i === 1 ? honey : c)
  g.box([0, 0.75, -0.24], [0.57, 0.67, 0.13], c)
}

export function processionGear(kind: Unit, rival: boolean, role: number) {
  const g = new Batch(!role && (kind === 'archer' || kind === 'mage')),
    c = rival ? rose : teal
  if (kind === 'catapult') {
    const { g: base, arm } = carriage(shade, honey, c)
    throwingBeam(arm, shade, honey)
    arm.rock([0, 0.91, -0.92], [0.306, 0.33, 0.31], rose)
    for (const d of flanks) {
      base.rod([d * 0.57, 1.29, 0], [d * 0.63, 1.29, 0], 0.244, c, 0.19)
      base.rod([d * 0.63, 1.29, 0], [d * 0.67, 1.29, 0], 0.117, honey)
      for (let j = -1; j <= 1; j++) {
        arm.rod([0, 0.58, -0.92], [d * 0.32, 0.94, -0.92 + j * 0.18], 0.088, c, 0.027)
        base.rod([d * 0.57, 1.12, j * 0.09], [d * 0.59, 0.87, j * 0.115], 0.028, rose, 0.064)
      }
    }
    return pivot(base, arm)
  }
  if (kind === 'ram') {
    g.box([0, 0.54, 0], [1, 0.35, 1.91], c)
    for (const s of [-1, 1]) {
      for (const z of [-0.61, 0.61]) g.rod([s * 0.44, 0.33, z], [s * 0.69, 0.33, z], 0.33, stone)
      g.rod([s * 0.24, 0.65, 0.82], [s * 0.44, 1.21, 1.68], 0.16, cream, 0.03)
    }
    g.ball([0, 0.98, 0.18], [0.57, 0.48, 0.96], 0x746277)
    return g.mesh()
  }
  processionUniform(g, c)
  if (kind === 'berserker') {
    for (const s of [-1, 1]) g.rod([s * 0.46, 0.22, -0.28], [s * 0.46, 1.83, -0.28], 0.036, honey)
    g.ball([0, 1.81, -0.19], [0.67, 0.22, 0.63], role === 4 ? honey : c)
    if (role === 4)
      for (let j = -4; j <= 4; j++)
        g.rod([0, 1.81, -0.22], [j * 0.29, 2.91 - Math.abs(j) * 0.17, -0.37], 0.09, j % 2 ? teal : rose)
    if (role === 2) g.box([0, 0.32, 0], [1.31, 0.47, 1.06], honey)
  } else if (kind === 'guard' || kind === 'warden') {
    g.rod(
      [0.31, 0.68, 0.26],
      [0.31, 0.68, 0.42],
      kind === 'guard' ? 0.32 : 0.51,
      c,
      kind === 'guard' ? 0.32 : 0.51,
      12,
    )
    g.ball([0.31, 0.68, 0.44], [0.15, 0.15, 0.06], honey)
    g.rod([-0.33, 0.26, 0.23], [-0.44, 1.42, 0.21], 0.074, cream, 0.035)
    if (kind === 'warden') for (const s of [-1, 1]) g.ball([s * 0.38, 0.95, 0], [0.28, 0.21, 0.33], honey)
  } else if (!role && kind === 'archer') {
    recurve(g, shade, honey, 0.69, 0.45)
    quiver(g, rose, honey, true)
    g.rod([0, 1.27, 0], [0.28, 1.61, -0.14], 0.081, honey, 0.012)
  } else if (!role && kind === 'mage') {
    g.rod([-0.42, 0.08, 0.19], [-0.42, 1.47, 0.19], 0.04, honey)
    g.rod([-0.42, 1.38, 0.19], [-0.42, 1.54, 0.19], 0.065, rose, 0.259)
    g.rock([-0.42, 1.68, 0.19], [0.179, 0.26, 0.179], 0x4bddff)
    for (let i = -3; i <= 3; i++) {
      const x = Math.sin(i * 0.428),
        y = Math.cos(i * 0.428)
      g.rod([0, 0.69, -0.31], [x * 0.86, 0.69 + y * 0.94, -0.42], 0.046, teal, 0.145)
      g.rock([x * 0.86, 0.69 + y * 0.94, -0.42], [0.119, 0.12, 0.064], honey)
      g.rock([x * 0.86, 0.69 + y * 0.94, -0.36], [0.076, 0.084, 0.046], 0x2389f8)
    }
  } else if (kind === 'archer') {
    g.rope(
      [
        [-0.24, 0.28, 0.37],
        [-0.52, 0.88, 0.37],
        [-0.24, 1.49, 0.37],
      ],
      0.057,
      honey,
    )
  } else if (kind === 'scout') g.rod([-0.28, 0.61, 0.12], [-0.28, 1.65, 0.12], 0.03, shade)
  else {
    const tone =
      kind === 'witch' ? 0x7bc63f : kind === 'mage' ? 0x33c3ff : kind === 'warlock' ? 0x672168 : rose
    g.rod([-0.42, 0.08, 0.19], [-0.42, 1.56, 0.19], 0.04, honey)
    if (kind === 'wizard') g.rod([0, 0.7, 0.21], [0, 0.72, 0.69], 0.36, stone)
    if (kind === 'warlock') g.ball([0, 1.4, -0.23], [0.5, 0.51, 0.11], tone)
    if (kind === 'seer' || kind === 'mage')
      for (const s of [-1, 1])
        g.rod([s * 0.18, 0.73, -0.17], [s * (kind === 'mage' ? 0.76 : 0.51), 1.45, -0.22], 0.14, tone)
    if (role === 1) g.box([0.38, 0.67, 0.23], [0.35, 0.47, 0.3], cream)
    for (let i = 0; i < 5; i++)
      g.ball(
        [-0.42 + Math.sin(i * 1.257) * 0.15, 1.59 + Math.cos(i * 1.257) * 0.15, 0.19],
        [0.09, 0.12, 0.09],
        tone,
      )
  }
  return g.mesh()
}
