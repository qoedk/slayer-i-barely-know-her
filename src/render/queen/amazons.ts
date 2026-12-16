import { Sculpt, tailoring, gold, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const amazonsColours = [0x863317, 0xb11028, 0x91232e, 0x542139] as const
export const {
  wig: eaglePlume,
  robe: amazonsRobe,
  skirt: amazonsSilk,
} = tailoring(
  amazonsColours,
  { width: [23, 26, 34, 41], pleats: 14, tier: 2, sweep: 0.91, hem: 10 },
  (g, a, h) => {
    for (let j = 0; j < 10; j++) g.ball([Math.sin(j) * 3, 12 - j * 3, -12 - 1.6 * j], [6, 5, 6], h)
    g.ball([0, 8, 0], [14, 2 + a, 14], gold)
    if (a)
      for (let j = -5; j <= 5; j++)
        g.line(
          [
            [0, 11, -1],
            [a * 2, 15 + a * 4, j * 3 - 5],
            [0, 17 + a * 6, j * 4 - 7],
          ],
          [2.5, 4, 0.34],
          j % 2 ? 0xb40728 : 0xdb5722,
        )
    if (a > 1)
      for (const s of sides)
        for (let j = 0; j < 4; j++)
          g.ball([s * (10 + j * 3), 10 + j * 2, 8 - j], [2, 7, 2], gold, 8, -s * 0.77)
  },
  (g, a) => {
    g.ball([0, 71, 3], [19, 12, 13], 0xba672e)
    for (const s of sides) {
      g.line(
        [
          [0, 62, 15],
          [s * 18, 78, 6],
        ],
        2.46,
        a ? gold : cream,
      )
      if (a > 0)
        for (let j = 0; j < 3 * a; j++)
          g.ball(
            [s * (16 + 3 * j), 76 + j * (a === 3 ? 1.55 : -1), 3 - j * 2],
            [4, 7 + a * 2, 4],
            j % 2 ? 0xa55327 : gold,
            8,
            -s * 0.65,
          )
    }
    if (a === 3) {
      g.ball([0, 70, 17], [5, 4, 4], cream)
      g.line(
        [
          [0, 70, 20],
          [0, 67, 23],
        ],
        [2.77, 0.25],
        gold,
      )
    }
  },
  (u, v, a) =>
    v < 0.09 ? gold : Math.sin(u * 14 * tau) > 0.25 ? (a > 1 ? 0xb86521 : 0x511f22) : amazonsColours[a],
)
export function amazonsLegend(parent: Group) {
  const arrows = new Sculpt()
  for (let i = 0; i < 14; i++) {
    const a = (i * tau) / 14,
      x = Math.sin(a),
      z = Math.cos(a)
    arrows.line(
      [
        [46 * x, -8, 39 * z],
        [46 * x, 8, 39 * z],
      ],
      0.91,
      gold,
    )
    arrows.line(
      [
        [46 * x, 8, 39 * z],
        [46 * x, 16, 39 * z],
      ],
      [3.91, 0.1],
      gold,
    )
    arrows.ball([46 * x, -9, 39 * z], [1.84, 4.2, 1.98], 0xe63623)
  }
  const ring = arrows.addTo(parent)
  ring.position.y = 32
  const flags = sides.map((s) => {
    const f = new Sculpt()
    f.line(
      [
        [s * 39, 0, -38],
        [s * 39, 118, -38],
      ],
      1.37,
      gold,
    )
    f.ball([s * 39, 119, -38], [4, 6, 4], gold)
    f.surface(
      18,
      10,
      (u, v) => [s * (39 + 29 * u), 107 + 6 * Math.sin(6 * u) - v * (50 - 21 * u), -38 + 7 * Math.sin(6 * u)],
      (u, v) => (v > 0.88 || u > 0.92 ? gold : 0xb60423),
      true,
    )
    return f.addTo(parent)
  })
  const panther = quadruped(0x171526, 0x100b1a, (g) => {
    g.line(
      [
        [0, 0, -10],
        [3, 4, -21],
        [4, 12, -26],
        [1, 15, -26],
      ],
      [2, 1.61, 1.3, 1],
      0x171526,
    )
    for (const s of sides) {
      g.ball([s * 6, 2, 6], [3.6, 6, 6], 0xb9682d)
      g.ball([s * 3, 10, 17], [0.91, 1, 1], 0xbdf544)
    }
    g.ball([0, 4, 8], [6, 2, 6], gold)
  })(parent)
  panther.root.name = 'armoured-panther'
  return (t: number, walk: number, flourish: number, reveal: number) => {
    ring.rotation.set(0.16 * Math.sin(t), t, 0)
    ring.scale.setScalar(reveal)
    flags.forEach((f, i) => {
      f.rotation.y = 0.097 * Math.sin(3 * t + i)
      f.scale.setScalar(reveal)
    })
    orbit(panther.root, t, reveal)
    panther.stride(t * 1.5)
    panther.root.position.y += 13 * Math.max(0, Math.sin(t * 4))
    panther.root.rotation.x -= 0.4 * Math.cos(4 * t)
    panther.root.scale.multiplyScalar(1.12)
  }
}
