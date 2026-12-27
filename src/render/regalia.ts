import { focus } from './artillery'
import { Batch, tint } from './craft'
import type { Unit } from '../data/battle'

const gold = 0xf2bc59
export const schools = {
  mage: [0x205d84, 0x8febff],
  wizard: [0x42399a, 0xc0adff],
  witch: [0x135447, 0xa2f375],
  warlock: [0x511634, 0xff5564],
  solar: [0xb44d24, 0xffd75d],
} as const
export type School = keyof typeof schools
export const caster = (k: Unit): k is School => k in schools

export function vestments(k: School, rival: boolean, japan = false) {
  const g = new Batch(),
    [cloth, light] = schools[k],
    hem = rival ? 0xe85437 : gold
  // Layered woven panels and contrasting borders remain visible from above.
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      x = Math.sin(a),
      z = Math.cos(a)
    for (let j = 0; j < 4; j++) {
      const radius = 0.36 - j * 0.035
      g.box(
        [radius * x, 0.19 + j * 0.165, radius * z],
        [radius * 0.55, 0.2, 0.08],
        tint(cloth, [0.72, 1.35, 1, 0.85][(i + (j % 2)) % 4]!),
        [-0.2, a, 0],
      )
    }
    g.box([x * 0.38, 0.12, z * 0.38], [0.19, 0.06, 0.055], i % 3 ? hem : light, [0, a, 0])
    if (!(i % 2)) g.box([x * 0.355, 0.28, z * 0.355], [0.072, 0.09, 0.07], light, [0, a, 0.74])
  }
  g.rod([0, 0.71, 0], [0, 0.91, 0], 0.33, cloth, 0.24, 10)
  g.rod([0, 0.73, 0], [0, 0.78, 0], 0.34, hem, 0.34, 10)
  g.box([0, 0.82, 0.315], [0.14, 0.14, 0.08], light, [0, 0, 0.785])
  for (const d of [-1, 1]) {
    for (let n = 0; n < 3; n++)
      g.box([d * (0.27 + 0.04 * n), 0.87 - 0.065 * n, 0], [0.19, 0.066, 0.38], n === 1 ? hem : cloth, [
        0,
        0,
        d * 0.28,
      ])
  }
  if (japan) {
    // School colours remain visible on the lapels and pleated paper fans.
    for (const s of [-1, 1]) {
      g.box([s * 0.12, 0.91, 0.203], [0.064, 0.43, 0.042], 0xffe6c6, [0, 0, -s * 0.76])
      g.box([s * 0.34, 0.57, 0], [0.21, 0.53, 0.42], cloth, [0, 0, s * 0.14])
      g.box([s * 0.34, 0.34, 0], [0.22, 0.04, 0.43], hem)
    }
    if (k === 'warlock') {
      g.rod([0, 1.15, 0], [0, 1.63, -0.055], 0.24, 0x231e36, 0.15, 9)
      for (let i = -1; i <= 1; i++) {
        g.box([i * 0.23, 0.66, 0.36], [0.16, 0.41, 0.026], 0xfff0cc, [0, 0, i * 0.19])
        g.box([i * 0.23, 0.71, 0.38], [0.08, 0.08, 0.025], light, [0, 0, 0.785])
      }
    } else if (k === 'witch') {
      for (let i = 0; i < 5; i++) {
        const a = (2 * Math.PI * i) / 5
        g.ball([0.17 * Math.sin(a), 1.29, 0.17 * Math.cos(a)], [0.14, 0.1, 0.14], 0xff6981)
      }
      g.ball([0, 1.38, 0], [0.11, 0.064, 0.11], gold)
    } else if (k === 'wizard') {
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.51,
          x = 0.47 * Math.sin(a),
          y = 1.09 + 0.47 * Math.cos(a)
        g.rod([x, y, -0.39], [x, y, -0.24], 0.126, gold)
        g.rod([x, y, -0.24], [x, y, -0.22], 0.093, cloth)
      }
    } else {
      // A curling breaker stays distinct from the wizard's round drum halo.
      g.rope(
        [
          [-0.24, 1.08, -0.16],
          [0.223, 1.24, -0.22],
          [0.397, 1.62, -0.2],
          [0.268, 1.846, -0.153],
          [0.038, 1.778, -0.11],
        ],
        0.115,
        cloth,
        8,
      )
      for (let j = 0; j < 4; j++) {
        const a = j * 0.673
        g.rock(
          [0.232 + 0.244 * Math.cos(a), 1.69 + 0.218 * Math.sin(a), -0.09],
          [0.109, 0.094, 0.112],
          j % 2 ? light : 0xfff5ec,
        )
      }
      for (const s of [-1, 1])
        for (let i = 0; i < 10; i++) {
          if (i % 3 === 0)
            g.rod(
              [s * 0.23, 0.74, 0.14],
              [s * (0.23 + 0.55 * Math.sin(i * 0.19)), 0.74 + 0.55 * Math.cos(i * 0.19), 0.15],
              0.017,
              hem,
              0.017,
              4,
            )
          const a = i * 0.19
          g.box(
            [s * (0.23 + 0.46 * Math.sin(a)), 0.74 + 0.46 * Math.cos(a), 0.11],
            [0.106, 0.23, 0.055],
            i % 2 ? light : cloth,
            [0, 0, -s * a],
          )
        }
    }
    return g.mesh()
  }
  if (k === 'witch') {
    for (let i = 0; i < 9; i++) {
      const a = i * 0.69
      g.rock([0.34 * Math.sin(a), 1.31, 0.34 * Math.cos(a)], [0.079, 0.11, 0.08], i % 3 ? 0x72974a : 0xbf484b)
    }
    // Wide floppy brim, bent tip and a bottle on a leather sling.
    g.rod([0, 1.22, 0], [0, 1.29, 0], 0.55, 0x18312e, 0.5, 10)
    g.rod([0, 1.29, 0], [0.07, 1.61, 0], 0.32, cloth, 0.16, 8)
    g.rod([0.07, 1.61, 0], [0.34, 1.73, 0], 0.16, cloth, 0.035, 8)
    g.rod([0, 1.31, 0], [0, 1.38, 0], 0.33, 0xea7835, 0.3, 10)
    g.box([0.4, 0.53, 0.2], [0.19, 0.23, 0.2], light, [0, 0, -0.17])
    g.box([0.4, 0.68, 0.2], [0.09, 0.1, 0.1], gold)
    for (let i = 0; i < 5; i++)
      g.box([-0.46 + i * 0.045, 0.24, -0.37], [0.046, 0.48, 0.13], i % 2 ? 0xa35a25 : 0xdd9341, [
        0.23,
        0,
        0.11 - i * 0.05,
      ])
    g.rod([-0.37, 0.38, -0.3], [-0.37, 1.5, 0.18], 0.035, 0x693720)
  } else if (k === 'wizard') {
    g.box([0.36, 0.62, 0.18], [0.25, 0.354, 0.17], 0x834326, [0, 0, 0.24])
    g.box([0.36, 0.64, 0.27], [0.21, 0.26, 0.036], 0xffdea1, [0, 0, 0.24])
    g.rod([0, 1.17, 0], [0, 1.23, 0], 0.4, 0x2a2049, 0.4, 12)
    for (let j = 0; j < 6; j++) {
      const r = 0.31 - 0.045 * j
      g.rod(
        [0, 1.19 + j * 0.13, -j * 0.025],
        [0, 1.34 + j * 0.13, -j * 0.025],
        r,
        j === 1 ? hem : cloth,
        r - 0.04,
        8,
      )
      if (j % 2 === 0) g.box([0, 1.29 + j * 0.13, r - j * 0.025], [0.09, 0.09, 0.06], light, [0, 0, 0.78])
    }
    for (let i = -2; i <= 2; i++)
      g.box(
        [i * 0.055, 0.81 + Math.abs(i) * 0.055, 0.265],
        [0.056, 0.56 - 0.08 * Math.abs(i), 0.14],
        i % 2 ? 0xcdc6e5 : 0xf9efdb,
        [0.26, 0, 0],
      )
    g.rod([-0.45, 0.04, 0], [-0.45, 1.47, 0], 0.039, 0x60432d)
    g.rock([-0.45, 1.58, 0], [0.17, 0.19, 0.17], light)
  } else if (k === 'mage') {
    focus(g, false, hem)
    g.rod([0, 1.16, 0], [0, 1.28, 0], 0.274, hem, 0.28, 10)
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.56,
        h = 0.46 - 0.07 * Math.abs(i)
      g.rod(
        [0.25 * Math.sin(a), 1.26, 0.25 * Math.cos(a)],
        [0.39 * Math.sin(a), 1.26 + h, 0.39 * Math.cos(a)],
        0.096,
        i % 2 ? 0x5ca7dc : light,
        0.008,
        4,
      )
    }
    for (const d of [-1, 1])
      for (let i = 0; i < 3; i++)
        g.rod(
          [d * 0.27, 0.79, -0.08],
          [d * (0.42 + 0.1 * i), 1.33 - 0.13 * i, -0.24],
          0.105,
          i % 2 ? light : 0x4caacf,
          0.01,
          4,
        )
  } else if (k === 'warlock') {
    for (const s of [-1, 1])
      for (let j = 0; j < 6; j++)
        g.rock(
          [s * (0.33 + j * 0.047), 0.86 - j * 0.077, -0.09],
          [0.116, 0.24, 0.135],
          j % 2 ? 0x1d172d : 0x422143,
          [0, 0, s * 0.66],
        )
    g.ball([0, 1.13, -0.08], [0.31, 0.32, 0.28], 0x281729)
    for (const d of [-1, 1]) {
      g.rod([d * 0.22, 1.21, 0], [d * 0.5, 1.39, 0], 0.115, 0x995137, 0.083, 6)
      g.rod([d * 0.5, 1.39, 0], [d * 0.42, 1.73, 0.08], 0.088, 0xf2d0a6, 0.012, 6)
      g.box([d * 0.27, 0.64, -0.29], [0.2, 1.05, 0.14], cloth, [0.25, 0, d * 0.22])
      g.box([d * 0.107, 1.09, 0.225], [0.12, 0.049, 0.07], light, [0, 0, d * 0.24])
    }
  } else {
    for (let i = 0; i <= 12; i++) {
      const a = (i * Math.PI) / 12
      g.box(
        [0.41 * Math.cos(a), 1.18 + 0.41 * Math.sin(a), -0.13],
        [i % 2 ? 0.28 : 0.49, 0.082, 0.08],
        i % 2 ? 0xf27c30 : gold,
        [0, 0, a],
      )
    }
    g.rod([0, 1.18, 0], [0, 1.32, 0], 0.28, gold, 0.24, 12)
    g.box([0, 1.29, 0.26], [0.17, 0.17, 0.08], 0x16afa6, [0, 0, 0.78])
  }
  return g.mesh()
}
