import { Group } from 'three'
import { Batch } from '../craft'
import type { Role } from '../../data/life'

const ink = 0x221f35,
  iron = 0x454059,
  brass = 0xc16b36,
  paint = 0xff952c,
  rim = 0xffebb5,
  light = 0x54f5fb
const stripe: Record<Role, number> = {
  porter: 0xff9f28,
  weaver: 0xb786fc,
  baker: 0x9bd944,
  carpenter: 0xf46136,
  fisher: 0x2ce6ee,
  child: 0xffed86,
}

// Same hand anchors as the other courts. The two forks meet around the shaft
// of the hammer, leaving room for a supply basket or a fishing line.
function piston(s: number, body: Group, compact: boolean) {
  const arm = new Batch(compact)
  arm.box([0, -8, 0], [10, 21, 11], paint, [0, 0, 0], 2.2)
  arm.rod([-7, 0, 0], [7, 0, 0], 7, ink)
  arm.rod([s * 7, 0, 0], [s * 8, 0, 0], 4, rim)
  arm.box([s * 5.2, -11, 0], [1.5, 8, 7.5], brass)
  const shoulder = new Group()
  body.add(shoulder)
  shoulder.position.set(s * 19.4, 75, 0)
  shoulder.add(arm.mesh())
  const rod = new Batch(compact)
  rod.rod([-6, 0, 0], [6, 0, 0], 5, iron)
  rod.rod([s * 6, 0, 0], [s * 7, 0, 0], 3, paint)
  rod.rod([0, 0, 0], [0, -14, 0], 3.7, rim)
  rod.box([0, -13, 0], [11, 7, 10], ink)
  for (const d of [-1, 1]) {
    rod.box([d * 4.8, -18, 0], [3, 10, 6], paint, [0, 0, d * 0.15])
    rod.box([d * 3.4, -22, 0], [4, 2.4, 6], brass)
  }
  const elbow = new Group()
  shoulder.add(elbow)
  elbow.position.y = -19.5
  const hand = new Group()
  hand.position.y = -19
  elbow.add(rod.mesh(), hand)
  return { s, hip: undefined, shoulder, elbow, hand }
}

export function hauler(body: Group, figure: Group, role: Role, compact: boolean, rival: boolean) {
  // The drive stays on the quay while the upper carriage pivots into a stroke.
  const plate = rival ? 0xe53b79 : paint
  const base = new Batch(compact)
  base.box([0, 22, -2], [42, 24, 36], iron, [0, 0, 0], 4)
  base.rod([0, 27, -2], [0, 43, -2], 15, brass)
  base.box([0, 27, 17], [25, 7, 4], ink)
  for (const d of [-1, 1]) {
    const x = d * 21
    base.box([x, 14, -3], [16, 28, 49], ink, [0, 0, 0], 5)
    base.box([x, 29, -3], [18, 6, 47], plate, [0, 0, 0], 2)
    for (let i = 0; i < 5; i++) {
      base.box([x, 4 + i * 5, 21], [14, 2.2, 3], iron)
      base.box([x, 4 + i * 5, -27], [14, 2.2, 3], iron)
    }
    base.box([d * 9, 27, 19.5], [5, 4, 2], rim)
    for (const z of [-14, 9]) base.rod([x + d * 7, 14, z], [x + d * 9, 14, z], 10, iron, 10, 12)
  }
  // The stationary tensioner and tread share a draw. Both drive wheels turn
  // on a common axle so a busy port still has eight draws per idle worker.
  const wheel = new Batch(compact)
  for (const d of [-1, 1]) {
    base.rod([30 * d, 14, -14], [31 * d, 14, -14], 7.6, brass, 7.6, 10)
    base.rod([31 * d, 14, -14], [33 * d, 14, -14], 3, ink)
    wheel.rod([30 * d, 0, 0], [31 * d, 0, 0], 7.6, brass, 7.6, 10)
    wheel.box([d * 31.5, 0, 0], [1, 3, 14], rim)
    wheel.rod([31 * d, 0, 0], [33 * d, 0, 0], 3, ink)
  }
  const axle = wheel.mesh()
  axle.name = 'drive-roller'
  axle.position.set(0, 14, 9)
  figure.add(base.mesh(), axle)
  const trunk = new Batch(compact)
  trunk.rod([0, 31, -1], [0, 76, 0], 11, iron, 15)
  trunk.box([0, 62, -1], [35, 43, 29], plate, [0, 0, 0], 4.8)
  trunk.box([0, 61, 13], [25, 26, 4], ink, [0, 0, 0], 1.6)
  trunk.box([0, 69, 16], [18, 4, 2], stripe[role])
  for (const x of [-7, 0, 7]) trunk.box([x, 57, 16], [3, 11, 2], iron)
  trunk.box([0, 64, -20], [32, 37, 15], iron, [0, 0, 0], 3)
  for (const x of [-8, 8]) {
    trunk.rod([x, 47, -25], [x, 77, -25], 6.5, brass)
    trunk.rod([x, 68, -25], [x, 75, -25], 6.8, light)
    trunk.rod([x, 76, -25], [x, 81, -25], 5, ink)
  }
  trunk.rod([0, 79, 0], [0, 93, 0], 11, ink)
  body.add(trunk.mesh())
  // A single turret lens and a striped lifting loop read from above and behind.
  const scope = new Batch(compact)
  scope.box([0, 0, 0], [52, 35, 38], iron, [0, 0, 0], 6)
  scope.box([0, 2, 3], [53, 32, 31], plate, [0, 0, 0], 5)
  scope.box([0, 1, 18], [49, 27, 9], ink, [0, 0, 0], 4)
  scope.rod([0, 1, 20], [0, 1, 25], 13, rim, 13, 14)
  scope.rod([0, 1, 25], [0, 1, 27], 10, ink, 10, 14)
  scope.rod([0, 1, 27], [0, 1, 28], 7, light, 7, 12)
  scope.rod([-2, 4, 28], [-2, 4, 29], 2, 0xf5ffff)
  for (const s of [-1, 1]) {
    scope.rod([s * 25, 1, -1], [s * 29, 1, -1], 9, ink)
    scope.rod([s * 29, 1, -1], [s * 30, 1, -1], 5, brass)
    scope.box([s * 11, 20, -3], [5, 12, 6], ink)
    scope.box([s * 9, 2, -20], [9, 17, 3], brass)
  }
  scope.box([0, 26, -3], [27, 6, 7], stripe[role])
  for (const x of [-7, 3]) scope.box([x, 26, -3], [4, 6.6, 7.6], ink, [0, 0, -0.28])
  scope.box([0, -4, -20], [7, 6, 3], light)
  const face = new Group()
  face.name = 'inspection-lens'
  face.add(scope.mesh())
  face.position.y = 100
  body.add(face)
  return {
    face,
    left: piston(1, body, compact),
    right: piston(-1, body, compact),
    move(t: number, moving: boolean, reach: number) {
      // Pivot at the waist. The shaft stays in its socket on a deep mining stroke.
      const lean = reach > 0 ? body.rotation.x : 0
      body.position.z = -Math.sin(lean) * 32
      if (reach > 0) body.position.y = 32 * (1 - Math.cos(lean)) - reach * 3
      if (moving) axle.rotation.x = t * 11
    },
  }
}
