import { Group, TorusGeometry } from 'three'
import { Batch, glow } from './craft'

const blue = 0x185478,
  green = 0x1d948b,
  stone = 0xe6b880,
  light = 0xffe6b2,
  clay = 0xb85530,
  wood = 0x835032,
  gold = 0xf5b646,
  shadow = 0x513237
const sides = [-1, 1]
export function nileCourt(kind: string) {
  const root = new Group(),
    g = new Batch()
  root.userData.smoke = []
  root.name = 'nile-' + kind
  function post(x: number, z: number, h: number, r = 0.09) {
    g.rod([x, 0.11, z], [x, h, z], r, wood, r * 0.84)
    for (const y of [h - 0.22, h - 0.14]) g.rod([x, y, z], [x, y + 0.05, z], r * 1.04, light)
  }
  function lotus(x: number, z: number, h: number) {
    g.rod([x, 0.18, z], [x, h, z], 0.21, light, 0.145, 12)
    g.rod([x, h - 0.4, z], [x, h - 0.1, z], 0.15, green, 0.31, 12)
    for (const y of [0.23, h - 0.49, h - 0.13])
      g.rod([x, y, z], [x, y + 0.1, z], y === h - 0.49 ? 0.19 : 0.31, blue)
    g.box([x, h, z], [0.62, 0.12, 0.62], gold)
  }
  function canopy(x: number, y: number, z: number, w: number, d: number, c: number) {
    for (const s of sides)
      for (const f of sides) post(x + s * (w / 2 - 0.08), z + f * (d / 2 - 0.08), y + 0.08)
    for (let i = 0; i < 11; i++) {
      const a = x + ((i - 5) * w) / 11,
        h = y - 0.21 * Math.sin((i * Math.PI) / 10),
        colour = i % 2 ? light : c
      g.box([a, h, z], [w / 11 + 0.012, 0.066, d], colour, [0.09, 0, -0.17 * Math.cos((i * Math.PI) / 10)])
      g.box([a, h - 0.13 - d * 0.045, z + d / 2], [w / 11, 0.24, 0.055], colour)
    }
  }
  function jar(x: number, y: number, z: number, r = 0.23) {
    g.ball([x, y + r, z], [r, 1.22 * r, r], clay)
    g.rod([x, y + r * 2, z], [x, y + r * 2.52, z], r * 0.43, clay, r * 0.62)
    g.rod([x, y + r * 2.52, z], [x, y + r * 2.6, z], r * 0.62, gold)
  }
  function wheel(x: number, y: number, z: number, r: number) {
    g.add(new TorusGeometry(r, 0.077, 6, 16), wood, [x, y, z])
    for (let j = 0; j < 8; j++) {
      const a = (j * Math.PI) / 4
      g.rod([x, y, z], [x + r * Math.cos(a), y + r * Math.sin(a), z], 0.037, gold)
    }
    g.rod([x, y, z - 0.14], [x, y, z + 0.13], 0.12, green)
  }
  function bricks(x: number, z: number, w: number, d: number, h: number) {
    const n = Math.ceil(h / 0.31)
    for (let j = 0; j < n; j++) {
      const inset = (0.13 * j) / n
      g.box(
        [x, 0.2 + ((j + 0.5) * h) / n, z],
        [w - inset, h / n - 0.008, d - inset],
        j % 4 === 2 ? 0xd9a670 : stone,
      )
    }
    g.box([x, h + 0.2, z], [w + 0.08, 0.11, d + 0.08], light)
  }
  g.box([0, 0.09, 0], [3.68, 0.22, 3.54], kind === 'farm' ? 0x60897c : stone)
  switch (kind) {
    case 'farm':
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * 1.14
        g.box([x, 0.22, 0], [0.94, 0.09, 3.28], 0x835b36)
        for (let j = 0; j < 24; j++) {
          const u = x + ((j % 3) - 1) * 0.28,
            z = Math.floor(j / 3) * 0.4 - 1.42,
            y = 0.74 + 0.11 * Math.cos(23 * j + i)
          g.rod([u, 0.23, z], [u + 0.04, y, z], 0.039, 0x899543, 0.026, 4)
          g.rock([u + 0.05, y, z], [0.102, 0.21, 0.091], j % 2 ? gold : 0xf8d774, [0, 0, -0.3])
        }
      }
      for (const s of sides) post(-0.56, -0.92 + s * 0.34, 1.44)
      g.rod([-1.66, 1.83, -0.93], [0.95, 0.99, -0.93], 0.064, wood)
      g.rock([-1.53, 1.76, -0.93], [0.27, 0.23, 0.22], light)
      g.rod([0.91, 1, -0.93], [0.91, 0.54, -0.93], 0.016, wood)
      g.rod([0.91, 0.37, -0.93], [0.91, 0.65, -0.93], 0.14, clay, 0.22)
      break
    case 'store':
      for (const s of sides)
        for (const f of sides) {
          const x = s * 0.86,
            z = f * 0.79,
            h = f < 0 ? 2.36 : 1.55
          g.rod([x, 0.18, z], [x, h, z], 0.82, stone, 0.68, 16)
          g.ball([x, h, z], [0.684, 0.62, 0.684], light)
          g.rod([x, h + 0.47, z], [x, h + 0.71, z], 0.33, clay, 0.27)
          for (const y of [0.37, h - 0.18])
            g.rod([x, y, z], [x, y + 0.085, z], y < 0.5 ? 0.815 : 0.705, 0xa56434)
          if (f > 0) g.box([x, 0.69, z + 0.76], [0.41, 0.63, 0.1], wood)
        }
      break
    case 'outpost':
      for (const s of sides) for (const f of sides) lotus(s * 1.32, f * 1.2, 2.25)
      g.box([0, 2.32, 0], [3.5, 0.2, 3.33], blue)
      for (let j = 0; j < 4; j++)
        g.box([0, 2.54 + j * 0.18, 0], [3.21 - j * 0.59, 0.19, 3.08 - j * 0.59], j % 2 ? light : stone)
      g.box([0, 0.56, -0.53], [2.12, 0.73, 1.04], light)
      g.box([0, 0.97, -0.53], [1.82, 0.12, 1], green)
      for (let i = -1; i <= 1; i++) g.box([i * 0.64, 1.98, 1.26], [0.54, 0.56, 0.05], i ? blue : gold)
      break
    case 'tower':
      for (let i = 0; i < 11; i++) {
        const w = 2.61 - i * 0.094
        g.box([0, 0.36 + i * 0.33, 0], [w, 0.334, w], i === 9 ? blue : i % 3 ? stone : light)
        if (i === 7)
          for (const s of sides)
            for (const f of sides) {
              g.box([s * 0.48, 2.67, f * 0.98], [0.14, 0.47, 0.06], shadow)
              g.box([f * 0.98, 2.67, s * 0.48], [0.06, 0.47, 0.14], shadow)
            }
      }
      g.box([0, 3.84, 0], [2.72, 0.24, 2.72], light)
      canopy(0, 5.14, 0, 2.78, 2.54, clay)
      post(0.93, -0.93, 6.12)
      g.box([0.49, 5.81, -0.93], [0.95, 0.51, 0.048], blue)
      break
    case 'barracks':
      for (const s of sides) {
        bricks(s * 1.36, -0.22, 0.71, 2.86, 1.48)
        g.box([s * 1.36, 1.82, -0.22], [0.85, 0.19, 2.95], blue)
        for (let i = 0; i < 3; i++) {
          const z = i * 0.82 - 0.98
          g.rod([s * 1.33, 1.84, z], [s * 1.33, 2.25, z], 0.17, gold, 0.04)
        }
        for (const [z, r, c] of [
          [1.24, 0.47, blue],
          [1.29, 0.34, clay],
          [1.32, 0.16, gold],
        ] as const)
          g.rod([s * 1.34, 0.99, z], [s * 1.34, 0.99, z + 0.08], r, c, r, 12)
      }
      canopy(0, 2.82, -1.03, 2.23, 1.24, clay)
      for (const s of sides) g.box([s * 0.61, 0.21, 0], [0.12, 0.042, 3.53], light)
      break
    case 'range':
      for (const s of sides) {
        lotus(s * 1.64, -1.25, 2.16)
        lotus(s * 1.68, 1.62, 1.61)
        for (let i = 0; i < 6; i++)
          g.box([s * 1.64, 2.16 - 0.101 * i, -0.82 + i * 0.45], [0.687, 0.062, 0.476],
            i % 2 ? light : green, [0.225, 0, 0])
        g.box([s * 1.67, 0.39, 0.06], [0.31, 0.46, 1.95], stone)
        g.box([s * 1.67, 0.64, 0.06], [0.33, 0.064, 1.95], blue)
      }
      g.box([0, 2.27, -1.25], [3.87, 0.21, 0.61], blue)
      g.box([0, 2.41, -1.25], [3.94, 0.079, 0.69], gold)
      for (let j = -5; j <= 5; j++)
        g.box([j * 0.29, 2.29, -0.91], [0.18, 0.113, 0.056], j % 2 ? green : gold)
      g.rod([0, 2.36, -0.93], [0, 2.36, -0.78], 0.292, gold, 0.292, 16)
      g.rod([0, 2.36, -0.78], [0, 2.36, -0.75], 0.204, clay, 0.204, 16)
      bricks(0, -1.22, 3.47, 0.65, 1.72)
      for (let i = -1; i <= 1; i++) {
        const x = i * 1.12,
          y = i ? 1.09 : 1.52
        for (let n = 0; n < 5; n++)
          g.rod(
            [x, y, -0.92 + n * 0.053],
            [x, y, -0.867 + n * 0.053],
            0.535 - n * 0.108,
            [wood, light, clay, light, blue][n]!,
            0.535 - n * 0.108,
            16,
          )
        g.rod([x, y, -0.63], [x - 0.16, y + 0.17, -0.09], 0.026, wood)
        g.box([x - 0.16, y + 0.17, -0.09], [0.09, 0.086, 0.152], blue)
        g.box([x, 0.23, 0.51], [0.81, 0.06, 2.13], i ? 0xbe864a : 0xdfa658)
      }
      for (const s of sides)
        for (let i = 0; i < 7; i++) {
          const x = s * (1.55 + 0.13 * Math.cos(i)),
            z = 1 + 0.13 * Math.sin(i)
          g.rod([x, 0.22, z], [x, 1.32 + i * 0.036, z], 0.065, reedColour(i))
        }
      break
    case 'library':
      bricks(-0.81, -0.43, 1.61, 2.36, 2.5)
      for (let j = 0; j < 4; j++) {
        const y = 0.53 + j * 0.57
        g.box([-0.8, y, 0.8], [1.54, 0.08, 0.54], wood)
        for (let i = 0; i < 4; i++) {
          const x = -1.34 + i * 0.36
          g.rod([x, y + 0.21, 0.66], [x, y + 0.21, 1.15], 0.155, light)
          g.rod([x, y + 0.21, 1.14], [x, y + 0.21, 1.2], 0.062, clay)
        }
      }
      for (const s of sides) lotus(1.37, s * 1.07, 2.69)
      g.box([0, 2.88, 0], [3.61, 0.21, 3.28], green)
      g.box([0, 3.02, 0], [3.76, 0.11, 3.44], light)
      for (const z of [-0.47, 0.47]) g.rod([-0.93, 3.27, z], [0.93, 3.27, z], 0.23, gold)
      g.box([0, 3.24, 0], [1.76, 0.1, 0.76], light)
      for (let i = -2; i <= 2; i++) g.box([i * 0.26, 3.31, 0], [0.085, 0.03, 0.44], blue)
      break
    case 'forge':
      for (const s of sides) {
        const h = s > 0 ? 2.9 : 1.95
        g.rod([0.78 * s, 0.24, -0.56], [0.78 * s, h, -0.56], 0.86, 0xb45633, 0.39, 10)
        for (let i = 0; i < 4; i++)
          g.rod(
            [0.78 * s, h - i * 0.28, -0.56],
            [0.78 * s, h - i * 0.28 + 0.1, -0.56],
            0.44 + i * 0.055,
            i % 2 ? wood : clay,
          )
        g.rod([0.78 * s, h + 0.1, -0.56], [0.78 * s, h + 0.12, -0.56], 0.34, shadow)
        for (let i = 0; i < 3; i++)
          g.ball(
            [0.78 * s, 0.62, 0.15 + i * 0.08],
            [0.45 - 0.11 * i, 0.56 - 0.12 * i, 0.16],
            [shadow, 0xfe4712, gold][i]!,
          )
      }
      for (let i = 0; i < 7; i++)
        g.box(
          [i % 2 ? 0.54 : -0.54, 0.3 + Math.floor(i / 2) * 0.16, 1.19],
          [0.94, 0.147, 0.45],
          i % 3 ? 0xc57139 : gold,
        )
      break
    case 'workshop':
      for (const s of sides) {
        post(s * 1.32, -0.62, 3.14, 0.14)
        g.rod([s * 1.32, 0.25, 1.31], [s * 1.32, 2.64, -0.62], 0.15, wood)
        g.rod([s * 0.89, 3, -0.62], [s * 0.89, 1.67, -0.62], 0.039, light)
      }
      g.box([0, 3, -0.62], [3.54, 0.3, 0.36], wood)
      g.rod([-1.24, 1.64, -0.62], [1.24, 1.64, -0.62], 0.29, clay)
      for (let i = 0; i < 5; i++)
        g.rod([-1.47, 0.4, -0.17 + i * 0.4], [1.47, 0.4, -0.17 + i * 0.4], 0.185, i % 2 ? wood : 0xb47246)
      wheel(0, 2.99, -0.37, 0.64)
      break
    case 'yard':
      canopy(-0.72, 1.95, -0.74, 2, 1.76, green)
      for (let i = 0; i < 6; i++)
        g.rod(
          [-1.51, 0.44 + 0.41 * Math.floor(i / 3), 0.4 + (i % 3) * 0.46],
          [0.88, 0.44 + 0.41 * Math.floor(i / 3), 0.4 + (i % 3) * 0.46],
          0.217,
          wood,
        )
      for (const x of [-1.14, 0.61]) g.box([x, 0.74, 0.87], [0.11, 0.63, 1.43], gold)
      wheel(1.02, 1.06, 0.27, 0.87)
      break
    case 'mine':
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4 - i; j++) {
          const x = -1.33 + i * 0.9,
            y = 0.56 + j * 0.7
          g.box([x, y, -0.91], [0.89, 0.69, 1.47], j % 2 ? 0xb7744f : 0xd19a6c)
          g.rock([x + 0.12, y, -0.19], [0.29, 0.24, 0.17], i % 2 ? 0x4b8993 : 0x71646b)
        }
      for (let j = 0; j < 5; j++) g.box([-1.19 + j * 0.53, 0.43, 0.84], [0.49, 0.46, 0.91], light)
      break
    case 'boathouse':
      for (const s of sides) {
        for (const f of sides) post(s * 1.45, f * 1.21, 1.86)
        g.rod([s * 0.42, 0.32, -1.31], [s * 0.59, 0.54, 1.66], 0.154, green)
      }
      for (let i = -10; i <= 10; i++) {
        const a = i * 0.14
        g.rod(
          [1.66 * Math.sin(a), 1.69 + Math.cos(a), -1.64],
          [1.66 * Math.sin(a), 1.69 + Math.cos(a), 1.64],
          0.126,
          reedColour(i),
        )
      }
      break
    case 'harbour':
      canopy(-0.56, 2.26, -0.44, 2.24, 2.12, blue)
      for (let i = 0; i < 5; i++)
        g.box([0, 0.17 - i * 0.056, 1.84 + i * 0.44], [2.3, 0.24, 0.46], i % 2 ? stone : light)
      for (const s of sides) for (const z of [1.73, 3.49]) post(1.08 * s, z, 0.77, 0.127)
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) jar(-1.12 + i * 0.56, 0.23, j * 0.66 - 0.27)
      post(1.31, -0.92, 3.6)
      g.box([0.87, 3.19, -0.92], [0.92, 0.58, 0.04], clay)
      for (let j = 0; j < 3; j++) g.box([1.12, 0.44 + j * 0.45, 0.68], [0.92, 0.42, 0.9], wood)
      break
    case 'sanctum': {
      for (let j = 0; j < 3; j++)
        g.rod(
          [0, 0.21 + j * 0.22, 0],
          [0, 0.44 + j * 0.22, 0],
          1.84 - j * 0.21,
          j % 2 ? blue : light,
          1.84 - j * 0.21,
          24,
        )
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4
        lotus(1.49 * Math.sin(a), 1.49 * Math.cos(a), 2.52)
      }
      g.add(new TorusGeometry(1.53, 0.24, 8, 24), blue, [0, 2.61, 0], [1, 1, 1], [Math.PI / 2, 0, 0])
      g.rod([0, 0.8, 0], [0, 2.94, 0], 0.37, gold, 0.16)
      g.ball([0, 2.85, 0], [0.63, 0.37, 0.63], gold)
      const sun = new Batch()
      sun.add(new TorusGeometry(0.59, 0.089, 6, 20), gold)
      sun.ball([0, 0, 0], [0.41, 0.41, 0.25], clay)
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6
        sun.rod(
          [0.7 * Math.sin(a), 0.7 * Math.cos(a), 0],
          [0.95 * Math.sin(a), 0.95 * Math.cos(a), 0],
          0.091,
          gold,
          0.023,
        )
      }
      const glyph = new Group()
      glyph.name = 'sigil'
      glyph.position.y = 4.46
      glyph.add(sun.mesh(), glow(0, 0, 0, 2.08, 0xffbd63))
      root.add(glyph)
      break
    }
    default:
      throw Error('Missing Sun Court building ' + kind)
  }
  root.add(g.mesh())
  return root
}
function reedColour(i: number) {
  return i % 2 ? 0xd6ac60 : 0xf4cb81
}
