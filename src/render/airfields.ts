import { Group, TorusGeometry } from 'three'
import { missingArchitecture, type Architecture } from '../data/architecture'
import { Batch, type V } from './craft'
import { gardenPlot } from './newCourts'

const both = [-1, 1]
const { sin, cos, PI } = Math
const tau = 2 * PI
const oak = 0x5c3326,
  pine = 0x995630,
  plank = 0xcd8841,
  cream = 0xffefca,
  snow = 0xf2fcff,
  gold = 0xffb633
const iron = 0x263345,
  slate = 0x334c61,
  clay = 0xbb4925,
  stone = 0x9d8e82,
  sand = 0xe1b469,
  fern = 0x548139
const tile = 0x007d8b,
  aqua = 0x48dfed,
  blue = 0x2042a0,
  plum = 0x752879
const deckColours: Record<Architecture, number> = {
  timber: pine,
  courtyard: sand,
  keep: slate,
  terrace: clay,
  pagoda: 0xb62924,
  haveli: 0xf28c3d,
  gothic: 0x39438e,
  reef: 0x27a29c,
  marble: 0xe6d6bc,
  turquoise: 0x177999,
  bark: 0x774020,
  snowhouse: 0x9bd3e1,
  kremlin: 0xb34433,
  kasbah: 0xcd8149,
  arenaFort: 0x93492b,
  terraceHouse: 0x8c7c75,
  banco: 0x995031,
  dandelion: 0x6da335,
  upfall: 0x4c3392,
  presswork: 0x424758,
}

// A short launch deck, two chevrons and a working windsock are common to
// every airfield. The buildings behind them follow the owner's architecture.
export function airfield(style: Architecture, rival: boolean) {
  const root = new Group()
  const g = new Batch(),
    b = g.box.bind(g),
    l = g.rod.bind(g),
    o = g.ball.bind(g)
  const team = rival ? 0xe43738 : 0x11dbc2
  const base = deckColours[style]
  const z = -0.82
  const round = (x: number, y: number, d: number, r: number, h: number, c: number, top = r, n = 12) =>
    l([x, y, d], [x, y + h, d], r, c, top, n)
  function hoop(p: V, r: number, wire: number, c: number, rotation: V = [0, 0, 0]) {
    g.add(new TorusGeometry(r, wire, 6, 24), c, p, [1, 1, 1], rotation)
  }
  function column(x: number, d: number, h: number, c: number, r = 0.16) {
    round(x, 0.05, d, r * 1.35, 0.27, base)
    round(x, 0.28, d, r, h - 0.26, c, r * 0.9)
    round(x, h - 0.16, d, 1.3 * r, 0.17, gold, 1.45 * r)
  }
  function stairs(x: number, d: number, width: number, steps: number, c: number) {
    for (let i = 0; i < steps; i++) b([x, 0.11 + 0.11 * i, d - 0.18 * i], [width, 0.18, 0.27], c)
  }
  function arch(x: number, y: number, d: number, r: number, c: number, t = 0.084) {
    const points: V[] = []
    for (let i = 0; i <= 12; i++) points.push([x + r * cos((i * PI) / 12), y + r * sin((i * PI) / 12), d])
    g.rope(points, t, c, 18)
  }
  function gable(x: number, y: number, d: number, w: number, h: number, depth: number, colour: number) {
    for (const s of both) {
      const rot: V = [0, 0, -s * Math.atan2(h, w)]
      const length = Math.hypot(w, h)
      b([x + (s * w) / 2, y + h * 0.5, d], [length, 0.16, depth], colour, rot)
      b([x + (s * w) / 2, y + h * 0.5, d + depth * 0.5], [length + 0.11, 0.12, 0.13], gold, rot)
      for (let j = 0; j < 5; j++)
        b(
          [x + s * w * 0.51, y + 0.52 * h + 0.084, d - depth * 0.44 + depth * 0.21 * j],
          [length, 0.053, 0.052],
          j % 2 ? colour : base,
          rot,
        )
    }
    b([x, y + h + 0.03, d], [0.19, 0.18, depth + 0.19], gold)
  }
  function beacon(x: number, y: number, d: number, r: number) {
    round(x, y, d, r * 1.24, 0.13, gold)
    g.rock([x, y + 0.24, d], [r, r * 1.73, r], team)
  }
  function door(x: number, w: number, h: number, d: number) {
    b([x, h / 2 + 0.18, d], [w, h, 0.1], iron)
    for (const s of both) b([x + s * w * 0.49, h / 2 + 0.18, d + 0.08], [0.1, h, 0.12], plank)
    b([x, h + 0.17, d], [w + 0.23, 0.13, 0.2], gold)
  }
  function quills(x: number, y: number, d: number, span: number, colour: number, lean: number) {
    for (let i = 0; i < 7; i++) {
      const a = (i - 3) * 0.286 + lean
      const len = span * (1 - 0.025 * (i - 3) ** 2)
      const dx = len * sin(a),
        dy = len * cos(a)
      o([x + dx * 0.53, y + dy * 0.53, d], [len * 0.131, len * 0.58, 0.114], i % 2 ? colour : base, [
        0,
        0,
        -a,
      ])
      l([x, y, d + 0.07], [x + dx, y + dy, d + 0.066], 0.032, gold, 0.013, 5)
      o([x + 0.94 * dx, y + 0.94 * dy, d], [0.083, 0.095, 0.092], team)
    }
  }
  root.name = style + '-hangar'
  b([0, 0.076, z], [3.29, 0.19, 1.78], base)
  b([0, 0.085, 0.89], [1.76, 0.17, 2.01], iron)
  for (let i = 0; i < 9; i++) {
    b([0, 0.172, 0.03 + i * 0.215], [1.62, 0.052, 0.194], i % 2 ? slate : base)
    for (const s of both) b([s * 0.76, 0.207, 0.03 + i * 0.215], [0.082, 0.031, 0.173], i % 2 ? team : cream)
  }
  for (const s of both)
    for (let j = 0; j < 2; j++)
      b([s * 0.235, 0.217, 0.59 + j * 0.63], [0.66, 0.044, 0.135], cream, [0, -s * 0.65, 0])
  for (const s of both) {
    b([s * 1.25, 0.085, 0.24], [0.68, 0.17, 0.54], base)
    beacon(s * 1.24, 0.165, 0.31, 0.138)
  }

  switch (style) {
    case 'timber': {
      // A shipwright's open truss with long crossed beaks and two shield rails.
      for (const s of both) {
        for (const d of [z - 0.53, z + 0.57]) column(s * 1.18, d, 1.25, oak)
        b([s * 1.21, 0.56, z], [0.18, 0.85, 1.52], pine)
        for (let i = 0; i < 4; i++) {
          const d = z - 0.54 + i * 0.36
          o([s * 1.34, 0.73, d], [0.073, 0.226, 0.226], i % 2 ? team : gold)
          o([s * 1.4, 0.73, d], [0.056, 0.08, 0.08], iron)
        }
        g.rope(
          [
            [s * 1.56, 1.09, -0.03],
            [s * 0.14, 2.14, -0.03],
            [-s * 0.44, 2.64, 0.04],
            [-s * 0.73, 2.49, 0.14],
          ],
          0.108,
          oak,
        )
        g.rock([-s * 0.67, 2.54, 0.12], [0.2, 0.17, 0.23], gold)
        l([s * 1.36, 1.13, z], [s * 1.53, 1.53, z + 0.18], 0.15, plank, 0.04)
      }
      gable(0, 1.17, z, 1.58, 0.99, 1.53, slate)
      door(0, 1.97, 0.94, z - 0.53)
      break
    }
    case 'courtyard': {
      // Paired tapering pylons, sun disc and a stepped pair of gold wings.
      for (const s of both) {
        l([s * 1.09, 0.12, z], [s * 1.09, 1.99, z], 0.87, sand, 0.56, 4)
        b([s * 1.09, 1.93, z], [1.07, 0.23, 1.33], blue)
        b([s * 1.09, 2.09, z], [1.21, 0.13, 1.41], gold)
        b([s * 1.09, 1.14, -0.12], [0.35, 1.46, 0.13], tile)
        for (let i = 0; i < 5; i++)
          b([s * 1.09, 0.57 + 0.224 * i, -0.039], [0.25, 0.069, 0.061], gold, [0, 0, s * 0.46])
        for (let i = 0; i < 6; i++)
          b(
            [s * (0.33 + 0.197 * i), 2.22 + 0.076 * i, z],
            [0.21, 0.56 - 0.04 * i, 0.16],
            i % 2 ? tile : gold,
            [0, 0, -s * 0.36],
          )
      }
      b([0, 1.6, z], [1.54, 0.23, 1.22], sand)
      o([0, 2.27, z + 0.21], [0.53, 0.53, 0.18], 0xf5841a)
      hoop([0, 2.27, z + 0.31], 0.51, 0.087, gold)
      break
    }
    case 'keep': {
      // Raised paper-crane roof. A stepped tail and long neck cross the ridge.
      for (const s of both) {
        column(s * 0.95, z, 1.51, clay)
        for (let j = 0; j < 4; j++)
          b(
            [s * (0.46 + 0.33 * j), 1.81 + 0.084 * j * j, z],
            [0.55, 0.088, 1.46 - 0.31 * j],
            j === 3 ? clay : cream,
            [0, s * 0.25, s * (0.16 + 0.19 * j)],
          )
        b([s * 1.06, 1.25, z + 0.47], [0.16, 0.52, 0.16], cream)
      }
      b([0, 1.41, z], [2.67, 0.17, 1.14], oak)
      b([0, 1.61, z], [2.95, 0.13, 1.36], slate)
      o([0, 1.85, z], [0.46, 0.41, 0.76], snow)
      l([0, 1.88, z], [0, 2.81, z + 0.42], 0.24, snow, 0.12, 4)
      g.rock([0, 2.83, z + 0.46], [0.221, 0.21, 0.206], snow)
      for (const s of both) o([s * 0.154, 2.88, z + 0.53], [0.051, 0.051, 0.056], iron)
      l([0, 2.8, z + 0.51], [0, 2.54, z + 1.12], 0.16, clay, 0.02, 4)
      break
    }
    case 'terrace': {
      for (let i = 0; i < 4; i++)
        b([0, 0.21 + 0.23 * i, z], [3.27 - 0.37 * i, 0.23, 1.74 - 0.13 * i], i % 2 ? clay : sand)
      stairs(0, 0.67, 1.13, 7, sand)
      for (const s of both) {
        column(s * 0.73, z, 1.87, tile, 0.21)
        quills(s * 0.7, 1.71, z, 1.16, 0x039b83, s * 0.51)
      }
      o([0, 1.54, z + 0.08], [0.61, 0.71, 0.31], gold)
      for (const s of both) o([s * 0.21, 1.62, z + 0.36], [0.086, 0.1, 0.047], iron)
      g.rock([0, 1.35, z + 0.27], [0.26, 0.17, 0.32], clay)
      break
    }
    case 'pagoda': {
      // Upturned eaves on a pair of launch posts with a kite on its line.
      for (const s of both) {
        column(s * 1.14, z, 1.58, 0xcc2828, 0.21)
        o([s * 1.46, 1.07, z + 0.21], [0.21, 0.32, 0.21], clay)
        round(s * 1.46, 1.35, z + 0.21, 0.13, 0.24, gold)
      }
      for (let j = 0; j < 2; j++) {
        const w = 1.55 - j * 0.39,
          y = 1.41 + 0.38 * j
        b([0, y, z], [2 * w, 0.22, 1.29 - 0.17 * j], j ? tile : 0x224960)
        for (const s of both)
          g.rope(
            [
              [s * w * 1.12, y + 0.29, z + 0.48],
              [s * w * 0.86, y + 0.091, z + 0.52],
              [0, y + 0.34, z + 0.54],
            ],
            0.075,
            gold,
          )
      }
      l([-0.26, 1.71, z], [0.25, 2.67, z], 0.063, oak)
      l([0.26, 1.93, z], [0.26, 2.69, z], 0.02, base, 0.73, 4)
      l([0.26, 2.69, z], [0.26, 3.06, z], 0.73, gold, 0.012, 4)
      g.rope(
        [
          [0.23, 1.94, z],
          [0.88, 2.08, z],
          [1.19, 1.85, z],
          [1.63, 2.04, z],
        ],
        0.046,
        team,
      )
      break
    }
    case 'haveli': {
      const wall = 0xdf7661
      for (const s of both) {
        column(s * 1.11, z, 1.61, wall, 0.29)
        round(s * 1.11, 1.52, z, 0.57, 0.17, cream)
        o([s * 1.11, 1.73, z], [0.46, 0.59, 0.46], tile)
        beacon(s * 1.11, 2.27, z, 0.115)
      }
      arch(0, 0.57, z, 0.89, cream, 0.19)
      quills(0, 1.26, z, 1.63, 0x058777, 0)
      for (let i = -2; i <= 2; i++) o([i * 0.41, 2.61 - i * i * 0.064, z + 0.08], [0.15, 0.22, 0.11], blue)
      o([0, 1.71, z + 0.17], [0.24, 0.42, 0.24], blue)
      break
    }
    case 'gothic': {
      // Round launch balcony and a ribbed tethered balloon.
      for (const s of both) {
        column(s * 1.14, z, 1.4, cream, 0.18)
        round(s * 1.14, 1.35, z, 0.51, 1.06, base, 0.01, 8)
        l([s * 1.12, 1.56, z], [s * 0.45, 1.37, z], 0.039, gold)
      }
      round(0, 0.18, z, 0.93, 0.62, cream)
      round(0, 0.76, z, 1.01, 0.18, gold)
      round(0, 1, z, 0.46, 0.39, pine, 0.54)
      for (let j = 0; j < 12; j++) {
        const a = (tau * j) / 12
        o([sin(a) * 0.52, 2.15, z + cos(a) * 0.52], [0.346, 0.91, 0.346], j % 2 ? cream : base)
        l([sin(a) * 0.42, 1.22, z + cos(a) * 0.42], [sin(a) * 0.66, 1.73, z + cos(a) * 0.66], 0.023, oak)
      }
      o([0, 2.88, z], [0.48, 0.21, 0.48], gold)
      break
    }
    case 'reef': {
      // A giant open scallop around a pearl. Raised coral arms flank the ramp.
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.242,
          r = 1.13 - 0.012 * i * i
        o([r * sin(a) * 1.48, 0.32 + r * cos(a), z - 0.1], [0.31, 1.25, 0.36], i % 2 ? 0x50c5c6 : 0x15689a, [
          -0.17,
          0,
          -a,
        ])
        l(
          [0.08 * i, 0.37, z + 0.33],
          [sin(a) * r * 1.93, 0.36 + cos(a) * r * 2, z + 0.32],
          0.042,
          cream,
          0.012,
        )
      }
      o([0, 0.41, z + 0.33], [1.26, 0.34, 0.84], tile)
      o([0, 1.19, z + 0.59], [0.62, 0.62, 0.62], 0xffe6fa)
      for (const s of both)
        for (let j = 0; j < 3; j++)
          l(
            [s * 1.26, 0.14, 0],
            [s * (1.1 + 0.26 * j), 0.81 + 0.38 * (j % 2), 0.34 * j],
            0.16,
            0xee705e,
            0.092,
          )
      break
    }
    case 'marble': {
      for (const s of both) for (const x of [0.83, 1.29]) column(s * x, z, 1.57, cream, 0.156)
      b([0, 1.59, z], [3.24, 0.31, 1.45], cream)
      b([0, 1.75, z], [3.34, 0.11, 1.56], gold)
      gable(0, 1.81, z, 1.51, 0.52, 1.37, clay)
      // A pair of raised, overlapping pinions can be seen over the ridge
      // even when the colour of the terracotta is lost.
      round(0, 2.34, z, 0.26, 0.56, gold, 0.19)
      o([0, 2.88, z], [0.24, 0.24, 0.31], 0x227e94)
      for (const s of both) {
        for (let j = 0; j < 5; j++) {
          const length = 1.62 - j * 0.198
          const a = 0.43 - j * 0.081
          const d = z - 0.62 + j * 0.265
          l([s * 0.066, 2.5, z], [s * length, 2.55 + length * a, d], 0.2, j === 0 ? gold : snow, 0.059, 6)
          o(
            [s * length * 0.64, 2.56 + length * a * 0.65, d * 0.66 + z * 0.34],
            [length * 0.44, 0.119, 0.23],
            j === 0 ? gold : snow,
            [0, s * 0.22, s * a],
          )
        }
      }
      stairs(0, 0.27, 1.76, 3, cream)
      break
    }
    case 'turquoise': {
      for (const s of both) {
        b([s * 1.12, 0.97, z], [0.48, 1.72, 1.2], tile)
        o([s * 1.12, 1.98, z], [0.39, 0.46, 0.39], gold)
        beacon(s * 1.12, 2.29, z, 0.107)
      }
      arch(0, 1.09, z, 1.17, 0x1a54a5, 0.24)
      arch(0, 1.12, z + 0.19, 1.15, gold, 0.069)
      for (let i = 0; i < 9; i++) {
        const d = 0.32 - i * 0.19,
          y = 0.51 + 0.075 * i + 0.023 * i * i
        b([0, y, d], [1.46, 0.11, 0.44], i % 3 ? plum : 0xd32359, [0.29 + 0.066 * i, 0, 0])
        for (const s of both)
          b([s * 0.64, y + 0.052, d], [0.116, 0.086, 0.51], gold, [0.29 + 0.066 * i, 0, 0])
      }
      for (let i = -4; i <= 4; i++) l([0.157 * i, 0.54, 0.42], [0.157 * i, 0.26, 0.56], 0.03, gold)
      break
    }
    case 'bark': {
      // The owl's hollow between two living forks, with split branch tips.
      round(0, 0.14, z, 1.05, 1.81, oak, 0.77, 9)
      o([0, 1.06, z + 0.77], [0.6, 0.79, 0.19], 0x261823)
      for (const s of both) {
        l([s * 0.62, 0.18, z], [s * 1.41, 2.4, z - 0.13], 0.44, pine, 0.12)
        l([s * 1.09, 1.32, z], [s * 1.67, 1.94, z + 0.41], 0.22, pine, 0.081)
        for (let j = 0; j < 4; j++)
          g.rock(
            [s * (1.12 + 0.31 * (j % 2)), 2 + 0.18 * j, z - 0.47 + 0.24 * j],
            [0.44, 0.39, 0.45],
            j % 2 ? fern : 0x9ca935,
          )
        l([s * 0.3, 1.71, z], [s * 0.85, 2.82, z + 0.12], 0.41, plank, 0.02)
        o([s * 0.417, 2.08, z + 0.45], [0.517, 0.53, 0.27], cream)
        o([s * 0.417, 2.08, z + 0.66], [0.337, 0.35, 0.15], gold)
        o([s * 0.417, 2.08, z + 0.77], [0.197, 0.248, 0.096], iron)
        l([s * 0.58, 1.34, z + 0.23], [s * 1.19, 0.67, z + 0.61], 0.27, plank, 0.049)
      }
      l([0, 1.94, z + 0.78], [0, 1.47, z + 1.01], 0.225, clay, 0.04, 5)
      break
    }
    case 'snowhouse': {
      // Curved aurora curtain spanning two ice ridges.
      for (const s of both) {
        for (let j = 0; j < 4; j++) {
          const x = s * (0.87 + 0.185 * j),
            d = z - 0.49 + 0.29 * j
          l(
            [x, 0.11, d],
            [x + 0.09 * s, 1.85 + 0.48 * (j % 2) - 0.14 * j, d],
            0.39,
            j % 2 ? aqua : base,
            0.084,
            6,
          )
          g.rock([x, 0.29, d + 0.38], [0.34, 0.32, 0.49], snow)
        }
      }
      arch(0, 0.64, z, 1.11, snow, 0.24)
      for (let j = 0; j <= 16; j++) {
        const x = (j - 8) * 0.173,
          y = 2.51 + 0.43 * sin(2.94 * x),
          d = z + 0.31 * sin(x * 3.4)
        l([x, y, d], [x, y - 0.81 + 0.26 * cos(j * 1.5), d], 0.113, j % 3 ? 0x33ccb3 : 0x8376ef, 0.04, 6)
        o([x, y, d], [0.16, 0.112, 0.12], 0xa7fbdb)
      }
      break
    }
    case 'kremlin': {
      // Onion cupolas over a vaulted firebird loft.
      for (const s of both) {
        const x = s * 1.1
        round(x, 0.14, z, 0.51, 1.47, clay)
        for (let j = 0; j < 4; j++) round(x, 0.47 + 0.35 * j, z, 0.523, 0.065, cream)
        round(x, 1.57, z, 0.46, 0.39, cream)
        o([x, 2.11, z], [0.58, 0.48, 0.58], tile)
        round(x, 2.25, z, 0.58, 0.64, tile, 0.014)
        for (let j = 0; j < 6; j++) {
          const a = (tau * j) / 6
          g.rope(
            [
              [x + 0.5 * cos(a), 1.88, z + 0.5 * sin(a)],
              [x + 0.59 * cos(a + 0.4), 2.26, z + 0.59 * sin(a + 0.4)],
              [x, 2.89, z],
            ],
            0.038,
            gold,
          )
        }
        o([x, 2.94, z], [0.099, 0.14, 0.099], gold)
        for (let i = 0; i < 5; i++)
          l(
            [0, 1.63, z + 0.39],
            [s * (0.87 + 0.15 * i), 2.54 - 0.25 * i, z + 0.61],
            0.17,
            i % 2 ? gold : 0xea4719,
            0.017,
          )
      }
      arch(0, 0.68, z, 0.82, cream, 0.19)
      b([0, 1.56, z], [1.61, 0.17, 0.88], base)
      b([0, 1.65, z], [1.73, 0.086, 0.94], gold)
      o([0, 2.38, z + 0.58], [0.18, 0.19, 0.18], gold)
      l([0, 2.4, z + 0.61], [0, 2.31, z + 0.96], 0.12, clay, 0.015)
      o([0, 1.87, z + 0.51], [0.23, 0.57, 0.29], gold)
      break
    }
    case 'kasbah': {
      // A stork flies between two uneven, nest-topped towers.
      for (const s of both) {
        const h = s > 0 ? 1.38 : 2.08,
          x = 1.09 * s
        b([x, h / 2 + 0.11, z], [0.9, h, 1.18], base)
        b([x, h - 0.1, z + 0.61], [0.64, 0.21, 0.062], tile)
        for (const d of [-0.51, 0, 0.51]) b([x, h + 0.19, z + d], [0.98, 0.33, 0.2], sand)
        for (let j = 0; j < 13; j++) {
          const a = (tau * j) / 13
          b(
            [x + 0.41 * cos(a), h + 0.39 + (j % 3) * 0.07, z + 0.41 * sin(a)],
            [0.98, 0.102, 0.107],
            j % 2 ? pine : oak,
            [0.09, a + 1.48, 0.05],
          )
        }
        for (const i of both) o([x + 0.18 * i, h + 0.53, z], [0.17, 0.23, 0.17], cream)
        l([0, 2.24, z], [s * 0.91, 2.58, z], 0.21, snow, 0.145)
        l([s * 0.9, 2.58, z], [s * 1.54, 2.81, z + 0.21], 0.158, iron, 0.016)
      }
      arch(0, 0.67, z, 0.79, clay, 0.22)
      l([0, 1.47, z], [0, 2.22, z], 0.04, plank)
      o([0, 2.24, z], [0.24, 0.23, 0.61], snow)
      l([0, 2.22, z + 0.28], [0, 2.72, z + 0.52], 0.13, snow, 0.094)
      o([0, 2.72, z + 0.52], [0.156, 0.147, 0.165], snow)
      l([0, 2.72, z + 0.52], [0, 2.64, z + 1.23], 0.109, clay, 0.01)
      break
    }
    case 'arenaFort': {
      // Shield hoop surrounded by a palisade of outward spears.
      hoop([0, 1.43, z], 1.22, 0.215, iron)
      hoop([0, 1.43, z + 0.18], 1.22, 0.068, gold)
      for (let j = -5; j <= 5; j++) {
        const a = 0.342 * j,
          x = sin(a),
          y = cos(a)
        l([x * 1.21, 1.43 + y * 1.21, z], [x * 1.83, 1.43 + y * 1.83, z], 0.18, j % 2 ? gold : clay, 0.019, 4)
      }
      for (const s of both) {
        column(s * 1.21, z + 0.16, 1.46, oak, 0.31)
        o([s * 1.21, 0.86, z + 0.48], [0.44, 0.59, 0.19], clay)
        o([s * 1.21, 0.86, z + 0.63], [0.28, 0.39, 0.11], gold)
        o([s * 0.99, 1.6, z + 0.23], [0.312, 0.37, 0.31], cream)
        l([s * 1.06, 1.56, z + 0.28], [s * 0.59, 1.41, z + 0.58], 0.21, gold, 0.025)
      }
      break
    }
    case 'terraceHouse': {
      // High fitted stone shelves with a glider perched over the ramp.
      for (let j = 0; j < 6; j++) {
        const w = 3.14 - 0.211 * j
        for (let i = -1; i <= 1; i++)
          b(
            [(w * i) / 3, 0.29 + 0.237 * j, z],
            [w / 3 - 0.013, 0.227, 1.69 - 0.12 * j],
            (i + j) % 2 ? stone : base,
          )
        b([0, 0.36 + 0.237 * j, z + 0.82 - 0.06 * j], [w, 0.061, 0.118], j % 2 ? gold : clay)
      }
      stairs(0, 0.92, 1, 10, sand)
      round(0, 1.54, z, 0.32, 0.72, plank, 0.18)
      o([0, 2.4, z], [0.32, 0.29, 0.82], iron)
      o([0, 2.54, z + 0.43], [0.38, 0.26, 0.23], cream)
      g.rock([0, 2.51, z + 0.76], [0.21, 0.23, 0.26], gold)
      for (const s of both) {
        l([s * 0.07, 2.46, z], [s * 1.25, 2.75, z], 0.234, iron, 0.27)
        for (let j = 0; j < 5; j++)
          b(
            [s * (1.07 + 0.15 * j), 2.69 + 0.043 * j, z - 0.26 + 0.151 * j],
            [0.24, 0.104, 1 - 0.092 * j],
            j === 2 ? cream : iron,
            [-0.34, s * 0.62, s * 0.33],
          )
        l([s * 0.38, 1.55, z], [s * 1.2, 2.61, z], 0.079, pine)
      }
      break
    }
    case 'banco': {
      // Projecting torons and stepped mud brick below a bellying sun sail.
      for (const s of both) {
        for (let j = 0; j < 3; j++) {
          const x = s * (0.87 + 0.28 * j),
            h = 1.84 - 0.35 * j
          l([x, 0.11, z], [x, h, z], 0.52, base, 0.291, 5)
          round(x, h, z, 0.16, 0.28, sand, 0.018)
          for (let i = 0; i < 4 - j; i++)
            l([x, 0.51 + 0.31 * i, z], [x, 0.51 + 0.31 * i, z + 0.69], 0.064, oak)
        }
        l([s * 1.08, 0.41, z], [s * 1.35, 2.97, z], 0.072, oak)
        o([s * 1.35, 2.97, z], [0.114, 0.114, 0.114], gold)
      }
      for (let i = -6; i <= 6; i++) {
        const x = i * 0.213,
          y = 2.31 + 0.014 * i * i
        const stripe = i % 2 ? gold : cream
        b([x, y, z], [0.264, 0.109, 1.52], stripe, [0.137, 0, 0.137 * i])
        b([x, y - 0.302, z + 0.714], [0.257, 0.36, 0.065], stripe, [0, 0, 0.137 * i])
      }
      b([0, 1.06, z], [2.12, 0.28, 1.12], clay)
      break
    }
    case 'dandelion': {
      // Unfurling leaf cradle and two seed heads ready to lift off.
      for (const s of both) {
        const x = s * 0.86,
          y = s > 0 ? 2.36 : 1.75,
          r = s > 0 ? 0.77 : 0.63
        g.rope(
          [
            [s * 0.19, 0.12, z],
            [x, 0.69, z - 0.29],
            [x * 0.74, 1.23, z],
            [x, y, z],
          ],
          0.115,
          fern,
        )
        o([x, y, z], [0.265, 0.28, 0.28], gold)
        for (let k = 0; k < 23; k++) {
          const h = 1 - (2 * (k + 0.5)) / 23,
            f = Math.sqrt(1 - h * h),
            a = k * 2.4
          const tip: V = [x + cos(a) * r * f, y + h * r, z + sin(a) * r * f]
          l([x, y, z], tip, 0.027, cream, 0.014, 5)
          g.rock(tip, [0.19, 0.175, 0.19], k % 3 ? snow : 0xffb5cc)
        }
        for (let j = 0; j < 3; j++) {
          const d = z - 0.49 + j * 0.55
          o([s * 0.76, 0.54, d], [1.14, 0.177, 0.383], j % 2 ? 0x8bbb37 : fern, [0, s * 0.14, s * 0.374])
          l([0, 0.42, d], [s * 1.68, 1.02, d], 0.047, 0xc0e746, 0.02)
        }
      }
      break
    }
    case 'upfall': {
      // Suspended meteor and canted orbit rails between two light pylons.
      for (const s of both) {
        round(s * 1.26, 0.17, z, 0.365, 0.4, plum, 0.22)
        round(s * 1.26, 0.55, z, 0.156, 0.86, aqua, 0.08)
        g.rock([s * 1.26, 1.58, z], [0.337, 0.41, 0.337], base)
        g.rock([s * 1.26, 1.97, z], [0.13, 0.19, 0.13], 0xeca5f5)
      }
      round(0, 0.17, z, 0.91, 0.35, slate, 0.75)
      round(0, 0.52, z, 0.8, 0.108, aqua)
      g.rock([0, 1.74, z], [0.59, 0.67, 0.59], 0xc470ff)
      for (const s of both) {
        hoop([0, 1.74, z], 1.21, 0.09, s > 0 ? aqua : 0xff78d3, [s * 0.67, 0, s * 0.63])
        for (let j = 0; j < 6; j++) {
          const a = (tau * j) / 6 + s * 0.24
          o([1.51 * sin(a), 1.76 + 1.24 * cos(a), z + s * 0.45], [0.105, 0.105, 0.105], j % 2 ? snow : gold)
        }
      }
      break
    }
    case 'presswork': {
      // A working overhead impeller and two heavy magnetic clamps.
      for (const s of both) {
        b([s * 1.23, 1.08, z], [0.55, 1.91, 1.15], iron)
        b([s * 1.23, 1.12, z + 0.59], [0.34, 1.51, 0.157], plank)
        for (let j = 0; j < 5; j++)
          b([s * 1.23, 0.56 + 0.27 * j, z + 0.69], [0.36, 0.117, 0.086], iron, [0, 0, 0.48])
        l([s * 1.23, 1.44, z], [s * 0.73, 0.92, z], 0.164, stone)
        b([s * 0.69, 0.92, z], [0.17, 0.54, 0.67], team)
        b([s * 1.46, 2.31, z], [0.31, 0.43, 1.42], gold)
      }
      b([0, 2.07, z], [3.32, 0.39, 1.34], slate)
      b([0, 2.11, z + 0.7], [1.86, 0.13, 0.11], team)
      round(0, 2.26, z, 0.51, 0.51, iron, 0.34)
      round(0, 2.64, z, 0.28, 0.43, gold)
      const blades = new Batch()
      for (let i = 0; i < 4; i++) {
        const a = (tau * i) / 4
        blades.box([0.71 * cos(a), 0, -0.71 * sin(a)], [1.25, 0.1, 0.32], stone, [0, a, 0])
        blades.box([1.25 * cos(a), 0, -1.25 * sin(a)], [0.2, 0.12, 0.34], gold, [0, a, 0])
      }
      const rotor = blades.mesh()
      rotor.name = 'impeller'
      rotor.position.set(0, 2.87, z)
      root.add(rotor)
      break
    }
    default:
      return missingArchitecture(style)
  }
  round(-1.3, 0.16, 0.93, 0.045, 1.61, cream)
  o([-1.3, 1.81, 0.93], [0.082, 0.082, 0.082], gold)
  root.add(g.mesh())
  const stripe = new Batch()
  for (let i = 0; i < 5; i++)
    stripe.rod(
      [i * 0.205, 0, 0],
      [(i + 1) * 0.205, 0, 0],
      0.215 - 0.022 * i,
      i % 2 ? cream : team,
      0.193 - 0.022 * i,
      8,
    )
  const sock = stripe.mesh()
  sock.rotation.y = 2.61
  sock.name = 'windsock'
  sock.position.set(-1.3, 1.71, 0.93)
  root.add(sock)
  for (const tier of [2, 3]) {
    const trim = new Batch()
    for (const s of both) {
      const x = s * 1.25
      if (tier === 2) {
        trim.box([x, 0.22, 1.51], [0.51, 0.41, 0.51], base)
        trim.rod([x, 0.42, 1.51], [x, 0.67, 1.51], 0.19, gold, 0.253)
        trim.rock([x, 0.77, 1.51], [0.23, 0.24, 0.23], team)
      } else {
        for (let j = 0; j < 3; j++)
          trim.rod([x, 0.76, 1.51], [x + s * (0.54 - 0.19 * j), 1.05 + 0.19 * j, 1.51], 0.093, gold, 0.057, 6)
      }
    }
    const mesh = trim.mesh()
    mesh.name = 'runway-' + tier
    mesh.visible = false
    root.add(mesh)
  }
  if (style === 'presswork' || style === 'upfall' || style === 'dandelion')
    gardenPlot(root, style === 'presswork' ? 'axiom' : style === 'upfall' ? 'pelagia' : 'fae', 'hangar', 16)
  return root
}

// Find moving parts once per cloned site. The preview and static portraits
// can use the completed level-one model without a per-frame update.
export function runwayLights(root: Group) {
  const sock = root.getObjectByName('windsock')
  if (!sock) return
  const rotor = root.getObjectByName('impeller')
  const lights = root.getObjectByName('runway-2')!
  const fins = root.getObjectByName('runway-3')!
  return (level: number, t: number) => {
    sock.visible = level > 0
    sock.rotation.set(0, 2.34 + 0.42 * sin(t * 1.71), -0.18 + 0.117 * sin(t * 4.38))
    if (rotor) {
      rotor.visible = level > 0
      rotor.rotation.y = t * 3.1
    }
    lights.visible = level >= 2
    fins.visible = level >= 3
  }
}
