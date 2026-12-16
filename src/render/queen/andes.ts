import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const andesColours = [0xb13523, 0x35418b, 0x157c84, 0x98172a] as const
export const {
  wig: plumeBand,
  robe: andesRobe,
  skirt: andesSilk,
} = tailoring(
  andesColours,
  { width: [24, 29, 33, 43], pleats: 12, tier: 3, sweep: 1.04 },
  (g, a, h) => {
    for (const s of sides)
      g.line(
        [
          [s * 10, 8, -6],
          [s * 15, -8, -6],
          [s * 15, -23, 1],
        ],
        [5, 4, 2],
        h,
      )
    g.ball([0, 8, 0], [15, 3 + a, 14], a ? gold : 0xcd3924)
    if (a > 1)
      for (let i = -6; i <= 6; i++) {
        g.line(
          [
            [i * 1.8, 11, -4],
            [i * 3.1, 18, -6],
            [i * 4.1, 16 + a * 7 - Math.abs(i) * 2, -7],
          ],
          [2.5, 4, 0.34],
          i % 3 === 0 ? 0xf15418 : i % 3 === 1 ? gold : 0x15baa1,
        )
      }
    g.ball([0, 8, 14], [3 + a, 3 + a, 2], gold)
  },
  (g, a) => {
    for (const s of sides) {
      g.line(
        [
          [s * 20, 72, 3],
          [s * 10, 69, 12],
          [0, 62, 15],
        ],
        6,
        andesColours[a],
      )
      for (let i = 0; i < 4; i++)
        g.ball([s * (3 + 5 * i), 62 + 3 * i, 19 - 2 * i], [3, 4, 2], i % 2 ? gold : 0x148db4, 8, s * 0.8)
    }
    if (a) g.ball([0, 69, 19], [3 + a, 3 + a, 2], gold)
  },
  (u, v, a) =>
    v < 0.16 || Math.abs(v - 0.54) < 0.08
      ? Math.floor(u * 32) % 2
        ? gold
        : 0xe63429
      : Math.cos(tau * u * 18) * Math.sin(v * tau * 5) > 0.68
        ? cream
        : andesColours[a],
)
export function andesLegend(parent: Group) {
  const wool = [0xf32629, 0xff8423, 0xffec21, 0x11df84, 0x1bc5eb, 0x8651dd]
  const circles = [37, 49].map((r, k) => {
    const g = new Sculpt()
    for (let i = 0; i < 36; i++) {
      const a = (tau * i) / 36,
        x = Math.sin(a),
        y = Math.cos(a)
      g.ball([r * x, r * y, 0], [4.72, 4.14, 2], gold, 8, -a)
      if (k && i % 2 === 0)
        g.line(
          [
            [r * x, r * y, 0],
            [(r + 15) * x, (r + 15) * y, 0],
          ],
          [4, 0.3],
          0xf49d15,
        )
      if (i % 3 === 0) g.ball([r * x, r * y, 2], [2, 3, 1], wool[(i / 3) % 6]!, 8, -a)
    }
    const o = g.addTo(parent)
    o.position.set(0, 81, -31)
    return o
  })
  const ribbons = sides.map((s) => {
    const f = new Sculpt()
    f.surface(
      18,
      16,
      (u, v) => [s * (33 + u * 18 + 5 * Math.sin(7 * v)), 76 - 67 * v, -21 + 4 * Math.sin(12 * v)],
      (u) => wool[Math.floor(u * 6) % 6]!,
    )
    for (let i = 0; i < 6; i++) f.ball([s * (29 + 6 * i), 14 + 4 * Math.cos(i), -16], [11, 7, 9], 0xecfaff)
    return f.addTo(parent)
  })
  const llama = quadruped(
    cream,
    gold,
    (g) => {
      for (let i = 0; i < 6; i++) g.ball([0, 2, i * 3.6 - 10], [8.46, 8.35, 3.8], wool[i]!)
      g.ball([0, 16, 11], [5, 4, 5], cream)
      g.ball([0, 24, 12], [5, 3, 5], cream)
      for (const s of sides)
        g.line(
          [
            [s * 3, 23, 12],
            [s * 4, 32, 12],
          ],
          [2.12, 0.54],
          cream,
        )
    },
    11,
  )(parent)
  llama.root.name = 'rainbow-alpaca'
  const glitter = Array.from({ length: 10 }, (_, i) => {
    const a = new Sculpt()
    a.ball([0, 0, 0], [1, 1.65, 1], i % 2 ? glint : gold)
    return a.addTo(llama.root)
  })
  const steps = Array.from({ length: 18 }, () => {
    const f = new Sculpt()
    f.ball([0, 0, 0], [14, 2.4, 11], 0xc6aa88)
    return f.addTo(parent)
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const a = orbit(llama.root, t, reveal)
    llama.stride(t)
    llama.root.position.y = 79 - 43 * Math.cos(a) + 2 * Math.cos(18 * a)
    llama.root.rotation.x *= 0.4
    steps.forEach((v, i) => {
      const u = (tau * i) / steps.length
      v.position.set(64 * Math.sin(u), 64 - 43 * Math.cos(u), 61 * Math.cos(u))
      v.rotation.y = u
      v.scale.setScalar(reveal * Math.max(0, 1 - 7 * (1 - Math.cos(u - a))))
    })
    circles.forEach((o, i) => {
      o.rotation.z = (i ? 1 : -1) * t * 0.25
      o.scale.setScalar(reveal)
    })
    ribbons.forEach((o, i) => {
      o.rotation.z = 0.09 * Math.sin(t + i)
      o.scale.setScalar(reveal)
    })
    glitter.forEach((f, i) => {
      const v = ((t + i * 0.019) % 2) * 2
      f.position.set(4 * Math.sin(i) * v, 18 + v * 16 - 23 * v * v, 21 + v * 28)
      f.scale.setScalar(Math.max(0, 1 - v))
    })
  }
}
