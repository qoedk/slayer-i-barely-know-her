import { Group } from 'three'
import { battle } from '../data/battle'
import { building } from './buildings'
import { Batch, type V } from './craft'

const brass = 0xf6bf65,
  ebony = 0x472121,
  ivory = 0xffe6ad
export function roundel(g: Batch, x: number, y: number, z: number, r: number, cloth: number) {
  const at = (u: number, v: number, h: number): V => [x + u * r, y + v * r, z + h * r]
  g.rod(at(0, 0, -0.15), at(0, 0, 0), r, ebony, r, 20)
  g.rod(at(0, 0, 0), at(0, 0, 0.065), r, brass, r * 0.96, 20)
  g.rod(at(0, 0, 0.065), at(0, 0, 0.081), r * 0.88, cloth, r * 0.88, 20)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6,
      s = Math.sin(a),
      c = Math.cos(a)
    g.rock(at(0.78 * c, 0.78 * s, 0.1), [0.055 * r, 0.055 * r, 0.05 * r], ivory)
    if (i % 3 === 0)
      g.rod(at(0.27 * c, 0.27 * s, 0.09), at(0.68 * c, 0.68 * s, 0.09), 0.13 * r, ivory, 0.015 * r, 4)
  }
  g.ball(at(0, 0, 0.1), [0.29 * r, 0.29 * r, 0.2 * r], brass)
}

export function barracks(red = false) {
  const model = new Group(),
    g = new Batch()
  const cloth = red ? battle.colours.rival : battle.colours.home
  const hall = building('boathouse', 22)
  hall.scale.setScalar(0.85)
  hall.position.z = -0.2
  model.add(hall)
  for (const s of [-1, 1]) {
    const x = s * 1.34
    g.rod([x, -0.06, 1.46], [x, 3.54, 1.46], 0.094, ebony, 0.067)
    g.rock([x, 3.63, 1.46], [0.125, 0.24, 0.125], brass)
    g.rod([x - 0.44, 3.34, 1.46], [x + 0.44, 3.34, 1.46], 0.05, brass)
    for (let i = -4; i <= 4; i++) {
      const length = 1.28 - 0.079 * Math.abs(i)
      g.box(
        [x + i * 0.075, 3.31 - length / 2, 1.47 + 0.042 * Math.cos(i * 1.5)],
        [0.083, length, 0.067],
        Math.abs(i) === 4 ? brass : cloth,
      )
    }
    g.box([x, 2.77, 1.56], [0.28, 0.28, 0.044], ivory, [0, 0, 0.785])
    g.box([x, 2.77, 1.59], [0.151, 0.151, 0.044], cloth, [0, 0, 0.785])
    roundel(g, x, 1.13, 1.6, 0.417, cloth)
    for (const y of [0.22, 0.32, 1.64, 1.71, 3.16]) g.rod([x, y, 1.46], [x, y + 0.05, 1.46], 0.103, brass)
    for (let j = 0; j < 4; j++) {
      const z = j * 0.62 - 0.95
      g.rod([s * 1.38, 0.83, z], [s * 1.53, 0.83, z], 0.325, brass)
      g.rod([s * 1.53, 0.83, z], [s * 1.56, 0.83, z], 0.297, j % 2 ? cloth : ebony)
      g.ball([s * 1.57, 0.83, z], [0.07, 0.116, 0.116], brass)
    }
  }
  roundel(g, 0, 2.17, 1.52, 0.524, cloth)
  model.add(g.mesh())
  return model
}
