import { Batch, type V } from './craft'
import { dies, enamel, loop, type Prop } from './storyProps'
import { bridgeRise, district } from '../data/storyMaps'

const {
  gold,
  light,
  bronze,
  ruby,
  flame,
  silk,
  rose,
  plum,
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
function ornament(g: Batch, kind: Prop, at: V, size: number, turn: V = [0, 0, 0]) {
  const die = new Batch(true)
  dies[kind](die)
  g.add(die.mesh().geometry, 0xffffff, at, [size, size, size], turn)
}
function pillar(g: Batch, x: number, z: number, h: number, c: number, r = 0.16) {
  g.rod([x, 0.07, z], [x, h, z], r, c, r * 0.855)
  for (const y of [0.035, h - 0.185]) {
    g.box([x, y + 0.082, z], [r * 2.85, 0.165, r * 2.85], light)
    g.rod([x, y + 0.163, z], [x, y + 0.225, z], r * 1.225, gold)
  }
}
function bridge(g: Batch) {
  // The two six-unit crossings leave both towpaths level with the deck.
  for (let i = 0; i < 15; i++) g.box([0.515 * (i - 7), 0.018, 0], [0.496, 0.104, 5.88], i % 3 ? oak : teak)
  for (const i of both) {
    g.box([0, 0.253, 2.788 * i], [7.94, 0.322, 0.23], bark)
    g.box([0, 0.443, 2.788 * i], [8, 0.077, 0.248], gold)
    for (const x of [-3.61, -1.837, 0, 1.837, 3.61]) {
      g.rod([x, -0.285, 2.788 * i], [x, 0.647, 2.788 * i], 0.156, teak)
      g.rod([x, 0.552, 2.788 * i], [x, 0.674, 2.788 * i], 0.183, bronze)
      g.rock([x, 0.774, 2.788 * i], [0.153, 0.22, 0.153], light)
    }
    g.box([0, 0.075, i * 2.058], [7.733, 0.024, 0.102], bread)
  }
}
function highBridge(g: Batch, rail = g) {
  const { span, ramp, halfPaving } = district
  const foot = span + ramp
  // Keep the entire channel clear under the crown of the bridge. The
  // abutments sit on land and the rail follows the slope of each approach.
  const ends = [-foot, -span, span, foot]
  for (let n = 0; n < 3; n++) {
    const a = ends[n]!,
      b = ends[n + 1]!
    const from = bridgeRise(a),
      to = bridgeRise(b)
    const angle = Math.atan2(to - from, b - a)
    const length = Math.hypot(b - a, to - from)
    const count = Math.ceil(length / 0.61)
    for (let i = 0; i < count; i++) {
      const x = a + ((b - a) * (i + 0.5)) / count
      g.box(
        [x, bridgeRise(x) - 0.073, 0],
        [length / count - 0.012, 0.158, halfPaving * 2],
        (i + n) % 3 ? oak : teak,
        [0, 0, angle],
      )
    }
    for (const dir of both) {
      for (const h of [-0.136, 0.426]) {
        const z = dir * (halfPaving - 0.114)
        rail.rod([a, from + h, z], [b, to + h, z], h < 0 ? 0.129 : 0.069, h < 0 ? bark : gold)
      }
      for (let j = 0; j < 3; j++) {
        const x = a + (j * (b - a)) / 3,
          z = dir * (halfPaving - 0.114)
        const y = bridgeRise(x)
        rail.rod([x, y - 0.196, z], [x, y + 0.554, z], 0.092, teak)
        rail.rock([x, y + 0.623, z], [0.12, 0.165, 0.12], light)
      }
    }
  }
  for (const d of both) {
    for (const z of [-2.667, 2.667]) {
      for (let n = 0; n < 3; n++) {
        const x = d * (span + 0.485 + n * 0.863),
          top = bridgeRise(x)
        rail.box([x, top / 2 - 0.387, z], [0.884, top + 0.64, 0.425], n % 2 ? teak : bark)
      }
      rail.rod([d * (foot - 0.232), 0, z], [d * (span + 0.304), district.rise - 0.514, z], 0.147, bronze)
    }
  }
}
export function lockBridge() {
  const deck = new Batch(true),
    rail = new Batch(true)
  highBridge(deck, rail)
  return { span: deck.mesh(), rail: rail.mesh() }
}
function arch(g: Batch, flower: boolean) {
  for (const i of both) {
    pillar(g, 1.835 * i, 0, 3.38, flower ? spruce : teak, 0.229)
    g.box([i * 1.72, 2.66, 0], [0.236, 1.277, 0.241], gold, [0, 0, -0.642 * i])
    g.rock([i * 1.835, 3.737, 0], [0.216, 0.36, 0.224], gold)
    if (flower)
      for (let j = 0; j < 7; j++) {
        g.rock([i * 1.845, j * 0.432 + 0.37, 0.122], [0.446, 0.462, 0.346], j % 2 ? green : spruce)
        g.rock(
          [i * (1.79 + 0.188 * Math.sin(j * 2.4)), j * 0.433 + 0.561, 0.393],
          [0.234, 0.23, 0.197],
          j % 3 ? rose : ruby,
        )
      }
  }
  if (flower) {
    g.rope(
      [
        [-1.987, 3.261, 0],
        [0, 4.24, 0],
        [1.987, 3.261, 0],
      ],
      0.218,
      green,
    )
    for (let n = -5; n <= 5; n++) {
      const p: V = [0.333 * n, 4.29 - 0.034 * n * n, 0.156]
      g.rock(p, [0.264, 0.26, 0.226], n % 2 ? ruby : rose)
      g.ball([p[0], p[1] + 0.072, p[2] + 0.156], [0.123, 0.116, 0.099], light)
    }
  }
}
function beam(g: Batch) {
  g.box([0, 0.183, 0], [4.935, 0.361, 0.443], teak)
  g.box([0, 0.326, 0], [5.15, 0.095, 0.47], gold)
  for (const i of both) g.box([i * 1.848, 0.163, 0], [0.226, 0.46, 0.485], bronze)
  ornament(g, 'fan', [0, 0.023, 0.274], 0.933)
}
function table(g: Batch, children = false, laid = true) {
  const h = children ? 0.591 : 1.04
  for (const x of both)
    for (const z of both) g.rod([x * 1.378, 0, z * 0.496], [x * 1.378, h, z * 0.496], 0.103, teak)
  g.box([0, h - 0.156, 0], [3.327, 0.304, 1.386], chalk)
  for (let j = -4; j <= 4; j++) g.rock([j * 0.36, h - 0.32, 0.665], [0.246, 0.18, 0.069], j % 2 ? silk : gold)
  for (const i of both) {
    ornament(g, 'plate', [i * 0.961, h + 0.071, 0.164], 0.628, [-Math.PI / 2, 0, 0])
    g.rod([i * 1.34, h, -0.396], [i * 1.34, h + 0.234, -0.396], 0.053, bronze)
    g.rod([i * 1.34, h + 0.17, -0.396], [i * 1.34, h + 0.384, -0.396], 0.055, gold, 0.17)
  }
  if (laid) ornament(g, 'grapes', [0, h, 0.12], children ? 1.38 : 0.869)
  if (children) {
    for (const x of [-0.887, 0.887]) ornament(g, 'little', [x, 0, -0.941], 0.874)
    for (const i of both) ornament(g, 'ribbon', [i * 1.551, 0.145, 0.669], 0.653)
  }
}
function dais(g: Batch, c: number) {
  for (let n = 0; n < 3; n++)
    g.box(
      [0, 0.122 + n * 0.238, -0.234 * n],
      [3.818 - 0.31 * n, 0.242, 2.346 - 0.366 * n],
      n === 1 ? gold : chalk,
    )
  g.box([0, 0.731, -0.46], [2.993, 0.041, 1.465], c)
}
function stand(g: Batch, bells = false) {
  dais(g, bells ? jade : silk)
  for (const i of both) {
    pillar(g, 1.421 * i, -0.723, 2.973, spruce)
    g.rock([i * 1.421, 3.091, -0.723], [0.177, 0.277, 0.167], gold)
  }
  if (bells) {
    g.rod([0, 2.933, -0.4], [0, 4.14, -0.4], 2.026, jade, 0.089, 8)
    g.rod([0, 2.815, -0.4], [0, 2.96, -0.4], 2.118, gold, 2.028, 8)
    g.rock([0, 4.175, -0.4], [0.188, 0.342, 0.185], light)
    for (const i of [-1, 0, 1]) {
      g.rod([i, 2.964, 0.489], [i, 2.54, 0.489], 0.043, bronze)
      ornament(g, 'bell', [i, 1.742, 0.489], 1.368)
    }
    return
  }
  for (let i = -3; i <= 3; i++) {
    const c = i % 2 ? chalk : ruby
    g.box([i * 0.501, 3.039, -0.376], [0.504, 0.163, 2.391], c, [0.283, 0, 0])
    g.rock([i * 0.501, 2.659, 0.716], [0.286, 0.26, 0.172], c)
  }
  for (const j of [0, 1]) g.box([0, 0.907 + j * 0.315, -0.241 - j * 0.614], [2.82, 0.31, 0.577], oak)
}
function wheel(g: Batch, x: number, y: number, z: number, r = 0.443) {
  loop(g, [x, y, z], r, 0.078, teak)
  g.rod([x, y, z - 0.088], [x, y, z + 0.145], 0.137, bronze)
  for (let n = 0; n < 6; n++)
    g.rod([x, y, z], [x + r * Math.cos(n * 1.047), y + r * Math.sin(n * 1.047), z], 0.052, oak)
}
function cart(g: Batch) {
  for (const i of both) {
    wheel(g, i * 0.72, 0.516, 0.675)
    wheel(g, i * 0.72, 0.516, -0.675)
    g.box([0, 0.89, i * 0.612], [2.412, 0.52, 0.159], teak)
    for (let n = -1; n <= 1; n++) g.box([n, 1, i * 0.716], [0.111, 0.69, 0.086], bronze)
  }
  g.box([0, 0.57, 0], [2.457, 0.216, 1.339], oak)
  for (let i = -1; i <= 1; i++) ornament(g, 'lunch', [i * 0.677, 0.797, 0], 0.968)
}
// A low timber dray. Large split ends, two lashings and a tall red yoke
// distinguish the load from the kitchen baskets and the silver tipper.
function dray(g: Batch) {
  for (const d of both) {
    wheel(g, -0.824, 0.427, d * 0.767, 0.397)
    wheel(g, 0.824, 0.427, d * 0.767, 0.397)
    g.box([0.284, 0.453, d * 0.583], [3.277, 0.219, 0.153], teak)
    g.box([1.779, 0.647, d * 0.583], [1.525, 0.123, 0.138], bronze, [0, 0, 0.216])
    for (const j of both) {
      g.box([j * 0.751, 0.931, d * 0.654], [0.137, 0.954, 0.147], ruby)
      g.box([j * 0.751, 1.332, d * 0.654], [0.158, 0.094, 0.155], gold)
    }
    g.box([d * 0.752, 0.543, 0], [0.26, 0.172, 1.379], oak)
  }
  g.box([2.366, 0.871, 0], [0.164, 0.14, 1.749], ruby)
  for (let n = 0; n < 3; n++)
    for (let i = 0; i < 3 - n; i++) {
      const z = (i - 1 + 0.5 * n) * 0.419,
        y = 0.821 + n * 0.363
      const a = 1.613 + n * 0.097 + i * 0.029
      g.rod([-a, y, z], [a, y, z], 0.212, (i + n) % 2 ? teak : bark, 0.207, 10)
      for (const d of both) {
        g.rod([a * d, y, z], [(a + 0.031) * d, y, z], 0.182, bread, 0.181, 10)
        g.rod([(a + 0.031) * d, y, z], [(a + 0.052) * d, y, z], 0.087, oak)
      }
    }
  for (const d of both)
    for (const j of both) g.rod([j * 0.746, 1.072, d * 0.666], [j * 0.746, 1.857, 0], 0.065, light)
}
// A two-wheeled tipper with a flared lip, twin shafts and rough ore. The
// flat, four-wheeled market cart has to read differently from the same bank.
function tipper(g: Batch) {
  for (const d of both) {
    wheel(g, -0.237, 0.69, d * 0.813, 0.621)
    g.box([1.414, 0.717, d * 0.495], [2.334, 0.115, 0.132], teak, [0, 0, 0.076])
    g.box([-0.093, 1.116, d * 0.575], [2.215, 0.858, 0.143], iron, [d * 0.305, 0, 0])
    g.box([-0.098, 1.49, d * 0.712], [2.399, 0.137, 0.136], gold)
    g.box([d * 0.979 - 0.085, 1.101, 0], [0.144, 0.861, 1.202], iron, [0, 0, -0.313 * d])
  }
  g.box([-0.134, 0.752, 0], [2.063, 0.276, 1.25], teak)
  for (let n = 0; n < 6; n++) {
    const x = ((n % 3) - 1) * 0.613
    g.rock([x - 0.093, 1.516, n < 3 ? -0.266 : 0.254], [0.483, 0.439, 0.411], n % 2 ? ice : pearl, [
      0.347,
      n,
      0.191,
    ])
  }
  g.rock([-0.26, 1.831, 0.083], [0.527, 0.466, 0.461], chalk, [0.107, 0.697, 0.261])
}
function silverStage(g: Batch) {
  for (let n = 0; n < 3; n++)
    g.rod(
      [0, n * 0.224, 0],
      [0, n * 0.224 + 0.227, 0],
      2.08 - 0.159 * n,
      n === 1 ? blue : ice,
      2.08 - 0.159 * n,
      12,
    )
  g.rod([0, 0.655, 0], [0, 0.739, 0], 1.731, pearl, 1.731, 12)
  for (let i = -3; i <= 3; i++) {
    const a = 0.443 * i,
      x = 1.998 * Math.sin(a),
      z = -1.944 * Math.cos(a)
    const h = 3.246 - 0.403 * Math.abs(i)
    g.rod([x, 0.241, z], [x, h, z], 0.139, blue, 0.109)
    g.rock([x, h, z], [0.453, 0.769, 0.217], i % 2 ? ice : pearl, [0, -a, -0.123 * i])
    g.rock([x, h, z + 0.145], [0.223, 0.456, 0.163], i % 2 ? blue : jade, [0, -a, -0.123 * i])
  }
  for (const d of both) {
    const x = d * 1.521
    g.rod([x, 0.685, 0.171], [x, 1.624, 0.171], 0.052, blue)
    g.rod([x, 1.653, 0.221], [x, 1.735, 0.639], 0.144, bronze, 0.354)
    g.rod([x, 1.724, 0.631], [x, 1.738, 0.65], 0.266, grape)
  }
}
function boxOffice(g: Batch, guarded = false) {
  // The bent striped awning and ticket hatch survive the rebuild.
  g.box([0, 0.308, 0], [3.364, 0.61, 1.994], oak)
  g.box([0, 0.648, 0.795], [3.624, 0.137, 0.784], gold)
  for (let i = -3; i <= 3; i++) {
    g.box(
      [i * 0.457 + 0.171, 0.968 + 0.096 * i, 0.617],
      [0.494, 0.14, 1.763],
      i % 2 ? chalk : ruby,
      [0.513, 0, 0.224],
    )
  }
  if (!guarded) {
    g.rod([-1.392, 0.297, -0.417], [-1.972, 1.879, -0.215], 0.087, teak)
    g.box([0.24, 0.561, -0.753], [3.639, 0.222, 0.329], spruce, [0, -0.387, -0.282])
    for (let i = 0; i < 7; i++)
      g.box(
        [i * 0.387 - 1.189, 0.089, 1.724 + Math.sin(4 * i) * 0.305],
        [0.319, 0.058, 0.174],
        i % 2 ? light : pearl,
        [0, i * 1.827, 0],
      )
    return
  }
  for (const d of both)
    for (const side of both)
      g.rod([d * 1.158, 0, side * 0.719 - 0.522], [d * 1.158, 2.64, side * 0.719 - 0.522], 0.152, teak)
  g.box([0, 2.412, -0.497], [2.916, 0.318, 1.882], blue)
  for (const d of both) {
    g.box([0, 2.976, d * 0.893 - 0.495], [2.862, 0.231, 0.149], bronze)
    for (const i of [-1, 0, 1]) {
      g.rod([i * 1.183, 2.558, d * 0.894 - 0.498], [i * 1.183, 3.319, d * 0.894 - 0.498], 0.082, spruce)
      g.rock([i * 1.183, 3.368, d * 0.894 - 0.498], [0.142, 0.346, 0.136], ice)
    }
  }
  g.rod([-0.854, 2.504, -0.85], [-0.854, 4.676, -0.85], 0.049, teak)
  g.box([-0.085, 4.206, -0.846], [1.551, 0.753, 0.062], ruby)
  g.rock([-0.084, 4.183, -0.816], [0.246, 0.301, 0.073], gold)
}
function fountain(g: Batch, wine = false) {
  const water = wine ? rose : mint
  if (wine) {
    g.rod([0, 0, 0], [0, 0.32, 0], 1.124, chalk, 0.814, 12)
    g.rod([0, 0.31, 0], [0, 1.352, 0], 0.294, bronze, 0.194)
    g.rod([0, 1.227, 0], [0, 1.9, 0], 0.368, gold, 1.264, 14)
    g.rod([0, 1.891, 0], [0, 1.946, 0], 1.243, water, 1.196, 14)
    for (const i of both) loop(g, [i * 1.101, 1.491, 0], 0.457, 0.114, gold)
    ornament(g, 'grapes', [0, 1.922, 0], 1.81)
    return
  }
  g.rod([0, 0, 0], [0, 0.49, 0], 1.382, chalk, 1.485, 12)
  loop(g, [0, 0.481, 0], 1.44, 0.106, gold, true)
  g.rod([0, 0.492, 0], [0, 0.513, 0], 1.397, water, 1.373, 16)
  g.rod([0, 0.5, 0], [0, 2, 0], 0.345, bronze, 0.194)
  for (const h of [1.32, 2.088]) {
    const r = h < 2 ? 0.892 : 0.409
    g.rod([0, h - 0.313, 0], [0, h, 0], 0.211, chalk, r, 14)
    loop(g, [0, h, 0], r, 0.046, gold, true)
    for (const i of both) {
      g.rope(
        [
          [i * r, h, 0],
          [i * r * 1.22, h - 0.143, 0],
          [i * r * 1.311, h - (h < 2 ? 0.82 : 0.768), 0],
        ],
        0.069,
        water,
      )
    }
  }
  g.rock([0, 2.33, 0], [0.181, 0.372, 0.184], ice)
}
function cage(g: Batch, kind: 'ordinary' | 'open' | 'reply' | 'spare' = 'ordinary') {
  for (const y of [0.123, 1.957]) {
    g.rod([0, y - 0.123, 0], [0, y + 0.105, 0], 0.954, bronze, 0.989, 12)
    loop(g, [0, y, 0], 0.957, 0.063, light, true)
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      x = 0.884 * Math.sin(a),
      z = 0.884 * Math.cos(a)
    if (kind !== 'open' || z < 0.6) g.rod([x, 0.189, z], [x, 1.919, z], 0.042, kind === 'spare' ? teak : gold)
    g.rod([x, 1.94, z], [0, 2.737, 0], 0.047, gold)
  }
  loop(g, [0, 2.888, 0], 0.178, 0.052, bronze)
  g.rod([-0.815, 0.892, 0], [0.815, 0.892, 0], 0.063, teak)
  if (kind !== 'open') ornament(g, 'pigeon', [0, 0.932, 0], 1.127)
  if (kind === 'ordinary') ornament(g, 'seal', [0, 0.441, 0.921], 1.612)
  if (kind === 'spare') {
    // Closed timber shutters. The right cage has a crown over the seal.
    for (const i of both) g.rod([i * 0.668, 0.326, 0.871], [-i * 0.67, 1.832, 0.872], 0.081, teak)
  } else if (kind === 'reply') {
    for (const i of both) g.box([i * 0.218, 0.397, 1.061], [0.156, 0.748, 0.056], ruby, [0, 0, i * 0.307])
    ornament(g, 'seal', [0, 0.245, 1.119], 3.683, [-0.318, 0, 0])
    ornament(g, 'crown', [0, 2.652, 0], 1.226)
  } else if (kind === 'open') {
    for (const i of both) g.rod([i * 0.63, 0.252, 0.71], [i * 0.63, 1.863, 0.71], 0.076, teak)
  }
}
function mast(g: Batch) {
  g.rod([0, 0, 0], [0, 0.508, 0], 0.761, teak, 0.49)
  g.rod([0, 0.484, 0], [0, 4.217, 0], 0.134, teak, 0.074)
  for (const i of both) {
    g.rod([1.489 * i, 0.09, 0], [0.021 * i, 2.411, 0], 0.045, bread)
    g.rod([1.492 * i, 0.016, 0], [1.492 * i, 0.38, 0], 0.088, teak)
  }
  for (const h of [2.26, 3.825]) g.box([0, h, 0], [2.074, 0.12, 0.124], bronze)
  g.rock([0, 4.219, 0], [0.145, 0.257, 0.145], gold)
}
function tower(g: Batch) {
  g.rod([0, 0, 0], [0, 3.115, 0], 1.16, blue, 0.864, 8)
  for (const y of [0.154, 2.812, 3.24])
    g.rod([0, y, 0], [0, y + 0.222, 0], y < 1 ? 1.31 : 1.168, bronze, 1.244)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      x = Math.sin(a),
      z = Math.cos(a)
    if (i % 2 === 0) g.box([x * 0.919, 1.878, z * 0.919], [0.17, 0.73, 0.147], light, [0, a, 0])
    g.box([x * 1.032, 3.705, z * 1.032], [0.464, 0.534, 0.369], chalk, [0, a, 0])
  }
  ornament(g, 'fire', [0, 3.26, 0], 1.157)
}
function mill(g: Batch) {
  g.rod([0, 0, 0], [0, 2.78, 0], 1.262, chalk, 0.787, 8)
  g.rod([0, 2.746, 0], [0, 3.846, 0], 1.14, ruby, 0.083)
  for (let n = 0; n < 4; n++) {
    const a = (n * Math.PI) / 2 + 0.577,
      x = Math.sin(a),
      y = Math.cos(a)
    g.rod([0, 2.18, 1.263], [x * 2.081, 2.18 + y * 2.081, 1.263], 0.084, teak)
    g.box([x * 1.42 + 0.198 * y, 2.18 + y * 1.42 - 0.198 * x, 1.249], [0.365, 1.267, 0.056], bread, [
      0,
      0,
      -a,
    ])
  }
  g.rod([0, 2.18, 0.651], [0, 2.18, 1.425], 0.188, bronze)
}
function grove(g: Batch) {
  g.rod([0, 0, 0], [0, 2.29, 0], 0.316, teak, 0.126)
  for (let n = 0; n < 5; n++) {
    const a = n * Math.PI * 0.4,
      x = Math.sin(a),
      z = Math.cos(a),
      y = 2.3 + 0.573 * Math.sin(a * 2)
    g.rod([0, 1.12, 0], [x * 0.872, y, z * 0.872], 0.15, bark, 0.089)
    g.rock([x * 0.782, y, z * 0.782], [0.938, 0.855, 0.816], n % 2 ? green : spruce)
    for (const i of both)
      g.ball([x * 1.417 + i * 0.155, y - 0.377, z * 1.4], [0.169, 0.21, 0.169], i > 0 ? flame : ruby)
  }
  g.rock([0, 2.937, 0], [1.172, 0.918, 0.988], green)
}
function privet(g: Batch) {
  for (const i of [-2, -1, 0, 1, 2]) {
    const x = i * 0.724
    g.rod([x, 0, 0], [x, 1.19, 0], 0.106, teak, 0.077)
    g.rock([x, 0.794, 0], [0.659, 0.669, 0.531], i % 2 ? jade : spruce)
    g.rock([x, 1.148, 0], [0.618, 0.529, 0.517], i % 2 ? green : jade)
    for (const z of both) {
      g.ball([x - 0.207, 1.166, z * 0.434], [0.124, 0.137, 0.1], pearl)
      g.ball([x + 0.124, 0.965, z * 0.415], [0.148, 0.116, 0.147], ruby)
    }
  }
}
function lookingGlass(g: Batch) {
  for (const i of both) {
    g.box([i * 0.723, 0.158, 0], [0.227, 0.315, 0.811], oak)
    pillar(g, i * 0.725, 0, 2.428, bronze, 0.09)
    g.ball([i * 0.725, 2.437, 0], [0.144, 0.187, 0.144], gold)
  }
  g.box([0, 1.452, 0], [1.339, 2.275, 0.192], gold)
  g.rock([0, 2.578, 0], [0.655, 0.36, 0.158], gold)
  g.rock([0, 2.669, 0.108], [0.177, 0.179, 0.077], mint)
  g.box([0, 1.451, 0.111], [1.192, 2.144, 0.069], ice)
  g.box([0, 1.451, -0.109], [1.192, 2.144, 0.069], grape)
  g.rock([0, 1.436, -0.139], [0.416, 0.635, 0.066], gold)
  for (const y of [1.608, 1.804]) g.box([0, y, 0.147], [1.15, 0.048, 0.025], pearl, [0, 0, 0.628])
}
function tollBoard(g: Batch) {
  g.box([0, 0.086, 0], [0.582, 0.181, 0.614], oak)
  g.rod([0, 0.141, 0], [0, 2.084, 0], 0.104, teak, 0.087)
  g.ball([0, 2.066, 0], [0.145, 0.147, 0.145], gold)
  for (const side of both) {
    const y = 1.264 + side * 0.289
    g.box([-0.144 * side, y, 0], [1.935, 0.489, 0.144], side < 0 ? spruce : grape)
    for (const z of both) {
      g.box([-0.071 * side, y, z * 0.091], [1.642, 0.065, 0.037], gold)
      for (const i of both)
        g.box([0.681 * side, y + 0.091 * i, z * 0.096], [0.308, 0.061, 0.041], light, [
          0,
          0,
          -0.669 * i * side,
        ])
    }
  }
}
function door(g: Batch) {
  for (const j of [0, 1])
    g.box([0, 1.467, -j * 0.105], [3.192 + j * 0.35, 2.964 + j * 0.184, 0.343], j ? gold : grape)
  for (const i of both) {
    pillar(g, 1.713 * i, 0.158, 3.26, blue, 0.192)
    g.box([i * 0.733, 1.476, 0.216], [1.342, 2.75, 0.132], silk)
    for (const y of [0.32, 2.65]) g.box([i * 0.736, y, 0.301], [1.268, 0.111, 0.075], gold)
    g.rock([i * 0.815, 1.535, 0.355], [0.366, 0.652, 0.153], i > 0 ? mint : ice)
    loop(g, [i * 0.228, 1.247, 0.384], 0.109, 0.04, bronze)
  }
  g.box([0, 3.138, 0], [4.163, 0.353, 0.564], bronze)
  for (const n of [-2, -1, 0, 1, 2])
    g.rock([n * 0.688, 3.361, 0], [0.242, 0.736 - 0.187 * Math.abs(n), 0.278], n ? light : mint)
}
function oven(g: Batch) {
  g.box([0, 0.508, 0], [2.744, 1.016, 1.998], oak)
  g.ball([0, 0.994, 0], [1.397, 1.33, 1.122], teak)
  g.box([0.635, 2.053, -0.214], [0.646, 1.412, 0.737], bark)
  g.box([0.635, 2.698, -0.214], [0.871, 0.226, 0.854], bronze)
  g.ball([0, 0.894, 0.934], [0.762, 0.796, 0.291], iron)
  g.box([0, 0.452, 1.062], [2.163, 0.262, 0.739], bread)
  ornament(g, 'fire', [0, 0.662, 1.239], 0.613)
}
function carpet(g: Batch) {
  for (let i = 0; i < 3; i++)
    g.box(
      [0, 0.057 + 0.029 * i, 0],
      [2.587 - 0.29 * i, 0.038, 3.8 - 0.29 * i],
      i === 1 ? light : i ? grape : silk,
    )
  for (const i of both) {
    for (let n = -5; n <= 5; n++) g.box([n * 0.213, 0.067, i * 2.013], [0.109, 0.064, 0.305], gold)
    g.box([0, 0.144, i * 0.982], [0.671, 0.044, 0.671], gold, [0, 0.785, 0])
    g.box([0, 0.162, i * 0.982], [0.47, 0.055, 0.47], rose, [0, 0.785, 0])
  }
  g.rock([0, 0.204, 0], [0.589, 0.185, 0.516], mint)
}
function stairs(g: Batch) {
  for (let i = 0; i < 6; i++) {
    const h = (i + 1) * 0.321,
      z = 1.5 - i * 0.608
    g.box([0, h * 0.5, z], [3.385, h, 0.617], chalk)
    g.box([0, h + 0.016, z], [1.76, 0.04, 0.624], ruby)
    for (const s of both) g.box([s * 0.943, h + 0.019, z], [0.107, 0.046, 0.621], gold)
  }
  for (const s of both) pillar(g, s * 1.541, -1.553, 3.235, blue, 0.188)
}
function bars(g: Batch) {
  for (const i of both) pillar(g, i * 1.52, 0, 2.62, iron)
  for (let n = -4; n <= 4; n++) g.rod([n * 0.327, 0, 0], [n * 0.327, 2.662, 0], 0.065, iron)
  for (const y of [0.137, 2.482]) g.box([0, y, 0], [3.32, 0.186, 0.185], teak)
  g.box([0, 1.116, 0], [0.419, 0.533, 0.226], gold)
  g.ball([0, 1.176, 0.126], [0.106, 0.102, 0.056], bark)
}
function barrier(g: Batch) {
  for (let n = -2; n <= 2; n++) {
    g.rod([n * 0.725 - 0.334, 0, 0], [n * 0.725 + 0.334, 1.355, 0], 0.148, n % 2 ? teak : oak, 0.038)
    g.rod([n * 0.725 + 0.334, 0, 0.191], [n * 0.725 - 0.334, 1.355, 0.191], 0.148, oak, 0.038)
  }
  g.rod([-1.951, 0.653, 0.306], [1.951, 0.653, 0.306], 0.127, bark)
}
function chute(g: Batch) {
  g.box([0.146, 1.327, -0.54], [1.639, 2.654, 1.218], blue)
  g.box([0.156, 1.877, 0.074], [1.24, 1.102, 0.053], plum)
  g.box([0, 0.774, 1.13], [1.416, 0.184, 2.405], jade, [0.58, -0.111, 0])
  for (const i of both) g.box([i * 0.704, 0.865, 1.126], [0.137, 0.403, 2.43], gold, [0.58, -0.111, 0])
  for (let i = -1; i <= 1; i++) g.ball([i * 0.532, 0.185, 2.146], [0.53, 0.39, 0.501], i ? pearl : ice)
}
function barrel(g: Batch) {
  g.rod([0, 0.04, 0], [0, 0.957, 0], 0.518, oak, 0.526, 12)
  for (const y of [0.189, 0.786]) loop(g, [0, y, 0], 0.52, 0.053, iron, true)
}
function dryPool(g: Batch) {
  // The same loving cup as the toast, drained down to its brass waste.
  g.rod([0, 0, 0], [0, 0.19, 0], 1.48, chalk, 1.56, 16)
  loop(g, [0, 0.264, 0], 1.435, 0.134, bronze, true)
  for (const i of both) loop(g, [i * 1.443, 0.45, 0], 0.394, 0.115, gold)
  g.rod([0, 0.19, 0], [0, 0.211, 0], 0.573, iron)
  for (let i = -2; i <= 2; i++)
    g.box([i * 0.176, 0.218, 0], [0.081, 0.042, 1.081 - Math.abs(i) * 0.108], gold)
  ornament(g, 'grapes', [-0.859, 0.212, -0.417], 0.975)
  for (let i = 0; i < 7; i++)
    g.ball([Math.cos(i * 0.197), 0.224, Math.sin(i * 0.197)], [0.221, 0.037, 0.097], ruby)
}
function shoal(g: Batch) {
  for (let i = -3; i <= 3; i++) {
    const level = Math.abs(i) === 3 ? 0.348 : 0
    for (let j = -2; j <= 2; j++) {
      const z = j * 0.997 + (i % 2 ? 0.094 : -0.116)
      g.rock(
        [i * 0.925 + 0.063 * j, level, z],
        [0.494, 0.148 + level * 0.75, 0.482],
        (i + j) % 3 ? 0x91857b : 0xbcaa8d,
        [0.017, i * 0.531, 0.013],
      )
    }
    if (level)
      for (const side of both) {
        g.rod([i * 1.036, 0, side * 2.568], [i * 1.036, 1.235, side * 2.568], 0.139, teak)
        g.rock([i * 1.036, 1.291, side * 2.568], [0.153, 0.263, 0.152], gold)
      }
  }
}
function culvert(g: Batch) {
  for (const z of both) {
    g.box([0, 0.071, z * 2.441], [7.811, 0.247, 0.598], bronze)
    for (let i = -4; i <= 4; i++) {
      g.box([i * 0.877, 0.242, z * 2.441], [0.839, 0.219, 0.61], i ? chalk : gold)
      if (z > 0 && Math.abs(i) !== 4)
        g.rod([i * 0.877, 0.077, z * 2.314], [i * 0.877, 0.077, -z * 2.314], 0.118, teak)
    }
    for (const x of both) {
      g.box([x * 3.385, 0.45, z * 2.453], [0.836, 0.908, 0.736], chalk)
      g.rod([x * 3.385, 0.862, z * 2.453], [x * 3.385, 1.203, z * 2.453], 0.47, gold, 0.091, 4)
    }
  }
  for (let i = -7; i <= 7; i++) g.box([0, 0.037, i * 0.293], [7.82, 0.124, 0.206], i % 2 ? iron : blue)
}
function boom(g: Batch) {
  for (let n = -2; n <= 2; n++) {
    const z = n * 0.78
    g.rod([-0.754, 0.228, z], [0.754, 0.228, z], 0.278, teak, 0.279)
    for (const side of both) {
      g.rod([side * 0.741, 0.228, z], [side * 0.787, 0.228, z], 0.224, bread)
      g.rod([side * 0.48, 0.227, z], [side * -0.42, 1.45, z], 0.184, oak, 0.089)
    }
  }
  for (const side of both) g.rod([side * 0.322, 0.747, -2.206], [side * 0.322, 0.747, 2.206], 0.104, gold)
  for (let i = -1; i <= 1; i++) ornament(g, 'shield', [-0.474, 0.331, i * 1.281], 0.856, [0, -1.571, 0])
}
function pavilion(g: Batch) {
  // Long silver pontoons and an open silk fan distinguish the judges' box
  // from the red canvas seating on land. Keep sightlines to all three heads.
  for (const d of both) {
    g.rod([d * 1.514, 0.108, -1.533], [d * 1.514, 0.108, 1.467], 0.31, blue)
    g.rock([d * 1.514, 0.256, 1.529], [0.299, 0.231, 0.674], gold, [-0.392, 0, 0])
    g.rod([d * 1.842, 0.34, -1.132], [d * 1.842, 2.426, -1.132], 0.063, gold)
    g.ball([d * 1.842, 2.553, -1.132], [0.137, 0.196, 0.137], pearl)
  }
  g.box([0, 0.406, 0], [4.035, 0.148, 3.073], gold)
  g.box([0, 0.5, 0], [3.989, 0.07, 3.039], silk)
  g.box([0, 0.392, 1.551], [3.912, 0.338, 0.055], blue)
  for (let n = -5; n <= 5; n++) {
    const angle = n * 0.136
    g.box(
      [1.414 * Math.sin(angle), 0.526 + 1.414 * Math.cos(angle), -1.196 + 0.007 * n],
      [0.339, 2.851, 0.083],
      n % 2 ? jade : ice,
      [0, 0, -angle],
    )
    g.ball([2.813 * Math.sin(angle), 0.526 + 2.813 * Math.cos(angle), -1.184], [0.216, 0.209, 0.086], light)
    g.rock([n * 0.34, 0.401, 1.623], [0.102, 0.138, 0.067], pearl)
  }
}
function champagne(g: Batch) {
  g.rod([0, 0.01, 0], [0, 0.832, 0], 0.363, ice, 0.524, 12)
  g.rod([0, 0.837, 0], [0, 0.852, 0], 0.509, blue)
  loop(g, [0, 0.859, 0], 0.518, 0.043, pearl, true)
  for (const d of both) loop(g, [d * 0.449, 0.537, 0], 0.155, 0.037, gold)
  for (let i = 0; i < 7; i++)
    g.box(
      [0.34 * Math.cos(i * 0.891), 0.908, 0.33 * Math.sin(i * 0.891)],
      [0.181, 0.237, 0.211],
      i % 2 ? pearl : ice,
      [0.543, i * 0.311, 0.237],
    )
  g.rod([-0.073, 0.785, 0], [0.136, 1.283, 0], 0.175, spruce, 0.154)
  g.rod([0.128, 1.261, 0], [0.324, 1.715, 0], 0.168, gold, 0.061)
  g.rod([0.303, 1.683, 0], [0.342, 1.762, 0], 0.098, light)
}
function gallery(g: Batch) {
  // The missing front wall leaves room for the formation and hold ring.
  g.box([0, -0.041, 0], [7.19, 0.12, 6.14], light)
  for (let i = -3; i <= 3; i++)
    for (let j = -2; j <= 2; j++) {
      const main = i === 0 || Math.abs(i) === 1
      g.box(
        [i * 1.013, 0.022, j * 1.192],
        [0.994, 0.041, 1.173],
        main ? (j % 2 ? plum : silk) : (i + j) % 2 ? chalk : bread,
      )
      if (main)
        g.box([i * 1.013, 0.046, j * 1.192], [0.217, 0.024, 0.218], j % 2 ? gold : rose, [0, 0.785, 0])
    }
  for (const side of both) {
    g.box([side * 1.531, 0.061, 0], [0.096, 0.06, 5.975], gold)
    for (const z of [-2.912, -0.559, 1.79]) {
      const x = side * 3.47
      pillar(g, x, z, 2.669, pearl, 0.204)
      g.box([x, 2.712, z], [0.714, 0.228, 0.715], gold)
      g.rock([x, 2.99, z], [0.568, 0.608, 0.575], ruby)
      g.ball([x, 3.319, z], [0.152, 0.19, 0.152], gold)
    }
    g.box([side * 3.47, 2.571, -0.539], [0.449, 0.236, 4.963], grape)
    for (let i = 0; i < 5; i++) {
      const t = side * (1.305 + 0.452 * i)
      g.box([t, 1.337, -3.104], [0.488, 2.639, 0.137], i % 2 ? silk : plum)
      g.rock([t, 2.461, -2.974], [0.434, 0.727, 0.218], gold)
    }
    g.rod([side * 3.382, 2.754, -3.053], [0, 3.341, -3.053], 0.158, gold)
  }
}
function shelter(g: Batch) {
  for (const i of both) {
    for (const z of both) pillar(g, i * 1.81, z * 0.976, 2.187, oak, 0.127)
    g.box([i * 1.812, 1.439, 0], [0.122, 1.518, 1.984], teak)
    for (let n = -2; n <= 2; n++) {
      const col = (n + 2) % 2 ? spruce : jade
      g.box([i * 0.985, 2.545, n * 0.578], [2.217, 0.104, 0.577], col, [0, 0, -0.316 * i])
      g.rock([i * 2.013, 2.073, n * 0.578], [0.121, 0.556, 0.541], n % 2 ? gold : mint)
    }
    g.rod([0, 2.883, i * 1.538], [0, 3.22, i * 1.538], 0.102, gold, 0.013)
    g.box([i * 1.051, 0.144, 0], [0.389, 0.253, 3.398], oak)
  }
  g.box([0, 2.934, 0], [0.161, 0.154, 3.208], gold)
}
// The brass pigeonholes, sloping blue roof and double-sided mail sign
// separate the office from the food pavilion and the open-sided shelter.
function postOffice(g: Batch) {
  g.box([0, 0.11, 0], [5.334, 0.212, 3.126], iron)
  g.box([0, 1.389, -0.442], [4.592, 2.528, 1.927], chalk)
  g.box([0, 1.477, 0.571], [4.362, 1.721, 0.184], teak)
  for (let n = -3; n <= 3; n++) {
    const x = n * 0.571
    for (let i = 0; i < 3; i++) {
      const y = 1.241 + i * 0.423
      g.box([x, y, 0.688], [0.538, 0.387, 0.163], bronze)
      g.box([x, y, 0.771], [0.446, 0.219, 0.082], bark)
      if ((n + i) % 3 !== 0) g.box([x, y - 0.049, 0.824], [0.374, 0.103, 0.324], light, [0.09, n * 0.023, 0])
    }
  }
  g.box([0, 0.541, 0.887], [4.813, 0.89, 0.543], jade)
  g.box([0, 0.963, 0.887], [4.871, 0.128, 0.774], gold)
  for (const i of both) {
    for (const z of both) pillar(g, i * 2.355, z * 1.126, 2.611, ruby)
    for (let n = -2; n <= 2; n++) {
      g.box([n * 1.095, 2.969, 0.882 * i], [1.086, 0.134, 2.126], n % 2 ? blue : spruce, [0.453 * i, 0, 0])
    }
    g.box([0, 2.534, i * 1.811], [5.541, 0.132, 0.116], gold)
    g.rod([i * 2.5, 2.623, 1.872], [i * 2.5, 3.477, 0], 0.074, bronze)
    g.box([i * 1.849, 1.475, -1.421], [0.49, 2.16, 0.13], spruce)
    for (let n = 0; n < 3; n++) {
      g.rod(
        [i * 0.683, 3.763 + n * 0.147, 0],
        [i * (1.281 + n * 0.207), 3.857 + n * 0.227, 0],
        0.127,
        gold,
        0.043,
        7,
      )
    }
    ornament(g, 'letter', [0, 3.358, i * 0.11], 1.636, [0, i === 1 ? 0 : Math.PI, 0])
  }
  g.box([0, 3.409, 0], [5.712, 0.207, 0.206], gold)
  g.box([0, 1.134, -1.501], [1.305, 1.977, 0.115], bark)
  g.box([0, 1.54, -1.594], [0.981, 0.106, 0.124], gold)
}
function stoneDesk(g: Batch) {
  for (const i of both) {
    g.box([i * 1.566, 0.472, 0], [0.47, 0.948, 1.112], iron)
    g.box([i * 1.566, 0.124, 0], [0.722, 0.242, 1.339], ice)
    g.box([i * 1.566, 0.718, 0], [0.508, 0.071, 1.141], gold)
  }
  g.box([0, 0.932, 0], [4.433, 0.219, 1.548], ice)
  g.box([0, 1.051, 0], [4.276, 0.042, 1.396], blue)
  for (let i = 0; i < 3; i++)
    ornament(g, 'letter', [-1.402, 1.132 + i * 0.062, 0.293], 0.811, [-Math.PI / 2, 0.224 * i, 0])
  // A fan of goose quills, high enough to clear the back edge at playing zoom.
  g.rod([1.649, 1.081, -0.161], [1.649, 1.46, -0.161], 0.235, bronze, 0.168)
  for (const i of [-1, 0, 1]) {
    const x = 1.665 + i * 0.484
    const h = 2.708 - (i === 0 ? 0 : 0.338)
    const z = -0.292 + i * 0.388
    g.rod([1.649, 1.354, -0.161], [x, h, z], 0.024, gold)
    g.ball([x - 0.09 * i, h - 0.134, z - 0.073 * i], [0.12, 0.448, 0.072], i ? light : pearl, [
      i * 0.352,
      0,
      -i * 0.413,
    ])
  }
}
// Working fittings for the two river deeds. Keep the court's actual building
// underneath, including its material, construction, capture and damage states.
export const fittings = {
  mine: { kind: 'windlass', x: 1.997, z: 0.452, facing: 0.329 },
  outpost: { kind: 'beacon', x: 2.058, z: -0.237, facing: 0 },
} as const
function windlass(g: Batch) {
  for (const i of both) {
    g.box([0.03, 0.14, 0.217 * i], [1.764, 0.294, 0.211], bark)
    for (const j of both) g.rod([i * 0.746, 0, j * 0.229], [0, 2.184, j * 0.229], 0.115, oak, 0.085, 6)
    g.box([0, 1.125, i * 0.235], [1.105, 0.144, 0.152], teak)
  }
  g.rod([0, 2.103, -0.496], [0, 2.103, 0.738], 0.131, iron)
  loop(g, [0, 2.103, 0.404], 0.744, 0.102, bronze)
  loop(g, [0, 2.103, 0.476], 0.724, 0.046, light)
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4
    g.rod([0, 2.103, 0.405], [0.717 * Math.cos(a), 2.103 + 0.717 * Math.sin(a), 0.405], 0.042, gold)
  }
  g.rod([0, 2.103, 0.513], [0, 2.103, 0.626], 0.217, iron)
  g.rod([0.752, 2.146, 0.406], [0.752, 1.112, 0.406], 0.037, light)
  for (const i of both) g.rod([0.752, 1.126, 0.406], [0.752 + i * 0.281, 0.792, 0.406], 0.028, gold)
  g.rod([0.752, 0.271, 0.405], [0.752, 0.791, 0.405], 0.236, teak, 0.353, 8)
  loop(g, [0.752, 0.791, 0.405], 0.353, 0.042, iron, true)
  for (let i = 0; i < 5; i++)
    g.rock(
      [0.741 + 0.135 * Math.cos(i * 3.13), 0.821, 0.37 + 0.096 * Math.sin(i * 2.31)],
      [0.188, 0.109 + i * 0.043, 0.167],
      i % 2 ? ice : pearl,
    )
}
function beacon(g: Batch) {
  for (const i of both) {
    for (const j of both) {
      g.rod([i * 0.606, 0, j * 0.606], [i * 0.456, 2.633, j * 0.456], 0.127, teak, 0.105, 6)
      g.rod([i * 0.566, 0.321, j * 0.567], [-i * 0.457, 2.14, j * 0.457], 0.075, oak)
      g.box([i * 0.621, 2.767, j * 0.621], [0.294, 0.611, 0.294], iron)
      g.box([i * 0.621, 3.094, j * 0.621], [0.333, 0.093, 0.333], gold)
    }
    g.rod([i * 0.229, 0, 1.27], [i * 0.229, 2.35, 0.684], 0.047, oak)
  }
  for (let j = 0; j < 8; j++)
    g.rod(
      [-0.235, 0.26 * (j + 1), 1.201 - j * 0.066],
      [0.235, 0.26 * (j + 1), 1.201 - j * 0.066],
      0.036,
      bread,
    )
  g.box([0, 2.287, 0], [1.674, 0.198, 1.674], teak)
  g.box([0, 2.544, 0], [1.446, 0.363, 1.446], bronze)
  g.rod([0, 2.718, 0], [0, 3.116, 0], 0.251, iron, 0.486, 8)
  loop(g, [0, 3.122, 0], 0.482, 0.049, gold, true)
  g.rock([0, 3.447, 0], [0.707, 1.184, 0.525], flame, [0.245, 0, -0.146])
  g.rock([0.156, 3.476, 0.137], [0.402, 0.969, 0.327], gold, [-0.32, 0.175, 0.344])
}
// The shore pieces pivot towards the ship. A wide blue carriage, open
// bronze muzzle, trunnions and low wheels keep the barrel legible above.
export const shoreMuzzle: V = [0, 1.591, 1.833]
function shoreGun(g: Batch) {
  g.box([0, 0.453, 0], [1.28, 0.305, 1.843], teak)
  for (const d of both) {
    for (const z of [-0.697, 0.632]) {
      const centre: V = [d * 0.68, 0.346, z]
      g.rod(centre, [d * 0.867, 0.346, z], 0.346, iron, 0.346, 10)
      g.rod([d * 0.87, 0.346, z], [d * 0.936, 0.346, z], 0.242, oak, 0.242, 10)
      g.rod([d * 0.94, 0.346, z], [d * 0.99, 0.346, z], 0.079, light)
    }
    g.box([d * 0.498, 0.735, 0], [0.236, 0.678, 1.743], blue, [-0.193, 0, 0])
    g.box([d * 0.506, 0.991, 0], [0.239, 0.126, 1.82], gold, [-0.193, 0, 0])
  }
  g.rod([-0.815, 1.096, 0], [0.815, 1.096, 0], 0.213, bronze, 0.213, 10)
  g.ball([0, 0.963, -0.625], [0.484, 0.46, 0.484], iron)
  g.rod([0, 0.98, -0.621], [0, 1.543, 1.617], 0.438, iron, 0.292, 12)
  g.rod([0, 1.496, 1.454], [0, 1.567, 1.741], 0.37, gold, 0.454, 12)
  g.rod([0, 1.569, 1.746], shoreMuzzle, 0.279, 0x15152b, 0.286, 12)
  for (const z of [-0.621, 0.042, 0.97]) {
    const r = 0.427 - 0.064 * z
    g.rod([0, 1.137 + 0.25 * z, z], [0, 1.171 + 0.25 * z, z + 0.114], r, bronze, r, 12)
  }
  g.rod([0, 1.302, -0.663], [0, 1.56, -0.938], 0.046, bread)
  g.ball([0, 1.56, -0.938], [0.097, 0.097, 0.097], flame)
}
function stables(g: Batch) {
  // Open stalls below a steep split ridge, with hay, tack and gilded
  // horseshoes on the two ends facing each side of the court.
  for (const i of both) {
    for (const z of both) {
      g.box([2.037 * i, 1.083, z * 1.164], [0.195, 2.214, 0.196], teak)
      for (const h of [0.319, 0.624, 1.211]) g.box([2.034 * i, h, 0], [0.179, 0.178, 2.355], oak)
    }
    g.box([i * 1.021, 2.706, 0], [2.929, 0.198, 3.456], ruby, [0, 0, -0.52 * i])
    g.box([i * 2.293, 2.022, 0], [0.095, 0.252, 3.598], gold)
    for (const j of [-2, -1, 0, 1, 2])
      g.box([i * 1.037, 2.817, j * 0.702], [2.674, 0.097, 0.093], rose, [0, 0, -0.52 * i])
    g.box([0, 2.127, i * 1.237], [4.342, 0.244, 0.234], teak)
    g.box([0, 2.299, 1.716 * i], [1.562, 1.405, 0.153], spruce, [0, 0, Math.PI / 4])
    g.box([0, 2.299, 1.801 * i], [1.376, 1.218, 0.069], blue, [0, 0, Math.PI / 4])
    for (let n = 0; n < 10; n++) {
      const a = (n - 5) * 0.436,
        f = a + 0.436
      g.rod(
        [0.467 * Math.sin(a), 2.441 - 0.512 * Math.cos(a), 1.88 * i],
        [0.467 * Math.sin(f), 2.441 - 0.512 * Math.cos(f), 1.88 * i],
        0.102,
        light,
        0.102,
      )
    }
    for (const side of both) g.ball([0.368 * side, 2.741, i * 1.878], [0.161, 0.098, 0.106], gold)
    for (const j of [-1, 0, 1]) {
      g.box([1.37 * i, 0.284, j * 0.571], [0.773, 0.567, 0.561], j ? bread : gold)
      g.box([1.37 * i, 0.289, j * 0.571], [0.787, 0.596, 0.08], bronze)
    }
  }
  g.rod([0, 3.421, -1.873], [0, 3.421, 1.873], 0.126, gold)
}
function capstan(g: Batch) {
  g.rod([0, 0, 0], [0, 0.219, 0], 0.811, iron, 0.766, 10)
  g.rod([0, 0.193, 0], [0, 1.262, 0], 0.487, teak, 0.369)
  for (let n = 0; n < 5; n++) loop(g, [0, 0.396 + n * 0.127, 0], 0.481, 0.071, bread, true)
  g.rod([0, 1.019, 0], [0, 1.288, 0], 0.579, ruby, 0.579, 10)
  for (let n = 0; n < 6; n++) {
    const a = (n * Math.PI) / 3
    const end: V = [1.196 * Math.sin(a), 1.092, 1.196 * Math.cos(a)]
    g.rod([0, 1.227, 0], end, 0.083, bronze)
    g.ball(end, [0.147, 0.144, 0.146], light)
  }
  g.rock([0, 1.349, 0], [0.241, 0.274, 0.247], gold)
}
export const sets = {
  shoreGun,
  stables,
  capstan,
  postOffice,
  stoneDesk,
  windlass,
  beacon,
  gallery,
  privet,
  lookingGlass,
  tollBoard,
  shelter,
  bridge,
  highBridge,
  shoal,
  culvert,
  dryPool,
  boom,
  pavilion,
  champagne,
  gate: (g: Batch) => arch(g, false),
  bower: (g: Batch) => arch(g, true),
  beam,
  table,
  children: (g: Batch) => table(g, true),
  dessert: (g: Batch) => table(g, false, false),
  low: (g: Batch) => table(g, true, false),
  dais: (g: Batch) => dais(g, silk),
  grandstand: stand,
  bells: (g: Batch) => stand(g, true),
  cart,
  dray,
  tipper,
  silverStage,
  ruins: (g: Batch) => boxOffice(g),
  watchpost: (g: Batch) => boxOffice(g, true),
  fountain,
  wine: (g: Batch) => fountain(g, true),
  cage,
  replyCage: (g: Batch) => cage(g, 'reply'),
  emptyCage: (g: Batch) => cage(g, 'open'),
  spareCage: (g: Batch) => cage(g, 'spare'),
  mast,
  tower,
  mill,
  grove,
  door,
  oven,
  carpet,
  stairs,
  bars,
  barrier,
  chute,
  barrel,
} satisfies Record<string, (g: Batch) => void>
export type Landmark = keyof typeof sets
export function landmark(kind: Landmark, compact = false) {
  const g = new Batch(compact)
  sets[kind](g)
  return g.mesh()
}
