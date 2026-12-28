import { Color, type Group } from 'three'
import type { Role } from '../../data/life'
import { Sculpt, tau } from '../queen/sculpt'

const { sin, cos } = Math
const ink = 0x201746,
  iris = 0x5730ac,
  blue = 0x5367ef,
  surf = 0x69edfb,
  pearl = 0xe7ffff,
  lemon = 0xffdb55
const sides = [-1, 1]
const tide = {
  fisher: 0x1bc8e3,
  porter: 0x7681ff,
  baker: 0xff8e96,
  weaver: 0xd973f8,
  carpenter: 0x37dfbf,
  child: 0xff83cf,
}

// A lit rim, dark underside and radial canals give the bell depth in the same
// opaque batch as the tentacles. The folds are visible above and behind cargo.
function bell(g: Sculpt, role: Role, rival: boolean) {
  const tint = tide[role]
  // Carry the opposing court's rose band over the dome for the overhead camera.
  const band = rival ? 0xe53b79 : surf
  const rings = [
    // Radius, height from the pivot, colour, scallop depth
    [0, -4, ink, 0],
    [26, -9, iris, 0.3],
    [34, -13, ink, 1],
    [38, -11, band, 1],
    [38, -8, rival ? 0xff9fbe : pearl, 1],
    [36, -5, tint, 0.72],
    [35, 1, blue, 0.3],
    [33, 11, tint, 0.1],
    [28, 20, tint, 0],
    [20, 26, band, 0],
    [10, 30, rival ? 0xb2245b : tint, 0],
    [0, 31, pearl, 0],
  ] as const
  const last = rings.length - 1
  const colour = new Color()
  g.surface(
    36,
    last,
    (u, v) => {
      const [radius, y, , fold] = rings[Math.round(v * last)]!
      const a = u * tau,
        wave = cos(6 * a),
        r = radius + 2.4 * wave * fold
      return [r * sin(a), y - 3.3 * fold * wave, 0.93 * r * cos(a)]
    },
    (u, v) => {
      const i = Math.round(v * last)
      const glint = i > 5 && i < last ? 0.75 + 0.48 * cos(u * tau * 6) ** 4 : 1
      return colour.set(rings[i]![2]).multiplyScalar(glint)
    },
    true,
  )
  for (const s of sides) {
    g.ball([s * 12, 5, 29], [5.1, 7.3, 4], ink, 9, -s * 0.09)
    g.ball([s * 12 - 1.3, 7.5, 32.4], [1.85, 2.2, 1.1], pearl, 6)
    g.ball([s * 19, -1.7, 27], [3.8, 1.65, 1.9], 0xff85b7, 6)
    g.ball([s * 15, 21, 20], [3.9, 2.4, 3.7], pearl, 7, -s * 0.4)
    for (let i = 0; i < 3; i++) {
      const a = 1.18 + i * 0.68
      g.ball([s * 32 * sin(a), 12, 30 * cos(a)], [2.4, 3.1, 2.4], pearl, 5)
    }
  }
  g.line(
    [
      [-3.4, 1, 32.9],
      [0, -1.3, 33.6],
      [3.4, 1, 32.9],
    ],
    [0.55, 1.05, 0.55],
    ink,
    5,
    4,
  )

  // Each crest breaks the outline differently even when the worker is empty-handed.
  switch (role) {
    case 'fisher':
      g.line(
        [
          [0, 26, -5],
          [-6, 43, -3],
          [-19, 47, 7],
          [-26, 37, 16],
        ],
        [4.1, 2.8, 2, 1.7],
        iris,
        6,
        10,
      )
      g.ball([-26, 35, 16], [6.8, 7.4, 6.8], lemon, 8)
      g.ball([-28, 37, 21], [2.7, 2.5, 2.2], pearl, 6)
      break
    case 'porter':
      for (const s of sides) {
        g.line(
          [
            [s * 19, 11, -9],
            [s * 31, 16, -14],
            [s * 43, 26, -24],
          ],
          [10, 8, 0.6],
          iris,
          7,
          5,
        )
        g.line(
          [
            [s * 21, 17, -8],
            [s * 32, 21, -11],
            [s * 43, 26, -24],
          ],
          [4.6, 3.9, 0.5],
          surf,
          6,
          5,
        )
      }
      break
    case 'baker':
      for (let i = -1; i <= 1; i++) {
        const y = i ? 29 : 36
        g.ball([i * 14, y, -4], [10, 10, 11], i ? tint : lemon, 9)
        g.ball([i * 14 - 2, y + 5, 4], [3, 2.4, 2.8], pearl, 6)
      }
      break
    case 'weaver':
      for (const s of sides) {
        g.line(
          [
            [s * 4, 25, -5],
            [s * 17, 44, -15],
            [s * 27, 38, -28],
            [s * 17, 23, -32],
            [s * 7, 24, -12],
          ],
          [5.1, 4.2, 3.2, 3.4, 3.9],
          s < 0 ? iris : tint,
          6,
          13,
        )
        g.ball([s * 26, 36, -28], [4.5, 4.5, 4.5], lemon, 6)
      }
      break
    case 'carpenter':
      for (const x of [-10, 0, 10])
        g.line(
          [
            [x, 13, -22],
            [x, 30, -10],
            [x, 32, 8],
            [x, 17, 23],
          ],
          [2, 4.6, 4.6, 2],
          x ? iris : lemon,
          6,
          8,
        )
      g.ball([0, 21, 24], [9, 8, 6], iris, 8)
      g.ball([0, 22, 28], [6.5, 5.7, 5], lemon, 8)
      break
    case 'child':
      for (const s of sides) g.ball([s * 6, 35, -1], [5.8, 11, 6], s < 0 ? tint : surf, 8, -s * 0.66)
  }
}

export function jellyBody(role: Role, body: Group, rival: boolean) {
  const mantle = new Sculpt(),
    dome = new Sculpt()
  mantle.ball([0, 80, 0], [25, 16, 22], ink, 8)
  for (let i = 0; i < 6; i++) {
    const a = (tau * i) / 6
    const x = sin(a),
      z = cos(a)
    mantle.line(
      [
        [x * 25, 94, z * 24],
        [x * 21, 73, z * 15],
        [x * 13, 61, z * 9],
        [x * 9, 46, z * 8],
      ],
      [9, 9.5, 6.7, 0.4],
      i % 2 ? iris : blue,
      6,
      5,
    )
    mantle.ball([x * 24, 76, z * 23], [3.9, 5.1, 3.9], i % 2 ? tide[role] : surf, 6)
  }
  mantle.addTo(body)
  bell(dome, role, rival)
  const face = dome.addTo(body, [0, 0, 0], 0.36)
  face.name = 'pelagia-bell'
  return face
}

export function jellyLimb(s: number, body: Group) {
  const upper = new Sculpt(),
    lower = new Sculpt(),
    tails = new Sculpt()
  upper.line(
    [
      [0, 4, 0],
      [s * 6, -7, -3],
      [0, -20, 0],
    ],
    [8, 6.6, 5],
    blue,
    7,
    6,
  )
  const shoulder = upper.addTo(body)
  lower.ball([0, 0, 0], [5.35, 5.35, 5.35], blue, 7)
  lower.line(
    [
      [0, 1, 0],
      [s * 2, -8, 3],
      [0, -19, 0],
      [-s * 4, -22, -1],
      [-s * 6, -17, -2],
    ],
    [5, 4.6, 5.4, 3.4, 0.9],
    (_, v) => (v < 0.4 ? blue : surf),
    7,
    9,
  )
  const elbow = lower.addTo(shoulder)
  // Two free streamers per side hang from the mantle. The shorter pair
  // streams backwards so both pairs remain visible around a full basket.
  tails.line(
    [
      [0, 12, 5],
      [s * 4, -4, 6],
      [-s * 3, -23, 8],
      [s * 4, -40, 4],
      [s * 12, -43, 0],
      [s * 16, -37, -2],
    ],
    [7, 6.5, 5.1, 3.7, 2.4, 0.3],
    (_, v) => (v < 0.62 ? iris : surf),
    7,
    13,
  )
  tails.line(
    [
      [s * 4, 18, -10],
      [s * 16, 2, -14],
      [s * 12, -16, -22],
      [s * 22, -28, -19],
      [s * 26, -24, -14],
    ],
    [6, 5.6, 3.9, 2.8, 1.6],
    (_, v) => (v < 0.45 ? blue : 0xb258ee),
    6,
    11,
  )
  tails.ball([s * 26, -24, -14], [3.9, 4.8, 3.9], lemon, 6)
  const hip = tails.addTo(body)
  return { shoulder, elbow, hip }
}
