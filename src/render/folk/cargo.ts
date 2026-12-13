import { Sculpt, shade, tau, cream, gold, type P } from '../queen/sculpt'
import { type VillagerRole, leather } from './costume'

function basket(g: Sculpt) {
  const reed = shade(0xb8773f)
  const at = (u: number, v: number, pad = 0): P => [
    (16.2 + v * 4.5 + pad) * Math.sin(u * tau),
    48 + v * 14,
    28 + (10.7 + 3.1 * v + pad) * Math.cos(u * tau),
  ]
  g.surface(24, 7, at, (u, v) => reed(0.92 + 0.26 * Math.cos(u * 12 * tau + v * Math.PI * 7)), true)
  g.ball([0, 47.94, 28], [16.4, 0.99, 10.7], leather, 11)
  g.surface(20, 1, (u, v) => at(u, 0.84 + v * 0.16, 0.41), 0xe4b970, true)
  g.ball([0, 61, 28], [20.7, 1.1, 13.89], 0x704522, 12)
  for (let i = 0; i < 10; i++) g.line([at(i / 10, 0, 0.24), at(i / 10, 1, 0.28)], 0.69, 0xe5a65f, 4, 1)
}

export function cargoFor(role: VillagerRole | 'ore') {
  const g = new Sculpt()
  if (role === 'porter') {
    for (const [y, z] of [
      [53, 23],
      [53, 33],
      [61, 28],
    ] as const) {
      const c = z === 23 ? 0x805133 : 0x9b5327
      g.line(
        [
          [-33.79, y, z],
          [33.79, y, z],
        ],
        5.04,
        c,
        9,
        1,
      )
      for (const s of [-1, 1]) {
        g.ball([33.77 * s, y, z], [0.45, 4.73, 4.73], 0xf1ba71, 8)
        g.ball([34.18 * s, y, z], [0.16, 2.1, 2.27], 0xb87644, 6)
      }
    }
    for (const s of [-1, 1])
      g.surface(
        12,
        1,
        (u, v) => [s * (10.42 + v * 2.7), 56.4 + 10.7 * Math.sin(tau * u), 28 + 11 * Math.cos(tau * u)],
        0xf2bc74,
        true,
      )
  } else if (role === 'carpenter') {
    for (const s of [-1, 1]) {
      g.surface(1, 1, (u, v) => [s * 20, 48 + v * 18, 16 + u * 24], 0x995329)
      for (let i = 0; i < 2; i++)
        g.surface(
          1,
          1,
          (u, v) => [40 * u - 20, 48 + v * 5.61 + 6 * i, 28 + s * 11.87],
          i ? 0xb37238 : 0x91512f,
        )
      g.line(
        [
          [s * 19, 61, 28],
          [s * 19, 72, 28],
        ],
        1.37,
        leather,
        6,
        1,
      )
    }
    g.line(
      [
        [-20, 72, 28],
        [20, 72, 28],
      ],
      1.89,
      0xe4af71,
      6,
      1,
    )
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 6
      g.line(
        [
          [x, 48, 31],
          [x * 1.3, 65 + (i % 3) * 3, 32],
        ],
        2.1,
        i % 2 ? 0xa57b53 : 0xedb868,
        6,
        1,
      )
    }
    g.line(
      [
        [-17, 67, 33],
        [-6, 67, 33],
      ],
      3.35,
      0x596568,
      6,
      1,
    )
  } else {
    basket(g)
    if (role === 'ore') {
      for (let i = -1; i <= 1; i++)
        g.ball([i * 9, 66 + 2 * (i % 2), 28], [7, 9, 7], i ? 0x669599 : 0x9bd5d3, 4, i * 0.54)
    } else if (role === 'baker') {
      for (let i = -1; i <= 1; i++) {
        g.ball([i * 9, 67, 27], [6.62, 12.88 - i, 8], i ? 0xd48833 : 0xffbb5b, 9, -i * 0.44)
        for (let j = 0; j < 3; j++)
          g.ball([i * 9 + (j - 1) * i, 65 + j * 4, 34.53], [3.96, 0.79, 0.78], cream, 5, 0.37)
      }
    } else if (role === 'fisher') {
      for (let i = -1; i <= 1; i++) {
        const x = i * 7.9
        g.ball([x, 65, 28], [4.5, 8.1, 4.76], i ? 0x7f9d99 : 0xc2cec0, 7, i * 0.41)
        for (const s of [-1, 1])
          g.ball([x * 0.68 + s * 1.97, 74, 28], [1.88, 3.8, 1.17], 0x3e6669, 5, -s * 0.5)
      }
    } else if (role === 'child') {
      for (let i = -1; i <= 1; i++) g.ball([i * 10, 65, 28], [6, 6, 6], 0xcd4829, 7)
    } else {
      for (const [i, c] of [0xbd5841, 0x2d817c, 0xdeb05c].entries()) {
        const x = (i - 1) * 11
        g.ball([x, 66, 28], [6.7, 7.8, 7.5], c, 8)
        for (let j = 0; j < 3; j++)
          g.line(
            [
              [x - 4, 69 - j * 2, 32],
              [x, 70 - j * 2, 35.42],
              [x + 5, 71 - j * 2, 31],
            ],
            0.54,
            cream,
            4,
            4,
          )
      }
      for (const s of [-1, 1]) {
        g.line(
          [
            [s * 9, 62, 24],
            [s * 17, 78, 22],
          ],
          0.85,
          leather,
          4,
          1,
        )
        g.ball([s * 17, 78, 22], [1.44, 1.44, 1.44], gold, 5)
      }
    }
  }
  return g
}
