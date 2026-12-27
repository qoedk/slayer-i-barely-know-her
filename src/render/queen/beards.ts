import type { Group, Mesh } from 'three'
import type { QueenDesign } from '../../data/queen'
import { glint, gold, Sculpt, shade, tau, type P } from './sculpt'

const { sin, cos, abs, PI } = Math
const sides = [-1, 1]
const jade = 0x008e87,
  pearl = 0xfff0d7,
  lapis = 0x123876
const tones = {
  raven: [0x130e20, 0x2a1929, 0x563444],
  copper: [0x69230e, 0xac441a, 0xe18035],
  silver: [0x776b7b, 0xd4c4bd, 0xfff3dc],
} as const

// Every style grows from the same jaw. Coordinates are in the head's frame.
// Keep the upper lip free except where a separate moustache follows the smile.
export function courtBeard(head: Group, design: QueenDesign) {
  const g = new Sculpt()
  const [ink, hair, light] = tones[design.wig]
  const style = design.regalia

  function lock(path: P[], widths: number[], colour: number = hair, steps = 14) {
    const tint = shade(colour)
    g.line(
      path,
      widths,
      (u, v) => tint((0.78 + 0.36 * sin(v * PI)) * (1 + 0.18 * cos(tau * 4 * u + v * 5))),
      10,
      steps,
      0.045,
    )
  }
  function jaw(w: number, colour: number = ink) {
    g.ball([0, -6.8, 5.3], [w, 3.8, 4.35], colour, 16)
    for (const s of sides)
      lock(
        [
          [s * w, -1.7, 6],
          [s * w * 0.86, -4.9, 7.1],
          [s * w * 0.46, -7.5, 8.2],
          [0, -9, 8.6],
        ],
        [0.1, 1.9, 2, 1],
        colour,
      )
  }
  function cuff(x: number, y: number, z: number, r: number, colour: number = gold) {
    g.line(
      [
        [x, y + 0.56, z],
        [x, y, z],
        [x, y - 0.56, z],
      ],
      [r, r * 0.94, r],
      colour,
      10,
      3,
    )
    for (const dy of [-0.54, 0.54]) g.ball([x, y + dy, z], [r + 0.04, 0.17, r + 0.04], glint, 8)
  }
  function whiskers(span: number, curl: number, weight: number) {
    for (const s of sides)
      lock(
        [
          [0, -1.65, 10.36],
          [s * 1.72, -1.54, 10.81],
          [s * 3.9, -2.14, 10.21],
          [s * (span - 1.6), -2.5, 9.85],
          [s * span, -2.1 + curl * 0.53, 9.91],
          [s * (span - 0.93), -2 + curl, 10.08],
          [s * (span - 1.6), -2.36 + curl * 0.76, 10.1],
        ],
        [0.07, 0.57, 0.72 * weight, weight, 0.52 * weight, 0.29, 0.02],
        hair,
        24,
      )
  }
  // Pointed, fluted leaf or feather. The raised shaft follows the same arc.
  function blade(a: P, b: P, w: number, colour: number, vein: number, bend = 0) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      dz = b[2] - a[2]
    const len = Math.hypot(dx, dy)
    const at = (v: number, x: number, z: number): P => [
      a[0] + v * dx + (dy * x) / len + bend * sin(v * PI),
      a[1] + v * dy - (dx * x) / len,
      a[2] + v * dz + 0.54 * sin(PI * v) + z,
    ]
    const tint = shade(colour)
    g.surface(
      10,
      12,
      (u, v) => {
        const r = 0.015 + sin(PI * v) ** 0.77 * (1.28 - 0.56 * v)
        return at(v, w * r * sin(tau * u), 0.58 * r * cos(tau * u))
      },
      (u, v) => tint(0.93 + 0.19 * cos(11 * PI * v + abs(sin(tau * u)) * 2.7)),
      true,
    )
    g.line(
      [at(0.04, 0, 0.14), at(0.37, 0, 0.65), at(0.79, 0, 0.43), at(0.98, 0, 0)],
      [0.09, 0.18, 0.1, 0.02],
      vein,
      5,
    )
  }
  function plaits() {
    jaw(7.7)
    for (const s of sides) {
      // The three strands cross alternately in front and behind each other.
      for (let i = 0; i < 3; i++) {
        const path: P[] = [],
          widths: number[] = []
        for (let k = 0; k <= 24; k++) {
          const t = k / 24,
            a = t * tau * 1.5 + (i * tau) / 3
          path.push([s * (3.25 + 1.38 * sin(a) + t * 0.78), -5.3 - 9.85 * t, 9 + 3.1 * t + 0.74 * sin(2 * a)])
          widths.push(1.13 - 0.42 * t)
        }
        lock(path, widths, [hair, light, hair][i], 48)
        lock(
          [
            [s * (7.6 - i * 2.7), -2.65 - i, 6.42 + i],
            [s * (6.37 - i * 1.7), -5.68, 8.23 + i * 0.9],
            [s * 3.22, -7.84, 10],
          ],
          [0.05, 1.64, 0.36],
          i === 1 ? light : hair,
        )
      }
      cuff(s * 4, -14.5, 11.98, 2.1)
      g.ball([s * 4, -14.48, 14], [0.59, 0.48, 0.29], jade, 8)
      lock(
        [
          [s * 4, -14.9, 12],
          [s * 4.06, -16.2, 12.3],
          [s * 5.12, -18.54, 12.04],
        ],
        [0.95, 1.5, 0.04],
      )
    }
  }
  function pharaoh() {
    // A false beard, bound in alternating lapis and gold, with an upturned end.
    g.ball([0, -6.75, 7.48], [3.1, 1.24, 2.28], gold, 14)
    g.line(
      [
        [0, -6.82, 7.85],
        [0, -10.5, 9.27],
        [0, -15.86, 10.77],
        [0, -17.28, 12.92],
        [0, -16.42, 14.61],
        [0, -15.48, 13.8],
      ],
      [2.4, 2.06, 1.88, 1.46, 1, 0.29],
      lapis,
      16,
      30,
    )
    for (let i = 0; i < 6; i++) {
      const y = -7.08 - 1.47 * i,
        z = 8.12 + i * 0.48,
        w = 2.31 - i * 0.088
      g.line(
        [
          [-w, y, z],
          [-0.7 * w, y - 0.35, z + 0.78 * w],
          [0, y - 1.02, z + w + 0.28],
          [0.7 * w, y - 0.35, z + 0.78 * w],
          [w, y, z],
        ],
        0.32,
        i % 2 ? 0x29c7c4 : gold,
        8,
        14,
      )
    }
    cuff(0, -6.75, 7.98, 2.74)
    cuff(0, -15.7, 10.83, 2)
    g.ball([0, -15.82, 14.47], [0.93, 1.11, 1.01], gold)
    g.ball([0, -15.78, 15.31], [0.59, 0.66, 0.29], jade)
  }
  function jelly() {
    // Three pairs of curling arms plus one longer central filament.
    g.ball([0, -6, 7.26], [6.58, 2.54, 2.58], 0x5029a4, 16)
    for (const s of sides) {
      const wave = shade(0x8754eb)
      g.line(
        [
          [s * 5.6, -2.66, 7.18],
          [s * 6.66, -6.6, 8.4],
          [s * 9.67, -9.6, 10.35],
          [s * 11.01, -7.24, 10.93],
          [s * 9.8, -6.55, 11.26],
          [s * 9.18, -7.92, 11.37],
        ],
        [0.24, 1.7, 1.12, 0.75, 0.47, 0.08],
        (u, v) => wave(0.77 + 0.35 * sin(tau * u) + 0.37 * v),
        10,
        24,
      )
      g.line(
        [
          [s * 3.85, -4.41, 8.4],
          [s * 4.82, -8.3, 10],
          [s * 7.7, -12.1, 11.28],
          [s * 7.01, -15.05, 12.1],
          [s * 5.3, -14.94, 12.28],
          [s * 5.45, -13.57, 12.72],
        ],
        [0.66, 1.64, 1.08, 0.72, 0.44, 0.03],
        0x1acbd3,
        10,
        26,
      )
      g.line(
        [
          [s * 0.82, -4.55, 8.47],
          [s * 2.24, -7.14, 10.62],
          [s * 1.74, -11.25, 12.32],
          [s * 3.54, -15.32, 12.93],
          [s * 2.51, -17.4, 13.41],
        ],
        [0.49, 1.52, 1.13, 0.63, 0.03],
        0xcc5ddf,
        10,
        20,
      )
      for (const [x, y, z, r] of [
        [6.5, -6.14, 10, 0.53],
        [7.54, -8.36, 10.48, 0.46],
        [9, -9.48, 11.22, 0.31],
        [4.8, -8, 11.54, 0.61],
        [5.87, -9.87, 12.06, 0.47],
        [7.14, -11.24, 12.18, 0.32],
        [2.23, -7.36, 12.07, 0.59],
        [1.76, -9.67, 13.1, 0.42],
        [1.9, -11.81, 13.4, 0.29],
      ] as const)
        g.ball([s * x, y, z], [r, r, 0.61 * r], 0xc6fffa, 8)
    }
    g.line(
      [
        [0, -6, 8.27],
        [0, -10, 10.03],
        [-0.11, -13.1, 13.18],
        [0.54, -15.58, 15.28],
        [0, -17.61, 16.9],
      ],
      [1, 1.22, 0.65, 0.42, 0.09],
      0x5943e3,
      10,
      20,
    )
    g.ball([0, -17.58, 16.89], [0.72, 0.87, 0.72], 0x6ffdfc)
  }
  function ringlets() {
    jaw(7.6)
    // Tiers of open scrolls, like the curls along the hairline.
    for (let row = 0; row < 3; row++)
      for (let i = -2 + row * 0.5; i <= 2 - row * 0.5; i++) {
        const x = 3.25 * i,
          y = -5.74 - 3.38 * row + 0.43 * abs(i) ** 2,
          z = 9.16 + 1.23 * row - 0.5 * abs(i)
        const path: P[] = [],
          r: number[] = []
        for (let j = 0; j <= 16; j++) {
          const a = j * 0.54 - 0.4,
            d = 2.19 - j * 0.119
          path.push([x + (i < 0 ? -1 : 1) * d * cos(a), y + d * sin(a), z + j * 0.086])
          r.push(1.03 - j * 0.042)
        }
        lock(path, r, (row + i) % 2 ? hair : light, 22)
      }
  }
  function tassels() {
    // A broad stepped textile panel, with small hanging knots.
    jaw(6.6)
    for (let i = -3; i <= 3; i++) {
      const x = 1.84 * i,
        start = -5.65 + abs(i) * 0.56,
        end = -15 + Math.floor(abs(i) * 0.6) * 2
      lock(
        [
          [x, start, 7.63],
          [x, -7.46, 9.3],
          [x, end + 2, 10.65],
          [x, end, 11],
        ],
        [1.03, 1.22, 1.13, 0.77],
        ink,
      )
      for (let j = 0; j < 4; j++) {
        const y = -7.19 - j * 1.17 + 0.47 * abs(i),
          z = 10.4 + j * 0.37 - 0.12 * abs(i)
        g.ball([x, y, z], [1.13, 0.79, 0.51], [0xb3204a, gold, 0x087d8e, 0xd94729][(j + abs(i)) % 4]!, 8)
      }
      cuff(x, end + 1.32, 10.9, 0.94)
      g.ball([x, end - 0.08, 11], [0.84, 1.02, 0.86], i % 2 ? 0xd13b25 : jade, 8)
    }
  }
  function cables() {
    // A comb of articulated plugs. Square cross sections catch the light.
    const wire = 0x32304a,
      brass = 0xe08942
    for (let i = -2; i <= 2; i++) {
      const x = i * 2.7,
        y = -16.36 + 1.46 * abs(i),
        z = 12.03 - 0.42 * abs(i)
      const path: P[] = [
        [x, -4.75 + 0.46 * abs(i), 7.2],
        [x, -7.26, 9.31],
        [x * 1.34, -10, 10.66],
        [x * 1.34, y, z],
      ]
      g.line(path, [1, 1.44, 0.95, 0.92], wire, 8, 12)
      g.line(
        [
          [x, -5.3, 8.48],
          [x, -7.26, 10.75],
          [x * 1.34, -10, 11.64],
          [x * 1.34, y, z + 0.92],
        ],
        0.22,
        i % 2 ? 0xffb03f : 0x65ffff,
        5,
        12,
      )
      for (const [t, r, c] of [
        [-1.6, 1.13, brass],
        [-0.65, 1.44, 0xdbe6ee],
        [0.47, 0.94, wire],
        [1.1, 0.71, brass],
      ] as const) {
        const a = y - t,
          b = z + 0.27 * t
        g.line(
          [
            [x * 1.34, a + 0.58, b],
            [x * 1.34, a - 0.58, b],
          ],
          [r, r],
          c,
          4,
          1,
        )
      }
      g.ball([x, -6.8, 10.6], [0.51, 0.51, 0.36], 0xb6ffff, 6)
    }
  }
  function styleBeard() {
    switch (style) {
      case 'fjord':
        return plaits()
      case 'horizon':
        return pharaoh()
      case 'pelagia':
        return jelly()
      case 'greece':
        return ringlets()
      case 'andes':
        return tassels()
      case 'axiom':
        return cables()
      case 'japan':
        for (const s of sides) {
          lock(
            [
              [s * 3.48, -4.48, 7.7],
              [s * 1.63, -6.34, 8.47],
              [s * 0.48, -9.6, 10.46],
              [s * 2.53, -13.02, 11.6],
              [s * 2.1, -15.86, 12.42],
            ],
            [0.21, 1.91, 1.16, 0.85, 0.02],
          )
          lock(
            [
              [s * 4.43, -2.62, 9.44],
              [s * 6.37, -4.74, 9.27],
              [s * 6.13, -8.77, 9.21],
              [s * 4.45, -10.04, 10.1],
            ],
            [0.05, 0.72, 0.44, 0.03],
          )
        }
        cuff(0, -9.66, 10.48, 1.85, 0xba253b)
        g.ball([0, -9.66, 12.22], [0.48, 0.5, 0.36], gold, 8)
        return
      case 'mexicana':
        jaw(6.42)
        for (let i = -3; i <= 3; i++) {
          blade(
            [i * 1.42, -5.4 + 0.31 * abs(i), 8.43],
            [i * 3.1, -15.68 + abs(i) * 1.78, 12.6],
            1.88,
            i % 2 ? 0x04958e : 0x144565,
            glint,
            0.5 * i,
          )
          g.ball([1.98 * i, -6.38 + 0.53 * abs(i), 10.18], [1.1, 1.14, 0.68], i % 2 ? gold : 0x2defc8, 9)
        }
        blade([0, -6.2, 10.67], [0, -14.5, 13.8], 1.43, 0xee6b1d, gold)
        return
      case 'china':
        for (let i = -2; i <= 2; i++) {
          const a = abs(i)
          lock(
            [
              [1.7 * i, -4.6 + 0.16 * a, 7.49],
              [2.43 * i, -7, 9.1],
              [2.86 * i - 1.19, -10.2, 10.47],
              [2.22 * i + 0.67, -14 + a, 11.9],
              [2.73 * i + 0.96, -17.16 + 1.67 * a, 13.98],
              [3.16 * i - 0.35, -19.04 + 1.77 * a, 15.26],
            ],
            [0.13, 1.57, 1.26, 0.94, 0.46, 0.02],
            i % 2 ? ink : hair,
            24,
          )
        }
        for (const s of sides)
          lock(
            [
              [s * 1.14, -1.23, 10.57],
              [s * 4.23, -1.79, 10.22],
              [s * 7.61, -4.7, 9.04],
              [s * 8.15, -10, 10.07],
              [s * 10.15, -12.49, 10.47],
            ],
            [0.13, 0.68, 0.5, 0.31, 0.03],
          )
        return
      case 'india':
        whiskers(9.49, 3.98, 1.29)
        lock(
          [
            [0, -5, 7.51],
            [0, -8.38, 8.61],
            [0, -12.55, 10.88],
            [0, -16, 11.81],
          ],
          [1.83, 3.54, 1.4, 0.15],
        )
        for (let i = 0; i < 8; i++) {
          const a = (i * tau) / 8
          g.ball([1.42 * sin(a), -9 + 1.42 * cos(a), 12.07], [0.72, 1.2, 0.46], pearl, 8, -a)
        }
        g.ball([0, -9, 12.54], [0.99, 0.99, 0.57], gold)
        g.ball([0, -15, 12], [0.73, 1.32, 0.71], 0xb62358)
        return
      case 'france':
        whiskers(6.92, 1.44, 0.72)
        for (const s of sides)
          lock(
            [
              [s * 3.01, -4.36, 8.17],
              [s * 1.72, -6.34, 9.03],
              [s * 1.09, -8.67, 9.93],
              [0, -13.64, 12.15],
            ],
            [0.13, 1.71, 1.16, 0.02],
          )
        g.ball([0, -7.02, 10.03], [1.67, 2.38, 1.18], hair)
        return
      case 'atlantis':
        // Two swept tail fins meet at a string of pearls. Leave open water
        // between their tips to keep the silhouette distinct from feather fans.
        for (const s of sides) {
          for (let j = 0; j < 4; j++) {
            blade(
              [s * (5.57 - j * 1.59), -3.68 - j * 0.43, 7.59 + j * 0.59],
              [s * (9.48 - j * 1.59), -14.34 + j * 1.38, 11.88 + j * 0.73],
              1.54,
              j % 2 ? 0x116c94 : 0x44c4bd,
              0x9ffff1,
              -s * (3.52 - j * 0.47),
            )
          }
          for (let j = 1; j <= 3; j++)
            g.ball(
              [s * j * 2.13, -6.84 + 0.28 * j * j, 11.36 - 0.61 * j],
              [1.12, 1.12, 1.11],
              j % 2 ? pearl : 0xf78e70,
            )
        }
        g.ball([0, -6.84, 11.09], [1.71, 1.8, 1.23], pearl)
        return
      case 'persia':
        jaw(7.19)
        for (let i = -2; i <= 2; i++) {
          const x = i * 2.82
          lock(
            [
              [x, -4.27, 7.23],
              [x, -8, 8.91],
              [x, -13.24, 10.65],
            ],
            [0.83, 1.51, 1.28],
            ink,
          )
          for (let j = 0; j < 4; j++) {
            const y = -5.06 - 2.73 * j + 0.28 * abs(i),
              z = 9.27 + j * 0.9 - 0.32 * abs(i)
            g.ball([x, y, z], [1.61, 1.66, 1.48], j % 2 ? hair : ink, 8)
            g.line(
              [
                [x - 1.14, y + 0.67, z + 0.8],
                [x - 0.03, y - 0.11, z + 1.5],
                [x + 1.14, y + 0.67, z + 0.8],
              ],
              0.25,
              light,
            )
            if (j === 1 || j === 3) cuff(x, y - 1.25, z + 0.15, 1.41)
          }
        }
        return
      case 'woodland':
        jaw(6.6, 0x2a5530)
        for (const s of sides)
          for (let j = 0; j < 3; j++)
            blade(
              [s * 0.31, -4.41 - j * 2.19, 7.93 + 1.52 * j],
              [s * (9.33 - j * 1.96), -7.94 - j * 3.04, 10.17 + j * 1.62],
              2.31,
              [0x658938, 0xbd612e, 0xdd9229][j]!,
              glint,
              s * 0.74,
            )
        blade([0, -5.78, 10.21], [0, -18.34, 14.67], 2.34, 0x4a8729, glint, -0.56)
        return
      case 'arctic':
        jaw(7.4, 0xa9dce6)
        for (let i = -3; i <= 3; i++) {
          const x = i * 2.33,
            y = -5.61 + abs(i) * 0.67,
            end = -18.51 + abs(i) * 2.12 + (i % 2 ? 1.14 : 0)
          g.line(
            [
              [x, y + 0.6, 7.43],
              [x, y - 2.31, 9.24],
              [x * 1.09, end + 2.67, 11.41],
              [x * 1.11, end, 12.63],
            ],
            [0.76, 2.04, 0.71, 0.01],
            (u, v) => (u < 0.51 ? 0x4ab4d6 : v < 0.4 ? 0xf0ffff : 0xacf6ff),
            5,
            6,
          )
          g.ball([x, y, 9.22], [1.84, 1.24, 1.26], 0xe9f9ff, 8)
        }
        return
      case 'rus':
        jaw(8)
        for (const s of sides)
          for (let j = 0; j < 5; j++) {
            const x = s * (0.87 + 1.57 * j)
            lock(
              [
                [x, -4.06 + j * 0.42, 8.46 - j * 0.35],
                [x, -6.65, 9.52 - j * 0.31],
                [x * 1.12, -10.11, 10.11 - j * 0.17],
                [x * 0.86 + s, -13.52, 10.9],
                [x * 0.59 + s * 2.88, -16.46 + abs(j - 2) * 1.66, 11.33],
              ],
              [0.04, 1.67, 1.56, 1.27, 0.04],
              j % 2 ? hair : light,
            )
          }
        for (const s of sides)
          g.line(
            [
              [s * 0.04, -7.03, 11.04],
              [s * 3.62, -9.22, 11.48],
              [s * 7.65, -7.42, 10.03],
            ],
            0.41,
            glint,
          )
        return
      case 'morocco':
        lock(
          [
            [0, -5, 6.83],
            [0, -7.01, 8.77],
            [0, -11.68, 10.12],
            [1.8, -15.46, 12.14],
            [4.42, -14.1, 12.69],
            [3.46, -12.81, 13.41],
          ],
          [1.92, 4.14, 2.47, 1.24, 0.68, 0.03],
          hair,
          24,
        )
        for (const [w, z, c] of [
          [3.31, 12.68, gold],
          [2.48, 13.02, jade],
          [1.08, 13.49, glint],
        ] as const)
          g.ball([0, -8.4, z], [w, w, 0.76], c, 4)
        return
      case 'amazons':
        jaw(5.78)
        for (const s of sides)
          for (let j = 0; j < 3; j++)
            blade(
              [s * 0.43, -6.46 - j * 2, 8.14 + j * 1.46],
              [s * (12.67 - 1.89 * j), -0.77 - j * 4.7, 9.68 + j * 1.41],
              1.94,
              j === 1 ? 0xc4392d : 0x723426,
              gold,
              1.24 * s,
            )
        g.ball([0, -8.9, 11.73], [2.07, 2.52, 1.41], gold)
        g.ball([0, -8.98, 12.98], [1.18, 1.49, 0.62], 0xc32f35)
        return
      case 'mali':
        jaw(6.52)
        for (let i = -2; i <= 2; i++) {
          const x = i * 2.97,
            y = -14.53 + 1.71 * abs(i)
          lock(
            [
              [x, -4.15 + 0.66 * abs(i), 7.35],
              [x, -6.56, 9.34],
              [x, y, 11.58],
            ],
            [1.05, 1.69, 1.4],
          )
          cuff(x, y + 3.33, 10.44, 1.64)
          cuff(x, y + 1.63, 11.27, 1.58)
          g.ball([x, y, 11.58], [1.51, 1.62, 1.54], gold)
          g.ball([x, y, 13.02], [0.84, 0.92, 0.35], i % 2 ? jade : 0xce4723, 8)
        }
        return
      case 'fae':
        for (let i = -2; i <= 2; i++) {
          const x = i * 2.96,
            y = -9.92 + 1.97 * abs(i)
          g.ball([x, y, 8.98], [3.55, 3.34, 2.9], 0xf5dfbe)
          for (let j = 0; j < 8; j++) {
            const a = (j * tau) / 8
            g.ball([x + 2.06 * sin(a), y + 2.06 * cos(a), 10.68], [1.24, 1.86, 1.65], pearl, 8, -a)
          }
          g.ball([x, y, 11.64], [1.43, 1.43, 1.29], i % 2 ? 0xffc33c : pearl)
        }
        for (const s of sides) blade([0, -11.14, 12.81], [s * 5.49, -14.56, 13.39], 1.29, 0x80a321, glint)
        return
      case 'plain':
        return lock(
          [
            [0, -5.71, 7],
            [0, -8.91, 9.2],
            [0, -12.09, 11.61],
          ],
          [1.84, 3.32, 0.03],
        )
      default: {
        const missing: never = style
        throw new Error('Missing beard for ' + missing)
      }
    }
  }
  styleBeard()
  const joint = g.addTo(head, [0, -5, 9], style === 'horizon' || style === 'axiom' ? 0.34 : 0.65)
  const mesh = joint.children[0] as Mesh
  mesh.name = 'court-beard'
  if (style === 'pelagia') return tendrils(mesh)
  if (['fjord', 'china', 'andes', 'mali', 'woodland', 'fae'].includes(style))
    return (t: number, flourish: number, step: number) => {
      joint.rotation.z = 0.021 * sin(2.4 * t) + 0.046 * step
      joint.rotation.x = 0.021 * cos(1.7 * t) - 0.078 * flourish
    }
}

// One mesh and one draw call. Precompute how each point follows a wave so
// that the bulbs move with their arms and the attachment to the chin stays put.
function tendrils(mesh: Mesh) {
  const pos = mesh.geometry.getAttribute('position')
  const rest = pos.array.slice()
  const a = new Float32Array(pos.count),
    b = new Float32Array(pos.count)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i)
    const phase = 0.53 * x + 0.34 * y
    const weight = Math.max(0, -y - 1) * 0.112
    a[i] = weight * sin(phase)
    b[i] = weight * cos(phase)
  }
  return (time: number, flourish: number, step: number) => {
    const phase = 2.5 * time + 0.4 * step,
      gain = 1 + 0.44 * flourish
    const s = sin(phase) * gain,
      c = cos(phase) * gain
    for (let i = 0; i < pos.count; i++) {
      pos.setX(i, rest[3 * i]! + a[i]! * c + b[i]! * s)
      pos.setZ(i, rest[3 * i + 2]! + 0.49 * (a[i]! * s - b[i]! * c))
    }
    pos.needsUpdate = true
  }
}
