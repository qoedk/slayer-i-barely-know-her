import { carriage, throwingBeam, pivot, recurve, quiver } from './workshop'
import { Group } from 'three'
import { pelagiaModel } from './pelagia'
import { Batch } from './craft'
import { both, brass, ink, linen, settlement, regimentKit, type Palette } from './atelier'
import type { Unit } from '../data/battle'
const colours = {
  fae: [0xbadc65, 0xffcb24, 0xfff5cc, 0xf25a60],
  pelagia: [0x493180, 0x68eafa, 0xfcc859, 0xdb66fc],
  axiom: [0x343243, 0xff9432, 0xe5ddd4, 0xc43228],
} as const satisfies Record<string, Palette>
export type NewCourt = keyof typeof colours
export function newCourt(k: string): k is NewCourt {
  return Object.hasOwn(colours, k)
}
function blossom(g: Batch, x: number, y: number, z: number, r: number, c: number, small = false) {
  // At head scale each petal needs only the silhouette of a faceted seed.
  const petal = small ? g.rock.bind(g) : g.ball.bind(g)
  for (let j = 0; j < 8; j++) {
    const t = (j * Math.PI) / 4
    petal(
      [x + r * 0.54 * Math.cos(t), y, z + r * 0.54 * Math.sin(t)],
      [r * 0.52, r * 0.29, r * 0.52],
      j % 2 ? c : linen,
    )
  }
  petal([x, y + 0.18 * r, z], [r * 0.55, r * 0.42, r * 0.55], brass)
}
function garden(g: Batch, k: NewCourt, kind: string, seed: number) {
  if (kind === 'bridge' || kind === 'road') return
  const r = kind === 'hall' ? 4.5 : kind === 'tower' || kind === 'house' ? 2 : 3.1
  const count = kind === 'hall' ? 18 : 10
  for (let j = 0; j < count; j++) {
    const a = (j * 6.283) / count + seed * 0.17,
      d = r * (0.83 + 0.09 * Math.sin(j * 4)),
      x = d * Math.cos(a),
      z = d * Math.sin(a)
    if (kind === 'harbour' && z > 0) continue
    if (k === 'fae') {
      if (kind === 'range') g.ball([x, 0.014, z], [r * 0.39, 0.065, r * 0.35], j % 2 ? 0x88ba45 : 0x74a143)
      else {
        const dx = Math.cos(a) * r,
          dz = Math.sin(a) * r
        g.rock(
          [x, 0.014, z],
          [r * (0.328 + (j % 4) * 0.041), 0.118, r * (j % 2 ? 0.247 : 0.318)],
          j % 2 ? 0x72a63b : 0x529342,
          [0, -a, 0],
        )
        g.rod(
          [x - dx * 0.328, 0.094, z - dz * 0.328],
          [x + dx * 0.313, 0.101, z + dz * 0.313],
          0.037,
          0xc5d75d,
          0.014,
          4,
        )
      }
      const h = 0.28 + 0.38 * (j % 3)
      g.rod([x, 0.02, z], [x + 0.07, h, z], 0.024, 0x548129)
      if (j % 3 === 2) {
        g.ball([x + 0.07, h, z], [0.2, 0.2, 0.2], 0xfff9df)
        for (const s of both) g.ball([x + 0.17 * s, h + 0.13, z], [0.09, 0.1, 0.1], 0xffffff)
      } else g.ball([x + 0.07, h, z], [0.19, 0.12, 0.19], 0xffcb0e)
    } else if (k === 'pelagia') {
      g.ball([x, 0.01, z], [r * 0.4, 0.057, r * 0.41], j % 2 ? 0x473b91 : 0x5446a9)
      g.rod([x, 0.02, z], [x, 0.22, z], 0.18, 0x75edff, 0.02, 6)
      g.ball([x, 0.35 + (j % 4) * 0.19, z], [0.09, 0.14, 0.09], j % 2 ? 0x74ffff : 0xed91ff)
    } else {
      g.box([x, 0.028 + j * 0.0006, z], [r * 0.56, 0.075, r * 0.55], j % 2 ? 0x555563 : 0x383743)
      g.box([x, 0.075, z], [0.055, 0.025, r * 0.49], 0xff9a34)
      g.box([x, 0.08, z], [0.17, 0.03, 0.17], brass)
    }
  }
}
function site(k: NewCourt, style: string, kind: string, seed: number, rival: boolean) {
  const lenses = k === 'pelagia' && kind === 'range'
  const base = lenses
    ? new Group().add(pelagiaModel('range', rival))
    : settlement(style, kind, seed, rival, colours[k], (g, c) => {
        return (x, z, r, h) => {
          if (k === 'fae') {
            if (kind === 'range')
              for (const lane of [-1.37, 0, 1.37]) {
                g.rock([lane, 0.11, 1.36], [0.81, 0.28, 0.84], 0x54772a)
                for (const d of both) {
                  g.rock([lane + d * 0.31, 0.607, 1.37], [0.24, 0.71, 0.24], 0x81b735, [0, 0, -d * 0.61])
                  g.rock([lane + d * 0.331, 0.32, 1.82], [0.216, 0.143, 0.29], c)
                }
                g.rock([lane, 1.36, 1.56], [0.156, 0.22, 0.123], 0x814828)
              }
            g.rod([x, 0, z], [x, 0.74 * h, z], r * 0.69, 0xb4cb62, r * 0.51, 9)
            g.ball([x, 0.27 * h, z + 0.59 * r], [0.23 * r, 0.33 * h, 0.12 * r], 0x683817)
            blossom(g, x, h * 0.76, z, r, c)
            for (const s of both)
              g.ball([x + s * 0.43 * r, h * 0.39, z + 0.46 * r], [0.13 * r, 0.14 * h, 0.09 * r], 0xffe682)
            if (kind === 'hall') {
              g.rod([x, h, z], [x, h * 1.63, z], 0.08, 0x5c9d35)
              for (let j = 0; j < 16; j++) {
                const t = (j * Math.PI) / 8
                g.rod(
                  [x, h * 1.6, z],
                  [x + Math.cos(t) * r * 0.5, h * 1.6 + Math.sin(t) * r * 0.5, z],
                  0.025,
                  linen,
                )
                g.ball(
                  [x + Math.cos(t) * r * 0.5, h * 1.6 + Math.sin(t) * r * 0.5, z],
                  [0.17, 0.18, 0.17],
                  linen,
                )
              }
            }
          } else if (k === 'pelagia') {
            for (const s of both) {
              g.rod([x + s * r * 0.47, 0, z], [x + s * r * 0.94, h * 1.07, z], r * 0.21, 0x36266a, 0.04, 5)
              g.ball([x + s * r * 0.94, h * 1.07, z], [0.13, 0.16, 0.13], brass)
            }
            g.rod([x, h * 0.19, z], [x, h * 0.76, z], r * 0.06, 0x8c65cc, r * 0.73, 9)
            g.ball([x, h * 0.78, z], [r * 0.77, h * 0.36, r * 0.77], c)
            for (let j = -2; j <= 2; j++)
              g.ball(
                [x + j * r * 0.25, h * 0.79, z + r * (0.79 - 0.047 * j * j)],
                [r * 0.07, 0.16, r * 0.06],
                ink,
              )
            g.ball([x, h * 1.28, z], [r * 0.13, r * 0.18, r * 0.13], 0xffdd66)
          } else {
            if (kind === 'range')
              for (const lane of [-1.37, 0, 1.37]) {
                g.box([lane, 0.173, 1.331], [1.29, 0.35, 1.654], ink)
                g.box([lane, 0.354, 1.331], [0.81, 0.062, 1.463], 0x758191)
                g.box([lane, 0.389, 1.331], [0.42, 0.029, 1.37], ink)
                g.rod([lane, 0.264, 1.35], [lane, 1.317, 1.35], 0.15, 0xc0ccd0)
                g.box([lane, 1.912, 1.32], [0.55, 0.391, 0.308], 0xe8dbc4)
                g.box([lane, 1.955, 1.485], [0.39, 0.084, 0.045], ink)
                for (const d of both) {
                  g.box([lane + d * 0.509, 0.401, 1.31], [0.133, 0.138, 1.59], c)
                  g.box([lane + d * 0.529, 1.322, 1.22], [0.211, 0.71, 0.286], 0xe8dbc4)
                }
              }
            g.box([x, h * 0.45, z], [r * 1.62, h * 0.9, r * 1.42], ink)
            for (const s of both) {
              g.box([x + s * r * 0.65, h * 0.57, z], [r * 0.53, h * 1.14, r * 1.7], 0xe8dbc4)
              g.box([x + s * r * 0.65, h * 0.87, z + r * 0.86], [r * 0.35, h * 0.056, 0.054], c)
              if (['range', 'mine', 'yard', 'forge', 'workshop', 'store'].includes(kind)) {
                g.rod(
                  [x + s * r * 0.64, h, z - 0.33 * r],
                  [x + s * r * 0.64, h * 1.41, z - 0.33 * r],
                  r * 0.17,
                  ink,
                )
              }
              if (kind !== 'range') {
                const side = x + s * r * 0.65
                g.box([side, h * 0.114, z], [r * 0.601, h * 0.222, r * 1.78], 0x46475b)
                g.box([side, h * 0.636, z + r * 0.861], [r * 0.405, h * 0.326, 0.063], ink)
                for (let i = 0; i < 3; i++)
                  g.box(
                    [side, h * (0.552 + i * 0.084), z + r * 0.868 + 0.032],
                    [r * 0.257, h * 0.029, 0.033],
                    i === 2 ? c : 0x9cadbd,
                  )
                g.box([x + s * r * 0.914, h * 0.613, z - r * 0.418], [0.08, h * 0.767, r * 0.153], 0x697483)
                g.box([side, h * 1.146, z], [r * 0.536, 0.074, r * 1.713], 0x525668)
              }
            }
            for (let j = 0; j < 4; j++)
              g.box([x, h * 0.94, z + r * (0.51 - 0.34 * j)], [0.67 * r, 0.12, 0.15 * r], c)
            g.box([x, h * 0.29, z + r * 0.71], [0.55 * r, h * 0.58, 0.07], c)
            if (kind !== 'range') {
              for (const d of both)
                g.box([x + d * r * 0.308, h * 0.335, z + r * 0.743], [0.093, h * 0.665, 0.146], 0x92acbc)
              g.box([x, h * 0.667, z + r * 0.768], [r * 0.728, 0.112, 0.187], 0x92acbc)
              for (let j = 1; j <= 3; j++)
                g.box([x, h * j * 0.134, z + r * 0.72 + 0.035], [r * 0.511, 0.038, 0.034], ink)
            }
          }
        }
      })
  if (lenses) base.name = style + '-' + kind
  gardenPlot(base, k, kind, seed)
  return base
}
export function gardenPlot(base: Group, k: NewCourt, kind: string, seed: number) {
  if (!['road', 'bridge', 'temple'].includes(kind)) {
    const bed = new Batch(true)
    garden(bed, k, kind, seed)
    const ground = bed.mesh()
    ground.name = 'court-ground'
    base.add(ground)
  }
}
export const dandelion = (kind: string, seed: number, rival = false) =>
  site('fae', 'dandelion', kind, seed, rival)
export const upfall = (kind: string, seed: number, rival = false) =>
  site('pelagia', 'upfall', kind, seed, rival)
export const presswork = (kind: string, seed: number, rival = false) =>
  site('axiom', 'presswork', kind, seed, rival)
export function gearFor(k: NewCourt, kind: Unit, rival: boolean, role: number) {
  if (k === 'fae' && kind === 'ram') {
    // Split beetle cases over a thorn shaft. Six angled struts serve as the axles.
    const g = new Batch(),
      team = rival ? colours.fae[3] : colours.fae[1]
    g.rod([0, 0.706, -1.16], [0, 0.706, 1.399], 0.171, 0x56391e, 0.266)
    g.rod([0, 0.706, 1.145], [0, 0.706, 1.318], 0.346, brass, 0.387)
    g.rod([0, 0.706, 1.32], [0, 0.706, 1.565], 0.402, ink, 0.363, 10)
    g.rod([0, 0.706, 1.56], [0, 0.706, 1.778], 0.311, brass, 0.154, 6)
    for (const d of both) {
      g.box([d * 0.354, 0.622, -0.064], [0.157, 0.205, 1.957], 0x345430)
      g.ball([d * 0.328, 0.991, -0.188], [0.389, 0.436, 1.066], d < 0 ? 0x027675 : 0x009889, [
        0,
        0,
        -d * 0.37,
      ])
      for (let j = -1; j <= 1; j++) {
        const z = j * 0.663 - 0.078
        g.rod([d * 0.25, 0.748, z], [d * 0.748, 0.332, z], 0.113, ink, 0.096)
        g.rod([d * 0.645, 0.315, z], [d * 0.809, 0.315, z], 0.314, 0x704126, 0.304, 10)
        g.rod([d * 0.81, 0.315, z], [d * 0.852, 0.315, z], 0.232, team, 0.188, 8)
        g.rod([d * 0.847, 0.315, z], [d * 0.934, 0.315, z], 0.124, ink, 0.033)
        g.ball([d * 0.414, 1.358 - 0.131 * Math.abs(j), z * 0.81 - 0.077], [0.143, 0.082, 0.148], team)
      }
      g.rod([d * 0.274, 0.781, 0.676], [d * 0.527, 1.126, 1.073], 0.188, 0x305029, 0.133)
      g.rod([d * 0.527, 1.126, 1.073], [d * 0.257, 1.404, 1.534], 0.139, linen, 0.009)
    }
    for (const z of [-0.74, 0.592]) g.rod([-0.459, 0.729, z], [0.459, 0.729, z], 0.107, brass)
    return g.mesh()
  }
  if (k === 'fae' && kind === 'seer' && role === 1) {
    // A curled fern and hood distinguish the healer from the winged Fortune Tellerpillar.
    const g = new Batch(true),
      team = rival ? colours.fae[3] : colours.fae[1]
    g.rod([0, 0.16, 0], [0, 0.85, 0], 0.363, 0x458e56, 0.257)
    g.rod([0, 1.198, 0], [0, 1.407, 0], 0.402, team, 0.136)
    g.rod([-0.391, 0.173, 0.208], [-0.391, 1.385, 0.208], 0.049, 0x274938)
    g.rope(
      [
        [-0.391, 1.37, 0.208],
        [-0.558, 1.595, 0.208],
        [-0.738, 1.488, 0.208],
        [-0.718, 1.31, 0.208],
      ],
      0.056,
      0x77c538,
    )
    g.rock([-0.71, 1.29, 0.209], [0.168, 0.185, 0.168], 0xc8f8c5)
    return g.mesh()
  }
  if (k === 'fae' && kind === 'catapult') {
    const g = new Batch(),
      arm = new Batch(),
      leaf = 0x5d9026,
      team = rival ? colours.fae[3] : colours.fae[1]
    for (const d of both) {
      const x = d * 0.407
      g.rod([x, 0.416, -0.96], [x, 0.416, 0.96], 0.161, leaf)
      for (const z of both) {
        g.rod([x, 0.32, z * 0.62], [d * 0.668, 0.32, z * 0.62], 0.304, 0x704628, 0.279, 9)
        g.rod([d * 0.668, 0.32, z * 0.62], [d * 0.709, 0.32, z * 0.62], 0.169, team)
        g.rod([x, 0.421, z * 0.636], [x, 1.29, 0], 0.122, leaf, 0.073)
        g.rock([x * 1.35, 0.97, z * 0.328], [0.133, 0.423, 0.186], 0x9aca49, [z * 0.81, 0, -d * 0.4])
      }
      arm.rock([d * 0.231, 0.729, -0.92], [0.12, 0.311, 0.26], team, [0, 0, -d * 0.64])
    }
    for (const z of [-0.62, 0, 0.62]) g.rod([-0.44, 0.39, z], [0.44, 0.39, z], 0.085, leaf)
    g.rod([-0.53, 1.29, 0], [0.53, 1.29, 0], 0.117, team)
    arm.rod([0, -0.467, 0.617], [0, 0.335, -0.42], 0.118, leaf, 0.08)
    arm.rod([0, 0.335, -0.42], [0, 0.638, -0.92], 0.08, leaf, 0.166)
    arm.ball([0, 0.916, -0.92], [0.304, 0.311, 0.304], 0xaadd39)
    return pivot(g, arm)
  }
  if (k === 'axiom' && kind === 'catapult') {
    const team = rival ? colours.axiom[3] : colours.axiom[1],
      metal = 0xaac0ca
    const { g, arm } = carriage(ink, metal, team)
    throwingBeam(arm, metal, ink)
    arm.box([0, -0.361, 0.573], [0.526, 0.356, 0.286], team, [0.58, 0, 0])
    arm.rock([0, 0.916, -0.92], [0.291, 0.301, 0.277], ink)
    for (const d of both) {
      arm.box([d * 0.268, 0.796, -0.92], [0.134, 0.442, 0.222], team, [0, 0, -d * 0.336])
      arm.box([d * 0.302, 1.064, -0.92], [0.101, 0.246, 0.152], metal, [0, 0, d * 0.58])
      g.box([d * 0.504, 0.869, 0], [0.104, 0.616, 0.853], team)
      for (let j = -1; j <= 1; j++)
        g.box([d * 0.562, 0.874, j * 0.204], [0.044, 0.45, 0.107], ink, [0.391, 0, 0])
      g.rod([d * 0.517, 1.29, 0], [d * 0.678, 1.29, 0], 0.176, 0xe8dbc4, 0.146, 6)
    }
    return pivot(g, arm)
  }
  return regimentKit(
    kind,
    rival,
    role,
    colours[k],
    (g, c) => {
      if (kind === 'ram' || kind === 'catapult') {
        for (const s of both) g.rod([s * 0.36, 0.84, 0.83], [s * 0.53, 1.56, 1.54], 0.15, c, 0.015)
        return
      }
      if (k === 'fae') {
        if (!role && kind === 'archer') {
          recurve(g, 0x517b26, 0xcd3962, 0.731, 0.498)
          quiver(g, 0x4a872e, c, true)
          for (const d of both)
            g.rod(
              [-0.31 + d * 0.27, 0.81 + d * 0.393, 0.5],
              [-0.31 + d * 0.311, 0.81 + d * 0.456, 0.704],
              0.068,
              0xed3d57,
              0,
              4,
            )
        } else if (!role && kind === 'mage') {
          for (let j = -2; j <= 2; j++) {
            const t = j * 0.547
            g.rod(
              [-0.43, 1.45, 0.21],
              [-0.43 + 0.447 * Math.sin(t), 1.45 + 0.695 * Math.cos(t), 0.21],
              0.036,
              j % 2 ? 0x55bdf2 : 0xb6ffff,
              0.111,
              5,
            )
          }
          for (const d of both) g.rod([0, 0.81, -0.19], [d * 0.666, 1.43, -0.309], 0.028, 0x57adda)
        }
        if (kind === 'seer') {
          // A striped caterpillar arches over the shoulders, clear of the face.
          for (let i = 0; i < 7; i++) {
            const t = (i - 3) * 0.43
            g.rock(
              [0.608 * Math.sin(t), 1 + 0.693 * Math.cos(t), -0.281],
              [0.247, 0.246, 0.274],
              i % 2 ? 0x3b8138 : 0xbce83d,
            )
          }
          for (const d of both) {
            g.rock([d * 0.095, 1.726, -0.047], [0.054, 0.074, 0.056], ink)
            g.rod([d * 0.092, 1.818, -0.268], [d * 0.261, 2.067, -0.265], 0.037, ink, 0.017)
            g.rock([d * 0.261, 2.066, -0.265], [0.066, 0.071, 0.067], brass)
          }
        } else if (kind === 'warden') {
          for (const d of both) {
            g.rod([-0.414, 1.285, 0.205], [-0.637 + d * 0.227, 1.83, 0.273], 0.066, 0x663817, 0.034)
            g.rock([-0.648 + d * 0.243, 1.877, 0.273], [0.095, 0.233, 0.077], 0x549737, [0, 0, -d * 0.63])
          }
        } else if (kind === 'guard') {
          g.ball([0.32, 0.702, 0.393], [0.381, 0.469, 0.201], 0xe32d29)
          for (const s of both)
            for (const y of [0.51, 0.83]) g.rock([0.32 + s * 0.14, y, 0.561], [0.067, 0.067, 0.04], ink)
        } else if (kind === 'berserker') {
          g.ball([0, 1.24, 0], [0.4, 0.32, 0.38], 0x34335f)
          for (const s of both) g.rod([0, 1.44, 0.22], [s * 0.21, 1.96, 0.5], 0.1, brass, 0.012)
        } else
          for (const s of both) {
            g.ball([s * 0.43, 1.05, -0.28], [0.39, 0.53, 0.09], kind === 'witch' ? 0xfe81a3 : 0xc2ffff)
            g.ball([s * 0.38, 0.59, -0.3], [0.29, 0.26, 0.081], kind === 'witch' ? 0x9b58df : linen)
          }
        blossom(g, 0, 1.33, 0, 0.24, c, !!role || (kind !== 'archer' && kind !== 'mage'))
      } else if (k === 'pelagia') {
        g.ball([0, 1.38, 0], [0.47, 0.24, 0.43], c)
        if (kind === 'berserker')
          for (const s of both) g.ball([s * 0.51, 1.12, -0.1], [0.21, 0.31, 0.33], 0x9248ba)
        for (let j = -2; j <= 2; j++)
          g.rod([j * 0.16, 1.32, -0.22], [j * 0.25, 0.3, -0.48], 0.06, 0xae82ed, 0.022)
        g.ball([0, 1.33, 0.46], [0.07, 0.08, 0.04], brass)
      } else {
        if (!role && kind === 'archer') {
          g.box([-0.235, 0.75, 0.541], [0.309, 0.27, 0.68], ink)
          g.box([-0.235, 0.838, 0.604], [0.333, 0.159, 0.466], c)
          g.box([-0.235, 0.51, 0.47], [0.16, 0.362, 0.226], 0xb3cad1, [0.19, 0, 0])
          g.rod([-0.235, 0.75, 0.87], [-0.235, 0.75, 1.097], 0.119, 0xdbe0da)
          g.rod([-0.235, 0.75, 1.097], [-0.235, 0.75, 1.281], 0.054, ink, 0)
          g.box([0.256, 0.72, -0.29], [0.251, 0.706, 0.23], c)
          for (let j = -1; j <= 1; j++)
            g.rod([0.256 + j * 0.074, 1, -0.289], [0.256 + j * 0.074, 1.33, -0.289], 0.028, 0xddfaff)
        } else if (!role && kind === 'mage') {
          for (const d of both) {
            const u = d * 0.272
            g.rod([u, 0.417, -0.359], [u, 1.38, -0.359], 0.181, ink)
            g.rod([u, 0.574, -0.359], [u, 1.18, -0.359], 0.192, 0x33caff)
            g.rod([u, 1.38, -0.359], [u, 1.476, -0.359], 0.109, c)
            g.box([-0.43 + d * 0.184, 1.701, 0.21], [0.079, 0.54, 0.238], 0xe8dbc4)
          }
          g.box([-0.43, 1.461, 0.21], [0.484, 0.117, 0.311], ink)
        }
        g.box([0, 1.21, 0], [0.61, 0.39, 0.61], ink)
        g.box([0, 1.21, 0.31], [0.46, 0.06, 0.03], c)
        for (const s of both) g.box([s * 0.38, 0.95, 0], [0.39, 0.37, 0.52], 0xeee0ca)
      }
    },
    k !== 'pelagia' && !role,
    k !== 'pelagia',
  )
}
