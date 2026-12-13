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
  if (age === 2)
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

export function sails() {
  const g = new Sculpt()
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const at = (u: number, v: number): P => {
        const a = i * 0.68 - 1.58 + u * 0.72 + 0.16 * Math.sin(v * Math.PI) * (1 - i * 0.95)
        const r =
          18 +
          (39 + Math.cos(u * Math.PI * 2 + 0.57 * i) * 4.1 + s * 2.6 - i * 1.1) * v +
          Math.sin(v * Math.PI) * 8
        return [
          s * (r * Math.cos(a)),
          60 - r * Math.sin(a) - 3 * Math.sin(u * tau) * v,
          -10 -
            12 * v +
            i * 3 -
            16 * Math.sin(u * Math.PI) -
            6 * Math.sin(v * Math.PI) +
            0.3 * Math.cos(v * tau * 7),
        ]
      }
      const root: P = [s * 7, 67, -8]
      g.line([root, at(0, 0), at(0, 0.5), at(0, 1)], [1.08, 0.86, 0.62, 0.54], bronze, 8, 9)
      if (i === 2) g.line([root, at(1, 0), at(1, 0.5), at(1, 1)], [0.97, 0.78, 0.57, 0.45], gold, 8, 9)
      const ink = shade(i % 2 ? 0x638284 : cream)
      g.surface(
        18,
        30,
        at,
        (u, v) => ink((1 - 0.32 * Math.sin(Math.PI * u)) * (0.91 + 0.09 * Math.sin(v * tau * 7))),
        false,
        s < 0,
      )
      for (const edge of [0, 1]) {
        g.line(
          Array.from({ length: 10 }, (_, k) => at(k / 9, edge)),
          0.59,
          gold,
          7,
          15,
        )
        g.line(
          Array.from({ length: 10 }, (_, k) => at(edge, k / 9)),
          0.46,
          glint,
          6,
          12,
        )
      }
      for (let k = 0; k < 8; k++) g.ball(at(k / 7, 1), [0.48, 0.53, 0.49], glint, 6)
      for (let k = 1; k < 7; k++)
        g.line(
          Array.from({ length: 9 }, (_, j) => at(j / 8, k / 7)),
          0.16,
          cream,
          4,
          10,
        )
    }
  return g
}
