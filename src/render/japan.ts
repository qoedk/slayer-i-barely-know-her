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
export function keep(kind: string, seed: number) {
  const root = new Group(),
    g = new Batch()
  root.userData.smoke = []
  const main = kind === 'hall',
    tower = kind === 'tower',
    dojo = kind === 'barracks'
  const levels = main ? 3 : tower || kind === 'outpost' || kind === 'library' ? 2 : 1
  let w = main ? 2.94 : tower ? 1.13 : dojo ? 2.12 : 1.75,
    y = 0
  const h = tower ? 1.93 : main ? 1.55 : 1.46
  const accent = dojo || main ? red : seed % 2 ? tile : timber
  for (let j = 0; j < (main ? 4 : 2); j++) {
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
  if (main || tower)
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

export function armour(kind: Unit, rival: boolean) {
  const g = new Batch(),
    trim = rival ? 0xff5945 : 0x56e6d9,
    lacquer = rival ? 0x912735 : tile
  if (kind === 'seer') {
    g.ball([0, 1.06, -0.035], [0.255, 0.26, 0.23], ink)
    g.ball([0, 0.94, 0.13], [0.207, 0.085, 0.12], ink)
    g.rod([0, 1.1, 0], [0, 1.16, 0], 0.254, trim)
    g.rod([0, 0.46, 0], [0, 0.88, 0], 0.26, ink, 0.23)
    for (const s of [-1, 1]) g.rod([0, 1.1, -0.2], [s * 0.14, 0.96, -0.55], 0.045, trim, 0.027)
  } else {
    g.ball([0, 1.12, -0.03], [0.248, 0.2, 0.26], ink)
    g.rod([0, 1.11, 0], [0, 1.17, 0], 0.32, lacquer, 0.25)
    for (const s of [-1, 1]) {
      g.rod([0, 1.15, 0.22], [s * 0.27, kind === 'berserker' ? 1.56 : 1.38, 0.22], 0.065, gold, 0.009)
      for (let i = 0; i < 4; i++)
        g.box([s * (0.22 + i * 0.021), 0.86 - i * 0.065, 0], [0.22, 0.058, 0.4], i === 1 ? trim : lacquer)
    }
    for (let i = 0; i < 6; i++)
      g.rod([0, 0.35 + i * 0.08, 0], [0, 0.42 + i * 0.08, 0], 0.274, i === 4 ? trim : lacquer, 0.25, 8)
    g.rod([0.22, 0.42, -0.26], [0.22, 1.72, -0.26], 0.016, timber)
    g.box([0.22, 1.42, -0.42], [0.036, 0.56, 0.32], trim)
    g.rod([0.19, 1.49, -0.42], [0.25, 1.49, -0.42], 0.088, ink)
  }
  return g.mesh()
}
