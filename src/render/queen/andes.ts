import type { P } from './sculpt'
import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'

export const andesColours = [0xb13523, 0x35418b, 0x157c84, 0x98172a] as const
const wool = [0xf32629, 0xff8423, 0xffec21, 0x11df84, 0x1bc5eb, 0x8651dd]
const weft = (i: number) => wool[(i + 60) % wool.length]!
export const {
  wig: plumeBand,
  robe: andesRobe,
  skirt: andesSilk,
} = tailoring(
  andesColours,
  { width: [23, 29, 32, 43], pleats: 12, tier: 3, sweep: 1.04, hairline: [6.8, -5.7] },
  (g, a, h) => {
    // Two coiled locks, each tied with the ends of the woven band.
    for (const s of sides) {
      g.line([[s * 7.6, 8.86, -7], [s * 11.41, 1, -6.81], [s * 10.77, -6.51, -5.68]],
        [5.67, 4.93, 3.64], h)
      for (let i = 0; i < 7; i++) {
        const t = Math.PI * i / 3.5
        g.ball([s * (12.57 + 3.13 * Math.cos(t)), -7.65 + 3.3 * Math.sin(t), -4],
          [3.25, 3.02, 4.61], h, 9)
      }
      g.ball([s * 12.57, -7.65, -1.6], [2.26, 2.71, 2.56], a ? gold : cream)
      g.ball([s * 12.57, -7.65, -7.92], [2.6, 2.66, 2.51], a ? gold : cream)
      if (a) {
        for (let i = -1; i <= 1; i++) {
          const x = s * (12.31 + 1.79 * i)
          const y = -14.67 - a * 2.7 + 1.67 * i
          g.line([[s * 12.3, -9.2, -3.4], [x, y + 3.24, -2.25], [x, y, -0.65]],
            [0.44, 1.05, 0.77], weft(i + (s > 0 ? 1 : 4)))
          g.ball([x, y, -0.65], [1.01, 1.47, 1.01], gold, 7)
        }
      }
    }
    // Give the ribbon a backing over the temples and brow, even side-on.
    g.ball([0, 9.51, -0.88], [12.67, 4.28, 10.77], h, 22)
    const band = (t: number, v: number): P =>
      [13.21 * Math.sin(t), 6.14 + 4.43 * v + 1.01 * Math.cos(t * 2), (10.61 - 0.64 * v) * Math.cos(t)]
    g.surface(48, 9, (u, v) => band(tau * u, v),
      (u, v) => v < 0.18 || v > 0.76 ? cream : a ? weft(Math.floor(18 * u)) : 0xa92b32, true)
    g.line(Array.from({ length: 41 }, (_, i) => band(i * tau / 40, 0)), 0.61, gold, 6, 44)
    if (a > 1) {
      const pairs = a === 2 ? 4 : 6
      for (let i = -pairs; i <= pairs; i++) {
        const u = i / pairs
        const rise = 16 + a * 8 - 13 * u * u
        const x = u * (11 + a * 6)
        g.line([[i * 1.5, 11, -4], [x * 0.77, 12 + (rise - 11) * 0.58, -6], [x, rise, -8]],
          [1.92, 3.63, 0.17], weft(i), 8)
        g.line([[i * 1.5, 11, -1], [x * 0.77, 12 + (rise - 11) * 0.58, -2.38], [x, rise, -7.91]],
          [0.72, 0.4, 0.05], glint, 5)
      }
    }
    g.ball([0, 9.42, 10.48], [2.41 + a, 2.46 + a, 1.58], gold, 8)
    if (a) g.ball([0, 9.42, 11.94], [2.76, 2.89, 1.42], 0x049589, 5)
  },
  (g, a, dye) => {
    // A continuous wrap, with the point of the fold falling lower on the back.
    const wrap = (t: number, v: number): P => {
      const c = Math.cos(t)
      const off = 0.62 * Math.cos(18 * t) + 1.14 * Math.sin(v * Math.PI)
      return [
        (22 + a * 1.06 - 13.46 * v + off) * Math.sin(t),
        67 + 13.56 * v - (1 - v) * (8.5 - 2.74 * c + 1.69 * a) * c ** 4,
        (18.48 - 10.33 * v + off) * c,
      ]
    }
    g.surface(90, 24, (u, v) => wrap(tau * u, v),
      (u, v) => v < 0.09 || v > 0.91 ? (a ? gold : cream) :
        v < 0.41 && a ? weft(Math.floor(v * 18) - 2) :
        Math.cos(18 * tau * u) * Math.sin(2 * tau * v) < -0.46 ? cream : (dye ?? andesColours[a]), true)
    for (let i = 0; i < 18 + a * 6; i++) {
      const t = (i * tau) / (18 + a * 6)
      const [x, y, z] = wrap(t, 0)
      g.line([[x, y + 0.3, z], [x * 1.03, y - 3.51 - a * 0.54, z * 1.02]],
        [0.54, 1.17], a ? weft(i) : cream, 6)
    }
    g.ball([0, 67, 17.76], [3.91, 4.32, 2.47], gold, 7)
    if (a) g.ball([0, 67, 19.87], [2.84, 2.96, 1.27], 0x068d92, 6)
  },
  (u, v, a, dye) =>
    v < 0.16 || Math.abs(v - 0.54) < 0.08
      ? Math.floor(u * 32) % 2 ? gold : dye === undefined ? 0xe63429 : cream
      : Math.cos(tau * u * 18) * Math.sin(v * tau * 5) > 0.68 ? cream : andesColours[a],
)
export function andesLegend(parent: Group) {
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
  const llama = quadruped(cream, 0x643122, (g) => {
    for (let i = 0; i < 6; i++) g.ball([0, 2, i * 3.6 - 10], [8.46, 8.35, 3.8], weft(i))
    g.ball([0, 15, 11], [5.36, 4.12, 5.59], cream)
    g.ball([0, 24.36, 12.62], [5.29, 3.43, 5.18], cream)
    g.ball([0, 10.1, 10.84], [6.25, 1.53, 5.21], 0x088892)
    g.ball([0, 8.21, 16.61], [2.26, 2.45, 1.96], gold)
    for (const s of sides) {
      g.ball([3.11 * s, 23.79, 14.19], [2.51, 2.84, 3.38], cream)
      g.ball([3.51 * s, 21.01, 17.07], [1.01, 1.35, 1.18], 0x21172c)
      g.ball([3.49 * s, 21.52, 18.08], [0.39, 0.41, 0.36], glint)
    }
  }, 11)(parent)
  llama.root.name = 'rainbow-alpaca'
  const ears = sides.map((s) => {
    const tuft = new Sculpt()
    tuft.line([[0, -0.5, 0], [0, 4.41, 0.52], [s * 1.16, 8.34, 0.91]], [1.61, 2.16, 0.26], cream)
    tuft.ball([0, 4, 2.09], [0.97, 3.31, 0.72], 0xf5988d, 8, -s * 0.14)
    const ear = tuft.addTo(llama.root)
    ear.name = 'alpaca-ear'
    ear.position.set(s * 4.23, 24.2, 11.83)
    return { ear, s }
  })
  const lower = new Sculpt()
  lower.ball([0, -0.41, 1.91], [2.91, 1.48, 3.21], 0xf6d8b7)
  const chin = lower.addTo(llama.root)
  chin.position.set(0, 16.32, 15.62)
  chin.name = 'alpaca-jaw'
  const tail = new Sculpt()
  tail.ball([0, 3.17, -1.65], [2.84, 4.46, 3.17], cream)
  const flick = tail.addTo(llama.root)
  flick.name = 'alpaca-tail'
  flick.position.set(0, 2.24, -12.19)
  const glitter = Array.from({ length: 10 }, (_, i) => {
    const g = new Sculpt()
    g.ball([0, 0, 0], [1.09, 1.86, 1.07], i % 2 ? glint : gold)
    g.ball([0, 0, 0], [1.82, 0.54, 0.54], i % 2 ? gold : glint)
    const spark = g.addTo(llama.root)
    spark.name = 'alpaca-spark'
    return spark
  })
  const steps = Array.from({ length: 18 }, (_, i) => {
    const f = new Sculpt()
    f.ball([0, 0, 0], [12.93, 2.21, 12.43], 0xc99564, 10)
    f.ball([0, -1.82, 0], [12.48, 1.46, 11.13], weft(i), 10)
    const stair = f.addTo(parent)
    stair.name = 'alpaca-terrace'
    return stair
  })
  const radius = 96
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const a = orbit(llama.root, t, reveal, { front: radius, flank: radius, rear: radius, low: 42, high: 120 })
    // The hooves gather above each terrace. The hop is locked to the
    // distance between treads, even while the wearer is standing still.
    const beat = a * steps.length
    const hop = 0.5 * (1 - Math.cos(beat))
    const rise = 0.5 * (1 - Math.cos(a))
    const spray = Math.max(0, Math.cos(Math.PI * (t + 0.04))) ** 12
    llama.root.position.y = 42 + 78 * rise + (12 + 3.52 * walk) * hop
    llama.root.rotation.x = 0.12 * Math.sin(a) + 0.21 * Math.sin(beat) - 0.16 * spray
    llama.root.rotation.z = 0.073 * Math.sin(a)
    for (const { j, d, s } of llama.legs) {
      j.rotation.x = (-0.62 * d + 0.24 * s) * hop + 0.2 * Math.sin(beat)
      j.rotation.z = s * (0.08 + 0.19 * hop)
    }
    for (const { ear, s } of ears) {
      ear.rotation.z = -s * (0.26 + 0.21 * Math.sin(beat * 0.5 + s * 0.33) + 0.33 * spray)
      ear.rotation.x = 0.26 * Math.cos(beat - 0.48) - 0.53 * spray
    }
    chin.rotation.x = 0.08 + 0.05 * Math.sin(5.41 * t) + 0.57 * spray
    flick.rotation.z = 0.62 * Math.sin(t * 7.8)
    flick.rotation.x = -0.24 - 0.3 * hop
    steps.forEach((v, i) => {
      const u = (tau * i) / steps.length
      const show = reveal * Math.max(0, 1 - 4.79 * (1 - Math.cos(u - a)))
      v.visible = show > 0
      if (!v.visible) return
      v.position.set(radius * Math.sin(u), 60.8 - 39 * Math.cos(u), radius * Math.cos(u))
      v.rotation.y = u
      v.scale.setScalar(show)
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
      const v = ((t + 2.083 - i * 0.019) % 2) * 2
      // Retire each particle at the end of its arc. A zero-sized spark
      // still contributes its distant origin to a projected bounding box.
      f.visible = v >= 0 && v < 1 && reveal > 0
      if (!f.visible) return
      f.position.set(5 * Math.sin(i) * v, 17 + v * (34 + 4 * flourish) - 26 * v * v, 21 + v * 31)
      f.rotation.z = 5 * v + i
      f.scale.setScalar(1 - v * v)
    })
  }
}
