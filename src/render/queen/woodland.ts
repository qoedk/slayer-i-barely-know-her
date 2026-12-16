import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const woodlandColours = [0x80502b, 0xbe3717, 0xf19220, 0x702218] as const
export const {
  wig: autumn,
  robe: woodlandRobe,
  skirt: woodlandSilk,
} = tailoring(
  woodlandColours,
  { width: [23, 29, 39, 48], pleats: 11, tier: 1, sweep: 1.24 },
  (g, a, h) => {
    for (const s of sides)
      for (let j = 0; j < 10; j++)
        g.ball([s * (10 + j * 0.68), 6 - j * 3, -1 + Math.sin(j)], [3.3, 3.8, 3.8], h)
    if (a)
      for (let i = -5; i <= 5; i++)
        g.ball(
          [i * 2.7, 10 + Math.cos(i) * a, 9 - i * i * 0.4],
          [2.67, 3 + a * 2, 1.5],
          i % 2 ? 0xa63318 : gold,
          8,
          -i * 0.23,
        )
  },
  (g, a) => {
    for (const s of sides) {
      g.line(
        [
          [s * 15, 79, 6],
          [s * 9, 70, 14],
          [0, 64, 15],
        ],
        2,
        a ? gold : cream,
      )
      if (a > 0)
        for (let j = 0; j < a * 3; j++)
          g.ball([s * (13 + j * 1.92), 76 - j * 1.6, 4], [4, 7, 5], j % 2 ? 0xe58119 : 0xbb3015, 9, -s * 0.55)
    }
  },
  (u, v, a) =>
    v < 0.18 || Math.abs(v - 0.54) < 0.04 ? (Math.floor(u * 32) % 2 ? gold : cream) : woodlandColours[a],
)
export function woodlandLegend(parent: Group) {
  const trees = sides.map((s) => {
    const g = new Sculpt()
    for (let j = 0; j < 6; j++) {
      const x = s * (16 + j * 9),
        y = 127 - j * 7
      g.line(
        [
          [s * 18, 23, -22],
          [s * 36, 73, -26],
          [x, y, -26],
        ],
        [4.4, 3.27, 0.33],
        0x65351d,
      )
      for (let k = 0; k < 11; k++)
        g.ball(
          [x + 12 * Math.sin(k * 2.4), y + 9 * Math.cos(k * 2.4), -25 + (k % 4)],
          [6, 9, 4],
          [0xbd3918, 0xffa725, 0xd6461a, 0xee7918][(k + j) % 4]!,
          8,
          k,
        )
    }
    return { s, j: g.addTo(parent) }
  })
  const stag = quadruped(cream, gold, (g) => {
    for (const s of sides)
      for (let j = 0; j < 4; j++) {
        g.line(
          [
            [s * 3, 11, 12],
            [s * (6 + j * 2), 17 + j * 2, 9],
            [s * (3 + 3 * j), 23 + j * 2, 9],
          ],
          [1.41, 0.84, 0.17],
          gold,
        )
        g.ball([s * (3 + 3 * j), 23 + j * 2, 9], [1.83, 1.86, 1.8], j % 2 ? glint : 0xff9088)
      }
  })(parent)
  stag.root.name = 'white-stag'
  const leaves = Array.from({ length: 18 }, (_, i) => {
    const g = new Sculpt()
    g.ball([0, 0, 0], [2.17, 4, 0.72], i % 2 ? gold : 0xff450b, 8)
    return g.addTo(parent)
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    for (const { s, j } of trees) j.rotation.y = s * ((1 - reveal) * 1.3 + 0.06 * Math.sin(t))
    orbit(stag.root, t, reveal)
    stag.stride(t)
    leaves.forEach((j, i) => {
      const a = (i * tau) / 18,
        v = (i * 0.217 + 0.21 * t) % 1
      j.position.set(56 * Math.cos(a) + 7 * Math.sin(t * 3 + i), 110 - 104 * v, 22 * Math.sin(a))
      j.rotation.set(a, t * 4, a + t)
      j.scale.setScalar(reveal * (1 - v))
    })
  }
}
