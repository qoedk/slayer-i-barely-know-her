import * as T from 'three'
import { Batch, type V } from './craft'

// Stage properties share their dies with the survey table, messengers and field cargo.
// The audience is on +Z. One unit is about half the height of a queen.
export const enamel = {
  gold: 0xe9aa36,
  light: 0xffe397,
  bronze: 0x9c5c22,
  ruby: 0xb41b42,
  flame: 0xf46129,
  silk: 0x642063,
  rose: 0xdd457b,
  grape: 0x432049,
  plum: 0x301834,
  chalk: 0xfff0ce,
  ice: 0xacdfef,
  blue: 0x29466c,
  spruce: 0x114844,
  jade: 0x169b8a,
  mint: 0x57ddbf,
  teak: 0x7d3927,
  bark: 0x441e21,
  oak: 0xc0743c,
  bread: 0xf7ba66,
  iron: 0x253346,
  pearl: 0xfff9f2,
  green: 0x488139,
}
const {
  gold,
  light,
  bronze,
  ruby,
  flame,
  silk,
  rose,
  grape,
  chalk,
  ice,
  blue,
  spruce,
  jade,
  mint,
  teak,
  bark,
  oak,
  bread,
  iron,
  pearl,
  green,
} = enamel
const both = [-1, 1]
export function loop(g: Batch, p: V, r: number, wire: number, c: number, flat = false) {
  g.add(new T.TorusGeometry(r, wire, 6, 16), c, p, [1, 1, 1], flat ? [Math.PI / 2, 0, 0] : [0, 0, 0])
}
function round(g: Batch, y: number, r: number, h: number, c: number, top = r) {
  g.rod([0, y, 0], [0, y + h, 0], r, c, top, 20)
}
function coronet(g: Batch) {
  round(g, 0, 0.36, 0.15, bronze, 0.42)
  loop(g, [0, 0.04, 0], 0.37, 0.032, light, true)
  loop(g, [0, 0.155, 0], 0.42, 0.032, gold, true)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      x = Math.sin(a),
      z = Math.cos(a),
      y = i % 2 ? 0.37 : 0.55
    g.rod([0.37 * x, 0.11, 0.37 * z], [0.51 * x, y, 0.51 * z], 0.164, gold, 0.021, 5)
    g.ball([0.51 * x, y, 0.51 * z], [0.057, 0.057, 0.057], light)
    g.rock([0.43 * x, 0.18, 0.43 * z], [0.078, 0.12, 0.064], i % 2 ? mint : ruby, [0, a, 0])
  }
}
function keyring(g: Batch, single = false) {
  loop(g, [0, 0.78, 0], 0.19, 0.037, light)
  for (const i of single ? [0] : [-1, 0, 1]) {
    const x = i * 0.21,
      y = i ? 0.06 : 0
    g.rod([i * 0.115, 0.65, 0], [x, y + 0.05, 0], 0.037, gold)
    loop(g, [i * 0.115, 0.63, 0], 0.075, 0.022, gold)
    for (const n of [0, 0.084])
      g.box([x + 0.068, y + 0.045 + n, 0.005], [0.15 - n * 0.6, 0.046, 0.078], n ? bronze : light)
  }
}
export function pigeonFoot(g: Batch, i: number) {
  g.rod([i * 0.087, 0.02, 0.1], [i * 0.075, 0.21, 0], 0.021, ruby)
  g.box([i * 0.086, 0.018, 0.12], [0.077, 0.033, 0.115], flame)
}
export function pigeon(g: Batch, feet = true) {
  for (const i of both) {
    if (feet) pigeonFoot(g, i)
    g.ball([i * 0.092, 0.25, -0.33], [0.093, 0.035, 0.28], blue, [-0.28, i * -0.22, 0])
  }
  g.ball([0, 0.31, 0], [0.225, 0.222, 0.33], pearl, [0.4, 0, 0])
  g.ball([0, 0.495, 0.183], [0.149, 0.197, 0.16], spruce, [0.3, 0, 0])
  g.ball([0, 0.65, 0.23], [0.16, 0.154, 0.157], pearl)
  g.rod([0, 0.635, 0.32], [0, 0.613, 0.515], 0.063, gold, 0.006)
  for (const i of both) {
    g.ball([i * 0.122, 0.69, 0.299], [0.043, 0.044, 0.043], light)
    g.ball([i * 0.138, 0.697, 0.32], [0.024, 0.027, 0.023], iron)
    g.ball([i * 0.17, 0.32, -0.068], [0.102, 0.154, 0.303], pearl, [0.19, i * 0.24, 0])
    for (const n of [0, 0.072])
      g.box([i * 0.25, 0.31, -0.116 - n], [0.022, 0.19, 0.037], blue, [0.51, 0.1 * i, 0])
  }
  g.rod([-0.21, 0.4, 0.32], [0.21, 0.4, 0.32], 0.043, chalk)
  g.rod([-0.042, 0.4, 0.32], [0.042, 0.4, 0.32], 0.054, ruby)
}
function post(g: Batch, kind: 'plate' | 'stamp' | 'portrait', fromLife = false) {
  if (kind === 'plate') {
    g.rod([0, 0.62, -0.13], [0, 0.62, 0], 0.39, chalk, 0.62, 28)
    loop(g, [0, 0.62, 0], 0.604, 0.035, gold)
    loop(g, [0, 0.62, 0], 0.497, 0.016, blue)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      g.rock([0.55 * Math.cos(a), 0.62 + 0.55 * Math.sin(a), 0.023], [0.025, 0.025, 0.023], blue)
    }
  } else {
    g.box([0, 0.63, -0.07], [1, 1.26, 0.12], kind === 'stamp' ? chalk : bronze)
    g.box([0, 0.63, 0], [0.88, 1.14, 0.045], kind === 'stamp' ? spruce : grape)
    g.box([0, 0.63, 0.03], [0.792, 1.05, 0.018], light)
    for (const i of both) {
      if (kind === 'stamp') {
        for (let n = 0; n < 11; n++) g.ball([i * 0.5, 0.06 + n * 0.114, -0.065], [0.05, 0.036, 0.052], chalk)
        for (let n = 0; n < 9; n++)
          g.ball([-0.45 + 0.112 * n, 0.63 + i * 0.63, -0.065], [0.034, 0.046, 0.05], chalk)
      } else {
        g.box([i * 0.49, 0.63, 0.052], [0.092, 1.3, 0.098], gold)
        g.box([0, 0.63 + i * 0.6, 0.052], [1.04, 0.094, 0.1], gold)
        for (const j of both) g.rock([i * 0.49, 0.63 + j * 0.604, 0.12], [0.093, 0.11, 0.08], ruby)
      }
    }
  }
  if (fromLife) return
  // A cameo in cobalt and gilt. The close-ups also take a portrait of the current sitter.
  g.ball([0, 0.42, 0.061], [0.31, 0.153, 0.042], blue)
  g.ball([-0.015, 0.69, 0.062], [0.218, 0.258, 0.06], blue)
  g.rock([0.187, 0.654, 0.07], [0.093, 0.057, 0.05], blue)
  for (const i of [-1, 0, 1])
    g.rod([i * 0.11, 0.852, 0.083], [i * 0.181, 1.06 - 0.065 * Math.abs(i), 0.074], 0.085, gold, 0.01)
}
function chair(g: Batch, little: boolean) {
  const h = little ? 0.51 : 0.85,
    w = little ? 0.4 : 0.52
  for (const i of both) {
    for (const z of both) {
      g.rod([i * w, 0, z * w], [i * w * 0.91, h, z * w * 0.9], 0.049, teak, 0.078)
      g.ball([i * w, 0.078, z * w], [0.075, 0.061, 0.075], gold)
    }
    g.rod([i * w * 0.91, h, -w * 0.9], [i * w, h * 2.35, -w * 1.1], 0.065, oak)
    g.ball([i * w, h * 2.35, -w * 1.1], [0.093, 0.12, 0.093], light)
    g.rod([i * w, h, 0.28], [i * w, h + 0.26, 0.28], 0.036, bronze)
    g.box([i * w, h + 0.26, -0.05], [0.095, 0.079, 0.83], gold)
  }
  g.box([0, h - 0.045, 0], [w * 2.3, 0.16, w * 2.3], teak)
  g.box([0, h + 0.075, 0], [w * 2.22, 0.164, w * 2.2], little ? jade : ruby, undefined, 0.074)
  g.box([0, h * 1.8, -w], [w * 1.96, h * 0.97, 0.114], gold, [-0.12, 0, 0], 0.05)
  g.box([0, h * 1.82, -w + 0.059], [w * 1.74, h * 0.79, 0.105], little ? jade : ruby, [-0.12, 0, 0], 0.044)
  if (little) {
    for (const i of both)
      g.ball([i * 0.175, h * 1.8, -w + 0.113], [0.136, 0.064, 0.06], light, [0, 0, i * 0.44])
    g.rock([0, h * 1.8, -w + 0.11], [0.075, 0.117, 0.05], flame)
  } else
    for (const i of [-2, -1, 0, 1, 2])
      g.rod([i * 0.149, h * 2.14, -w], [i * 0.168, 2.44 - 0.17 * Math.abs(i), -w], 0.107, gold, 0.013)
}
function fan(g: Batch) {
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.182,
      x = Math.sin(a),
      y = Math.cos(a)
    g.box([x * 0.721, y * 0.721, 0], [0.213, 0.575, 0.065], i % 2 ? rose : ruby, [0, 0, -a])
    g.rod([0, 0, 0.045], [1.019 * x, 1.019 * y, 0.045], 0.014, gold)
    g.rock([0.844 * x, 0.844 * y, 0.05], [0.053, 0.091, 0.032], light, [0, 0, -a])
  }
  g.ball([0, 0.045, 0.045], [0.104, 0.104, 0.085], bronze)
  g.ball([0, 0.045, 0.1], [0.065, 0.065, 0.044], mint)
}
function salver(g: Batch) {
  round(g, 0, 0.464, 0.086, ice, 0.637)
  loop(g, [0, 0.084, 0], 0.638, 0.026, gold, true)
  for (const i of both) {
    loop(g, [i * 0.674, 0.074, 0], 0.136, 0.024, gold, true)
    g.rock([i * 0.775, 0.094, 0], [0.081, 0.047, 0.15], light)
  }
}
function lid(g: Batch) {
  round(g, 0, 0.574, 0.106, blue, 0.569)
  loop(g, [0, 0.038, 0], 0.585, 0.032, ice, true)
  // Lathed silver dome. The lower edge stays flat when Sari lifts it.
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 12,
      b = ((i + 1) * Math.PI) / 12
    round(
      g,
      0.098 + 0.426 * Math.sin(a),
      0.571 * Math.cos(a),
      0.426 * (Math.sin(b) - Math.sin(a)),
      i === 4 ? pearl : ice,
      0.571 * Math.cos(b),
    )
  }
  round(g, 0.499, 0.139, 0.068, gold, 0.07)
  loop(g, [0, 0.664, 0], 0.103, 0.032, gold)
}
function cloche(g: Batch) {
  salver(g)
  lid(g)
}
function roast(g: Batch) {
  salver(g)
  for (const i of both) {
    g.rock([i * 0.322, 0.11, 0.142], [0.119, 0.092, 0.156], spruce)
    g.ball([i * 0.269, 0.148, 0.29], [0.1, 0.093, 0.067], ruby)
    g.ball([i * 0.22, 0.216, -0.084], [0.094, 0.112, 0.172], bronze, [0.61, i * 0.286, 0])
    g.rod([i * 0.237, 0.272, -0.138], [i * 0.327, 0.355, -0.268], 0.034, chalk)
    g.rock([i * 0.33, 0.351, -0.269], [0.062, 0.051, 0.048], pearl)
  }
  g.ball([0, 0.264, 0.028], [0.264, 0.192, 0.362], oak)
  g.rod([0.025, 0.201, 0.252], [0.086, 0.336, 0.385], 0.069, bronze, 0.048)
  g.rock([0.09, 0.352, 0.382], [0.092, 0.081, 0.091], bronze)
  g.rod([0.138, 0.357, 0.425], [0.234, 0.339, 0.428], 0.044, light, 0.003)
}
function lunch(g: Batch) {
  g.rod([0, 0, 0], [0, 0.36, 0], 0.28, oak, 0.42, 12)
  for (let i = 0; i < 4; i++) loop(g, [0, i * 0.093 + 0.049, 0], 0.305 + i * 0.032, 0.024, bread, true)
  for (const i of both) {
    g.ball([i * 0.158, 0.42, 0], [0.17, 0.169, 0.37], bread, [0.14, i * 0.29, 0])
    for (let n = 0; n < 3; n++)
      g.ball([i * (0.119 + n * 0.026), 0.581, 0.11 - n * 0.1], [0.09, 0.016, 0.028], light, [0, 0.24, 0])
  }
  g.rope(
    [
      [-0.38, 0.33, 0],
      [0, 0.9, 0],
      [0.38, 0.33, 0],
    ],
    0.04,
    teak,
  )
  g.box([0, 0.36, 0.33], [0.4, 0.258, 0.081], pearl, [0.23, 0, 0])
  g.box([0, 0.286, 0.384], [0.397, 0.047, 0.03], ruby, [0.23, 0, 0])
}
function book(g: Batch) {
  g.box([0, 0.49, 0], [0.686, 0.865, 0.153], chalk)
  for (const z of both) g.box([0, 0.49, z * 0.093], [0.744, 0.926, 0.06], spruce)
  g.rod([-0.35, 0.02, 0], [-0.35, 0.96, 0], 0.127, teak)
  for (const y of [0.12, 0.23, 0.78, 0.88]) g.rod([-0.35, y, 0], [-0.35, y + 0.051, 0], 0.135, gold)
  g.box([0.046, 0.484, 0.133], [0.427, 0.427, 0.022], gold, [0, 0, 0.785])
  g.box([0.046, 0.484, 0.152], [0.334, 0.334, 0.022], jade, [0, 0, 0.785])
  g.rock([0.046, 0.484, 0.163], [0.09, 0.15, 0.035], light)
  g.box([0.162, 0.109, 0.071], [0.096, 0.352, 0.015], ruby)
}
function wax(g: Batch, at: V) {
  const [x, y, z] = at
  g.rod([x, y, z], [x, y, z + 0.055], 0.122, ruby, 0.133, 10)
  loop(g, [x, y, z + 0.065], 0.085, 0.019, flame)
  g.rock([x, y, z + 0.073], [0.05, 0.065, 0.025], gold)
}
function letter(g: Batch) {
  g.box([0, 0.32, 0], [0.95, 0.64, 0.084], chalk)
  for (const i of both) g.rod([i * 0.467, 0.634, 0.045], [0, 0.289, 0.045], 0.013, bronze)
  wax(g, [0, 0.29, 0.05])
}
function pennant(g: Batch, colour: number, patched = false) {
  g.rod([0, 0, 0], [0, 2.46, 0], 0.039, bronze, 0.031)
  g.rock([0, 2.48, 0], [0.08, 0.17, 0.08], gold)
  if (colour === silk) {
    // Tall, pendant mourning colours and tassels on the aunt’s barge.
    g.box([0, 2.351, 0], [1.046, 0.072, 0.089], gold)
    g.box([0, 1.724, 0], [0.904, 1.23, 0.078], silk)
    for (const n of [-1, 0, 1]) {
      g.rod([n * 0.283, 1.103, 0], [n * 0.283, 0.876 + 0.06 * Math.abs(n), 0], 0.125, silk, 0.038)
      g.ball([n * 0.283, 0.873 + 0.06 * Math.abs(n), 0], [0.054, 0.083, 0.061], light)
    }
    g.rock([0, 1.732, 0], [0.261, 0.471, 0.111], light)
    return
  }
  if (colour === ruby && !patched) {
    // Split standard of the guard. Cut the fly into two long points.
    g.box([0.308, 1.92, 0], [0.621, 0.86, 0.065], ruby)
    for (const i of both) {
      g.rod([0.548, 1.915 + i * 0.204, 0], [1.414, 1.921 + i * 0.399, 0], 0.236, ruby, 0.009, 3)
      g.rock([0.295, 1.92, 0.051 * i], [0.19, 0.313, 0.061], gold)
    }
    return
  }
  for (let i = 0; i < 5; i++) {
    const y = 1.96 + Math.sin(i * 1.42) * 0.054
    g.box(
      [0.115 + i * 0.217, y, 0.062 * Math.sin(i)],
      [0.24, 0.72 - (i > 2 ? (i - 2) * 0.178 : 0), 0.035],
      colour,
      [0, Math.sin(i - 1) * 0.25, 0],
    )
    g.box(
      [0.115 + i * 0.217, y + 0.34 - (i > 2 ? (i - 2) * 0.088 : 0), 0.062 * Math.sin(i)],
      [0.24, 0.055, 0.05],
      gold,
    )
  }
  for (const i of both) {
    if (patched) {
      g.box([0.473, 1.926, 0.105 * i], [0.445, 0.383, 0.025], chalk, [0, 0, -0.17])
      for (let j = 0; j < 4; j++)
        g.box([0.31 + 0.087 * j, 2.137 - 0.016 * j, 0.13 * i], [0.024, 0.082, 0.022], blue)
    } else g.rock([0.461, 1.967, 0.081 * i], [0.165, 0.201, 0.06], light)
  }
}
export function coffin(g: Batch, part: 'chest' | 'lid' | 'closed' = 'closed') {
  for (const i of [0, 1]) {
    if (i ? part === 'chest' : part === 'lid') continue
    const y = 0.212 + i * 0.235
    if (part === 'chest') {
      g.box([0, 0.049, 0.089], [0.835, 0.077, 1.943], bark)
      for (const s of both) {
        g.box([s * 0.388, y, 0.087], [0.064, 0.402, 1.931], bark)
        g.box([0, y, 0.089 + s * 0.939], [0.828, 0.402, 0.058], teak)
      }
    } else {
      g.box([0, y, 0.27], [0.84 + i * 0.071, i ? 0.099 : 0.402, 1.58], i ? oak : bark)
      g.box([0, y, -0.674], [0.72 + i * 0.065, i ? 0.108 : 0.402, 0.42], i ? gold : teak)
    }
    if (i) continue
    for (const z of both) {
      g.rod([z * 0.407, 0.456, -0.54], [z * 0.293, 0.456, -0.94], 0.071, bronze)
      for (const n of [-0.35, 0.609]) g.box([z * 0.478, 0.243, n], [0.147, 0.062, 0.357], gold)
    }
  }
  if (part === 'chest') return
  for (const z of [-0.581, 0.43, 0.98]) g.box([0, 0.516, z], [0.911, 0.039, 0.08], bronze)
  g.ball([0, 0.534, -0.053], [0.229, 0.09, 0.264], spruce)
  for (const i of both) g.ball([i * 0.18, 0.581, -0.144], [0.167, 0.052, 0.109], mint, [0, i * 0.602, 0])
  g.rock([0, 0.632, 0], [0.148, 0.104, 0.184], rose)
}
function shield(g: Batch) {
  g.rod([0, 0.526, 0], [0, 0.526, 0.072], 0.51, bronze, 0.54, 14)
  g.rod([0, 0.526, 0.074], [0, 0.526, 0.098], 0.463, blue, 0.448, 14)
  loop(g, [0, 0.526, 0.08], 0.467, 0.032, light)
  g.ball([0, 0.526, 0.125], [0.209, 0.208, 0.122], gold)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    g.rock([0.315 * Math.sin(a), 0.526 + 0.315 * Math.cos(a), 0.103], [0.044, 0.12, 0.028], ice, [0, 0, -a])
  }
}
function spoon(g: Batch) {
  g.rod([0, 0, 0], [0, 0.66, 0], 0.028, ice, 0.045)
  g.ball([0, 0.016, 0], [0.071, 0.081, 0.051], light)
  g.ball([0, 0.764, 0], [0.151, 0.214, 0.045], pearl)
  g.ball([0, 0.77, 0.024], [0.115, 0.174, 0.028], ice)
}
function shoe(g: Batch) {
  g.ball([0, 0.114, 0], [0.201, 0.123, 0.381], bark)
  g.ball([0, 0.179, 0.147], [0.216, 0.143, 0.273], teak)
  g.rod([0, 0.11, -0.149], [0, 0.391, -0.153], 0.186, teak, 0.203)
  loop(g, [0, 0.394, -0.153], 0.18, 0.047, oak, true)
  g.box([0, 0.292, 0.071], [0.186, 0.118, 0.071], gold, [-0.4, 0, 0])
  g.rod([-0.032, 0.367, -0.184], [0.114, 0.587, -0.213], 0.093, chalk)
}
function ribbon(g: Batch, sash = false) {
  for (const i of both) {
    if (sash) {
      g.box([0.02 * i, 0.526, i * 0.189], [0.279, 1.446, 0.043], ruby, [0, 0, 0.737])
      g.box([0.091 * i, 0.494, i * 0.211], [0.035, 1.446, 0.019], gold, [0, 0, 0.737])
    } else {
      g.ball([i * 0.171, 0.543, 0], [0.211, 0.162, 0.061], rose, [0, 0, i * 0.31])
      g.box([i * 0.127, 0.248, 0], [0.16, 0.494, 0.036], ruby, [0, 0, i * 0.421])
    }
  }
  g.rock([sash ? 0.415 : 0, sash ? 0.141 : 0.503, sash ? 0.244 : 0.09], [0.135, 0.119, 0.062], light)
}
function score(g: Batch, three = false) {
  g.rod([0, 0, 0], [0, 0.66, 0], 0.038, bronze)
  g.box([0, 0.818, 0], [0.9, 0.661, 0.074], gold, undefined, 0.035)
  g.box([0, 0.815, 0.038], [0.821, 0.591, 0.027], pearl)
  if (three) {
    for (const z of [-0.08, 0.08])
      g.rope(
        [
          [-0.141, 0.963, z],
          [0.048, 1.011, z],
          [0.136, 0.876, z],
          [-0.038, 0.821, z],
          [0.139, 0.736, z],
          [0.06, 0.617, z],
          [-0.153, 0.647, z],
        ],
        0.038,
        ruby,
        22,
      )
  } else {
    g.box([-0.206, 0.817, 0.06], [0.078, 0.43, 0.028], blue)
    g.box([-0.248, 0.986, 0.06], [0.132, 0.074, 0.028], blue)
    g.add(new T.TorusGeometry(0.15, 0.037, 5, 16), blue, [0.103, 0.816, 0.06], [0.853, 1.237, 0.59])
  }
}
function trumpet(g: Batch) {
  g.rod([0, 0.42, -0.393], [0, 0.42, 0.133], 0.056, gold, 0.12)
  g.rod([0, 0.42, 0.133], [0, 0.42, 0.439], 0.12, gold, 0.388, 14)
  loop(g, [0, 0.42, 0.447], 0.383, 0.04, light)
  g.rod([0, 0.42, 0.437], [0, 0.42, 0.448], 0.323, bronze, 0.324, 16)
  g.rod([0, 0.42, 0.448], [0, 0.42, 0.45], 0.176, bark)
  loop(g, [0, 0.214, -0.075], 0.148, 0.038, bronze)
}
function bag(g: Batch) {
  g.ball([0, 0.316, 0], [0.395, 0.356, 0.208], grape)
  g.box([0, 0.54, 0], [0.669, 0.083, 0.32], gold)
  g.rope(
    [
      [-0.206, 0.55, 0],
      [0, 0.854, 0],
      [0.206, 0.55, 0],
    ],
    0.042,
    bronze,
  )
  g.box([0, 0.434, 0.162], [0.511, 0.226, 0.083], silk, [0.29, 0, 0])
  g.rock([0, 0.372, 0.226], [0.087, 0.118, 0.041], mint)
}
function rule(g: Batch) {
  g.box([0, 0.063, 0], [1.23, 0.126, 0.037], gold)
  for (let n = 0; n < 21; n++)
    g.box([-0.57 + n * 0.057, 0.094, 0.023], [0.015, n % 5 ? 0.046 : 0.109, 0.014], bark)
}
function bell(g: Batch) {
  round(g, 0.068, 0.333, 0.14, gold, 0.19)
  round(g, 0.208, 0.19, 0.272, gold, 0.143)
  g.ball([0, 0.447, 0], [0.151, 0.123, 0.151], gold)
  loop(g, [0, 0.584, 0], 0.078, 0.027, bronze)
  loop(g, [0, 0.092, 0], 0.324, 0.034, light, true)
  g.ball([0, 0.059, 0], [0.087, 0.078, 0.09], bronze)
}
function hammer(g: Batch) {
  g.rod([0, 0, 0], [0, 0.746, 0], 0.049, teak)
  g.rod([0, 0.664, -0.252], [0, 0.664, 0.252], 0.132, teak)
  for (const i of both) g.rod([0, 0.664, i * 0.173], [0, 0.664, i * 0.239], 0.147, gold)
}
function offcut(g: Batch) {
  round(g, 0, 0.146, 0.177, teak, 0.156)
  round(g, 0.177, 0.156, 0.016, bread)
  loop(g, [0, 0.195, 0], 0.084, 0.009, oak, true)
  loop(g, [0, 0.062, 0], 0.144, 0.016, gold, true)
}
function saw(g: Batch) {
  g.box([0, 0.188, 0], [0.963, 0.178, 0.033], ice)
  for (let n = 0; n < 11; n++)
    g.rod([-0.448 + 0.088 * n, 0.1, 0], [-0.431 + 0.088 * n, 0.022, 0], 0.043, pearl, 0.004, 3)
  loop(g, [0.51, 0.173, 0], 0.152, 0.046, teak)
}
function grapeBunch(g: Batch) {
  for (let i = 0; i < 3; i++)
    for (let n = 0; n <= i; n++)
      g.ball(
        [0.152 * (n - i * 0.5), 0.084 + 0.139 * i, 0.041 * (n % 2)],
        [0.105, 0.097, 0.097],
        n % 2 ? grape : silk,
      )
  g.ball([-0.102, 0.491, 0], [0.158, 0.076, 0.085], green, [0, 0, -0.418])
  g.rod([0, 0.366, 0], [0.076, 0.602, 0], 0.023, teak)
}
function cloak(g: Batch) {
  g.box([0, 0.583, 0], [1.368, 1.123, 0.042], spruce, undefined, 0.02)
  for (let i = -2; i <= 2; i++) g.ball([i * 0.235, 0.572, 0], [0.161, 0.57, 0.074], i % 2 ? spruce : jade)
  for (const i of both) {
    g.box([i * 0.632, 0.588, 0.063], [0.048, 1.148, 0.045], gold)
    loop(g, [i * 0.115, 0.722, 0.112], 0.155, 0.023, light)
    g.ball([i * 0.124, 0.977, 0.133], [0.049, 0.051, 0.041], gold)
  }
  g.box([0, 0.092, 0.055], [1.35, 0.17, 0.106], grape)
  g.box([0, 0.164, 0.115], [1.352, 0.027, 0.02], gold)
}
function fire(g: Batch) {
  for (let i = -2; i <= 2; i++) {
    const h = 1.36 - Math.abs(i) * 0.314
    g.rod([i * 0.148, 0.032, 0], [0.177 + i * 0.215, h, 0], 0.293, i % 2 ? ruby : flame, 0.007, 5)
    g.rock([i * 0.122, 0.27, 0.15], [0.19, h * 0.43, 0.177], i % 2 ? gold : light, [0, 0, -0.175])
  }
}
function drawers(g: Batch) {
  const p = enamel
  for (const i of both) {
    const leg = i * 1.652
    // Two separate puffed legs, each gathered into its own frill.
    g.ball([leg, 0.742, 0], [1.468, 0.744, 0.855], p.pearl, [0, 0, i * 0.154])
    g.rod([leg, 0.134, 0], [leg, 0.389, 0], 0.854, p.chalk, 0.936, 14)
    for (let n = 0; n < 14; n++) {
      const a = (n * Math.PI) / 7
      g.ball([leg + 0.866 * Math.cos(a), 0.168, 0.843 * Math.sin(a)], [0.219, 0.153, 0.194], p.rose)
    }
    // Keep a sliver of air behind the waist so the bow reads from above.
    g.rod([i * 0.262, 1.227, 0.878], [i * 0.437, 0.489, 1.079], 0.069, p.silk, 0.139)
  }
  g.box([0, 1.178, 0.022], [5.238, 0.516, 1.421], p.chalk, [0, 0, 0], 0.142)
  for (let n = 0; n < 20; n++) g.ball([(n - 9.5) * 0.257, 1.424, 0.682], [0.161, 0.123, 0.114], p.pearl)
  g.box([0, 1.222, 0.723], [5.252, 0.138, 0.126], p.silk)
  for (const i of both) g.ball([i * 0.338, 1.233, 0.934], [0.386, 0.276, 0.166], p.rose, [0, 0, 0.321 * i])
  g.rock([0, 1.213, 1.108], [0.207, 0.189, 0.154], p.gold)
}
function diamonds(g: Batch) {
  g.box([0, 0.081, 0], [1.031, 0.125, 0.645], gold)
  g.box([0, 0.161, 0], [0.943, 0.041, 0.568], silk)
  for (const i of [-1, 0, 1]) {
    g.add(new T.OctahedronGeometry(1), i ? ice : pearl, [i * 0.32, 0.327, 0], [0.175, 0.235, 0.202])
    g.rock([i * 0.32, 0.471, 0.062], [0.061, 0.065, 0.064], pearl)
  }
}
export const dies = {
  diamonds,
  drawers,
  crown: coronet,
  keys: keyring,
  key: (g: Batch) => keyring(g, true),
  pigeon,
  plate: (g: Batch) => post(g, 'plate'),
  stamp: (g: Batch) => post(g, 'stamp'),
  portrait: (g: Batch) => post(g, 'portrait'),
  little: (g: Batch) => chair(g, true),
  throne: (g: Batch) => chair(g, false),
  fan,
  cloche,
  roast,
  lid,
  lunch,
  book,
  letter,
  seal: (g: Batch) => wax(g, [0, 0.133, 0]),
  pennant: (g: Batch) => pennant(g, jade),
  patch: (g: Batch) => pennant(g, ruby, true),
  standard: (g: Batch) => pennant(g, ruby),
  pennon: (g: Batch) => pennant(g, silk),
  coffin,
  shield,
  spoon,
  shoe,
  ribbon,
  sash: (g: Batch) => ribbon(g, true),
  score,
  three: (g: Batch) => score(g, true),
  trumpet,
  bag,
  rule,
  bell,
  hammer,
  offcut,
  saw,
  grapes: grapeBunch,
  cloak,
  fire,
} satisfies Record<string, (g: Batch) => void>
export type Prop = keyof typeof dies
export function propModel(kind: Prop, compact = false) {
  const g = new Batch(compact)
  dies[kind](g)
  return g.mesh()
}

export function printFrame(kind: 'plate' | 'portrait' | 'stamp') {
  const g = new Batch()
  post(g, kind, true)
  return g.mesh()
}
