import { airfield } from './airfields'
import { Group } from 'three'
import { Batch } from './craft'

const lime = 0xffdeb0,
  jade = 0x267d73,
  clay = 0xb35e3a,
  straw = 0xedab43,
  basalt = 0x373044,
  wood = 0x783522

export function terrace(kind: string, seed: number, rival = false) {
  if (kind === 'hangar') return airfield('terrace', rival)
  const g = new Batch(),
    root = new Group(),
    cloth = rival ? 0xbb2448 : 0x087d82
  const slab = (x: number, y: number, z: number, w: number, h: number, d: number, c: number) =>
    g.box([x, y + h / 2, z], [w, h, d], c)
  function steps(count: number, width: number, depth: number, step: number) {
    for (let j = 0; j < count; j++) {
      const w = width - step * j,
        d = depth - step * j
      slab(0, j * 0.57, 0, w, 0.46, d, j % 2 ? 0xd48860 : lime)
      slab(0, j * 0.57 + 0.46, 0, w + 0.09, 0.11, d + 0.09, j % 2 ? clay : jade)
      for (const s of [-1, 1])
        for (let i = 1; i < w * 0.57; i++) slab(s * i * 0.77, j * 0.57 + 0.1, d / 2, 0.27, 0.25, 0.07, clay)
    }
    for (const s of [-1, 1])
      for (let i = 0; i < count; i++)
        slab(s * width * 0.17, i * 0.57, depth / 2 + 0.24 - (i * step) / 2, 0.22, 0.71, 0.64, 0xd18c62)
    for (let i = 0; i < count * 3; i++)
      slab(0, i * 0.19, depth / 2 + 0.39 - (i * step) / 6, width * 0.29, 0.195, 0.45, i % 2 ? 0xe8b487 : lime)
  }
  function cabin(x: number, y: number, z: number, w: number, d: number, h: number) {
    slab(x, y, z, w, h, d, lime)
    slab(x, y, z + d / 2, w * 0.43, h * 0.8, 0.06, basalt)
    slab(x, y + h * 0.78, z + d / 2, w * 0.72, 0.14, 0.12, clay)
    slab(x, y + h, z, w + 0.29, 0.2, d + 0.3, cloth)
    for (let i = -1; i <= 1; i++)
      slab(x + i * w * 0.33, y + h + 0.2, z, w * 0.23, i ? 0.21 : 0.44, d * 0.45, straw)
  }
  function shed(w: number, h: number, d: number, z: number) {
    for (const s of [-1, 1])
      for (const t of [-1, 1]) slab(s * w * 0.44, 0, z + t * d * 0.43, 0.14, h, 0.14, wood)
    for (let i = -5; i <= 5; i++)
      slab(i * w * 0.1, h - 0.017 * i * i, z, w * 0.11, 0.18, d + 0.36, i % 2 ? straw : 0xd38331)
  }
  function disc(x: number, y: number, z: number, r: number, c: number) {
    g.rod([x, y, z], [x, y, z + 0.13], r, straw, r, 16)
    g.rod([x, y, z + 0.13], [x, y, z + 0.17], r * 0.79, c, r * 0.79, 16)
    g.rod([x, y, z + 0.17], [x, y, z + 0.21], r * 0.29, lime)
  }
  switch (kind) {
    case 'hall':
      steps(5, 6.6, 5.1, 0.65)
      for (const s of [-1, 1]) {
        for (let i = 0; i < 8; i++)
          slab(s * (1.38 + i * 0.18), 0.17, 2.59, 0.12, 0.24, 0.1, i % 2 ? straw : jade)
        cabin(1.02 * s, 2.85, -0.18, 1.79, 1.86, 1.72)
        disc(1.02 * s, 4.76, 0.96, 0.38, clay)
        g.rod([s * 2.7, 0.3, 1.9], [s * 2.7, 3.8, 1.9], 0.07, wood)
        slab(s * 2.7, 2.16, 1.99, 0.64, 1.56, 0.07, cloth)
        slab(s * 2.7, 2.52, 2.04, 0.36, 0.36, 0.05, straw)
      }
      break
    case 'house':
      g.rod([0, 0, 0], [0, 1.42, 0], 1.3, lime, 1.2, 12)
      for (let j = 0; j < 4; j++)
        g.rod(
          [0, 1.38 + j * 0.3, 0],
          [0, 1.73 + j * 0.3, 0],
          1.62 - j * 0.38,
          j % 2 ? straw : 0xc57932,
          1.2 - j * 0.38,
          12,
        )
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12
        g.rod([1.54 * Math.sin(a), 1.33, 1.54 * Math.cos(a)], [0, 2.66, 0], 0.06, i % 3 ? straw : 0xf5c671)
      }
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8
        g.rod(
          [1.28 * Math.sin(a), 0.12, 1.28 * Math.cos(a)],
          [1.21 * Math.sin(a), 1.37, 1.21 * Math.cos(a)],
          0.055,
          0xad6d3e,
        )
      }
      slab(0, 0, 1.23, 0.7, 1.2, 0.09, basalt)
      slab(0, 1.14, 1.31, 1, 0.21, 0.23, seed % 2 ? clay : cloth)
      break
    case 'tower':
      steps(2, 2.1, 2.1, 0.35)
      for (let i = 0; i < 6; i++)
        slab(0, 1.14 + i * 0.44, 0, 1.43 - i * 0.07, 0.45, 1.43 - i * 0.07, i % 3 ? lime : clay)
      slab(0, 3.78, 0, 2.08, 0.32, 2.08, jade)
      for (const x of [-0.79, 0.79]) slab(x, 4, 0, 0.19, 1.6, 0.24, wood)
      slab(0, 5.5, 0, 2, 0.22, 0.52, cloth)
      g.rod([0, 4.49, 0], [0, 5.54, 0], 0.54, straw, 0.23)
      break
    case 'outpost':
      steps(3, 3.2, 2.8, 0.46)
      cabin(0, 1.71, -0.24, 2.1, 1.37, 1.09)
      break
    case 'farm':
      slab(0, 0, 0, 3.8, 0.08, 3.8, 0x327f86)
      for (const x of [-1.34, 0, 1.34]) {
        slab(x, 0.08, 0, 1, 0.22, 3.72, wood)
        for (let j = -3; j <= 3; j++) {
          const h = 0.93 + 0.18 * Math.sin(seed + j + x),
            z = j * 0.5
          g.rod([x, 0.3, z], [x, h, z], 0.05, 0x80952e)
          for (const s of [-1, 1])
            g.rod([x, 0.49, z], [x + s * 0.43, h - 0.14, z + 0.12], 0.11, 0x64932e, 0.012)
          g.ball([x + 0.09, h, z], [0.105, 0.22, 0.09], straw)
        }
      }
      break
    case 'harbour':
    case 'boathouse':
      for (let j = -5; j <= 5; j++) slab(j * 0.33, 0.18, 0, 0.31, 0.16, 2.6, wood)
      shed(kind === 'harbour' ? 2 : 3, 2, 1.65, -0.42)
      if (kind === 'harbour') {
        slab(0, 0.17, 1.7, 1.31, 0.2, 2.42, wood)
        slab(0, 0.17, 2.67, 3.9, 0.2, 0.77, straw)
      } else
        for (let j = -1; j <= 1; j++)
          g.rod([j * 0.72, 0.41, 0.69], [j * 0.72 + 0.55, 1.67, 0.67], 0.069, straw, 0.16)
      break
    case 'store':
      steps(1, 3.2, 2.9, 0.38)
      for (const x of [-0.87, 0.87])
        for (const z of [-0.69, 0.69]) {
          g.ball([x, 1.21, z], [0.69, 0.82, 0.68], clay)
          g.rod([x, 1.81, z], [x, 2.04, z], 0.49, jade, 0.45)
          g.rod([x, 2.05, z], [x, 2.49, z], 0.62, straw, 0.08)
        }
      break
    case 'yard':
      for (let i = 0; i < 4; i++)
        for (let j = i; j < 5; j++)
          g.rod(
            [-1.74, 0.21 + i * 0.39, (j - 2 - i * 0.5) * 0.49],
            [1.74, 0.21 + i * 0.39, (j - 2 - i * 0.5) * 0.49],
            0.24,
            i % 2 ? wood : 0xb26b34,
          )
      for (const x of [-1, 1]) slab(x, 0, 0, 0.14, 1.81, 2.41, cloth)
      break
    case 'mine':
      for (let i = 0; i < 10; i++) {
        const a = i * 0.49 - 2.2
        g.rock(
          [1.38 * Math.sin(a), 0.38, -1.23 * Math.cos(a)],
          [0.61, 0.71 + 0.35 * Math.cos(a), 0.55],
          i % 2 ? basalt : 0x726079,
        )
      }
      for (let i = 0; i < 5; i++) slab(0, 0.12 * i, 0.98 - 0.36 * i, 1.2, 0.18, 0.38, straw)
      break
    case 'barracks':
      for (const s of [-1, 1]) cabin(s * 1.36, 0, 0, 1.08, 3, 1.52)
      slab(0, 0, -1.21, 2.66, 1.59, 0.41, clay)
      for (let i = -2; i <= 2; i++) disc(i * 0.73, 0.96, 1.54, 0.39, i % 2 ? cloth : clay)
      break
    case 'range':
      for (let i = 0; i < 3; i++)
        slab(0, i * 0.444, -1.62, 3.8 - 0.31 * i, 0.443, 0.49, i === 1 ? cloth : lime)
      for (const side of [-1, 1]) {
        slab(side * 1.623, 0, 0.156, 0.32, 0.12, 3.12, jade)
        for (let j = 0; j < 9; j++) {
          const x = side * 1.669,
            z = j * 0.335 - 1.11,
            h = 0.59 + 0.177 * Math.cos(j * 2.7)
          g.rod([x, 0.11, z], [x + 0.037, h, z], 0.05, straw, 0.029, 5)
          g.rod([x + 0.037, h, z], [x + 0.037, h + 0.162, z], 0.06, wood, 0.05, 5)
        }
        slab(side * 1.632, 0, -1.37, 0.46, 1.93, 0.48, clay)
        for (let j = 0; j < 3; j++)
          slab(
            side * 1.632,
            1.76 + j * 0.124,
            -1.37,
            0.643 - j * 0.109,
            0.12,
            0.593 - j * 0.1,
            j === 1 ? lime : cloth,
          )
      }
      for (const x of [-1, 0, 1]) {
        slab(x, 0, 0, 0.8, 0.08, 3.55, 0xd78f4e)
        slab(x, 0, -1.36, 0.16, 1.65, 0.17, wood)
        disc(x, 1.34, -1.27, 0.49, clay)
        g.rod([x, 1.34, -1.08], [x + 0.125, 1.423, -0.44], 0.022, wood)
        slab(x + 0.125, 1.391, -0.44, 0.084, 0.085, 0.134, cloth)
        for (let j = 0; j < 5; j++) slab(x, 0.081, j * 0.413 - 0.289, 0.819, 0.029, 0.056, wood)
      }
      break
    case 'library':
      steps(2, 3.51, 2.52, 0.51)
      for (let i = -3; i <= 3; i++) {
        const z = i % 2 ? 0.13 : -0.13
        g.box([i * 0.41, 2, z], [0.51, 1.71, 0.16], i % 2 ? lime : 0xf1af67, [0, i % 2 ? 0.56 : -0.56, 0])
        for (const y of [1.46, 2.5]) slab(i * 0.41, y, z + 0.16, 0.32, 0.11, 0.08, clay)
      }
      break
    case 'forge':
      for (const s of [-1, 1]) {
        const x = s * 0.86
        g.rod([x, 0, 0], [x, 1.57, 0], 0.9, basalt, 0.55)
        g.rod([x, 1.57, 0], [x, 1.82, 0], 0.66, clay, 0.63)
        g.rod([x, 1.83, 0], [x, 2.47, 0], 0.42, 0xff9a22, 0.01)
        slab(x, 0, 0.78, 0.62, 0.74, 0.15, 0xff6524)
      }
      break
    case 'sanctum':
      steps(2, 3.32, 2.54, 0.51)
      disc(0, 2.44, -0.16, 1.36, jade)
      g.rod([0, 2.44, 0.05], [0, 2.44, 0.17], 0.93, basalt, 0.94, 24)
      for (const s of [-1, 1]) g.rod([s * 0.87, 1.14, 0.45], [s * 1.72, 3.48, 0.46], 0.22, cloth, 0.035)
      break
    case 'workshop':
      for (const s of [-1, 1])
        for (const t of [-1, 1]) g.rod([s * 1.36, 0, t * 1.18], [s * 1.36, 2.97, 0], 0.14, wood)
      slab(0, 2.87, 0, 3.58, 0.22, 0.27, clay)
      for (const s of [-1, 1]) g.rod([s * 0.54, 0.76, 0], [s * 0.54, 3.05, 0], 0.058, straw)
      slab(0, 0.51, 0, 1.61, 0.78, 1.08, basalt)
      break
    case 'obelisk':
      steps(2, 2.22, 2.22, 0.44)
      g.rod([0, 1, 0], [0, 4, 0], 0.63, jade, 0.36, 5)
      disc(0, 3.72, 0.38, 0.54, clay)
      break
    default:
      throw Error('Unknown terrace plan ' + kind)
  }
  root.add(g.mesh())
  root.name = 'terrace-' + kind
  return root
}
