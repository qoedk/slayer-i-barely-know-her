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
  { width: [21, 31, 37, 43], pleats: 12, tier: 1, sweep: 0.71, hem: 10 },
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
      g.ball([s * 11, -5, 4], [2, 4, 2], gold)
    }
    if (a)
      for (let j = 0; j < a + 1; j++)
        g.ball([0, 10 + j * 5, -1], [15 - j * 2, 6, 14 - j], j % 2 ? gold : teal)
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
    g.ball([0, 68, 15], [3, 4, 1], glint)
  },
  (u, v, a) => (Math.floor(u * 16) % 4 === 0 && a > 0 ? gold : v < 0.18 ? night : persiaColours[a]),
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
          [s * (39 + j * 5), 18, -28],
          [s * (39 + j * 5), 86, -28],
          [s * 31, 112 + j * 4, -28],
          [0, 131 + j * 3, -28],
        ],
        2.56,
        j % 2 ? teal : gold,
      )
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
    g.line(
      [
        [0, 1, -10],
        [0, 0, -21],
        [0, 10, -22],
        [0, 13, -17],
      ],
      [1, 1, 1, 2],
      gold,
    )
  })(parent)
  lion.root.name = 'winged-lion'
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
    return { s, w: g.addTo(lion.root) }
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    rug.scale.x = reveal
    rug.rotation.z = 0.047 * Math.sin(2 * t)
    gems.forEach((g, i) => {
      const a = (i * tau) / 14 + t * 0.44
      g.position.set(51 * Math.sin(a), 80 - 39 * Math.cos(a) + 4 * Math.sin(i + t * 2), 41 * Math.cos(a))
      g.rotation.y = t * 3
      g.scale.setScalar(reveal)
    })
    orbit(lion.root, t, reveal, 66)
    lion.stride(t)
    for (const { s, w } of wings) w.rotation.z = s * 0.7 * Math.sin(t * 5 + walk + flourish)
  }
}
