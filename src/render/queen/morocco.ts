import { Sculpt, tailoring, gold, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const moroccoColours = [0xc75931, 0x206aaf, 0x08755d, 0x078456] as const
export const {
  wig: diademBraid,
  robe: moroccoRobe,
  skirt: moroccoSilk,
} = tailoring(
  moroccoColours,
  { width: [22, 28, 33, 40], pleats: 16, tier: 0.4, sweep: 1.75 },
  (g, a, h) => {
    for (const s of sides)
      for (let i = 0; i < 8; i++) g.ball([s * (12 + i * 0.54), 6 - i * 3, -5 + i], [4, 4, 4], h)
    g.ball([0, 10, -4], [15, 7, 15], moroccoColours[a])
    for (let i = -6; i <= 6; i++) {
      const y = 9 + Math.cos(i * 0.48) * (a + 1)
      g.ball([i * 2.35, y, 12 - i * i * 0.4], [2, 2 + a * 0.7, 2], i % 2 ? gold : 0x18b6a2)
    }
    if (a > 1) g.ball([0, 16, 12], [3, a * 2, 2], gold)
  },
  (g, a) => {
    for (const s of sides) {
      g.line(
        [
          [s * 21, 76, 1],
          [s * 14, 71, 13],
          [0, 62, 15],
        ],
        2,
        a ? gold : cream,
      )
      if (a > 0)
        for (let i = 0; i < a * 3; i++)
          g.ball([s * (5 + i * 2), 66 + i, 14 - i], [1.7, 3, 1.8], i % 2 ? gold : 0x36c39f)
    }
  },
  (u, v, a) =>
    Math.min(u, 1 - u) < 0.042 || Math.abs(v - 0.11) < 0.04
      ? gold
      : a > 1 && Math.sin(tau * u * 14) * Math.cos(v * tau * 5) > 0.74
        ? cream
        : moroccoColours[a],
)
export function moroccoLegend(parent: Group) {
  const halo = new Sculpt()
  for (let j = 0; j < 24; j++) {
    const a = (tau * j) / 24,
      r = j % 2 ? 56 : 48
    halo.line(
      [
        [29 * Math.sin(a), 29 * Math.cos(a), 0],
        [r * Math.sin(a + 0.116), r * Math.cos(a + 0.116), 0],
        [r * Math.sin(a - 0.116), r * Math.cos(a - 0.116), 0],
        [29 * Math.sin(a), 29 * Math.cos(a), 0],
      ],
      1.61,
      gold,
    )
    halo.ball(
      [42 * Math.sin(a), 42 * Math.cos(a), 0],
      [4.1, j % 2 ? 12 : 7, 2],
      j % 2 ? 0x178cae : 0x18ad6e,
      8,
      -a,
    )
  }
  const wheel = halo.addTo(parent)
  wheel.position.set(0, 83, -34)
  const lights = Array.from({ length: 6 }, () => {
    const g = new Sculpt()
    g.line(
      [
        [0, -10, 0],
        [0, -5, 0],
        [0, 6, 0],
        [0, 12, 0],
      ],
      [1, 6, 6, 0.37],
      gold,
    )
    g.ball([0, 0, 0], [6.7, 6, 6.7], 0xffe682)
    for (const s of sides)
      g.line(
        [
          [0, -6, 0],
          [s * 7, 0, 0],
          [0, 7, 0],
        ],
        1,
        gold,
      )
    return g.addTo(parent)
  })
  const fox = quadruped(0xf6b65c, cream, (g) => {
    for (const s of sides) {
      g.line(
        [
          [s * 2, 10, 12],
          [s * 6, 17, 11],
          [s * 10, 26, 10],
        ],
        [2.5, 4.85, 0.3],
        0xf1ac5c,
      )
      g.line(
        [
          [s * 3, 14, 16],
          [s * 9, 24, 12],
        ],
        [2.8, 0.22],
        0xe07e67,
      )
    }
    g.line(
      [
        [0, 1, -9],
        [0, 5, -18],
        [0, 11, -24],
      ],
      [2.5, 5, 0.3],
      cream,
    )
  })(parent)
  fox.root.name = 'lantern-fox'
  return (t: number, walk: number, flourish: number, reveal: number) => {
    wheel.rotation.z = t * 0.23
    wheel.scale.setScalar(reveal)
    const angle = orbit(fox.root, t, reveal)
    fox.stride(t)
    fox.root.position.y += 11 * Math.cos(6 * angle)
    lights.forEach((v, i) => {
      const a = (i * tau) / 6
      v.position.set(64 * Math.sin(a), 59 - 43 * Math.cos(a), 61 * Math.cos(a))
      v.scale.setScalar(reveal * 0.84)
      v.rotation.z = 0.14 * Math.sin(i + t)
    })
  }
}
