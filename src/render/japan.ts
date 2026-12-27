import { airfield } from './airfields'
import { carriage, flanks, pivot, quiver, throwingBeam } from './workshop'
import { district } from './district'
import { Group } from 'three'
import { Batch } from './craft'
import type { Unit } from '../data/battle'

const ink = 0x23233c,
  tile = 0x354868,
  timber = 0x65302d,
  red = 0xb4353d,
  paper = 0xffedd2,
  gold = 0xffc15e

// Each roof course narrows towards the ridge. Lift the outer tiles at the corners.
export function keep(kind: string, seed: number, rival = false) {
  if (kind === 'hangar') return airfield('keep', rival)
  if (kind !== 'hall') return district(kind, seed)
  const root = new Group(),
    g = new Batch()
  root.userData.smoke = []
  let w = 2.94,
    y = 0
  const h = 1.55,
    accent = red,
    levels = 3
  for (let j = 0; j < 4; j++) {
    g.box(
      [0, y + 0.105, 0],
      [2 * w + 0.42 - j * 0.12, 0.22, w * 1.6 + 0.42 - j * 0.12],
      j % 2 ? 0x807578 : 0x928482,
    )
    y += 0.21
  }
  for (let level = 0; level < levels; level++) {
    const d = 0.8 * w
    g.box([0, y + h / 2, 0], [2 * w, h, 2 * d], paper)
    for (const s of [-1, 1]) {
      for (let i = -2; i <= 2; i++) {
        g.box([(i * w) / 2, y + h / 2, s * d], [0.095, h, 0.12], timber)
        g.box([s * w, y + h / 2, (i * d) / 2], [0.12, h, 0.095], timber)
        if (i < 2) {
          g.box([((i + 0.5) * w) / 2, y + h * 0.63, s * (d + 0.01)], [w * 0.32, h * 0.32, 0.06], ink)
          g.box([s * (w + 0.01), y + h * 0.63, ((i + 0.5) * d) / 2], [0.06, h * 0.32, d * 0.32], ink)
        }
      }
      for (const v of [0.08, 0.95]) g.box([0, y + h * v, 0], [2 * w + 0.2, 0.12, 2 * d + 0.2], accent)
      if (!level) {
        g.box([0, y + 0.55, d + 0.07], [1, 1.1, 0.13], timber)
        g.box([s * 0.25, y + 0.87, d + 0.16], [0.47, 0.65, 0.05], accent)
        g.rod([s * 0.25, y + 0.88, d + 0.18], [s * 0.25, y + 0.88, d + 0.22], 0.106, gold)
        g.ball([s * (w - 0.2), y + 0.86, d + 0.24], [0.18, 0.27, 0.18], red)
      }
    }
    y += h
    for (let j = 0; j < 7; j++) {
      const t = j / 7,
        width = w + 0.54 - d * t,
        depth = (d + 0.52) * (1 - t)
      g.box([0, y + 0.115 * j, 0], [2 * width, 0.16, 2 * depth], j === 0 ? ink : tile)
      for (const s of [-1, 1])
        for (const f of [-1, 1])
          g.rod(
            [s * (width - 0.44), y + 0.115 * j, f * depth],
            [s * (width + 0.04), y + 0.115 * j + 0.14, f * depth],
            0.058,
            j === 0 ? gold : tile,
          )
    }
    y += 0.81
    g.box([0, y, 0], [(w - d + 0.6) * 2, 0.15, 0.37], ink)
    w *= 0.74
  }
  for (const s of [-1, 1]) g.rod([s * 0.6, y, 0], [s * 0.88, y + 0.45, 0], 0.14, gold, 0.025)
  root.add(g.mesh())
  root.name = 'keep-' + kind
  return root
}

export function cherry() {
  const g = new Batch()
  g.rod([0, 0, 0], [0.18, 1.48, 0], 0.16, timber, 0.11)
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4,
      x = Math.cos(a),
      z = Math.sin(a),
      y = 1.98 + i * 0.19
    g.rod([0.13, 1.16, 0], [x, y, z], 0.085, timber, 0.045)
    g.rock([x, y, z], [1.08, 0.69, 1.02], i % 2 ? 0xf08ca2 : 0xffbfd1)
    g.rock([x * 0.63, y + 0.43, z * 0.71], [0.96, 0.56, 0.81], 0xffd1d6)
  }
  return g.mesh()
}

export function armour(kind: Unit, rival: boolean, role = 0, compact = false) {
  const g = new Batch(compact),
    trim = rival ? 0xff5945 : 0x56e6d9,
    lacquer = rival ? 0x912735 : tile
  if (role === 1) {
    // Herbalist with a medicine chest and a folded white head wrap.
    g.box([0, 0.66, -0.28], [0.62, 0.65, 0.29], timber)
    for (let i = 0; i < 3; i++) g.box([0, 0.46 + i * 0.19, -0.44], [0.54, 0.15, 0.035], gold)
    g.rod([0, 0.3, 0], [0, 0.88, 0], 0.36, 0x679979, 0.23)
    g.ball([0, 1.17, 0], [0.29, 0.21, 0.29], paper)
    g.box([0, 1.21, 0.26], [0.16, 0.16, 0.05], trim, [0, 0, 0.785])
  } else if (kind === 'scout' || kind === 'archer') {
    const rider = kind === 'scout' || role === 3
    g.rod([0, 1.2, 0], [0, 1.49, 0], rider ? 0.31 : 0.49, rider ? 0x366954 : 0xd9a343, 0.06, 14)
    g.rod([0, 1.17, 0], [0, 1.21, 0], rider ? 0.32 : 0.5, trim)
    g.rod([0, 0.4, 0], [0, 0.82, 0], 0.28, rider ? 0x35736b : 0x9b4437, 0.25)
    if (rider) {
      g.rod([-0.28, 0.49, -0.2], [-0.28, 1.94, -0.2], 0.023, timber)
      for (let j = 0; j < 2; j++) g.box([-0.28, 1.81 - j * 0.22, -0.46], [0.05, 0.14, 0.53], j ? gold : trim)
      g.rod([0.28, 0.6, -0.19], [0.28, 0.67, 0.47], 0.079, gold, 0.12)
    } else {
      quiver(g, lacquer, paper, compact)
      // The grip sits below centre on the long asymmetric yumi.
      g.rope(
        [
          [-0.185, 0.084, 0.162],
          [-0.31, 0.27, 0.39],
          [-0.43, 0.681, 0.553],
          [-0.655, 1.547, 0.46],
          [-0.843, 1.942, 0.119],
        ],
        0.045,
        0xe6a24e,
        compact ? 6 : 11,
      )
      g.rod([-0.185, 0.084, 0.162], [-0.843, 1.942, 0.119], 0.012, paper, 0.012, 3)
      g.rod([-0.403, 0.59, 0.523], [-0.469, 0.804, 0.534], 0.052, gold, 0.052, 5)
      g.rod([-0.43, 0.714, 0.14], [-0.43, 0.714, 0.977], 0.021, gold, 0.021, 4)
      g.rod([-0.43, 0.714, 0.89], [-0.43, 0.714, 1.055], 0.071, ink, 0.003, 4)
      for (const s of flanks)
        for (let j = 0; j < 3; j++)
          g.box(
            [s * (0.312 + j * 0.028), 0.866 - 0.071 * j, 0],
            [0.16, 0.06, 0.36],
            j === 1 ? trim : lacquer,
            [0, 0, s * 0.23],
          )
      g.rod([0, 1.462, 0], [0, 1.52, 0], 0.095, lacquer, 0.059, 8)
    }
  } else if (kind === 'warden') {
    g.rod([0, 1.18, 0], [0, 1.52, 0], 0.25, 0x506372, 0.19, 6)
    for (const s of [-1, 1]) {
      g.box([s * 0.31, 0.55, 0.19], [0.34, 0.9, 0.29], 0x506372, [0, -s * 0.28, 0])
      for (let i = 0; i < 4; i++)
        g.box([s * 0.31, 0.25 + i * 0.19, 0.35], [0.35, 0.051, 0.056], i === 3 ? trim : gold, [
          0,
          -s * 0.28,
          0,
        ])
    }
  } else if (kind === 'seer') {
    g.ball([0, 1.06, -0.035], [0.255, 0.26, 0.23], ink)
    g.ball([0, 1.039, 0.213], [0.157, 0.056, 0.046], 0xefaa78)
    for (const s of [-1, 1]) g.ball([s * 0.068, 1.036, 0.255], [0.022, 0.028, 0.012], ink)
    g.ball([0, 0.94, 0.13], [0.207, 0.085, 0.12], ink)
    g.rod([0, 1.1, 0], [0, 1.16, 0], 0.254, trim)
    g.rod([0, 0.46, 0], [0, 0.88, 0], 0.26, ink, 0.23)
    for (const s of [-1, 1]) g.rod([0, 1.1, -0.2], [s * 0.14, 0.96, -0.55], 0.045, trim, 0.027)
  } else {
    if (kind === 'berserker') {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++)
          g.rod(
            [s * 0.15, 1.24, 0],
            [s * (0.47 - i * 0.064), 1.62 + i * 0.07, -0.24],
            0.084,
            role === 4 ? paper : red,
            0.018,
          )
        g.box([s * 0.34, 0.57, 0], [0.19, 0.47, 0.47], red, [0, 0, s * 0.22])
        if (role === 4)
          for (let i = 0; i < 5; i++)
            g.rod([s * 0.21, 0.76, -0.22], [s * (0.82 - i * 0.1), 0.85 + i * 0.18, -0.46], 0.112, paper, 0.02)
      }
    }
    g.ball([0, 1.12, -0.03], [0.248, 0.2, 0.26], ink)
    g.rod([0, 1.11, 0], [0, 1.17, 0], 0.32, lacquer, 0.25)
    for (const s of [-1, 1]) {
      g.rod([0, 1.15, 0.22], [s * 0.27, kind === 'berserker' ? 1.56 : 1.38, 0.22], 0.065, gold, 0.009)
      for (let i = 0; i < 4; i++)
        g.box([s * (0.22 + i * 0.021), 0.86 - i * 0.065, 0], [0.22, 0.058, 0.4], i === 1 ? trim : lacquer)
    }
    for (let i = 0; i < 6; i++)
      g.rod([0, 0.35 + i * 0.08, 0], [0, 0.42 + i * 0.08, 0], 0.274, i === 4 ? trim : lacquer, 0.25, 8)
    if (kind === 'guard') {
      g.rod([0.22, 0.42, -0.26], [0.22, 1.72, -0.26], 0.016, timber)
      g.box([0.22, 1.42, -0.42], [0.036, 0.56, 0.32], trim)
      g.rod([0.19, 1.49, -0.42], [0.25, 1.49, -0.42], 0.088, ink)
    }
  }
  return g.mesh()
}

// A folding lacquer fan guards each bearing. The cup unfolds into a blossom.
export function petalEngine(rival: boolean) {
  const team = rival ? 0xe63742 : 0x2a9097
  const { g, arm } = carriage(red, ink, team)
  throwingBeam(arm, timber, gold)
  for (const s of flanks) {
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.319
      g.rod(
        [s * 0.566, 1.29, 0],
        [s * 0.782, 1.29 + 0.575 * Math.cos(a), 0.652 * Math.sin(a)],
        0.023,
        i % 2 ? team : paper,
        0.126,
        4,
      )
      g.rod(
        [s * 0.597, 1.267, 0.026],
        [s * 0.812, 1.29 + 0.61 * Math.cos(a), 0.677 * Math.sin(a)],
        0.015,
        gold,
        0.024,
        4,
      )
    }
    g.box([s * 0.348, 0.679, 0.845], [0.82, 0.095, 0.257], tile, [0, 0, s * 0.31])
  }
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4
    arm.rock(
      [0.232 * Math.sin(a), 0.78, -0.92 + 0.232 * Math.cos(a)],
      [0.149, 0.162, 0.116],
      i % 2 ? 0xff94af : paper,
      [0.33, a, 0],
    )
  }
  arm.rock([0, 0.982, -0.92], [0.234, 0.337, 0.234], 0xff7eb5)
  return pivot(g, arm)
}
