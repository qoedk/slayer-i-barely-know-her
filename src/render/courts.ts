import * as T from 'three'
import { Batch, dice, glow, type V } from './craft'
import { Sculpt, gold, glint, type P } from './queen/sculpt'

// The look of the three later courts: Amazon pavilions, Samurai halls and the Jaguar Court's
// stepped temples. Culture numbers follow the Faction index in data/dynasty.
const { sin, cos, PI } = Math
export const amazons = 2,
  samurai = 3,
  jaguar = 4
const wood = 0x7a4a2a,
  brass = 0xe0aa4a

function pavilion(g: Batch, root: T.Group, kind: string, seed: number) {
  const canvas = 0xf3e3c3,
    stripe = seed % 2 ? 0xb4472f : 0x2f6f8f
  const grand = kind === 'hall' || kind === 'outpost'
  g.rod([0, 0, 0], [0, 0.14, 0], 2, 0xb99b6b, 1.95, 14)
  if (kind === 'tower') {
    for (const x of [-1, 1])
      for (const z of [-1, 1]) g.rod([x * 0.95, 0.1, z * 0.95], [x * 0.7, 3.2, z * 0.7], 0.09, wood)
    for (let j = 0; j < 7; j++) g.box([0, 0.5 + j * 0.4, 0.86 - j * 0.02], [0.5, 0.05, 0.05], wood)
    g.box([0, 3.2, 0], [1.9, 0.12, 1.9], wood)
    for (const s of [-1, 1]) {
      g.box([s * 0.92, 3.5, 0], [0.06, 0.5, 1.9], canvas)
      g.box([0, 3.5, s * 0.92], [1.9, 0.5, 0.06], stripe)
    }
    g.rod([0, 3.95, 0], [0, 5, 0], 1.35, canvas, 0.05, 8)
    g.rod([0, 3.93, 0], [0, 4.1, 0], 1.38, stripe, 1.2, 8)
    g.rod([0, 4.9, 0], [0, 5.7, 0], 0.035, wood)
    g.box([0.2, 5.55, 0], [0.4, 0.2, 0.02], stripe)
  } else {
    const R = grand ? 1.8 : 1.5,
      wall = grand ? 1.05 : 0.8,
      peak = grand ? 3.3 : 2.4,
      y = 0.14
    g.rod([0, y, 0], [0, y + wall, 0], R, canvas, R, 14)
    g.rod([0, y + wall, 0], [0, peak, 0], R + 0.14, canvas, 0.08, 14)
    g.rod([0, y + wall - 0.03, 0], [0, y + wall + 0.17, 0], R + 0.16, stripe, R + 0.02, 14)
    g.rod([0, y + wall * 0.22, 0], [0, y + wall * 0.36, 0], R + 0.012, stripe, R + 0.012, 14)
    for (let i = 0; i < 7; i++) {
      const a = (i * 2 * PI) / 7
      g.rod(
        [sin(a) * (R + 0.1), y + wall + 0.08, cos(a) * (R + 0.1)],
        [sin(a) * 0.1, peak, cos(a) * 0.1],
        0.05,
        stripe,
        0.02,
        5,
      )
    }
    g.box([0, y + wall * 0.5, R - 0.03], [0.72, wall * 0.96, 0.1], 0x4a2f2a)
    for (const s of [-1, 1])
      g.box([s * 0.45, y + wall * 0.5, R], [0.16, wall, 0.06], stripe, [0, 0, s * 0.12])
    g.rod([0, peak - 0.1, 0], [0, peak + 0.95, 0], 0.04, wood)
    g.box([0.24, peak + 0.72, 0], [0.46, 0.22, 0.02], stripe)
    // A crescent finial, after the riders' light shields.
    g.rope(
      [
        [-0.17, peak + 1.1, 0],
        [0, peak + 0.96, 0],
        [0.17, peak + 1.1, 0],
      ],
      0.04,
      brass,
    )
    for (let i = 0; i < 4; i++) {
      const a = PI / 4 + (i * PI) / 2
      g.rod(
        [sin(a) * R, y + wall, cos(a) * R],
        [sin(a) * (R + 0.75), 0.05, cos(a) * (R + 0.75)],
        0.015,
        0xd8c8a0,
      )
      g.rod(
        [sin(a) * (R + 0.75), 0, cos(a) * (R + 0.75)],
        [sin(a) * (R + 0.8), 0.22, cos(a) * (R + 0.8)],
        0.03,
        wood,
      )
    }
    if (grand)
      for (const s of [-1, 1]) {
        g.rod([s * 1.75, 0.1, -0.5], [s * 1.75, 0.8, -0.5], 0.75, canvas, 0.75, 10)
        g.rod([s * 1.75, 0.8, -0.5], [s * 1.75, 1.75, -0.5], 0.85, stripe, 0.04, 10)
      }
    if (kind === 'barracks')
      for (let i = 0; i < 4; i++) {
        g.rod([-1.3 + i * 0.22, 0.1, 1.75], [-1.3 + i * 0.22, 1.9, 1.6], 0.022, wood)
        g.ball([1 + (i % 2) * 0.42, 0.42 + (i > 1 ? 0.3 : 0), 1.72], [0.2, 0.2, 0.05], i % 2 ? brass : stripe)
      }
    if (kind === 'range') {
      g.rod([1.35, 0.1, 1.55], [1.35, 1, 1.55], 0.04, wood)
      for (let i = 0; i < 3; i++)
        g.rod(
          [1.35, 1, 1.58 + i * 0.02],
          [1.35, 1, 1.6 + i * 0.02],
          0.42 - i * 0.14,
          i % 2 ? canvas : stripe,
          0.42 - i * 0.14,
          14,
        )
    }
    if (kind === 'store' || kind === 'house')
      for (let i = 0; i < (kind === 'store' ? 5 : 2); i++) {
        const x = -1.3 + i * 0.36
        g.ball([x, 0.36, 1.75], [0.16, 0.26, 0.16], 0xb5603a)
        g.rod([x, 0.56, 1.75], [x, 0.78, 1.75], 0.06, 0xb5603a, 0.09, 8)
      }
    if (kind === 'sanctum') {
      for (let i = 0; i < 3; i++) {
        const a = (i * 2 * PI) / 3
        g.rod([1.4 + sin(a) * 0.25, 0.1, 1.5 + cos(a) * 0.25], [1.4, 0.95, 1.5], 0.025, brass)
      }
      g.ball([1.4, 1, 1.5], [0.2, 0.09, 0.2], brass)
      root.add(glow(1.4, 1.25, 1.5, 0.8, 0xbfe8ff))
    }
    if (kind === 'library')
      for (let i = 0; i < 6; i++)
        g.rod(
          [1 + (i % 3) * 0.18, 0.3 + Math.floor(i / 3) * 0.2, 1.7],
          [1 + (i % 3) * 0.18, 0.3 + Math.floor(i / 3) * 0.2, 2],
          0.07,
          canvas,
          0.07,
          8,
        )
  }
}

function hall(g: Batch, root: T.Group, kind: string, seed: number) {
  const plaster = 0xf2ead8,
    timber = 0x3d2a24,
    tile = 0x2e3338,
    red = 0xb5372f
  const grand = kind === 'hall' || kind === 'outpost'
  const tiers = kind === 'tower' ? 3 : grand ? 2 : 1
  g.box([0, 0.16, 0], [3.9, 0.32, 3.7], 0x8d8a82)
  g.box([0, 0.36, 0], [3.6, 0.1, 3.4], 0xa9a69c)
  let y = 0.41,
    w = kind === 'tower' ? 2.3 : 3,
    d = kind === 'tower' ? 2.3 : 2.4
  const open = kind === 'dojo'
  for (let j = 0; j < tiers; j++) {
    const h = j ? 0.8 : 1.25
    if (open && !j) {
      // The school of arms is open on its front, with mats on the floor.
      g.box([0, y + h / 2, -d / 2 + 0.05], [w, h, 0.1], plaster)
      for (const s of [-1, 1]) g.box([s * (w / 2 - 0.05), y + h / 2, 0], [0.1, h, d], plaster)
      for (let i = 0; i < 3; i++)
        g.box([(i - 1) * 0.92, y + 0.03, 0.1], [0.86, 0.05, d - 0.5], i % 2 ? 0xc9b46a : 0xb7a55c)
      g.rod([0.9, y, 1.55], [0.9, y + 1.1, 1.55], 0.09, 0x8a6a45)
      g.rod([0.6, y + 0.8, 1.55], [1.2, y + 0.8, 1.55], 0.04, 0x8a6a45)
    } else g.box([0, y + h / 2, 0], [w, h, d], plaster)
    for (const x of [-1, -0.34, 0.34, 1])
      for (const z of [-1, 1]) g.box([(x * w) / 2, y + h / 2, (z * d) / 2], [0.1, h, 0.1], timber)
    g.box([0, y + h - 0.06, d / 2], [w, 0.1, 0.08], timber)
    if (!j && !open) {
      g.box([0, y + 0.5, d / 2 + 0.02], [0.8, 1, 0.06], timber)
      for (const s of [-1, 1]) g.box([s * 0.95, y + 0.72, d / 2 + 0.02], [0.5, 0.42, 0.05], 0xe8d9a8)
    }
    y += h
    // A flared roof: wide eaves, then two courses climbing to the ridge, with lifted corners.
    g.box([0, y + 0.05, 0], [w + 1, 0.1, d + 1], tile)
    g.box([0, y + 0.17, 0], [w + 0.55, 0.16, d + 0.55], tile)
    g.box([0, y + 0.08, 0], [w + 1.04, 0.04, d + 1.04], red)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1])
        g.box([sx * (w / 2 + 0.5), y + 0.14, sz * (d / 2 + 0.5)], [0.34, 0.1, 0.34], tile, [
          sz * -0.3,
          0,
          sx * 0.3,
        ])
    y += 0.25
    w *= 0.76
    d *= 0.76
  }
  g.box([0, y + 0.12, 0], [w + 0.35, 0.26, d * 0.7], tile)
  g.box([0, y + 0.33, 0], [w + 0.1, 0.2, d * 0.34], tile)
  g.box([0, y + 0.48, 0], [w + 0.5, 0.1, 0.14], timber)
  for (const s of [-1, 1]) g.ball([s * (w / 2 + 0.25), y + 0.6, 0], [0.09, 0.16, 0.09], brass)
  // A tall banner with an invented mark: a bar over a disc.
  for (const s of grand || kind === 'barracks' || kind === 'dojo' ? [-1, 1] : [1]) {
    g.rod([s * 1.75, 0.3, 1.6], [s * 1.75, 3, 1.6], 0.03, timber)
    g.box([s * 1.75 + 0.2, 2.15, 1.6], [0.36, 1.5, 0.02], seed % 2 ? red : 0x2c4f7a)
    g.box([s * 1.75 + 0.2, 2.55, 1.615], [0.22, 0.06, 0.01], plaster)
    g.ball([s * 1.75 + 0.2, 2.25, 1.615], [0.1, 0.1, 0.01], plaster)
  }
  if (kind === 'store')
    for (let i = 0; i < 3; i++) {
      g.rod([-1.3 + i * 0.5, 0.41, 1.5], [-1.3 + i * 0.5, 0.95, 1.5], 0.23, 0xc9b98a, 0.23, 12)
      g.rod([-1.3 + i * 0.5, 0.6, 1.5], [-1.3 + i * 0.5, 0.74, 1.5], 0.24, plaster, 0.24, 12)
    }
  if (kind === 'range') {
    g.rod([-1.35, 0.41, 1.5], [-1.35, 1.3, 1.5], 0.2, 0xcbb26a, 0.2, 10)
    g.rod([-1.35, 0.9, 1.5], [-1.35, 1, 1.5], 0.21, red, 0.21, 10)
  }
  if (kind === 'sanctum' || kind === 'library')
    for (const s of [-1, 1]) {
      g.ball([s * 1.2, 1.25, 1.35], [0.16, 0.22, 0.16], 0xf6e6c0)
      g.box([s * 1.2, 1.5, 1.35], [0.2, 0.04, 0.2], timber)
      root.add(glow(s * 1.2, 1.25, 1.35, 0.55, 0xffd9a0))
    }
  if (kind === 'house') {
    // A small tree in blossom by the door.
    g.rod([-1.6, 0.3, 1.5], [-1.5, 1.2, 1.45], 0.06, 0x5a3a2c, 0.03)
    for (let i = 0; i < 6; i++)
      g.ball(
        [-1.5 + sin(i * 1.1) * 0.3, 1.3 + cos(i * 1.7) * 0.18, 1.45 + cos(i * 1.1) * 0.3],
        [0.24, 0.2, 0.24],
        i % 2 ? 0xf6b6c8 : 0xfbd3dc,
      )
  }
}

function temple(g: Batch, root: T.Group, kind: string, seed: number) {
  const stone = 0xcbbd98,
    worn = 0xa99c7b,
    jade = 0x2f9e84,
    red = 0xb8432f,
    turquoise = 0x35a9bd
  const band = [jade, red, turquoise][seed % 3]!
  const grand = kind === 'hall' || kind === 'outpost',
    tall = kind === 'tower'
  const steps = tall ? 6 : grand ? 4 : 2
  const W = tall ? 2.9 : 3.8,
    D = tall ? 2.9 : 3.6,
    rise = tall ? 0.5 : 0.36
  for (let j = 0; j < steps; j++) {
    const k = 1 - (j * (tall ? 0.105 : 0.12)) / 1
    g.box([0, rise * (j + 0.5), 0], [W * k, rise, D * k], j % 2 ? worn : stone)
    g.box([0, rise * (j + 1) - 0.04, 0], [W * k + 0.03, 0.06, D * k + 0.03], j % 2 ? band : stone)
  }
  const top = rise * steps,
    k = 1 - steps * (tall ? 0.105 : 0.12)
  // The stair climbs the front face between two balustrades.
  for (let j = 0; j < steps * 3; j++)
    g.box(
      [0, (rise / 3) * (j + 0.5), (D / 2) * (1 - (j / (steps * 3)) * (1 - k)) + 0.12],
      [0.8, rise / 3, 0.3],
      0xddd0ad,
    )
  for (const s of [-1, 1])
    g.box([s * 0.5, top / 2, (D / 2) * ((1 + k) / 2) + 0.14], [0.14, 0.2, (D / 2) * (1 - k) + 0.5], band, [
      Math.atan2(top, (D / 2) * (1 - k) + 0.3),
      0,
      0,
    ])
  const w = W * k - 0.5,
    d = D * k - 0.5
  if (tall) {
    g.rod([0, top, 0], [0, top + 0.3, 0], 0.45, worn, 0.6, 8)
    root.add(glow(0, top + 0.6, 0, 1.3, 0xffb24a))
  } else if (kind === 'house' || kind === 'store' || kind === 'chinampa') {
    // Homes and stores keep a thatched roof over plastered walls.
    g.box([0, top + 0.45, -0.1], [w, 0.9, d], 0xe6d3a8)
    g.box([0, top + 0.4, d / 2 - 0.08], [0.6, 0.8, 0.06], 0x40302a)
    for (let j = 0; j < 5; j++)
      g.box(
        [0, top + 0.98 + j * 0.2, -0.1],
        [w + 0.5 - j * 0.6, 0.22, d + 0.5 - j * 0.42],
        j % 2 ? 0xa8843f : 0xb9944c,
      )
  } else {
    g.box([0, top + 0.55, -0.15], [w, 1.1, d - 0.2], stone)
    g.box([0, top + 0.45, d / 2 - 0.24], [0.7, 0.9, 0.08], 0x2e2622)
    g.box([0, top + 1.16, -0.15], [w + 0.2, 0.14, d], band)
    g.box([0, top + 1.3, -0.15], [w + 0.1, 0.14, d - 0.1], stone)
    // Roof comb, cut like a row of teeth.
    for (let i = 0; i < 5; i++)
      g.box(
        [(i - 2) * (w / 5.5), top + 1.62 + (i % 2 ? 0 : 0.12), -0.3],
        [w / 7, 0.55, 0.16],
        i % 2 ? stone : band,
      )
    if (grand)
      for (const s of [-1, 1]) g.ball([s * (w / 2 - 0.1), top + 0.6, d / 2 - 0.2], [0.2, 0.26, 0.2], 0xe6c44d)
  }
  // Feather standards: a fan of plumes on a pole.
  for (const s of grand || kind === 'barracks' ? [-1, 1] : [-1]) {
    const x = s * (W / 2 - 0.25),
      z = D / 2 - 0.2
    g.rod([x, 0.3, z], [x, 2.4, z], 0.03, wood)
    for (let i = -2; i <= 2; i++)
      g.box(
        [x + sin(i * 0.4) * 0.3, 2.5 + cos(i * 0.4) * 0.3, z],
        [0.09, 0.5, 0.02],
        [jade, red, 0xe6c44d][(i + 2) % 3]!,
        [0, 0, -i * 0.4],
      )
  }
  if (kind === 'barracks')
    for (let i = 0; i < 3; i++) {
      g.ball([-0.9 + i * 0.9, top + 0.5, d / 2 - 0.1], [0.24, 0.24, 0.05], [red, jade, turquoise][i]!)
      g.ball([-0.9 + i * 0.9, top + 0.5, d / 2 - 0.07], [0.1, 0.1, 0.04], 0xe6c44d)
    }
  if (kind === 'sanctum') {
    // A disc of polished black glass, which shows a caster exactly what she is doing.
    g.ball([0, top + 2.25, -0.2], [0.42, 0.42, 0.06], 0x15171c)
    g.rod([0, top + 2.25, -0.26], [0, top + 2.25, -0.2], 0.48, 0xe6c44d, 0.48, 16)
    root.add(glow(0, top + 2.25, 0, 1, 0x9fe6d8))
  }
  if (kind === 'store')
    for (let i = 0; i < 4; i++)
      g.ball([-1.2 + i * 0.36, 0.3 + rise, D / 2 - 0.35], [0.14, 0.2, 0.14], i % 2 ? 0x7a3f24 : 0x9a5a2c)
  if (kind === 'range')
    for (let i = 0; i < 4; i++)
      g.rod([1.1 + i * 0.12, rise, D / 2 - 0.3], [1.2 + i * 0.12, 1.7, D / 2 - 0.5], 0.018, wood)
}

// A floating garden: a reed raft of rich soil, staked at the corners.
function garden(g: Batch) {
  g.box([0, 0.03, 0], [4, 0.05, 4], 0x3c8ea0)
  g.box([0, 0.13, 0], [3.5, 0.18, 3.5], 0x7b6336)
  g.box([0, 0.24, 0], [3.2, 0.08, 3.2], 0x4b3524)
  for (const x of [-1, 1])
    for (const z of [-1, 1]) g.rod([x * 1.7, 0, z * 1.7], [x * 1.7, 0.9, z * 1.7], 0.05, 0x8a7a48)
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 5; j++) {
      const x = -1.2 + i * 0.6,
        z = -1.2 + j * 0.6
      if ((i + j) % 2) {
        g.rod([x, 0.28, z], [x, 1.05, z], 0.03, 0x5f9b3d)
        g.ball([x + 0.06, 0.8, z], [0.06, 0.14, 0.06], 0xe9c24a)
        g.box([x, 0.7, z], [0.4, 0.02, 0.08], 0x4f8a37, [0, i + j, 0.4])
      } else g.ball([x, 0.34, z], [0.2, 0.12, 0.2], i % 2 ? 0xd9862e : 0x4f8a37)
    }
}

export function court(culture: number, kind: string, seed: number) {
  const root = new T.Group(),
    g = new Batch()
  if (kind === 'chinampa') garden(g)
  else if (culture === amazons) pavilion(g, root, kind, seed)
  else if (culture === samurai) hall(g, root, kind, seed)
  else temple(g, root, kind, seed)
  root.add(g.mesh())
  root.userData.smoke = []
  if (kind === 'hall') root.scale.setScalar(culture === jaguar ? 1.35 : 1.47)
  return root
}

// A packed building on the road: a covered wagon with the canvas rolled on top.
export function wagon() {
  const g = new Batch()
  g.box([0, 0.55, 0], [1.3, 0.16, 2.3], wood)
  for (const s of [-1, 1]) {
    g.box([s * 0.62, 0.8, 0], [0.06, 0.4, 2.3], 0x8a5a32)
    for (const z of [-0.75, 0.75]) g.rod([s * 0.66, 0.42, z], [s * 0.78, 0.42, z], 0.42, 0x5a3d26, 0.42, 12)
  }
  for (let i = 0; i < 4; i++)
    g.rod(
      [-0.55, 1 + (i % 2) * 0.24, -0.8 + i * 0.5],
      [0.55, 1 + (i % 2) * 0.24, -0.8 + i * 0.5],
      0.2,
      i % 2 ? 0xb4472f : 0xf3e3c3,
    )
  g.rod([0, 0.6, 1.15], [0, 0.5, 2.2], 0.04, wood)
  return g.mesh()
}

// Trees for the home shore: cypress and olive, pine and blossom, or deep jungle.
export function grove(culture: number) {
  const g = new Batch(),
    rand = dice(207 + culture)
  for (let i = 0; i < 68; i++) {
    const x = rand(-15, 14),
      z = i < 48 ? rand(-19, -11) : rand(-11, -5),
      h = rand(2.6, 5)
    const pick = rand()
    if (z > -11 && x > -12 && x < 11) continue
    const base: V = [x, 0.63, z]
    if (culture === amazons) {
      if (pick < 0.5) {
        g.rod(base, [x, 0.63 + h * 0.2, z], 0.12, 0x6a4a33)
        g.rod([x, 0.63 + h * 0.15, z], [x, 0.63 + h * 1.2, z], 0.5, i % 2 ? 0x2f5a3c : 0x24503a, 0.03, 7)
      } else {
        g.rod(base, [x + 0.15, 0.63 + h * 0.4, z], 0.16, 0x77664f, 0.09)
        for (let n = 0; n < 5; n++)
          g.ball(
            [x + 0.15 + sin(n * 1.3) * 0.6, 0.63 + h * 0.45 + cos(n * 2.1) * 0.25, z + cos(n * 1.3) * 0.6],
            [0.7, 0.5, 0.7],
            n % 2 ? 0x8fa57c : 0x7d966f,
          )
      }
    } else if (culture === samurai) {
      if (pick < 0.45) {
        g.rod(base, [x + 0.2, 0.63 + h * 0.55, z], 0.14, 0x4f3328, 0.07)
        for (let n = 0; n < 7; n++)
          g.ball(
            [x + 0.2 + sin(n * 0.9) * 0.8, 0.63 + h * 0.6 + cos(n * 1.9) * 0.3, z + cos(n * 0.9) * 0.8],
            [0.62, 0.44, 0.62],
            n % 3 ? 0xf6b6c8 : 0xfde0e6,
          )
      } else {
        g.rod(base, [x, 0.63 + h, z], 0.15, 0x5b3d2b, 0.05)
        for (let n = 0; n < 4; n++)
          g.ball(
            [x + (n % 2 ? 0.3 : -0.25), 0.63 + h * (0.5 + n * 0.16), z],
            [1.15 - n * 0.2, 0.22, 0.9 - n * 0.15],
            n % 2 ? 0x2f5d43 : 0x3b6b4a,
          )
      }
    } else {
      g.rod(base, [x, 0.63 + h * 1.15, z], 0.2, 0x6b5136, 0.11)
      for (let n = 0; n < 6; n++)
        g.ball(
          [x + sin(n * 1.05) * 0.95, 0.63 + h * 1.15 + cos(n * 2.3) * 0.3, z + cos(n * 1.05) * 0.95],
          [1, 0.55, 1],
          n % 2 ? 0x1f6b3f : 0x2c8048,
        )
      for (let n = 0; n < 3; n++)
        g.rod(
          [x + sin(n * 2.1) * 0.7, 0.63 + h * 1.1, z + cos(n * 2.1) * 0.7],
          [x + sin(n * 2.1) * 0.75, 0.63 + h * 0.5, z + cos(n * 2.1) * 0.75],
          0.02,
          0x4c8a3c,
        )
      if (pick < 0.4)
        for (let n = 0; n < 5; n++)
          g.box([x + 1.2 + sin(n) * 0.2, 0.85, z + 0.6], [0.12, 0.6, 0.02], 0x3f9a4f, [0.5, n * 1.3, 0.5])
    }
  }
  return g.mesh()
}

// Each queen's headdress, in place of the northern coronet.
export function headdress(culture: number, head: T.Group, upper: T.Group, age: number) {
  const ornament = new Sculpt(),
    collar = new Sculpt()
  const ring = (n: number, y: number, size: P, paint: (j: number) => number, from = 0, to = n) => {
    for (let j = from; j < to; j++) {
      const a = (2 * PI * j) / n
      ornament.ball([sin(a) * 11.8, y, cos(a) * 9.4], size, paint(j))
    }
  }
  if (culture === amazons) {
    // A laurel band, a bronze crescent and a horsehair crest that grows with each age.
    ring(22, 9, [2.4, 1.2, 1.6], (j) => (j % 2 ? 0x6f9a4e : 0x4d7d3c))
    ornament.line(
      Array.from({ length: 9 }, (_, j): P => [sin((j - 4) * 0.33) * 5, 13 + cos((j - 4) * 0.33) * -3, 10.4]),
      [0.3, 0.9, 1.2, 1.4, 1.5, 1.4, 1.2, 0.9, 0.3],
      glint,
      8,
    )
    for (let j = 0; j <= 8 + age * 2; j++) {
      const a = -0.5 + j * (1.9 / (8 + age * 2))
      ornament.line(
        [
          [0, 14 + cos(a) * 4, sin(a) * -9 + 2],
          [0, 15 + cos(a) * (9 + age * 3), sin(a) * -(13 + age * 3) + 2],
        ],
        [1.5, 0.3],
        j % 2 ? 0xb4472f : 0xf3e3c3,
        7,
      )
    }
    for (let n = 0; n < 3; n++)
      collar.line(
        Array.from({ length: 21 }, (_, j): P => {
          const a = (j - 10) * 0.15
          return [sin(a) * (12 + n), 80 - n * 1.3 - cos(a) * 3.2, cos(a) * (8 + n * 0.8) + 1.2]
        }),
        0.86,
        n % 2 ? 0x2f6f8f : glint,
        7,
      )
  } else if (culture === samurai) {
    // Lacquered hair pins and a tall crescent crest.
    ring(20, 9.5, [2.2, 1.1, 1.6], (j) => (j % 2 ? 0x22262b : 0xb5372f))
    ornament.line(
      Array.from({ length: 11 }, (_, j): P => {
        const a = (j - 5) * 0.3
        return [sin(a) * (9 + age * 2), 14 + (1 - cos(a)) * (10 + age * 3), 9]
      }),
      [0.3, 0.8, 1.2, 1.5, 1.7, 1.8, 1.7, 1.5, 1.2, 0.8, 0.3],
      gold,
      8,
    )
    ornament.ball([0, 14, 10], [2.2, 2.2, 0.8], 0xb5372f, 16)
    for (const s of [-1, 1])
      for (let n = 0; n <= age; n++) {
        ornament.line(
          [
            [s * 6, 12, -2 - n * 2],
            [s * (17 + n * 2), 17 + n * 3, -6 - n * 2],
          ],
          [0.5, 0.35],
          gold,
          6,
        )
        ornament.ball(
          [s * (17 + n * 2), 17 + n * 3, -6 - n * 2],
          [1.3, 1.3, 1.3],
          n % 2 ? 0xf6b6c8 : 0xfde0e6,
        )
      }
    for (let n = 0; n < 3; n++)
      collar.line(
        Array.from({ length: 21 }, (_, j): P => {
          const a = (j - 10) * 0.15
          return [sin(a) * (12 + n), 80 - n * 1.3 - cos(a) * 3.2, cos(a) * (8 + n * 0.8) + 1.2]
        }),
        0.86,
        n % 2 ? 0xf2ead8 : 0xb5372f,
        7,
      )
  } else {
    // A fan of long plumes over a band of jade, wider with each age.
    ring(21, 9, [2.25, 1.3, 1.7], (j) => (j % 2 ? gold : 0x2f9e84))
    for (let j = -5 - age; j <= 5 + age; j++) {
      const a = j * 0.2,
        L = 9 + age * 3.5
      ornament.line(
        [
          [sin(a) * 8, 9 + cos(a) * 4, -1],
          [sin(a) * (9 + L * 0.6), 9 + cos(a) * (6 + L * 0.6), -3],
          [sin(a) * (9 + L), 8 + cos(a) * (6 + L), -4],
        ],
        [1.6, 1.9, 0.3],
        [0x2f9e84, 0xb8432f, 0x35a9bd][Math.abs(j) % 3]!,
        7,
      )
    }
    ornament.ball([0, 12, 10], [2.6, 2.6, 0.7], 0x2f9e84, 16)
    for (let n = 0; n < 4; n++)
      collar.line(
        Array.from({ length: 21 }, (_, j): P => {
          const a = (j - 10) * 0.15
          return [sin(a) * (12 + n), 80 - n * 1.3 - cos(a) * 3.2, cos(a) * (8 + n * 0.8) + 1.2]
        }),
        0.86,
        [0x2f9e84, glint, 0x35a9bd, glint][n]!,
        7,
      )
  }
  collar.addTo(upper)
  ornament.addTo(head)
}

// Extra kit worn over the shared uniform, or a whole body for the two stranger champions.
// `replaces` tells the caller to clear the villager figure first.
export function kit(
  kind: string,
): { mesh: T.Mesh; replaces?: boolean; scale?: number; glow?: T.Object3D } | undefined {
  const g = new Batch()
  if (kind === 'rider') {
    g.rope(
      [
        [-0.17, 1.38, 0],
        [0, 1.3, 0.04],
        [0.17, 1.38, 0],
      ],
      0.03,
      brass,
    )
    return { mesh: g.mesh() }
  }
  if (kind === 'lancer' || kind === 'samurai') {
    // Helmet, wide neck guard, a crescent crest and lacquered shoulder plates.
    g.ball([0, 1.15, -0.03], [0.26, 0.19, 0.27], 0x22262b)
    g.rod([0, 1.06, -0.05], [0, 1.1, -0.05], 0.36, 0xb5372f, 0.28, 12)
    g.rope(
      [
        [-0.2, 1.5, 0.12],
        [0, 1.28, 0.2],
        [0.2, 1.5, 0.12],
      ],
      0.028,
      brass,
    )
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        g.box([s * 0.3, 0.8 - j * 0.09, 0], [0.16, 0.08, 0.26], j % 2 ? 0x22262b : 0xb5372f, [
          0,
          0,
          s * -0.25,
        ])
    g.rod([0.3, 0.55, -0.1], [0.36, 0.5, -0.75], 0.022, 0x2a2420)
    if (kind === 'lancer') {
      g.rod([-0.36, 0.2, 0.1], [-0.36, 2.2, 0.3], 0.02, 0x4a2d24)
      g.rod([-0.36, 2.2, 0.3], [-0.36, 2.5, 0.33], 0.03, 0xd8dde2, 0.004, 5)
    }
    return { mesh: g.mesh() }
  }
  if (kind === 'jaguar' || kind === 'ocelot') {
    const pelt = kind === 'ocelot' ? 0xf1c98a : 0xe2a53c
    // A spotted pelt with the cat's head worn as a hood.
    g.ball([0, 1.16, -0.03], [0.27, 0.21, 0.29], pelt)
    for (const s of [-1, 1]) {
      g.rod([s * 0.15, 1.3, -0.02], [s * 0.19, 1.45, -0.04], 0.07, pelt, 0.02, 5)
      g.ball([s * 0.1, 1.2, 0.2], [0.04, 0.05, 0.03], 0x2f9e84)
      g.rod([s * 0.08, 1.07, 0.22], [s * 0.08, 0.98, 0.24], 0.02, 0xfff3d8, 0.004, 4)
    }
    g.rod([0, 0.35, -0.24], [0, 0.9, -0.2], 0.2, pelt, 0.26, 8)
    for (let i = 0; i < 12; i++)
      g.ball(
        [sin(i * 2.4) * 0.19, 0.42 + (i % 5) * 0.1, -0.26 - Math.abs(cos(i * 2.4)) * 0.12],
        [0.04, 0.045, 0.03],
        0x2b211c,
      )
    g.rope(
      [
        [0, 0.36, -0.3],
        [0.12, 0.2, -0.5],
        [0.05, 0.34, -0.66],
      ],
      0.035,
      pelt,
    )
    // A wooden club set with black glass.
    g.rod([0.34, 0.45, 0.1], [0.4, 1.25, 0.3], 0.035, 0x6b4a2e, 0.05)
    for (let i = 0; i < 4; i++)
      for (const s of [-1, 1])
        g.box([0.38 + s * 0.05, 0.85 + i * 0.1, 0.2 + i * 0.025], [0.04, 0.07, 0.02], 0x15171c)
    if (kind === 'ocelot')
      for (let i = -3; i <= 3; i++)
        g.box(
          [sin(i * 0.3) * 0.3, 1.45 + cos(i * 0.3) * 0.3, -0.16],
          [0.07, 0.5, 0.02],
          [0x2f9e84, 0xb8432f, 0xe6c44d][Math.abs(i) % 3]!,
          [0, 0, -i * 0.3],
        )
    return { mesh: g.mesh(), scale: kind === 'ocelot' ? 1.75 : 1.24 }
  }
  if (kind === 'cockerel') {
    // Poultry in Motion: one very large, very confident bird.
    const white = 0xf6efe2,
      comb = 0xc73a2e
    g.ball([0, 0.72, -0.05], [0.42, 0.4, 0.55], white)
    g.rod([0, 0.85, 0.3], [0, 1.4, 0.48], 0.22, white, 0.14)
    g.ball([0, 1.48, 0.52], [0.17, 0.17, 0.19], white)
    g.rod([0, 1.46, 0.68], [0, 1.42, 0.9], 0.06, 0xe8a531, 0.005, 5)
    for (let i = 0; i < 4; i++)
      g.ball([0, 1.66 - Math.abs(i - 1.5) * 0.03, 0.4 + i * 0.07], [0.035, 0.1, 0.06], comb)
    g.ball([0, 1.33, 0.66], [0.04, 0.1, 0.05], comb)
    for (const s of [-1, 1]) {
      g.ball([s * 0.11, 1.52, 0.62], [0.03, 0.03, 0.03], 0x1c1a18)
      g.ball([s * 0.4, 0.74, -0.05], [0.1, 0.27, 0.4], 0xe9dcc4)
      g.rod([s * 0.16, 0.4, 0], [s * 0.18, 0.04, 0.04], 0.04, 0xe8a531)
      for (const t of [-1, 0, 1])
        g.rod([s * 0.18, 0.04, 0.04], [s * 0.18 + t * 0.09, 0.01, 0.22], 0.018, 0xe8a531)
    }
    for (let i = -3; i <= 3; i++)
      g.rope(
        [
          [i * 0.05, 0.85, -0.5],
          [i * 0.1, 1.45 - Math.abs(i) * 0.08, -0.8],
          [i * 0.13, 1.15 - Math.abs(i) * 0.1, -1.05],
        ],
        0.045,
        [0x24503a, 0x2f6f8f, comb][Math.abs(i) % 3]!,
      )
    return { mesh: g.mesh(), replaces: true, scale: 1.9 }
  }
  if (kind === 'armour') {
    // The Empty Suit: lacquered plates laced together around nothing at all.
    const plate = 0x22262b,
      lace = 0xb5372f
    for (let j = 0; j < 5; j++)
      g.box([0, 0.56 + j * 0.1, 0], [0.52 - j * 0.015, 0.09, 0.34], j % 2 ? plate : lace)
    for (let j = 0; j < 3; j++)
      for (let i = -2; i <= 2; i++)
        g.box([i * 0.13, 0.46 - j * 0.1, 0.02], [0.12, 0.09, 0.34 + j * 0.04], (i + j) % 2 ? plate : lace)
    for (const s of [-1, 1]) {
      for (let j = 0; j < 4; j++)
        g.box([s * 0.36, 1 - j * 0.09, 0], [0.18, 0.08, 0.3], j % 2 ? plate : lace, [0, 0, s * -0.3])
      g.rod([s * 0.38, 0.62, 0.05], [s * 0.4, 0.3, 0.16], 0.06, plate, 0.05, 6)
      g.rod([s * 0.13, 0.18, 0], [s * 0.13, -0.1, 0.02], 0.07, plate, 0.06, 6)
    }
    g.ball([0, 1.3, -0.02], [0.25, 0.2, 0.27], plate)
    g.rod([0, 1.2, -0.04], [0, 1.25, -0.04], 0.38, lace, 0.29, 12)
    g.box([0, 1.2, 0.17], [0.26, 0.16, 0.08], 0x0d0e11)
    g.rope(
      [
        [-0.26, 1.72, 0.12],
        [0, 1.42, 0.22],
        [0.26, 1.72, 0.12],
      ],
      0.03,
      brass,
    )
    g.rod([0.42, 0.3, 0.16], [0.46, 0.3, 1.25], 0.02, 0xd8dde2, 0.006, 5)
    return { mesh: g.mesh(), replaces: true, scale: 1.75, glow: glow(0, 1.2, 0.24, 0.5, 0x8df0ff) }
  }
  if (kind === 'sibyl') {
    for (let j = 0; j < 12; j++)
      g.ball(
        [sin(j * 0.52) * 0.24, 1.2, cos(j * 0.52) * 0.25 - 0.03],
        [0.06, 0.035, 0.05],
        j % 2 ? 0x6f9a4e : 0x4d7d3c,
      )
    return { mesh: g.mesh() }
  }
  if (kind === 'onmyoji') {
    g.rod([0, 1.18, -0.04], [0, 1.62, -0.1], 0.16, 0x15171c, 0.1, 8)
    // Two folded paper birds in attendance.
    for (const s of [-1, 1]) {
      g.box([s * 0.5, 1.55, 0.1], [0.2, 0.02, 0.1], 0xfaf6ea, [0, 0, s * 0.5])
      g.box([s * 0.42, 1.6, 0.1], [0.2, 0.02, 0.1], 0xfaf6ea, [0, 0, s * -0.5])
    }
    return { mesh: g.mesh() }
  }
  if (kind === 'mirror') {
    g.ball([-0.34, 1.05, 0.26], [0.17, 0.17, 0.03], 0x15171c)
    g.rod([-0.34, 1.05, 0.23], [-0.34, 1.05, 0.25], 0.2, 0xe6c44d, 0.2, 14)
    return { mesh: g.mesh(), glow: glow(-0.34, 1.05, 0.32, 0.5, 0x9fe6d8) }
  }
}
// Rider and Mounted Samurai sit the same horse as the hall's cavalry; war.ts saddles them.
// The shared uniform each new troop wears underneath its kit, and the robe colour of its casters.
export const underKit: Record<string, string> = {
  rider: 'archer',
  lancer: 'guard',
  samurai: 'guard',
  jaguar: 'berserker',
  ocelot: 'berserker',
  sibyl: 'mage',
  onmyoji: 'mage',
  mirror: 'mage',
}
export const robes: Record<string, number> = { sibyl: 0xe9dfc4, onmyoji: 0xf4efe4, mirror: 0x1f7d6a }
