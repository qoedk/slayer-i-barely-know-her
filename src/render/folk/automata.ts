import { Group } from 'three'
import { Batch } from '../craft'
import type { Role } from '../../data/life'

const ink = 0x1d1b2c,
  iron = 0x45495c,
  ceramic = 0xeedcca,
  copper = 0xb05a28,
  steel = 0x92acbc,
  amber = 0xff9525,
  lamp = 0x52edff
const sides = [-1, 1]
const enamel = {
  fisher: 0x189faf,
  porter: 0xec791a,
  baker: 0xf1d6ad,
  weaver: 0xa87ddd,
  carpenter: 0xffbb29,
  child: 0xf06e3a,
}

// Each rigid segment is a single coloured mesh. Only the existing villager joints move.
function attach(g: Batch, parent: Group) {
  const part = new Group()
  part.add(g.mesh())
  parent.add(part)
  return part
}

export function machineBody(role: Role, body: Group, armoured: boolean, rival = false) {
  const g = new Batch(true),
    paint = armoured ? steel : rival ? 0xe53b79 : enamel[role]
  g.box([0, 44, 0], [32, 11, 22], ink)
  g.rod([0, 47, 0], [0, 62, 0], 10, steel)
  g.rod([0, 51, 0], [0, 56, 0], 13, copper)
  g.box([0, 69, 0], [34, 25, 24], iron)
  g.box([0, 72, 11], [31, 19, 6], paint)
  g.box([0, 67, -14], [26, 25, 9], ink)
  for (const d of sides) {
    g.box([d * 13.8, 66, -16.3], [4, 23, 6], steel)
    g.box([d * 14, 71, 14.4], [2.5, 17, 1.8], ceramic)
  }
  for (let i = 0; i < 3; i++) g.box([0, 60 + i * 6, -18.7], [19, 3, 2], i === 2 ? lamp : paint)
  g.rod([0, 69, 13], [0, 69, 15.2], 8, ink)
  g.rod([0, 69, 15.2], [0, 69, 16.3], 5.4, lamp)
  g.rod([0, 81, 0], [0, 93, 0], 8.3, steel)
  g.rod([0, 81, 0], [0, 84, 0], 10.3, ink)
  attach(g, body)

  if (armoured) {
    // A solid brow and continuous visor distinguish the army from two-eyed residents.
    const helmet = new Batch(true)
    helmet.box([0, 0, 0], [44, 34, 36], ink)
    helmet.box([0, -10, 11], [31, 12, 23], steel)
    for (let i = -1; i <= 1; i++) helmet.box([i * 6, -10, 22.7], [3.3, 7, 1.6], ink)
    helmet.box([0, 2, 18.5], [39, 7, 3.5], lamp)
    helmet.box([0, 11, 4], [49, 8, 39], iron)
    helmet.box([0, 17, -2], [14, 6, 36], steel)
    for (const d of sides) {
      helmet.box([d * 21, -3, 3], [7, 19, 29], ceramic)
      helmet.rod([d * 23, -2, 1], [d * 27, -2, 1], 6.1, copper)
    }
    return attach(helmet, body)
  }
  const head = new Batch()
  head.box([0, 0, 0], [41, 31, 32], ceramic, [0, 0, 0], 3.7)
  head.box([0, 0, 15], [38, 22, 6], ink, [0, 0, 0], 2.7)
  head.box([0, 14, 1], [43, 6, 36], paint)
  head.box([0, -13, 0], [31, 5, 31], iron)
  head.box([0, 0, -16], [28, 14, 3], iron)
  for (let j = -1; j <= 1; j++) head.box([j * 7, 0, -17.8], [3.7, 9, 1.8], ink)
  for (const d of sides) {
    head.rod([d * 19, -1, 0], [d * 23, -1, 0], 9, iron, 9, 8)
    head.rod([d * 23, -1, 0], [d * 25, -1, 0], 6, amber, 5.3, 8)
    if (role !== 'fisher') {
      head.box([d * 8, 1, 18], [5.3, 11, 2], lamp)
      head.box([d * 8, 4, 19], [4.4, 3, 1.4], 0xf5ffff)
    }
  }
  switch (role) {
    case 'porter':
      for (const d of sides) {
        head.box([d * 14, 19, -2], [6, 5, 28], iron)
        head.box([d * 14, 19, 10], [6.4, 5.3, 6], amber)
      }
      break
    case 'baker':
      head.rod([0, 16, 0], [0, 26, 0], 14, ceramic, 18, 8)
      head.rod([0, 26, 0], [0, 29, 0], 18, copper, 16, 8)
      head.rod([0, 29, 0], [0, 33, 0], 6, iron, 6, 8)
      break
    case 'weaver':
      for (const d of sides) {
        head.rod([d * 11, 16, 0], [d * 11, 31, 0], 6.1, copper)
        head.rod([d * 11, 19, 0], [d * 11, 28, 0], 7.3, paint)
        head.rod([d * 11, 28, 0], [d * 11, 31, 0], 8.6, iron)
      }
      break
    case 'carpenter':
      head.box([0, 15, 19], [46, 5, 9], paint)
      head.box([0, 19, -1], [9, 5, 33], iron)
      head.rod([0, 18, 15], [0, 18, 23], 7, ink)
      head.rod([0, 18, 23], [0, 18, 24], 5, 0xfffcba)
      break
    case 'fisher':
      head.rod([0, 0, 17], [0, 0, 21], 11, copper, 11, 12)
      head.rod([0, 0, 21], [0, 0, 23], 8, ink, 8, 12)
      head.ball([0, 0, 23], [6.5, 6.5, 3], lamp)
      head.rod([0, 15, 0], [0, 18, 0], 26, paint, 24, 10)
      head.rod([0, 18, 0], [0, 22, 0], 15, iron, 11, 10)
      break
    case 'child':
      head.rod([0, 16, 0], [0, 31, 0], 2.7, steel)
      head.ball([0, 32, 0], [6, 6, 6], lamp)
      break
  }
  return attach(head, body)
}

export function machineLimb(s: number, body: Group, figure: Group) {
  const upper = new Batch(true),
    lower = new Batch(true),
    leg = new Batch(true)
  upper.rod([0, 0, 0], [0, -19.5, 0], 4.7, steel)
  upper.rod([-s * 5, 0, 0], [s * 7, 0, 0], 8.6, iron)
  upper.rod([s * 7, 0, 0], [s * 9, 0, 0], 6.1, amber)
  upper.box([0, -9, 0], [12, 10, 12], ceramic)
  const shoulder = attach(upper, body)
  lower.rod([-s * 6, 0, 0], [s * 7, 0, 0], 5.7, ink)
  lower.rod([s * 6.8, 0, 0], [s * 8.2, 0, 0], 3.5, steel)
  lower.box([0, -8, 0], [11.3, 11, 11.3], amber)
  lower.rod([0, -12, 0], [0, -18, 0], 4.7, iron)
  lower.box([0, -17, 0], [11, 4, 8], steel)
  for (const d of sides) {
    lower.box([d * 4.3, -20, 1], [3.6, 8, 7.3], ink)
    lower.box([d * 3.1, -23, 1], [5, 3, 7.3], steel)
  }
  const elbow = attach(lower, shoulder)
  leg.rod([0, 0, 0], [0, -35, 0], 5.9, steel)
  leg.box([0, -8, 0], [13, 13, 14], iron)
  leg.rod([-s * 6, -17, 0], [s * 7, -17, 0], 6.8, ink)
  leg.rod([s * 7, -17, 0], [s * 8, -17, 0], 4.2, amber)
  leg.box([0, -26, 0], [13, 11, 13], ceramic)
  leg.box([0, -35, 3], [15, 9, 21], iron)
  leg.box([0, -36, 12], [15, 5, 5], amber)
  leg.box([0, -40, 3], [15.4, 4, 23], ink)
  const hip = attach(leg, figure)
  return { shoulder, elbow, hip }
}
