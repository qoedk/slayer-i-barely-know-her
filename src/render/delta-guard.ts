import { TorusGeometry } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'
const azure = 0x154065,
  teal = 0x229d9e,
  gold = 0xffbb39,
  linen = 0xffe6b4,
  clay = 0xce5329,
  stone = 0xd6ac78,
  ink = 0x281e32
const sides = [-1, 1]
const { sin, cos, PI } = Math
export function deltaGear(kind: Unit, rival: boolean, role: number, compact = false) {
  const g = new Batch(compact),
    team = rival ? 0xe74c36 : teal
  function disc(x: number, y: number, z: number, r: number, c: number) {
    g.rod([x, y, z], [x, y, z + 0.05], r, gold, r, 16)
    g.rod([x, y, z + 0.05], [x, y, z + 0.07], r * 0.79, c, r * 0.79, 16)
  }
  function wheel(x: number, y: number, z: number, r: number) {
    g.add(new TorusGeometry(r, 0.052, 6, 16), gold, [x, y, z], [1, 1, 1], [0, PI / 2, 0])
    for (let j = 0; j < 8; j++) {
      const a = (PI * j) / 4
      g.rod([x, y, z], [x, y + r * sin(a), z + r * cos(a)], 0.027, wood)
    }
    g.rod([x - 0.07, y, z], [x + 0.07, y, z], 0.086, team)
  }
  const wood = 0x895032
  function bands(y: number, r: number, h: number, c: number) {
    g.rod([0, y, 0], [0, y + h, 0], r, c, r * 0.93, 14)
  }
  function plume(x: number, y: number, tilt: number, c: number) {
    g.ball([x, y, -0.09], [0.074, 0.29, 0.12], c, [0.28, 0, tilt])
    g.rod([x, y - 0.19, -0.02], [x - 0.2 * sin(tilt), y + 0.23, -0.14], 0.016, gold)
  }
  if (kind === 'colossus') {
    // Monumental articulated-looking blocks with a separate inlaid face mask.
    for (const s of sides) {
      g.box([s * 0.152, 0.245, 0], [0.255, 0.49, 0.35], stone)
      g.box([s * 0.152, 0.082, 0.08], [0.29, 0.17, 0.51], gold)
      g.box([s * 0.405, 0.88, 0], [0.33, 0.32, 0.49], gold)
      g.box([s * 0.43, 0.596, 0.07], [0.264, 0.31, 0.38], stone)
      g.box([s * 0.43, 0.44, 0.09], [0.293, 0.15, 0.4], azure)
      g.box([s * 0.43, 0.32, 0.13], [0.28, 0.19, 0.32], gold)
      for (let i = 0; i < 6; i++)
        g.box([s * (0.22 + i * 0.021), 1.32 - i * 0.071, 0], [0.14, 0.073, 0.48], i % 2 ? gold : azure)
    }
    g.box([0, 0.71, 0], [0.55, 0.62, 0.44], stone)
    bands(0.39, 0.37, 0.22, azure)
    bands(0.58, 0.373, 0.063, gold)
    disc(0, 0.84, 0.21, 0.205, team)
    g.box([0, 1.19, 0], [0.43, 0.44, 0.42], gold)
    for (const s of sides)
      for (let i = 0; i < 3; i++) {
        g.box([s * 0.155, 0.14 + i * 0.112, 0.18], [0.23, 0.043, 0.039], i % 2 ? azure : gold)
        g.box([s * 0.426, 0.82 + i * 0.075, 0.25], [0.211, 0.031, 0.047], i % 2 ? azure : team)
      }
    g.box([0, 1.16, 0.22], [0.055, 0.13, 0.057], stone)
    g.box([0, 1.09, 0.22], [0.19, 0.038, 0.031], ink)
    for (const s of sides) g.box([s * 0.09, 1.217, 0.224], [0.13, 0.052, 0.04], azure, [0, 0, s * 0.14])
    g.box([0, 1.047, 0.23], [0.056, 0.196, 0.059], ink)
    g.rod([0, 1.35, 0], [0, 1.65, 0], 0.28, azure, 0.39, 4)
    g.rod([0, 1.65, 0], [0, 1.7, 0], 0.39, gold, 0.4, 4)
    disc(0, 1.63, 0.19, 0.154, team)
  } else if (kind === 'ram' || kind === 'catapult') {
    const ram = kind === 'ram'
    g.box([0, 0.4, 0], [1, 0.24, 1.58], wood)
    for (const s of sides) {
      for (const z of [-0.54, 0.54]) wheel(s * 0.54, 0.314, z, 0.28)
      if (ram) {
        g.box([s * 0.44, 0.75, 0], [0.14, 0.61, 1.64], team)
        for (let i = 0; i < 7; i++)
          g.rod([s * 0.52, 0.9, i * 0.24 - 0.72], [0, 1.24, i * 0.24 - 0.72], 0.13, i % 2 ? linen : gold)
        g.box([s * 0.53, 0.71, 0], [0.04, 0.074, 1.67], gold)
      } else {
        g.rod([s * 0.39, 0.48, -0.59], [s * 0.31, 1.26, 0.04], 0.085, azure)
        g.rod([s * 0.39, 0.48, 0.59], [s * 0.31, 1.26, 0.04], 0.085, gold)
      }
    }
    if (ram) {
      g.rod([0, 0.77, -0.74], [0, 0.77, 1.3], 0.19, wood)
      g.rock([0, 0.77, 1.27], [0.32, 0.32, 0.33], gold)
      for (const s of sides) g.ball([s * 0.13, 0.82, 1.52], [0.048, 0.042, 0.043], ink)
    } else {
      g.rod([-0.52, 1.21, 0.04], [0.52, 1.21, 0.04], 0.11, gold)
      g.rod([0, 0.52, 0.78], [0, 1.69, -0.61], 0.093, wood)
      g.ball([0, 1.65, -0.61], [0.41, 0.14, 0.35], gold)
      g.rock([0, 1.89, -0.61], [0.26, 0.27, 0.25], clay)
      disc(0, 0.59, 0.79, 0.18, team)
    }
  } else {
    bands(0.39, 0.253, 0.075, team)
    bands(0.46, 0.25, 0.041, gold)
    for (let i = 0; i < 3; i++) bands(0.76 + i * 0.05, 0.29 - 0.024 * i, 0.048, i % 2 ? team : gold)
    if (role === 1) {
      g.ball([0, 1.24, 0], [0.245, 0.19, 0.24], linen)
      bands(1.12, 0.263, 0.077, teal)
      g.box([0, 0.58, -0.26], [0.55, 0.45, 0.26], wood)
      for (const s of sides) {
        g.ball([s * 0.27, 0.54, 0.22], [0.126, 0.18, 0.12], teal)
        g.rod([s * 0.27, 0.65, 0.22], [s * 0.27, 0.76, 0.22], 0.052, gold)
      }
      for (let j = -2; j <= 2; j++)
        g.ball([j * 0.065, 1.42, 0.04], [0.051, 0.15, 0.064], j % 2 ? teal : 0xf9a8b8, [0, 0, -j * 0.45])
    } else if (kind === 'guard') {
      bands(1.13, 0.242, 0.14, azure)
      bands(1.12, 0.247, 0.043, gold)
      plume(0, 1.46, 0, team)
      g.box([0.22, 0.55, 0.31], [0.43, 0.55, 0.09], azure)
      disc(0.22, 0.82, 0.27, 0.218, team)
      for (const s of sides) g.box([0.22 + s * 0.194, 0.56, 0.36], [0.043, 0.55, 0.042], gold)
    } else if (kind === 'warden') {
      g.rod([0, 1.13, 0], [0, 1.59, 0], 0.28, ink, 0.19, 6)
      for (const s of sides) {
        g.box([s * 0.283, 0.651, 0.04], [0.23, 0.59, 0.46], azure)
        for (let j = 0; j < 4; j++)
          g.box([s * 0.291, 0.45 + j * 0.114, 0.27], [0.25, 0.069, 0.056], j % 2 ? stone : team)
        g.box([s * 0.18, 1.31, 0.16], [0.09, 0.57, 0.07], gold, [0, 0, -s * 0.43])
      }
      disc(0, 0.66, 0.19, 0.158, teal)
    } else if (kind === 'berserker') {
      for (let i = 0; i < 15; i++) {
        const a = (i * PI) / 7.5
        g.rock(
          [0.32 * sin(a), 0.89 + 0.15 * cos(a), -0.13],
          [0.132, 0.23, 0.18],
          i % 2 ? 0xa64a20 : 0xc2672a,
          [0, 0, -a],
        )
      }
      for (let j = 0; j < 13; j++) {
        const a = (j * PI) / 12
        g.rock(
          [0.303 * cos(a), 1.16 + 0.28 * sin(a), -0.04],
          [0.103, 0.193, 0.162],
          j % 2 ? 0xa64a20 : 0xc2672a,
          [0, 0, a - PI / 2],
        )
      }
      g.ball([0, 1.21, 0], [0.326, 0.24, 0.31], gold)
      for (const s of sides) {
        g.ball([s * 0.231, 1.391, 0], [0.107, 0.11, 0.08], clay)
        g.ball([s * 0.126, 1.26, 0.285], [0.051, 0.038, 0.033], ink)
        g.ball([s * 0.076, 1.175, 0.305], [0.089, 0.061, 0.061], linen)
      }
      g.ball([0, 1.2, 0.36], [0.049, 0.032, 0.026], ink)
      disc(-0.27, 0.53, 0.26, 0.23, clay)
    } else if (kind === 'archer' && role !== 3) {
      bands(1.11, 0.229, 0.072, team)
      for (const s of sides) g.box([s * 0.193, 1.011, -0.049], [0.107, 0.41, 0.32], linen)
      for (let i = 0; i < 5; i++)
        g.rod([0.08, 0.46, -0.22], [0.09 + i * 0.073, 1.39, -0.31], 0.021, wood, 0.041)
      g.rope(
        [
          [-0.31, 0.13, 0.14],
          [-0.43, 0.74, 0.46],
          [-0.31, 1.39, 0.14],
        ],
        0.034,
        clay,
      )
      g.rod([-0.31, 0.13, 0.14], [-0.31, 1.39, 0.14], 0.009, linen)
    } else if (kind === 'chariot') {
      bands(1.1, 0.24, 0.12, team)
      for (const s of sides) {
        plume(s * 0.11, 1.45, -s * 0.39, clay)
        wheel(s * 0.47, -0.206, 0, 0.33)
        g.box([s * 0.416, 0.128, 0], [0.082, 0.37, 0.71], team)
        g.rod([s * 0.398, -0.02, 0.16], [s * 0.33, 0.22, 1.52], 0.04, wood)
      }
      g.box([0, -0.076, 0], [0.93, 0.107, 0.82], wood)
      g.box([0, 0.171, 0.35], [0.88, 0.42, 0.1], azure)
      disc(0, 0.22, 0.405, 0.165, gold)
    } else if (kind === 'scout' || role === 3) {
      g.rod([0, 1.13, 0], [0, 1.21, 0], 0.38, stone, 0.34, 14)
      g.ball([0, 1.22, 0], [0.24, 0.146, 0.24], role === 3 ? clay : linen)
      if (role === 3) {
        for (const s of sides) {
          g.box([s * 0.35, 0.17, 0], [0.09, 0.45, 0.65], azure)
          g.box([s * 0.35, 0.34, 0], [0.11, 0.07, 0.68], gold)
          g.rod([s * 0.33, 0.28, -0.35], [s * 0.33, 1.84, -0.35], 0.026, wood)
        }
        g.rod([0, 1.79, -0.08], [0, 2.08, -0.08], 0.76, clay, 0.11, 12)
        g.rod([0, 1.75, -0.08], [0, 1.8, -0.08], 0.77, gold, 0.77, 12)
      } else {
        g.rod([-0.28, 0.39, -0.14], [-0.28, 1.79, -0.14], 0.026, wood)
        g.box([-0.28, 1.63, -0.32], [0.04, 0.24, 0.38], team)
      }
    } else {
      const night = kind === 'warlock',
        river = kind === 'mage',
        lotus = kind === 'witch',
        solar = kind === 'solar'
      const cloth = solar ? clay : lotus ? 0x227c68 : night ? 0x532c5b : river ? 0x1e6799 : azure
      for (let i = 0; i < 14; i++) {
        const a = (i * PI) / 7
        g.box([0.283 * sin(a), 0.464, 0.283 * cos(a)], [0.137, 0.68, 0.069], i % 4 ? cloth : gold, [
          -0.17,
          a,
          0,
        ])
      }
      if (lotus || night || river)
        for (const s of sides) {
          if (lotus) {
            g.rock([s * 0.32, 0.4, 0], [0.16, 0.34, 0.31], 0x389574, [0, 0, s * 0.33])
            g.ball([s * 0.37, 0.59, 0.19], [0.068, 0.095, 0.075], 0xff95ac)
          } else if (river) {
            for (let j = 0; j < 3; j++)
              g.rod(
                [0, 0.14 + j * 0.13, 0],
                [0, 0.24 + j * 0.13, 0],
                0.46 - j * 0.042,
                j % 2 ? teal : 0x70ccd8,
                0.38 - j * 0.042,
                12,
              )
            break
          } else g.rock([s * 0.21, 0.65, -0.27], [0.32, 0.62, 0.18], ink, [0, 0, s * 0.37])
        }
      if (solar) {
        for (let j = -5; j <= 5; j++) {
          const a = j * 0.29
          g.rod(
            [0, 1.16, -0.16],
            [0.58 * sin(a), 1.19 + 0.57 * cos(a), -0.16],
            0.042,
            j % 2 ? clay : gold,
            0.088,
          )
        }
        disc(0, 1.25, 0.206, 0.15, clay)
      } else if (lotus) {
        for (let i = 0; i < 9; i++) {
          const a = (i * PI * 2) / 9
          g.ball([0.23 * sin(a), 1.34, 0.23 * cos(a)], [0.103, 0.252, 0.114], i % 2 ? 0xe37699 : 0xffb7ba, [
            0.78 * cos(a),
            0,
            -0.78 * sin(a),
          ])
        }
        g.ball([0, 1.38, 0], [0.17, 0.16, 0.17], gold)
      } else if (night) {
        g.ball([0, 1.23, -0.16], [0.362, 0.39, 0.24], ink)
        g.add(new TorusGeometry(0.39, 0.04, 5, 24), gold, [0, 1.23, -0.15])
        for (const s of sides) g.ball([s * 0.28, 0.83, 0], [0.21, 0.19, 0.21], cloth)
      } else if (river) {
        for (const s of sides)
          for (let j = 0; j < 3; j++)
            g.rope(
              [
                [s * 0.19, 0.68, -0.1],
                [s * (0.51 - j * 0.06), 0.94 + j * 0.147, -0.13],
                [s * 0.37, 1.14 + j * 0.16, -0.21],
                [s * 0.29, 1.08 + j * 0.16, -0.24],
              ],
              0.058,
              j % 2 ? linen : teal,
            )
        bands(1.11, 0.24, 0.07, gold)
      } else {
        bands(1.16, 0.224, 0.21, linen)
        bands(1.29, 0.25, 0.085, team)
        g.rod([-0.36, 0.07, 0.17], [-0.36, 1.43, 0.17], 0.031, gold)
        g.add(new TorusGeometry(0.175, 0.038, 5, 12), gold, [-0.36, 1.53, 0.17])
        disc(-0.36, 1.53, 0.17, 0.079, team)
      }
    }
  }
  return g.mesh()
}
