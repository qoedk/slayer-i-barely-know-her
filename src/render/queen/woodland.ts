import { Sculpt, tailoring, gold, glint, cream, sides, tau, quadruped, orbit, type Group } from './regent'
export const woodlandColours = [0x80502b, 0xbe3717, 0xf19220, 0x702218] as const
export const {
  wig: autumn,
  robe: woodlandRobe,
  skirt: woodlandSilk,
} = tailoring(
  woodlandColours,
  { width: [23, 29, 39, 48], pleats: 11, tier: 1, sweep: 1.24, hairline: [7.6, -6.1] },
  (g, a, h) => {
    for (const s of sides) {
      // Thick plaits loop behind her ears. A single loose curl falls forward.
      for (let j = 0; j < 10; j++) {
        const f = j / 9
        const x = s * (10.91 + 3.82 * Math.sin(f * Math.PI))
        const y = 6 - 20 * f
        const z = -0.75 - 6.08 * f
        g.ball([x, y, z], [3.14, 3.82, 3.77], h, 11, s * 0.44)
        g.ball([x + s * (j % 2 ? 1.86 : -1.86), y, z + 1.18], [2.28, 2.82, 2.87], h, 10, -s * 0.61)
      }
      g.ball([s * 10.77, -13.6, -5.81], [3.7, 2.04, 4.12], a >= 2 ? gold : 0x7d2c19)
      g.ball([s * 5, 8.44, 5.57], [5.26, 2.5, 3.17], h, 11, -s * 0.29)
      g.line(
        [[s * 3, 8, 7], [s * 9, 7.83, 7.18], [s * 11.6, 3, 5.61], [s * 11.91, 1, 6.55]],
        [1.71, 2.34, 1.47, 0.22], h,
      )
    }
    const clasp = a ? gold : 0xd65c21
    for (let j = 0; j < 5; j++) {
      const t = j * tau / 5
      g.ball([9.73 + Math.sin(t) * 2.63, 5.29 + Math.cos(t) * 2.63, 8.44], [1.69, 2.62, 1.02], clasp, 9, -t)
    }
    g.ball([9.73, 5.29, 9.38], [1.74, 1.74, 1.13], 0x6a2a12)
    if (!a) return
    // A wreath around the whole head keeps its berries and acorns visible in the rear view.
    const vine = a === 1 ? 0x427135 : 0x80271b
    for (let k = 0; k < 18; k++) {
      const t = k * tau / 18
      const x = 11.88 * Math.sin(t), z = 10.77 * Math.cos(t) - 0.79
      const y = 11.79 + 1.24 * Math.sin(3 * t) + 2.45 * (a - 1)
      g.ball([x, y, z], [3.51, 2.28, 2.91], k % 2 ? vine : 0xa9441f, 9, 0.64 * Math.cos(3 * t))
      g.ball([x, y + 1.51, z + Math.cos(t) * 2.04], [1.32, 1.53, 1.28], k % 3 ? gold : 0xb10c26, 8)
      if (a >= 2 && k % 2 === 0) {
        g.ball([x, y - 2.53, z], [1.54, 2.51, 1.67], 0xc36a26)
        g.ball([x, y - 1.31, z], [1.81, 1.21, 1.96], 0x573213)
      }
    }
    if (a >= 2) {
      // The centrepiece grows from a split sprig into the stag's forked tines.
      for (const s of sides) {
        g.line(
          [[s * 2, 13, 7], [s * 10, 16, 5], [s * 16, 21, 1], [s * 17, 26, -3]],
          [2.41, 1.99, 1.53, 0.19], a === 2 ? 0xb7541a : gold,
        )
        for (let k = 0; k < (a === 2 ? 2 : 4); k++) {
          const x = 6 + k * 3.03
          const y = 14.5 + k * 1.87
          const z = 6.26 - k * 1.47
          const top = y + (a === 3 ? 9 : 5)
          g.line([[s * x, y, z], [s * x, y + 3.37, z], [s * (x - 3.69), top, z + 1]], [1.46, 1.39, 0.14], gold)
          g.ball([s * (x - 3.69), top, z + 1], [1.44, 1.73, 1.49], a === 3 ? glint : 0xe04722, 8)
        }
      }
    }
  },
  (g, a) => {
    g.ball([0, 64.19, 15.18], [3.3, 3.2, 1.94], 0x5b2b15)
    g.ball([0, 64.33, 16.71], [2.24, 2.23, 1.32], glint, 9)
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
          // Lay the leaves over her back so a raised hand clears the shoulder.
          g.ball(
            [s * (11.52 + j * 1.84), 77.72 - j * 1.42, -2.72 - j * 1.28],
            [4, 7, 4.35], j % 2 ? 0xe58119 : 0xbb3015, 9, -s * 0.55,
          )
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
  const bark = 0x82421a
  const stag = quadruped(0xfffaf3, bark, (g) => {
    // The white back and dark stockings stay legible on fallen leaves or pale sand.
    g.ball([0, 4.4, -11.64], [2.2, 4.51, 2.18], cream)
    g.ball([0, 0.12, 4.8], [5.89, 6.9, 6.29], cream)
    for (const s of sides) {
      g.line([[s * 2, 12, 13], [s * 9, 14.29, 10]], [2, 0.16], bark)
      for (let j = 0; j < 4; j++)
        g.ball([s * 6.42, 2.61 + Math.sin(j), 4 - 3.4 * j], [0.96, 0.9, 1.03], gold, 8)
    }
    g.line([[0, -2, 7], [0, 1.6, 12], [0, 5, 14]], [1.8, 1.41, 0.53], 0xbb3015)
  })(parent)
  stag.root.name = 'white-stag'
  const antlers = sides.map((s) => {
    const g = new Sculpt()
    g.line([[s * 3, 11, 12], [s * 9, 17, 7], [s * 12, 22, 1]], [1.86, 1.32, 0.52], bark)
    for (let j = 0; j < 4; j++) {
      const x = s * (5.38 + 2.06 * j), y = 13.72 + j * 2.5, z = 10.21 - j * 2.84
      g.line([[x, y, z], [x + 1.39 * s, y + 3, z], [x - s * 1.5, y + 8.5, z + 2]], [1.49, 1, 0.18], gold)
      g.ball([x - s * 1.5, y + 8.5, z + 2], [1.42, 1.74, 1.39], j % 2 ? glint : 0xff6644)
    }
    const joint = g.addTo(stag.root, [0, 11, 12])
    joint.name = 'stag-antler'
    return joint
  })
  const leaves = Array.from({ length: 18 }, (_, i) => {
    const g = new Sculpt()
    g.ball([0, 0, 0], [2.17, 4, 0.72], i % 2 ? gold : 0xff450b, 8)
    return g.addTo(parent)
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    for (const { s, j } of trees) j.rotation.y = s * ((1 - reveal) * 1.3 + 0.06 * Math.sin(t))
    const angle = orbit(stag.root, t, reveal, { front: 74, flank: 106, rear: 84, low: 27, high: 123 })
    const step = 6.84 * t + 0.37 * walk
    const stretch = Math.sin(step)
    // Tuck the hooves together, then stretch over the crest of the bound.
    stag.root.position.y += (stretch + 1) * 5.7 + 4 * flourish
    stag.root.rotation.x -= 0.21 * Math.cos(step)
    stag.root.rotation.z -= 0.11 * Math.sin(angle)
    for (const { j, s, d } of stag.legs) {
      j.rotation.z = s * 0.12
      j.rotation.x = -d * (0.29 + 0.76 * Math.sin(step - d * 0.36 + s * 0.21))
    }
    for (const fork of antlers) fork.rotation.x = 0.081 * Math.cos(step - 0.4) - 0.09 * flourish
    leaves.forEach((j, i) => {
      const a = (i * tau) / 18,
        v = (i * 0.217 + 0.21 * t) % 1
      j.position.set(56 * Math.cos(a) + 7 * Math.sin(t * 3 + i), 110 - 104 * v, 22 * Math.sin(a))
      j.rotation.set(a, t * 4, a + t)
      j.scale.setScalar(reveal * (1 - v))
    })
  }
}
