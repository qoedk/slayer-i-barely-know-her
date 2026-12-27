import { Group, Vector3 } from 'three'
import { Batch } from './craft'

const cedar = 0x994e32,
  dark = 0x54283a,
  rice = 0xf5c477,
  silk = 0xffedd7,
  vermilion = 0xc93538,
  jade = 0x298686,
  slate = 0x435671,
  gold = 0xffbe44
const sides = [-1, 1]

// Low, open and raised plans deliberately leave different amounts of sky through the frame.
export function district(kind: string, seed: number) {
  const root = new Group(),
    g = new Batch()
  root.name = 'keep-' + kind
  root.userData.smoke = []
  const beam = (x: number, z: number, h: number, c = cedar) => g.box([x, h / 2, z], [0.16, h, 0.16], c)
  function deck(y: number, w: number, d: number, z = 0) {
    for (let i = 0; i < 10; i++)
      g.box([0, y, z + (d * (i - 4.5)) / 10], [w, 0.13, d * 0.097], i % 2 ? 0xa45939 : 0xba7244)
  }
  function lantern(x: number, y: number, z: number, c = vermilion) {
    g.rod([x, y - 0.3, z], [x, y + 0.3, z], 0.11, dark)
    g.ball([x, y, z], [0.19, 0.25, 0.19], c)
    for (const v of [-0.14, 0, 0.14]) g.rod([x, y + v, z], [x, y + v + 0.018, z], v ? 0.16 : 0.192, gold)
  }
  function gable(y: number, w: number, d: number, z: number, rise: number, c: number, straw = false) {
    const pitch = Math.atan2(rise, d)
    for (const s of sides) {
      g.box([0, y + rise / 2, z + (s * d) / 2], [2 * w, straw ? 0.29 : 0.12, Math.hypot(d, rise)], c, [
        s * pitch,
        0,
        0,
      ])
      const n = Math.ceil(w * 6)
      for (let i = -n; i <= n; i++) {
        const x = (i * w) / n
        g.rod(
          [x, y + rise + 0.09, z],
          [x, y + 0.08, z + s * (d + 0.04)],
          straw ? 0.103 : 0.036,
          straw ? (i % 2 ? rice : 0xd59947) : dark,
          straw ? 0.125 : 0.055,
          6,
        )
      }
      for (const f of sides) g.rod([f * w, y + rise, z], [f * w, y, z + s * d], 0.087, cedar)
    }
    g.rod([-w - 0.15, y + rise + 0.13, z], [w + 0.15, y + rise + 0.13, z], 0.105, dark)
  }
  function curtains(y: number, z: number, c: number) {
    for (let i = -2; i <= 2; i++) {
      const x = i * 0.49
      g.box([x, y, z], [0.46, 0.65, 0.055], c)
      g.rod([x, y, z], [x, y, z + 0.04], 0.115, silk, 0.115, 12)
      g.box([x, y - 0.24, z + 0.04], [0.46, 0.035, 0.02], gold)
    }
  }
  function screen(x: number, y: number, z: number, w: number, h: number) {
    g.box([x, y, z], [w, h, 0.1], silk)
    for (let j = -3; j <= 3; j++) g.box([x + (w * j) / 6, y, z + 0.06], [0.045, h, 0.05], cedar)
    for (const v of [-0.5, 0, 0.5]) g.box([x, y + v * h, z + 0.06], [w, 0.05, 0.05], cedar)
  }
  function drum(x: number, y: number, z: number, r: number) {
    g.rod([x, y, z - 0.32], [x, y, z + 0.32], r, vermilion)
    for (const f of sides) g.rod([x, y, z + 0.32 * f], [x, y, z + 0.36 * f], r * 0.91, rice)
  }
  switch (kind) {
    case 'house': {
      // Machiya shopfront, upper lattice, split shop curtain and a second lean-to.
      const h = seed % 2 ? 1.95 : 2.33,
        c = [jade, 0x964375, 0x444c91, vermilion][Math.abs(Math.floor(seed)) % 4]!
      deck(0.15, 3.3, 3)
      g.box([0, h / 2, 0], [2.78, h, 2.1], cedar)
      screen(0, h - 0.35, 1.08, 2.56, 0.59)
      gable(h, 1.63, 1.22, 0, seed % 2 ? 0.58 : 0.93, c)
      g.box([0, h - 0.74, 1.29], [3.3, 0.12, 0.87], dark, [0.21, 0, 0])
      curtains(h - 1.11, 1.44, c)
      for (const s of sides) lantern(s * 1.41, 0.84, 1.44)
      break
    }
    case 'tower': {
      for (const s of sides)
        for (const f of sides) {
          beam(0.85 * s, 0.85 * f, 4.52, dark)
          g.rod([s * 0.85, 0.2, f * 0.85], [-s * 0.85, 2.93, f * 0.85], 0.081, cedar)
          g.rod([s * 0.85, 0.2, f * 0.85], [s * 0.85, 2.93, -f * 0.85], 0.081, cedar)
          lantern(s * 0.97, 3.98, f * 0.97)
        }
      deck(3.04, 2.56, 2.56)
      for (const s of sides) {
        g.box([s * 1.16, 3.34, 0], [0.12, 0.51, 2.41], vermilion)
        g.box([0, 3.34, s * 1.16], [2.43, 0.51, 0.12], vermilion)
        g.box([0, 3.58, s * 1.16], [2.53, 0.08, 0.19], gold)
      }
      drum(0, 3.82, 0, 0.54)
      for (let i = 0; i < 5; i++)
        g.rod(
          [0, 4.45 + i * 0.21, 0],
          [0, 4.66 + i * 0.21, 0],
          2.08 - i * 0.36,
          i % 2 ? jade : 0x225d62,
          1.66 - i * 0.36,
          4,
        )
      beam(0, 0, 6.53)
      g.box([0.4, 6.16, 0], [0.8, 0.54, 0.06], vermilion)
      break
    }
    case 'harbour': {
      deck(0.12, 3.65, 3.4)
      deck(0.11, 1.83, 2.25, 2.78)
      for (const s of sides) {
        for (const z of [-1.4, 1.4, 3.68]) beam(s * (z > 2 ? 0.88 : 1.55), z, 0.65)
        lantern(s * 0.88, 0.87, 3.68)
        beam(s * 1.44, -1.23, 3.46)
        for (let i = 0; i < 3; i++)
          g.box([s * 1.03, 3.14 - i * 0.42, -1.23], [0.87, 0.31, 0.06], i === 1 ? silk : vermilion)
        for (let j = 0; j < 3; j++) {
          const x = s * 1.25,
            z = j * 0.67 - 0.56
          g.rod([x, 0.22, z], [x, 0.86, z], 0.3, cedar, 0.35)
          g.rod([x, 0.77, z], [x, 0.84, z], 0.36, rice)
        }
      }
      for (let i = -5; i <= 5; i++) {
        const x = i * 0.25,
          y = 1.29 + 0.039 * i * i
        g.rod([x, y, -1.2], [x, y + 0.91, -1.2], 0.03, rice)
        for (const f of [0, 0.3, 0.6, 0.9])
          g.rod([x, y + f, -1.2], [x + 0.25, y + f + 0.039 * (2 * i + 1), -1.2], 0.025, rice)
      }
      break
    }
    case 'boathouse': {
      deck(0.12, 3.65, 3.4)
      for (const s of sides) {
        for (const z of [-1.4, 0, 1.4]) beam(s * 1.45, z, 1.95)
        g.box([s * 1.45, 1.68, 0], [0.22, 0.31, 3.13], cedar)
        lantern(s * 1.46, 1.26, 1.45)
        g.rod([s * 0.65, 0.38, -1.2], [s * 0.65, 0.73, 1.55], 0.15, jade)
        for (let i = 0; i < 6; i++) g.box([0, 0.42 + i * 0.045, -1 + i * 0.44], [1.38, 0.12, 0.36], rice)
      }
      // Reed barrel vault over the slipway.
      for (let i = -7; i <= 7; i++) {
        const a = i * 0.19
        g.box(
          [1.76 * Math.sin(a), 1.69 + 1.08 * Math.cos(a), 0],
          [0.36, 0.14, 3.29],
          i % 3 ? jade : 0x50ada7,
          [0, 0, -a],
        )
      }

      break
    }
    case 'store':
      for (const s of sides)
        for (const f of sides) {
          beam(1.16 * s, 0.91 * f, 2.32, dark)
          g.rod([1.16 * s, 0.56, 0.91 * f], [1.16 * s, 0.7, 0.91 * f], 0.34, slate)
        }
      deck(0.82, 3.44, 2.9)
      g.box([0, 1.54, -0.27], [2.66, 1.39, 1.77], 0xd7974f)
      for (let i = -5; i <= 5; i++) g.box([i * 0.245, 1.52, 0.62], [0.042, 1.34, 0.04], cedar)
      gable(2.2, 1.73, 1.29, -0.19, 1.28, rice, true)
      for (const i of [-1, 0, 1]) {
        const x = i * 0.81
        g.rod([x, 1.19, 0.75], [x, 1.19, 1.42], 0.337, rice)
        for (const z of [0.91, 1.25]) g.rod([x, 1.19, z], [x, 1.19, z + 0.049], 0.35, dark)
      }
      break
    case 'barracks':
      deck(0.21, 3.95, 3.48)
      screen(0, 1.22, -1.39, 3.66, 2)
      for (const s of sides) {
        for (const f of sides) beam(1.72 * s, 1.38 * f, 2.3, vermilion)
        drum(1.27 * s, 0.86, 0.89, 0.45)
        beam(1.27 * s, 0.88, 0.65)
        for (let j = 0; j < 3; j++)
          g.box([s * 0.51, 0.32, j * 0.78 - 0.93], [0.98, 0.08, 0.74], j % 2 ? rice : 0x9dab64)
      }
      gable(2.26, 2.04, 0.84, -0.93, 0.62, vermilion)
      g.box([0, 2.22, 1.38], [4.12, 0.19, 0.28], vermilion)
      curtains(1.83, 1.37, dark)
      break
    case 'range':
      deck(0.11, 3.61, 1.08, -1.14)
      screen(0, 0.95, -1.554, 3.29, 1.54)
      for (const s of sides) {
        lantern(s * 1.47, 1.42, -0.623)
        for (const z of [-0.62, 1.49]) beam(1.84 * s, z, 0.706, vermilion)
        for (const y of [0.213, 0.54]) g.box([s * 1.84, y, 0.43], [0.096, 0.077, 2.26], dark)
        g.box([s * 1.84, 0.732, 0.43], [0.143, 0.068, 2.38], vermilion)
      }
      for (const s of sides) beam(1.61 * s, -1.32, 1.83)
      gable(1.78, 1.85, 0.56, -1.2, 0.35, jade)
      for (let i = -1; i <= 1; i++) {
        const x = i * 1.24,
          y = i ? 1 : 1.55
        g.box([x, 0.052, 0.568], [0.983, 0.102, 2.32], rice)
        for (const z of [-0.24, 1.34]) g.box([x, 0.109, z], [0.986, 0.026, 0.069], jade)
        g.rod([x, y, 0.95], [x + 0.13, y + 0.089, 1.524], 0.021, cedar)
        g.box([x + 0.13, y + 0.089, 1.524], [0.073, 0.055, 0.119], silk)
        for (const f of sides) g.rod([x + f * 0.42, 0, 0.85], [x, y + 0.22, 0.78], 0.072, cedar)
        for (let j = 0; j < 5; j++)
          g.rod(
            [x, y, 0.75 + j * 0.05],
            [x, y, 0.8 + j * 0.05],
            0.573 - j * 0.114,
            j === 4 ? vermilion : j % 2 ? dark : silk,
          )
      }
      break
    case 'forge':
      for (let i = 0; i < 8; i++) {
        const r = 1.03 - i * 0.083
        g.rod(
          [-0.59, i * 0.43, -0.23],
          [-0.59, (i + 1) * 0.43, -0.23],
          r,
          i % 2 ? 0x593a45 : 0x804444,
          r - 0.058,
        )
      }
      g.rod([-0.59, 3.44, -0.23], [-0.59, 3.49, -0.23], 0.33, dark)
      root.userData.smoke.push(new Vector3(-0.59, 3.5, -0.23))
      for (let i = 0; i < 3; i++)
        g.ball(
          [-0.59, 0.43, 0.57 + i * 0.09],
          [0.56 - i * 0.136, 0.67 - i * 0.13, 0.24],
          [dark, 0xff5422, gold][i]!,
        )
      for (const f of sides) beam(1.53, f, 1.88)
      g.box([1, 1.87, 0], [1.6, 0.19, 2.52], 0x48827a, [0, 0, -0.17])
      for (let i = 0; i < 4; i++) g.box([1, 0.21 + i * 0.23, 0.66], [1.1 - i * 0.1, 0.2, 0.6], slate)
      break
    case 'library':
      for (const s of sides) {
        const h = s > 0 ? 2.36 : 3.3
        for (const f of sides) {
          g.box([s * 0.79 + f * 0.711, h / 2, 0.963], [0.082, h, 0.117], cedar)
          for (let j = -4; j <= 4; j++)
            g.rod(
              [s * 0.79, h + 0.72, j * 0.29 - 0.19],
              [s * 0.79 + f * 0.94, h + 0.01, j * 0.29 - 0.19],
              0.06,
              slate,
            )
        }
        g.box([s * 0.79, h * 0.5, -0.19], [1.49, h, 2.22], silk)
        for (let i = 0; i < 3; i++) g.box([s * 0.79, (h * i) / 3 + 0.21, -0.19], [1.53, 0.17, 2.26], slate)
        screen(s * 0.79, h - 0.6, 0.98, 0.92, 0.73)
        for (const f of sides)
          g.box([s * 0.79 + f * 0.45, h + 0.34, -0.19], [1.21, 0.17, 2.72], 0x4470a4, [0, 0, -f * 0.65])
      }
      for (const s of sides) g.rod([s * 0.47, 0.25, 1.32], [s * 0.47, 1.8, 1.32], 0.127, gold)
      screen(0, 1, 1.33, 0.79, 1.34)
      break
    case 'sanctum':
      deck(0.19, 3.2, 3.12)
      for (const s of sides) {
        screen(s * 1.14, 1.02, -0.46, 0.91, 1.67)
        lantern(s * 1.18, 0.83, 1.06, 0xff86ab)
      }
      beam(0, 0, 3.1)
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12,
          x = Math.sin(a),
          z = Math.cos(a)
        g.rod([0, 3, 0], [x * 1.87, 2.04, z * 1.87], 0.041, dark)
        for (let j = 1; j <= 6; j++)
          g.box(
            [x * j * 0.291, 3 - j * 0.15, z * j * 0.291],
            [0.082 * j + 0.038, 0.12, 0.391],
            i % 3 ? 0xdd4978 : silk,
            [0.477, a, 0],
          )
        if (i % 3 === 0) g.box([x * 1.6, 1.77, z * 1.6], [0.21, 0.62, 0.05], rice, [0, a, 0.13])
      }
      break
    case 'outpost':
      for (const s of sides) {
        g.box([s * 1.21, 0.93, 0], [0.89, 1.86, 2.45], 0xa95a38)
        for (let i = -2; i <= 2; i++) g.box([s * 1.21, 1, i * 0.53], [1.01, 2.04, 0.1], dark)
        lantern(s * 1.22, 1.29, 1.42)
        beam(s * 1.56, 0, 3.64)
        g.box([s * 1.22, 3.43, 0], [0.74, 0.44, 0.08], vermilion)
      }
      gable(2, 1.96, 1.46, 0, 0.73, 0x597366)
      break
    case 'yard':
    case 'mine':
    case 'workshop': {
      const ore = kind === 'mine',
        shop = kind === 'workshop'
      deck(0.15, 3.61, 3.35)
      for (const s of sides) {
        beam(s * 1.41, -0.94, shop ? 3.17 : 2.47)
        g.rod([s * 1.41, 0.2, 1.16], [s * 1.41, 2, -0.94], 0.09, cedar)
      }
      if (ore) {
        gable(2.44, 1.72, 0.87, -0.91, 0.56, 0x716478)
        for (let i = 0; i < 11; i++)
          g.rock(
            [Math.sin(i * 3) * 1.32, 0.42 + (i % 3) * 0.18, Math.cos(i) * 0.78],
            [0.51, 0.49, 0.5],
            i % 3 ? slate : gold,
          )
        for (const s of sides) g.box([s * 0.42, 0.63, 0.95], [0.11, 0.1, 2.4], dark, [0.42, 0, 0])
        g.box([0, 0.82, 1], [1, 0.59, 0.78], cedar)
      } else if (shop) {
        g.box([0, 3.11, -0.94], [3.83, 0.24, 0.31], vermilion)
        for (const s of sides) g.rod([s * 0.79, 3, -0.93], [s * 0.79, 1.82, -0.93], 0.046, dark)
        g.rod([-1.26, 1.89, -0.93], [1.26, 1.89, -0.93], 0.27, rice)
        for (const s of sides)
          for (let i = 0; i < 10; i++) {
            const a = (i * Math.PI) / 5
            g.rod(
              [s * 0.96, 1, 0.48],
              [s * 0.96, 1 + 0.84 * Math.cos(a), 0.48 + 0.84 * Math.sin(a)],
              0.054,
              dark,
            )
            g.box([s * 0.96, 1 + 0.84 * Math.cos(a), 0.48 + 0.84 * Math.sin(a)], [0.24, 0.19, 0.59], cedar, [
              a,
              0,
              0,
            ])
          }
        g.rod([-1.28, 1, 0.48], [1.28, 1, 0.48], 0.12, gold)
      } else {
        for (let j = 0; j < 3; j++)
          for (let i = 0; i < 5 - j; i++) {
            const z = 1.25 - (i + j * 0.5) * 0.51,
              y = 0.45 + j * 0.47
            g.rod([-1.6, y, z], [1.61, y, z], 0.26, cedar)
            for (const s of sides) g.rod([s * 1.6, y, z], [s * 1.64, y, z], 0.21, rice)
          }
        for (const s of sides) g.box([s * 1.4, 2.31, -0.92], [0.56, 0.65, 0.14], jade)
      }
      break
    }
    case 'obelisk':
      for (let i = 0; i < 3; i++)
        g.box([0, 0.14 + i * 0.28, 0], [2.32 - i * 0.39, 0.28, 2.32 - i * 0.39], slate)
      g.rod([0, 0.84, 0], [0, 2.42, 0], 0.54, 0x859097, 0.34, 6)
      g.box([0, 2.57, 0], [1.16, 0.85, 1.16], rice)
      for (const s of sides) for (const f of sides) g.box([s * 0.56, 2.57, f * 0.56], [0.13, 1, 0.13], dark)
      g.rod([0, 3, 0], [0, 3.9, 0], 1.47, slate, 0.21, 6)
      g.ball([0, 4, 0], [0.24, 0.32, 0.24], gold)
      break
    default:
      throw Error('Missing Petal Bay model ' + kind)
  }
  root.add(g.mesh())
  return root
}
