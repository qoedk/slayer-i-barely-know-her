import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
const teal = 0x008d9c,
  wine = 0xad1744,
  night = 0x143469
export const persiaColours = [0x304998, teal, wine, teal] as const
export const {
  wig: veil,
  robe: persiaRobe,
  skirt: persiaSilk,
} = tailoring(
  persiaColours,
  { width: [21, 31, 37, 43], pleats: 12, tier: 1, sweep: 0.71, hem: 10, hairline: [6.8, -5] },
  (g, a, h) => {
    for (const s of sides) {
      g.line(
        [
          [s * 6, 7, -4],
          [s * 13, 1, -2],
          [s * 16, -21, -8],
          [s * 21, -38, -18],
        ],
        [6, 5, 5, 0.3],
        h,
      )
      g.line(
        [
          [s * 2, 12, 2],
          [s * 12, 6, 6],
          [s * 15, -10, 0],
          [s * 22, -18 - a * 8, -10],
        ],
        [5, 4, 3, 1],
        a ? teal : cream,
      )
      g.ball([s * 11.84, -5, 3.74], [1.71, 3.76, 1.65], gold)
      g.ball([s * 11.84, -5.3, 5.1], [1.16, 2.76, 1], wine, 7)
    }
    // A pin closes the fold above the forehead. Bell-shaped drops run down
    // the outer edge, leaving both brows and the optional beard unobscured.
    g.ball([0, 12.35, a ? 12.66 : 7.6], [2.78, 2.45, 1.91], gold)
    g.ball([0, 12.24, a ? 14.24 : 9.18], [1.71, 2, 1.33], a ? wine : teal, 8)
    for (const s of sides) {
      g.line(
        [[s * 1.4, 12.2, a ? 13.1 : 7.48], [s * 10, 8.82, 10.1], [s * 15, 3.8, 8], [s * 18, -9.93, 1.53]],
        [0.63, 0.62, 0.71, 0.32], gold,
      )
      for (let k = 0; k < 2 + a; k++)
        g.ball([s * (13.73 + 0.91 * k), 6.37 - k * 3.87, 9.62 - 1.52 * k], [0.81, 1.02, 0.74], k % 2 ? glint : gold)
      if (a === 3) {
        for (let k = 0; k < 5; k++) {
          const x = s * (4 + 3.6 * k)
          const y = 31 - 1.93 * k
          g.line([[s * 4, 18, -4], [x, y, -5.3], [x * 1.26, y + 9, -9]], [1.2, 3.61, 0.21], k % 2 ? teal : night)
          g.ball([x, y, -2.63], [1.9, 3.22, 1.08], gold, 8, -s * 0.26)
          g.ball([x, y, -1.96], [1.26, 1.61, 0.96], wine, 8)
        }
      }
    }
    if (a)
      for (let j = 0; j < a + 1; j++)
        g.ball([0, 12.5 + j * 5, -1], [15 - j * 2, 5.4, 14 - j], j % 2 ? gold : teal)
    if (a >= 2)
      for (let j = -3; j <= 3; j++)
        g.ball([j * 4, 11 + 3 * (3 - Math.abs(j)), 12 - 0.6 * j * j], [2.5, 4, 2], j % 2 ? wine : teal)
  },
  (g, a) => {
    for (const s of sides) {
      g.line(
        [
          [s * 14, 79, 6],
          [s * 8, 71, 13],
          [0, 61, 15],
        ],
        1.56,
        gold,
      )
      if (a)
        g.line(
          [
            [s * 16, 76, -2],
            [s * (20 + a * 4), 63, -5],
            [s * 37, 28, -15],
          ],
          [7, 10, 1],
          a === 2 ? night : wine,
        )
    }
    // Her brooch opens into a tiered necklace with a final fall of garden pearls.
    g.ball([0, 68, 15], [3, 4, 1.7], glint)
    g.ball([0, 68, 16.3], [1.97, 2.79, 1.2], a === 2 ? teal : wine, 8)
    for (let k = 0; k < a; k++) {
      for (let i = -4; i <= 4; i++) {
        const y = 71.4 + (i * i) / 4 - 4.3 * k
        const x = i * (2.12 + k * 0.93)
        const z = 15.2 - (i * i) * (0.23 + 0.055 * k)
        if (k === 1 && Math.abs(i) < 2) continue
        g.ball([x, y, z], [1.07, k === 2 ? 2.2 : 1.34, 1.19], i % 2 ? glint : k === 2 ? wine : gold, 8)
      }
    }
  },
  (u, v, a) => {
    const row = Math.round(v * 32)
    const column = Math.round(u * 96)
    const petal = Math.abs((column % 24) - 15)
    if (row === 3 || row === 7 + a * 2) return gold
    if (a && column % 24 <= 5) return gold
    if (a >= 2 && petal + Math.abs(row - 7) < 4) return petal < 1 ? glint : gold
    if (a === 3 && petal < 3 && (row === 18 || row === 21)) return glint
    return row < 7 + a * 2 ? night : persiaColours[a]
  },
)
export function persiaLegend(parent: Group) {
  const carpet = new Sculpt()
  carpet.surface(
    48,
    24,
    (u, v) => [(u - 0.5) * 122, 5 + 7 * Math.cos(u * tau) + Math.sin(v * 8) * 2, (v - 0.5) * 77],
    (u, v) => (Math.min(u, v, 1 - u, 1 - v) < 0.07 ? gold : Math.floor(u * 14 + v * 12) % 2 ? wine : night),
  )
  for (const s of sides) {
    for (let j = 0; j < 20; j++)
      carpet.line(
        [
          [s * 60, 12, j * 4 - 38],
          [s * 69, 6, j * 4 - 38],
        ],
        [1.27, 0.55],
        gold,
      )
    for (let j = 0; j < 3; j++)
      carpet.line(
        [
          [s * (39 + j * 5), 7, -28],
          [s * (39 + j * 5), 86, -28],
          [s * 31, 112 + j * 4, -28],
          [0, 131 + j * 3, -28],
        ],
        2.56,
        j % 2 ? teal : gold,
      )
  }
  for (const s of sides) {
    // The arch is pegged through the carpet at the edge of its upward curl.
    carpet.ball([s * 44, 8, -28], [9, 4, 5], gold)
    for (let k = 0; k < 6; k++) {
      const x = [44, 44, 44, 42, 34, 20][k]! * s
      const y = [14, 42, 70, 96, 114, 125][k]!
      carpet.ball([x, y, -28], [4.71, 5.84, 3.13], teal, 8)
      carpet.ball([x, y, -25.51], [2.51, 3.4, 1.89], gold, 7)
    }
  }
  const rug = carpet.addTo(parent)
  const gems = Array.from({ length: 14 }, (_, i) => {
    const h = new Sculpt()
    h.line(
      [
        [0, -5, 0],
        [0, 0, 0],
        [0, 5, 0],
      ],
      [0.05, 3.8, 0.05],
      [teal, wine, gold][i % 3]!,
      5,
      4,
    )
    return h.addTo(parent)
  })
  const lion = quadruped(0xffbb39, 0xd97513, (g) => {
    for (let j = 0; j < 14; j++)
      g.ball(
        [7 * Math.sin(j * 0.449), 8 + 7 * Math.cos(j * 0.449), 11],
        [3.3, 3.4, 4],
        j % 2 ? 0xa64a10 : 0xe37c17,
      )
    for (const s of sides) {
      g.ball([s * 2.04, 6.74, 18.21], [1.8, 1.76, 1.97], cream)
      g.ball([s * 5.49, 14.56, 13.41], [2.41, 2.73, 1.85], 0x8e331d)
      g.ball([s * 5.49, 14.56, 14.85], [1.52, 1.75, 0.76], gold)
      g.ball([s * 3.47, 10.37, 17.48], [0.29, 0.35, 0.32], glint, 7)
    }
  })(parent)
  lion.root.name = 'winged-lion'
  const tuft = new Sculpt()
  tuft.line([[0, 1, -10], [0, -0.5, -21], [0, 9.3, -23], [0, 14, -18]], [1.34, 1.06, 0.93, 1.1], gold)
  tuft.ball([0, 14, -18], [2.32, 2.9, 3.37], wine)
  const tail = tuft.addTo(lion.root, [0, 1, -10])
  tail.name = 'lion-tail'
  const wings = sides.map((s) => {
    const g = new Sculpt()
    for (let j = 0; j < 7; j++)
      g.line(
        [
          [s * 3, 3, 5 - j],
          [s * 12, 8, 2 - j],
          [s * (25 - j * 2), 19 - j * 2, -6 - j * 2],
        ],
        [2.12, 2.54, 0.12],
        j % 2 ? glint : gold,
      )
    g.line([[s * 3, 3, 5], [s * 12, 9, 2], [s * 25, 19, -6]], [2, 2.64, 0.12], teal)
    g.line([[s * 3, 3, 5], [s * 13, 6, -1], [s * 22, 14, -10]], [1.9, 1.89, 0.11], night)
    const w = g.addTo(lion.root, [s * 3, 3, 2])
    w.name = 'lion-wing'
    return { s, w }
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    rug.scale.x = reveal
    rug.rotation.z = 0.047 * Math.sin(2 * t)
    gems.forEach((g, i) => {
      const a = (i * tau) / 14 + t * 0.44
      // A low string of gems leaves the face clear on the way round the front.
      const depth = Math.cos(a)
      g.position.set(52 * Math.sin(a), 78 - 43 * depth + 4 * Math.sin(i + t * 2), 49 * depth)
      g.rotation.y = t * 3
      g.scale.setScalar(reveal)
    })
    const angle = orbit(lion.root, t, reveal, { front: 86, flank: 96, rear: 94, low: 34, high: 139 })
    const beat = t * 5 + walk + 0.61 * flourish
    // Draw the forepaws up on the recovery stroke and reach out in the glide.
    for (const { j, d, s } of lion.legs) {
      j.rotation.x = -d * (0.67 + 0.43 * Math.sin(beat - d * 0.81 + s * 0.44))
      j.rotation.z = s * (0.16 + 0.08 * Math.cos(beat))
    }
    tail.rotation.y = Math.sin(t * 3.21) * 0.54
    tail.rotation.x = -0.18 + 0.19 * Math.cos(beat - 0.45)
    lion.root.rotation.z += 0.14 * Math.sin(angle - 0.22)
    for (const { s, w } of wings) w.rotation.z = s * (0.72 * Math.sin(beat) - 0.17)
  }
}
