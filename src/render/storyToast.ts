import * as T from 'three'
import { Batch } from './craft'
import { elephant } from './india'
import { type Company, ease } from './storyStage'
import { detail, flash, sides } from './storyBusiness'
import { enamel as p, loop } from './storyProps'

function cup(g: Batch) {
  g.rod([0, 0, 0], [0, 0.045, 0], 0.155, p.gold, 0.091)
  g.rod([0, 0, 0], [0, 0.24, 0], 0.041, p.gold)
  g.rod([0, 0.148, 0], [0, 0.435, 0], 0.088, p.ice, 0.252)
  loop(g, [0, 0.436, 0], 0.241, 0.026, p.light, true)
  g.rod([0, 0.429, 0], [0, 0.443, 0], 0.212, p.ruby)
}
export function goblet(d: Company, size: number) {
  return detail(d, 'goblet', cup, 0, 0, size)
}

// The court's elephant has a single baked trunk in ordinary play. For the
// salute the same geometry ends at the forehead. Three articulated sections
// curl under a level glass. The two front knees fold and the hind feet stay
// planted while the centre of mass moves back.
function kneelingElephant(action: 'toast' | 'lift' | 'fan' = 'toast') {
  const root = new T.Group()
  const hide = 0x837784,
    ankle = 0x75657b
  const body = new Batch()
  elephant(body, false)
  const coat = body.mesh()
  root.add(coat)
  const joints = new T.Group()
  joints.position.set(0, 1.11, 1.365)
  coat.add(joints)
  const lengths = [0.492, 0.431, 0.337]
  let parent: T.Object3D = joints
  const trunk = lengths.map((length, i) => {
    const section = new Batch()
    const r = 0.196 - 0.034 * i
    section.rod([0, 0, 0], [0, 0, length], r, hide, r - 0.034)
    section.ball([0, 0, length], [r - 0.035, r - 0.035, r - 0.031], hide)
    const bone = section.mesh()
    bone.position.z = lengths[i - 1] ?? 0
    parent.add(bone)
    parent = bone
    return bone
  })
  let glass: T.Object3D | undefined
  if (action === 'toast') {
    const chalice = new Batch()
    cup(chalice)
    glass = chalice.mesh()
    glass.position.set(0, 0.065, lengths[2]!)
    trunk[2]!.add(glass)
  }
  const legs: { front: boolean; knee: T.Mesh; foot: T.Mesh }[] = []
  for (const front of [true, false])
    for (const side of sides) {
      const thigh = new Batch(),
        shin = new Batch()
      thigh.rod([0, 0, 0], [0, -0.351, 0], 0.217, ankle, 0.18)
      thigh.ball([0, -0.351, 0], [0.179, 0.166, 0.171], ankle)
      shin.rod([0, 0, 0], [0, -0.33, 0], 0.181, ankle, 0.143)
      shin.box([0, -0.343, 0.052], [0.341, 0.153, 0.386], 0x493846)
      loop(shin, [0, -0.208, 0], 0.167, 0.035, p.gold, true)
      for (const i of [-1, 0, 1])
        shin.ball([i * 0.117, -0.247, i ? 0.143 : 0.189], [0.047, 0.058, 0.045], p.light)
      const knee = thigh.mesh(),
        foot = shin.mesh()
      knee.position.set(side * 0.371, 0.77, front ? 0.548 : -0.534)
      foot.position.y = -0.351
      knee.add(foot)
      root.add(knee)
      legs.push({ front, knee, foot })
    }
  if (action === 'fan') {
    // Use the very same chain as the salute. The tip is part of the rig,
    // so the fan follows the curl even when a shot is played backwards.
    const tip = new T.Vector3()
    handles.set(root, (x, y) => {
      const local = root.worldToLocal(tip.set(x, y, root.position.z))
      const a = local.z - joints.position.z
      const b = joints.position.y - local.y
      const length = lengths[0]! + lengths[1]!,
        end = lengths[2]!
      const h = T.MathUtils.clamp(Math.hypot(a, b), length - end, length + end)
      const yaw = Math.atan2(b, a)
      const angle = (side: number, opposite: number) =>
        Math.acos(T.MathUtils.clamp((h * h + side * side - opposite * opposite) / (2 * h * side), -1, 1))
      const reach = yaw + angle(length, end)
      trunk[0]!.rotation.x = reach
      trunk[1]!.rotation.x = 0
      trunk[2]!.rotation.x = yaw - angle(end, length) - reach
      return trunk[2]!.localToWorld(tip.set(0, 0, end))
    })
    return root
  }
  function perform(t: number) {
    if (action === 'lift') {
      // Solve for a fixed tip on the lifting pole. The first two bones
      // form the upper reach. The last curls round the pole on the way up.
      const length = lengths[0]! + lengths[1]!,
        end = lengths[2]!
      const a = (lift.x - lift.handle) / lift.size - joints.position.z
      const b = joints.position.y - (liftHeight(t) + lift.pole) / lift.size
      const h = Math.hypot(a, b),
        angle = Math.atan2(b, a)
      const reach = angle + Math.acos((h * h + length * length - end * end) / (2 * h * length))
      const curl = angle - Math.acos((h * h + end * end - length * length) / (2 * h * end))
      trunk[0]!.rotation.x = reach
      trunk[1]!.rotation.x = 0
      trunk[2]!.rotation.x = curl - reach
      return
    }
    const bend = ease(t, 0.238, 1.154)
    const salute = ease(t, 0.781, 2.118)
    const slope = 0.121 * bend
    coat.rotation.x = slope
    coat.position.set(0, -0.193 * bend, -0.096 * bend)
    for (const { front, knee, foot } of legs) {
      const turn = (front ? -0.911 : 0.582) * bend
      knee.rotation.x = turn
      foot.rotation.x = -2 * turn
      knee.position.y = 0.088 + 0.682 * Math.cos(turn)
    }
    const a = 1.103 - 1.426 * salute,
      b = 0.322 - 1.215 * salute,
      c = -0.686 - 0.695 * salute
    trunk[0]!.rotation.x = a
    trunk[1]!.rotation.x = b - a
    trunk[2]!.rotation.x = c - b
    glass!.rotation.x = -c - slope
  }
  poses.set(root, perform)
  return root
}
const handles = new WeakMap<T.Object3D, (x: number, y: number) => T.Vector3>()
export function fanBearer(d: Company) {
  const root = d.place(
    d.single('fanBearer', () => kneelingElephant('fan')),
    -2.678,
    1.315,
    1.512,
    Math.PI / 2,
  )
  return handles.get(root)!
}
const poses = new WeakMap<T.Object3D, (t: number) => void>()
export function salute(d: Company, x: number, z: number, size = 0.96, turn = 0) {
  const model = d.place(
    d.single('toast', () => kneelingElephant()),
    x,
    z,
    size,
    turn,
  )
  d.during(poses.get(model)!)
}
const lift = { x: 4.064, handle: 1.591, size: 1.182, pole: 0.308, z: 1.534 }
function liftHeight(t: number) {
  return (
    1.448 * ease(t, 0.417, 2.403) + 0.085 * Math.sin(11 * t) * (ease(t, 2.012, 2.409) - ease(t, 2.412, 3.094))
  )
}
export function hoist(d: Company) {
  d.set('garden', 13.177, 0, 2.519, 0, 0.087)
  for (const i of sides) {
    const animal = d.place(
      d.single('hoist', () => kneelingElephant('lift')),
      i * lift.x,
      lift.z,
      lift.size,
      (-i * Math.PI) / 2,
    )
    d.during(poses.get(animal)!)
  }
  const stand = d.prop('grandstand', 0, -0.244, 1.121)
  const pole = detail(
    d,
    'carryingPole',
    (g) => {
      g.rod([-1.952, lift.pole, lift.z], [1.952, lift.pole, lift.z], 0.112, p.teak)
      for (const i of sides) {
        g.rod([i * 1.231, lift.pole, lift.z], [i * 1.231, lift.pole, -0.944], 0.108, p.teak)
        for (const x of [1.357, 1.815])
          g.rod([i * x, lift.pole, lift.z], [i * (x + 0.086), lift.pole, lift.z], 0.148, p.gold)
      }
    },
    0,
  )
  const shah = d.queen('shah', 0, 0.721, -0.473, 'flinch', 2, 0.731, 0.851)
  const sari = d.queen('sari', -4.219, lift.z, 0.955, 'point', 2, 0.721, 1.657)
  d.during((t) => {
    const y = liftHeight(t)
    d.look(13.177, 0, 2.519 + 0.211 * y, 0, 0.087)
    stand.position.y = pole.position.y = y
    shah.root.position.y = 0.851 + y
    shah.root.rotation.y = -0.473 + 0.718 * ease(t, 0.79, 1.65) - 0.994 * ease(t, 2.092, 2.916)
    shah.pose.upper.rotation.z += 0.167 * Math.sin(t * 7.5) * (ease(t, 0.42, 0.74) - ease(t, 2.376, 3.202))
    sari.pose.head.rotation.x -= 0.217 * ease(t, 0.725, 2.305)
  })
}

export function drum(d: Company, x: number, z: number, propose = false) {
  const player = d.folk('porter', x, z, -0.12, 'offer', 1.584)
  const wrist = d.performer(player).rightHand
  const barrel = detail(
    d,
    'drum',
    (g) => {
      g.rod([0, 0.173, 0], [0, 0.936, 0], 0.51, p.ruby)
      for (const y of [0.141, 0.925]) g.rod([0, y, 0], [0, y + 0.094, 0], 0.554, p.gold)
      g.rod([0, 0.999, 0], [0, 1.03, 0], 0.507, p.chalk)
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8,
          b = ((i + 1) * Math.PI) / 8
        g.rod(
          [0.542 * Math.sin(a), i % 2 ? 0.206 : 0.937, 0.542 * Math.cos(a)],
          [0.542 * Math.sin(b), i % 2 ? 0.937 : 0.206, 0.542 * Math.cos(b)],
          0.023,
          p.light,
        )
      }
    },
    x,
    z + 0.617,
  )
  const beater = detail(
    d,
    'sticks',
    (g) => {
      g.rod([0, 0, 0], [0.08, -0.27, 0.638], 0.036, p.teak)
      g.ball([0.08, -0.27, 0.638], [0.102, 0.094, 0.098], p.chalk)
    },
    x - 0.146,
    z + 0.12,
    1,
    0.03,
    1.386,
  )
  d.during((t) => {
    const stop = propose ? ease(t, 0.778, 1.09) : 0
    player.rotation.y = -0.12 + stop * 0.936
    player.rotation.z = -stop * 0.107
    const beat = Math.sin(t * 9.146)
    wrist.parent!.parent!.rotation.x -= (0.28 + beat * 0.137) * (1 - stop)
    wrist.getWorldPosition(beater.position)
    beater.rotation.x = (-0.12 - 0.347 * beat) * (1 - stop) - stop * 1.53
    beater.rotation.y = 0.288
    barrel.rotation.y = -0.116
  })
}
export function proposal(d: Company) {
  d.set('garden', 6.784, 0, 1.117, 0, 0.123)
  for (const i of sides) d.folk('baker', i * 2.569, -1.938, -i * 0.364, 'celebrate', 1.334)
  drum(d, -1.074, 0.081, true)
  const admirer = d.folk('weaver', 1.038, 0.251, -1.177, 'offer', 1.552)
  const { rightHand, leftHand } = d.performer(admirer)
  const caseBottom = detail(
    d,
    'ringCase',
    (g) => {
      g.box([0, 0, 0], [0.768, 0.214, 0.571], p.silk, undefined, 0.042)
      g.box([0, 0.109, 0], [0.709, 0.036, 0.506], p.rose)
    },
    1.162,
    0.694,
  )
  const ring = detail(
    d,
    'betrothal',
    (g) => {
      loop(g, [0, 0.199, 0.041], 0.178, 0.035, p.light)
      g.rock([0, 0.427, 0.06], [0.104, 0.11, 0.097], p.ice)
    },
    0,
  )
  const lid = detail(
    d,
    'velvetLid',
    (g) => {
      g.box([0, 0.117, 0.295], [0.767, 0.23, 0.576], p.silk, undefined, 0.044)
      g.box([0, 0.007, 0.295], [0.665, 0.027, 0.491], p.grape)
      g.box([0, 0.032, 0.589], [0.167, 0.104, 0.03], p.gold)
    },
    1.162,
    0.412,
  )
  const glow = flash(d, [0.236, 1.586, 0.911], 0.793, p.light, 1.61, 0.644)
  const palm = new T.Vector3()
  d.during((t) => {
    const kneel = ease(t, 0.147, 0.831),
      show = ease(t, 0.631, 1.135),
      open = ease(t, 1.134, 1.651)
    admirer.position.y = -0.338 * kneel
    admirer.rotation.z = 0.041 * kneel
    for (const hand of [leftHand, rightHand]) hand.parent!.parent!.rotation.x -= show * 0.611
    rightHand.getWorldPosition(caseBottom.position)
    caseBottom.position.lerp(leftHand.getWorldPosition(palm), 0.5)
    caseBottom.position.y += 0.145
    caseBottom.position.x -= 0.101
    caseBottom.position.z += 0.118
    ring.position.copy(caseBottom.position)
    ring.position.y += 0.126
    ring.scale.y = ease(t, 1.321, 1.652)
    ring.visible = ring.scale.y > 0
    glow.position.copy(caseBottom.position)
    glow.position.y += 0.544
    glow.position.z += 0.167
    lid.position.copy(caseBottom.position)
    lid.position.z -= 0.276
    lid.position.y += 0.139
    lid.scale.copy(caseBottom.scale)
    lid.rotation.x = -1.856 * open
    d.look(6.784 - 2.583 * ease(t, 0.737, 2.079), -0.051, 1.237, 0.291, 0.151)
  })
}
