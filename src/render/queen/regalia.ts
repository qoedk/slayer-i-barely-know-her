import { Sculpt, shade, jewel, tau, gold, bronze, glint, cream, type Era, type P } from './sculpt'

// Three successively more improbable interpretations of the same circlet.
export function coronet(age: Era) {
  const g = new Sculpt()
  const at = (a: number, h: number, lift = 0): P => [
    (11.94 + h * 0.18 + lift) * Math.sin(a),
    9.16 + h - 1.6 * (1 - Math.cos(a)),
    (8.58 + h * 0.32 + lift + 4.42 * Math.max(0, -Math.cos(a))) * Math.cos(a),
  ]
  for (let i = 0; i < 4; i++) {
    g.surface(48, 1, (u, v) => at(u * tau, (i + v) * 0.76), [bronze, glint, 0x96511f, gold][i]!, true)
  }
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * tau
    g.line([at(a - 0.11, 1.35), at(a, 2.52), at(a + 0.11, 1.35)], 0.2, glint, 5, 4)
    g.ball(at(a, 1.68), [0.39, 0.51, 0.4], 0xe88014, 7)
  }
  if (age >= 2)
    for (let j = 0; j < 12; j++) {
      const a = (j * tau) / 12,
        h = 12 + Math.cos(a * 2) * 2.2 + (j % 2 ? -1.7 : 0)
      const plate = (u: number, v: number, lift = 0) => at(a + (u - 0.5) * 0.51 * (1 - v), 2.85 + h * v, lift)
      g.surface(6, 5, (u, v) => plate(u, v), 0xb1712e)
      for (const k of [0, 1]) {
        g.line([plate(k, 0), plate(k, 0.5), plate(k, 1)], [0.39, 0.35, 0.08], glint, 7, 5)
        g.line(
          [plate(0.5, 0.02, 0.4), plate(k ? 0.84 : 0.16, 0.26, 0.4), plate(0.5, 0.7, 0.4)],
          0.19,
          0x64321f,
          5,
          4,
        )
      }
      g.ball(plate(0.5, 0.25, 0.23), [0.89, 1.81, 0.94], gold, 9)
      g.ball(plate(0.5, 0.23, 0.72), [0.68, 1.19, 0.67], 0xc9610e, 8)
      g.ball(plate(0.5, 0.26, 1.14), [0.22, 0.42, 0.26], glint, 6)
    }
  if (age === 3)
    for (const s of [-1, 1]) {
      const branch = (pts: P[], r: number[]) => {
        const p = pts.map(([x, y, z]): P => [s * x, y, z])
        g.line(p, r, gold)
        const snow = p.map(([x, y, z], i): P => [x - 0.13 * s, y + 0.14, z + r[i]! * 0.77])
        g.line(
          snow,
          r.map((q) => q * 0.45),
          0xfff8ec,
          6,
        )
        const end = p[p.length - 1]!
        g.ball(end, [0.58, 0.65, 0.58], 0xffffff, 8)
      }
      branch(
        [
          [2, 10, 8],
          [6, 16, 6],
          [11, 19, 4],
          [12, 24, 3],
          [16, 29, 1],
          [16, 32, 1],
        ],
        [1.26, 1.04, 0.84, 0.68, 0.44, 0.03],
      )
      branch(
        [
          [6, 16, 6],
          [6, 21, 6],
          [3, 25, 5],
          [2, 31, 5],
        ],
        [0.78, 0.65, 0.4, 0.05],
      )
      branch(
        [
          [11, 19, 4],
          [16, 19, 2],
          [21, 23, 1],
          [25, 24, 1],
        ],
        [0.85, 0.58, 0.35, 0.04],
      )
      branch(
        [
          [12, 24, 3],
          [10, 27, 3],
          [11, 31, 2],
        ],
        [0.58, 0.37, 0.09],
      )
      branch(
        [
          [16, 29, 1],
          [20, 32, 1],
          [24, 32.4, 1],
        ],
        [0.44, 0.23, 0.09],
      )
      branch(
        [
          [7, 9, 6],
          [12, 14, 5],
          [19, 14, 4],
          [23, 18, 4],
        ],
        [0.99, 0.74, 0.47, 0.03],
      )
      branch(
        [
          [19, 14, 4],
          [23, 13, 5],
          [26, 15, 4],
        ],
        [0.49, 0.31, 0.05],
      )
      branch(
        [
          [6, 21, 6],
          [8, 23, 5],
          [8, 26, 4],
        ],
        [0.51, 0.34, 0.1],
      )
      branch(
        [
          [21, 23, 1],
          [20, 26, 1],
          [21, 27, 1],
        ],
        [0.4, 0.21, 0.03],
      )
    }
  jewel(g, at(0, 2, 0.81), age === 1 ? 1.95 : 2.33)
  return g
}

export function fur(g: Sculpt, age: Era) {
  const high = age === 2
  for (let j = -13; j <= 13; j++) {
    const a = Math.PI + j * 0.158
    const front = (1 - Math.cos(a)) * 0.5
    const at = (r: number, h: number): P => [r * Math.sin(a), h, r * 0.9 * Math.cos(a) - 1]
    g.ball(at(14.8, 73 + front * 6), [5.6, 5.55, 5.21], 0x926950, 7)
    for (let i = 0; i < 2; i++) {
      const f = 1 + Math.sin(j * 7.91 + i * 3.7) * 0.11
      const root = 68 + 9.25 * front - 1.6 * i
      const h = (high ? 15.7 : 10.72) * f - 3 * i
      const tone = shade(age === 1 ? (j % 2 ? 0xa38573 : 0xbf9f82) : j % 2 ? 0xeed4b9 : cream)
      g.line(
        [
          at(11 + i, root),
          at(12 + 4 * i, root + 0.52 * h),
          at(15 + 5 * i, root + h * 0.92),
          at(18.9 + 5 * i, root + h),
          at(23 * f + 4 * i, root + h - 2.55 + 1.76 * Math.sin(j * 1.2)),
        ],
        [1.73, 3.54, 3.23, 1.98, 0.03],
        (u, v) => tone((0.61 + 0.56 * v) * (0.91 + 0.25 * Math.cos(4 * u * tau + v * 2))),
        12,
        8,
        0.112,
      )
      const strand = (r: number, y: number): P => {
        const p = at(r, y)
        return [p[0] - 1.89 * Math.cos(a), p[1], p[2] + 1.89 * Math.sin(a)]
      }
      g.line(
        [
          strand(11 + i, root + 3),
          strand(14 + 4 * i, root + h * 0.87),
          strand(18 + 5 * i, root + h + 0.72),
          strand(22 * f + 5 * i, root + h - 0.52),
        ],
        [0.1, 1.37, 1.18, 0.03],
        age === 1 ? 0xc7ab96 : 0xffe6c9,
        6,
        6,
      )
    }
  }
}

// A tiny fleet rigged to the train. Each yard tilts independently as it catches the wind.
export function fleet(upper: import('three').Group) {
  const hull = new Sculpt(),
    blue = 0x143745,
    foam = 0xa9fff2
  for (const s of [-1, 1]) {
    const at = (u: number, v: number): P => [
      s * (10 + 53 * u),
      32 + 20 * v + 23 * u ** 3,
      -27 + 15 * u + 6 * Math.sin(v * Math.PI),
    ]
    hull.surface(32, 16, at, (_, v) => (v < 0.09 || v > 0.9 ? gold : (v * 6) % 1 < 0.15 ? bronze : blue))
    for (let j = 0; j < 5; j++) {
      const [x, y, z] = at(0.16 + j * 0.166, 0.6)
      hull.ball([x, y, z + 1], [5, 5, 1.3], gold)
      hull.ball([x, y, z + 2], [4.4, 4.4, 1.2], j % 2 ? 0xa73126 : 0x146d76)
      hull.ball([x, y, z + 3], [1.55, 1.55, 1], glint)
    }
    // Carved dragon neck, snout and swept horns.
    hull.line(
      [
        [s * 48, 48, -18],
        [s * 61, 62, -13],
        [s * 62, 78, -12],
        [s * 71, 81, -10],
      ],
      [8, 6, 5, 3],
      gold,
    )
    hull.line(
      [
        [s * 49, 46, -11],
        [s * 60, 61, -7],
        [s * 62, 78, -6],
      ],
      1.3,
      bronze,
    )
    hull.ball([s * 65, 79, -10], [7, 5, 5], gold)
    hull.ball([s * 72, 77, -10], [5, 2.1, 3], glint)
    for (let j = 0; j < 4; j++)
      hull.line(
        [
          [s * (57 + j), 69 + j * 3, -11],
          [s * (50 + j), 73 + j * 3, -10],
        ],
        [2.65, 0.1],
        j % 2 ? blue : gold,
      )
    hull.ball([s * 66, 80, -5], [1.45, 1.6, 1], blue)
    hull.line(
      [
        [s * 61, 80, -10],
        [s * 56, 84, -10],
        [s * 55, 89, -10],
      ],
      [3, 1.9, 0.12],
      glint,
    )
    for (let i = 0; i < 3; i++) {
      const path = (u: number, v: number): P => [
        s * (19 + 47 * u + 5 * Math.sin(3.9 * u) * u),
        20 + i * 5 + 17 * u + 5 * Math.sin(u * 7 + i) + 4 * v * (1 - u ** 6),
        -12 - 16 * u,
      ]
      hull.surface(28, 3, path, i === 2 ? foam : i ? 0x379fbb : blue)
      hull.line(
        Array.from({ length: 18 }, (_, j) => path(j / 17, 1)),
        0.41,
        glint,
      )
      for (let j = 0; j < 4; j++)
        hull.ball([s * (60 + j * 2), 38 + i * 5 + Math.sin(j) * 4, -27], [0.71, 0.89, 0.71], glint)
    }
  }
  const keel = hull.addTo(upper, [0, 45, -22], 0.31)
  const yards = [-1, 0, 1].map((s) => {
    const g = new Sculpt(),
      x = s * 44,
      h = s ? 109 : 136,
      w = s ? 24 : 29,
      z = s ? -32 : -49
    const cloth = (u: number, v: number): P => [
      x + (u - 0.5) * 2 * w * (1 + 0.11 * Math.sin(v * Math.PI)),
      h - v * (s ? 50 : 49) + 5 * v * Math.sin(Math.PI * u) + s * 6 * (u - 0.5),
      z + 12 * Math.sin(v * Math.PI) + 1.5 * Math.sin(6 * Math.PI * u) * v,
    ]
    g.surface(48, 22, cloth, (u, v) =>
      u < 0.03 || u > 0.97 || v > 0.95 ? gold : Math.floor(u * 8) % 2 ? cream : s ? 0x16616c : 0x952f32,
    )
    g.line(
      [
        [x, 43, z - 1],
        [x, h, z - 1],
        [x, h + 7, z - 1],
      ],
      1.47,
      bronze,
    )
    g.line([cloth(-0.1, 0), cloth(0.5, 0), cloth(1.1, 0)], 1.35, gold)
    g.ball([x, h + 7, z - 1], [2, 3.8, 2], glint)
    g.line([cloth(0, 0), [x, h + 6, z - 1], cloth(1, 0)], 0.43, gold)
    for (const edge of [0, 1]) {
      g.line(
        Array.from({ length: 11 }, (_, j) => cloth(edge, j / 10)),
        0.79,
        glint,
      )
    }
    if (s) {
      // A stitched knot on each sail.
      for (const d of [-1, 1])
        g.line(
          Array.from({ length: 33 }, (_, j): P => {
            const a = (j * tau) / 32,
              [aX, aY, aZ] = cloth(0.5 + 0.21 * Math.sin(a + d * 0.58), 0.48 + 0.235 * Math.sin(a * 2))
            return [aX, aY, aZ + 1]
          }),
          0.85,
          gold,
        )
    }
    const yard = g.addTo(upper, [x, 55, z], 0.7, true)
    yard.name = 'royal-sail'
    return { yard, s, x }
  })
  return (time: number, walk: number, flourish: number, reveal: number) => {
    const a = Math.min(1, reveal * 1.6),
      open = a * a * (3 - 2 * a)
    const spread = (0.25 + 0.75 * open) * (1 - 0.18 * walk + 0.035 * flourish)
    keel.scale.x = spread
    for (const { yard, s, x } of yards) {
      yard.position.x = x * spread
      yard.scale.set(spread, 0.13 + 0.87 * open, 1)
      yard.rotation.z = s * 0.135 + 0.04 * Math.sin(time * 1.65 + s)
      yard.rotation.y = -s * (0.19 + walk * 0.38) + 0.08 * Math.sin(time * 1.9 + s)
    }
  }
}
