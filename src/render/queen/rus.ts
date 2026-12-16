import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const rusColours = [0x6f2548, 0x354582, 0x97102b, 0xca0e31] as const
export const {
  wig: kokoshnik,
  robe: rusRobe,
  skirt: rusSilk,
} = tailoring(
  rusColours,
  { width: [24, 33, 43, 53], pleats: 17, tier: 2, sweep: 0.66 },
  (g, a, h) => {
    for (const s of sides) for (let i = 0; i < 6; i++) g.ball([s * 13, 5 - 4 * i, -4], [5, 4, 5], h)
    if (a === 0) g.ball([0, 10, 0], [16, 8, 15], cream)
    else
      for (let j = -10; j <= 10; j++) {
        const x = j * 1.72,
          y = 11 + a * (7 - 0.054 * j * j)
        g.line(
          [
            [x * 0.69, 7, 9 - j * j * 0.1],
            [x, y, 6 - j * j * 0.08],
          ],
          2.6,
          j % 4 ? rusColours[a] : gold,
        )
        g.ball([x, y, 6 - j * j * 0.08], [1.84, 1.94, 1.86], glint)
        if (j % 3 === 0) g.ball([x * 0.91, y * 0.81, 9 - j * j * 0.08], [2.12, 2.14, 2], 0x18b9ce)
      }
  },
  (g, a) => {
    for (const s of sides) {
      for (let j = 0; j <= 7; j++) g.ball([s * 3 * j, 68 + 1.24 * j, 14 - j], [4 + a, 4 + a, 4], cream)
      if (a > 1)
        g.line(
          [
            [s * 16, 70, 10],
            [0, 59, 15],
          ],
          1.37,
          gold,
        )
    }
    g.ball([0, 66, 19], [3, 4, 2], 0xc20a35)
  },
  (u, v, a) =>
    Math.abs(v - 0.14) < 0.04 || Math.abs(v - 0.25) < 0.03
      ? gold
      : v < 0.09
        ? cream
        : a > 1 && Math.sin(tau * u * 18) * Math.sin(tau * v * 9) > 0.89
          ? glint
          : rusColours[a],
)
export function rusLegend(parent: Group) {
  const g = new Sculpt()
  for (let i = 0; i < 7; i++) {
    const x = 46 * Math.cos((tau * i) / 7),
      z = 18 * Math.sin((tau * i) / 7),
      h = i % 2 ? 54 : 69,
      c = [0x239667, 0xc51232, 0x295aab][i % 3]!
    g.line(
      [
        [x, 0, z],
        [x, h, z],
      ],
      11,
      0xab3633,
    )
    for (const j of [8, h - 12, h])
      g.line(
        [
          [x, j, z],
          [x, j + 3, z],
        ],
        13,
        cream,
      )
    g.line(
      [
        [x, h + 3, z],
        [x, h + 13, z],
        [x, h + 25, z],
      ],
      [8, 14, 0.9],
      c,
    )
    g.ball([x, h + 25, z], [2.76, 4, 2.76], gold)
    for (const s of sides)
      g.line(
        [
          [x, h - 29, z + s * 11],
          [x, h - 19, z + s * 11],
        ],
        2,
        glint,
      )
  }
  const palace = g.addTo(parent)
  palace.position.set(0, 28, -105)
  const bear = quadruped(0x622909, 0x361929, (g) => {
    g.ball([0, 1, 1], [9, 9, 13], 0x623319)
    for (const s of sides) {
      g.ball([s * 4, 13, 12], [3, 3, 2], 0x582a14)
      g.ball([s * 4, 12, 15], [1.6, 1.5, 1.4], 0xe9a050)
    }
    for (let j = 0; j < 7; j++)
      g.line(
        [
          [0, 13, 13],
          [5 * Math.sin((tau * j) / 7), 20, 13 + 5 * Math.cos((tau * j) / 7)],
        ],
        [2.55, 1],
        gold,
      )
    g.ball([0, 4, 9], [7, 2, 6], 0xd51542)
  })(parent)
  bear.root.name = 'ballroom-bear'
  return (t: number, walk: number, flourish: number, reveal: number) => {
    palace.rotation.y = t * 0.49
    palace.scale.setScalar(reveal * 0.79)
    orbit(bear.root, t, reveal)
    bear.stride(t * 0.8)
    const spin = Math.max(0, Math.min(1, (((t + 1.5) % 3.5) - 1.11) * 0.77))
    bear.root.rotation.y += tau * (spin * spin * (3 - 2 * spin))
    bear.root.rotation.x -= 0.94 * Math.sin(Math.PI * spin)
    bear.root.scale.multiplyScalar(1.16)
  }
}
