import * as T from 'three'
import { Batch, type V, glow } from './craft'
import { enamel as p, loop } from './storyProps'
import { type Company, ease, tween } from './storyStage'
import type { Character } from '../i18n/storyCast'
import type { Scenic } from '../data/storyScenery'
import { marchSounds, type Backdrop } from '../data/storyFilm'
import { inscriptions as ink } from '../i18n/storyScript'

export type Blocking = Record<string, (d: Company) => void>
export type Actor = ReturnType<Company['queen']>
export const sides = [-1, 1]
export const panel = ['never', 'yumi', 'joan'] as const
export const turn = Math.PI / 2
export function detail(
  d: Company,
  key: string,
  draw: (g: Batch) => void,
  ...at: [x: number, z?: number, size?: number, turn?: number, y?: number]
) {
  return d.place(
    d.single('detail.' + key, () => {
      const g = new Batch()
      draw(g)
      return g.mesh()
    }),
    ...at,
  )
}
export function flash(d: Company, at: V, size: number, colour = p.light, start = 0.37, length = 0.63) {
  const lamp = d.place(
    d.single('spark.' + colour, () => glow(0, 0, 0, 1, colour)),
    at[0],
    at[2],
    1,
    0,
    at[1],
  )
  d.during((t) =>
    lamp.scale.setScalar(
      size * (ease(t, start, start + length * 0.23) - ease(t, start + length * 0.23, start + length)),
    ),
  )
  return lamp
}
export function head(q: Actor) {
  return q.pose.head.getWorldPosition(new T.Vector3())
}
export function push(d: Company, q: Actor, width = 4.09, from = 6.47, offset = 0, start = 0.18, end = 3.155) {
  d.during((t) => {
    const p = head(q)
    d.look(tween(from, width, ease(t, start, end)), p.x + offset, p.y + 0.061, p.z, 0.019)
  })
}
export function reaction(
  d: Company,
  who: Character,
  act: Parameters<Company['queen']>[4],
  set: Backdrop = 'garden',
  turn = -0.23,
) {
  d.set(set)
  const q = d.queen(who, 0, 0, turn, act)
  push(d, q, 3.8, 5.4)
  return q
}
export function carried(
  d: Company,
  person: Actor,
  kind: Scenic,
  side = -1,
  size = 0.6,
  lift = 0,
  front = 0.066,
) {
  const item = d.prop(kind, 0, 0, size)
  const pos = new T.Vector3()
  d.during(() => {
    item.position.copy(d.hand(person, side, pos))
    item.position.y += lift
    item.position.z += front
  })
  return item
}
// The last joint of a villager is the palm. Turn the elbow in its own
// plane, then aim the whole arm at the object, without stretching either
// bone. The wrist follows the body's animated position and scale.
export function reachWith(hand: T.Object3D) {
  const elbow = hand.parent!
  const shoulder = elbow.parent!
  const upper = elbow.position.length()
  const lower = hand.position.length()
  const target = new T.Vector3(),
    forward = new T.Vector3(0, 0, 1)
  const turn = new T.Quaternion()
  return (point: T.Vector3) => {
    shoulder.parent!.worldToLocal(target.copy(point)).sub(shoulder.position)
    const length = Math.max(Math.abs(upper - lower), Math.min(upper + lower, target.length()))
    const bend = Math.acos(
      T.MathUtils.clamp((length * length - upper * upper - lower * lower) / (2 * upper * lower), -1, 1),
    )
    const offset = Math.atan2(lower * Math.sin(bend), upper + lower * Math.cos(bend))
    shoulder.rotation.set(offset - Math.PI / 2, 0, 0)
    elbow.rotation.set(-bend, 0, 0)
    shoulder.quaternion.premultiply(turn.setFromUnitVectors(forward, target.normalize()))
  }
}

// Aim the inside arm in shoulder space, starting from the court's actual
// animated pose. The glove and the wrist differ with stance and costume.
export function reachFor(actor: Actor, side: number) {
  const { arm, wrist } = actor.pose.sides[side < 0 ? 0 : 1]!
  const rest = new T.Vector3()
  const now = new T.Vector3(),
    aim = new T.Vector3(),
    arc = new T.Quaternion()
  return (target: T.Vector3, amount: number) => {
    if (!amount) return
    actor.pose.upper.worldToLocal(aim.copy(target)).sub(arm.position)
    rest.set(...wrist).sub(arm.position)
    now.copy(rest).applyQuaternion(arm.quaternion)
    const ratio = Math.min(1.16, Math.max(0.9, aim.length() / rest.length()))
    arm.scale.setScalar(tween(1, ratio, amount))
    arc.setFromUnitVectors(now.normalize(), aim.normalize()).multiply(arm.quaternion)
    arm.quaternion.slerp(arc, amount)
  }
}
// Keep the prop with its original owner until the palms actually meet.
export function meet(d: Company, left: Actor, right: Actor, from: number, to: number) {
  const pair = [left, right].map((q, i) => {
    const sign = i ? 1 : -1
    return { q, solve: reachFor(q, -sign), x: q.root.position.x, yaw: q.root.rotation.y, sign }
  })
  const aim = new T.Vector3()
  d.during((t) => {
    const u = (t - from) / (to - from)
    const reach = ease(u, -0.095, 0.38) - ease(u, 0.657, 1.174)
    for (const { q, solve, x, yaw, sign } of pair) {
      q.root.position.x = tween(x, sign * 0.927, reach)
      q.root.rotation.y = tween(yaw, -sign * 0.314, reach)
      q.pose.head.rotation.y -= sign * reach * 0.32
      q.pose.head.rotation.x += 0.217 * reach
      solve(aim.set(sign * 0.091, 1.946, 0.254), reach)
    }
  })
  return (t: number) => ease((t - from) / (to - from), 0.417, 0.614)
}
// The silent reversal in the boat repeats the same coronation in reverse.
// The wearer bows to bring her forehead within reach. The band leaves
// the palm only as the leading edge meets the headdress.
export function coronation(
  d: Company,
  giver: Actor,
  wearer: Actor,
  size: number,
  remove = false,
  kneeling = false,
  begin = 0,
) {
  const crown = d.prop('crown', 0, 0, size)
  const side = remove ? -1 : 1
  const lift = reachFor(giver, side)
  const rim = new T.Vector3(),
    palm = new T.Vector3(),
    aim = new T.Vector3()
  d.during((now) => {
    crown.visible = now >= begin
    if (!crown.visible) return
    const t = now - begin
    const approach = ease(t, 0.159, 1.361) - ease(t, 1.93, 3.124)
    const reach = ease(t, 0.276, 1.419) - ease(t, 1.846, 2.966)
    const change = ease(t, 1.485, 1.78)
    const onHead = remove ? 1 - change : change
    giver.root.position.x = -side * tween(1.276, 0.672, approach)
    wearer.root.position.x = side * tween(1.276, 0.816, approach)
    giver.root.rotation.y = side * tween(0.69, 0.382, approach)
    wearer.root.rotation.y = -side * tween(0.69, 1.169, approach)
    giver.pose.head.rotation.y += side * 0.463 * reach
    giver.pose.head.rotation.x -= 0.276 * reach
    const { upper, hem } = wearer.pose
    const dip = (kneeling ? 0.142 : 0.477) * approach
    upper.position.z -= Math.sin(dip) * 52
    upper.position.y += 52 * (1 - Math.cos(dip)) - (kneeling ? 3.8 : 15.2) * approach
    upper.rotation.x += dip
    if (hem) {
      hem.position.y -= (kneeling ? 3.8 : 15.2) * approach
      hem.scale.y *= 1 - approach * (kneeling ? 0.058 : 0.237)
    }
    wearer.pose.head.getWorldPosition(rim)
    rim.x -= 0.194 * side * approach
    rim.y += tween(0.557, 0.369, approach)
    rim.z += 0.073
    aim.copy(rim)
    aim.x -= 0.354 * size * side
    aim.z += 0.086
    aim.y += 0.057
    lift(aim, reach)
    d.hand(giver, side, palm)
    palm.x += 0.354 * size * side
    palm.y -= 0.057
    palm.z += tween(0.152, -0.086, reach)
    crown.position.copy(palm).lerp(rim, onHead)
    crown.rotation.z = side * approach * 0.234
    crown.rotation.x = (kneeling ? 0.229 : 0.076) * onHead
  })
}
export function pass(
  d: Company,
  prop: Scenic,
  first: Actor,
  next: Actor,
  size: number,
  lift = 0,
  from = 0.51,
  to = 2.27,
  backwards = false,
) {
  const item = d.prop(prop, 0, 0, size)
  const exchange = meet(d, first, next, from, to)
  const a = new T.Vector3(),
    b = new T.Vector3()
  d.during((t) => {
    const f = backwards ? 1 - exchange(t) : exchange(t)
    item.position.copy(d.hand(first, 1, a)).lerp(d.hand(next, -1, b), f)
    item.position.y += lift
    item.position.z += 0.099
    item.rotation.y = 0.52 - f
  })
  return item
}
export function talk(
  d: Company,
  one: Character,
  other: Character,
  set: Backdrop,
  act: Parameters<Company['queen']>[4] = 'inspect',
  act2: Parameters<Company['queen']>[4] = 'show',
) {
  d.set(set, 7.36, 0, 1.757)
  return [d.queen(one, -1.276, 0, 0.69, act), d.queen(other, 1.276, 0, -0.69, act2)] as const
}
export function cloth(d: Company, actor: Actor, side: number, bandage = false) {
  const obj = detail(
    d,
    'linen.' + bandage,
    (g) => {
      if (bandage) {
        for (let i = 0; i < 4; i++)
          loop(g, [0, i * 0.029 - 0.024, i * 0.014], 0.093, 0.037, i === 2 ? p.light : p.chalk, true)
        g.rod([0, 0.045, 0], [0.159, 0.006, 0.04], 0.052, p.jade, 0.023)
      } else {
        // A corner held between two fingers, with three falling folds.
        // Leave the red seal to the postmistress.
        for (let i = -1; i <= 1; i++) {
          const x = i * 0.201
          const y = -0.502 + i * 0.068
          const z = i * i * 0.061
          g.rod([0, 0.082, 0], [x, y, z], 0.044, i ? p.chalk : p.pearl, 0.128, 7)
          g.rod([x, y, z], [x * 1.02, y - 0.022, z], 0.128, p.jade, 0.129, 7)
          g.rod([x * 1.02, y - 0.022, z], [x * 1.06, y - 0.069, z], 0.129, p.chalk, 0.131, 7)
        }
      }
    },
    0,
  )
  d.during((t) => {
    obj.position.copy(d.hand(actor, side))
    obj.position.z += bandage ? 0.007 : 0.129
    if (!bandage) obj.rotation.z = 0.132 * Math.sin(t * 3.343) - side * 0.176
  })
  return obj
}
export function lineUp(
  d: Company,
  who: Character,
  count = 6,
  z = -1.24,
  kind: Parameters<Company['troop']>[1] = 'guard',
  travel = 0,
  offset = 0,
) {
  return Array.from({ length: count }, (_, i) => {
    const x = (i - (count - 1) * 0.5) * 1.417 + offset
    const guard = d.troop(who, kind, x, z, travel ? Math.sign(travel) * 1.29 : -x * 0.078, !!travel)
    if (travel) d.move(guard, [x + travel, 0, z + 0.64], i * 0.105, 2.964 + 0.105 * i)
    return guard
  })
}
export function mounted(d: Company, who: Character, dir = 1, count = 3) {
  for (let n = 0; n < count; n++) {
    const x = dir * (-4.5 - 2.67 * n),
      z = -n * 1.17
    const horse = d.animal(false, x, z, 1.247 * dir, 1.46, true)
    const rider = d.troop(who, 'guard', x, z, 1.247 * dir, true)
    rider.scale.setScalar(1.087)
    rider.position.y = 1.069
    d.move(horse, [x + 8 * dir, 0, z + 1.57], 0, 4)
    d.move(rider, [x + 8 * dir, 1.069, z + 1.57], 0, 4)
  }
}
export function arch(d: Company, x = 0, z = -1.79, size = 1, rise = 0) {
  d.prop('gate', x, z, size, 0, rise)
  return d.prop('beam', x, z, size, 0, 3.296 * size + rise)
}
export function fire(d: Company, x: number, z: number, size = 1, y = 0) {
  const f = d.prop('fire', x, z, size, 0, y)
  d.during((t) => {
    f.scale.y = size * (0.944 + 0.106 * Math.sin(13 * t + x) + 0.085 * Math.cos(23 * t))
  })
  return f
}
export function splash(d: Company, x: number, z: number, start: number, count = 12) {
  for (let i = 0; i < count; i++) {
    const a = i * 2.39
    const bead = detail(
      d,
      'spray',
      (g) => g.ball([0, 0, 0], [0.064, 0.108, 0.053], p.ice),
      x,
      z,
      1,
      0,
      -0.239,
    )
    d.move(
      bead,
      [x + Math.sin(a), -0.2, z + Math.cos(a)],
      start,
      start + 0.73 + 0.037 * i,
      0.67 + 0.44 * Math.sin(a),
    )
  }
}
export function pier(d: Company, x: number, z = 0) {
  return detail(
    d,
    'pier',
    (g) => {
      for (let n = -4; n <= 4; n++) g.box([0, 0.125, n * 0.59], [4.613, 0.282, 0.571], n % 2 ? p.teak : p.oak)
      for (const i of sides)
        for (const j of sides) {
          g.rod([i * 2.13, -0.41, j * 2.26], [i * 2.13, 0.683, j * 2.26], 0.117, p.teak)
          g.rod([i * 2.13, 0.499, j * 2.26], [i * 2.13, 0.62, j * 2.26], 0.133, p.light)
        }
    },
    x,
    z,
  )
}
export function gateWatch(
  d: Company,
  who: Character,
  side: Character,
  kind: 'guard' | 'catapult' | 'archer' = 'guard',
) {
  if (kind === 'catapult') {
    d.set('lane', 12.489, 0, 1.625, 0, 0.276)
    d.town('hero', 0, -4.278, 0.341)
    arch(d, 0, -1.751)
    d.queen(who, 0, 0.276, 0.241, 'point')
    for (const i of sides) {
      const wheels = d.troop(side, kind, i * 3.682, -0.216, -i * 0.375)
      d.move(wheels, [i * 3.252, 0, 1.028], 0.422, 2.118)
    }
    return
  }
  d.set('lane', 10.27, 0, 1.72, 0, 0.221)
  arch(d, -1.02, -1)
  d.queen(who, -1.019, -0.411, 0.182, 'point')
  for (const i of sides) d.troop(side, kind, i * 2.81, 0.128, -i * 0.62)
}
export function honours(d: Company, kind: 'score' | 'fan' | 'three', y = 0) {
  const judges = d.judges(-0.8, y)
  judges.forEach((q, i) => {
    const card = carried(d, q, kind, -1, 0.91, 0, 0.443)
    d.during((t) => {
      const f = ease(t, kind === 'fan' ? 0.386 : 0.49 + i * 0.277, kind === 'fan' ? 0.531 : 1.168 + i * 0.277)
      card.rotation.z = tween(-0.675, 0.389, f)
      card.scale.x = kind === 'fan' ? 0.108 + 0.9 * f : 0.913
      card.position.y -= 0.851 * (1 - f)
      if (kind === 'fan') {
        card.position.y -= 0.478
        card.position.x -= 0.223
        card.scale.multiplyScalar(0.803)
      }
    })
  })
  return judges
}
export function panelAtTable(d: Company, kind: 'score' | 'fan' | 'three') {
  d.set('garden', 9.381, 0, 1.57)
  honours(d, kind)
  for (const i of sides) d.prop('table', i * 1.647, 0.617)
}
export function banner(
  d: Company,
  x: number,
  z: number,
  style: 'pennant' | 'standard' | 'pennon',
  start = 0,
) {
  const flag = d.prop(style, x, z, 1.33, 0, -2.16)
  d.move(flag, [x, 0.574, z], start, start + 1.44)
  d.during((t) => (flag.rotation.y = 0.194 * Math.sin(2.138 * t + x)))
  return flag
}
export function landing(d: Company, late = false) {
  d.set(late ? 'night' : 'river', 10.41, 0, 1.6, 0, 0.286)
  pier(d, -3.38)
  d.prop('gate', -3.07, -1.46, 0.795, 0, 0.26)
  const ship = d.ship('hero', 4, -0.14, -1.155, 0.73)
  d.move(ship, [1.41, 0.138, 0.331], 0, 2.75)
  for (let i = 0; i < 3; i++)
    d.move(
      d.troop('hero', 'guard', -1.6 - i * 0.999, -0.9, -0.26, true),
      [-2.111 - i * 0.998, 0.267, 0.685],
      0,
      2.675,
    )
}
export function owner(d: Company, x = 0, z = 0, y = 0, act: Parameters<Company['queen']>[4] = 'show') {
  return (d.run.owner === 'Both' ? (['yrsa', 'autumn'] as const) : (['neighbour'] as const)).map(
    (who, i, list) =>
      d.queen(who, x + (i - (list.length - 1) * 0.5) * 2.263, z, 0.272 * (0.5 - i), act, 2, 1, y),
  )
}
export function bridge(d: Company, carts = false) {
  d.set('river', 10.25, 0, 1.01, 0, 0.332)
  d.prop('bridge', 0)
  for (const i of sides) {
    const x = i * 2.786
    if (carts) d.move(d.prop('cart', x, -0.73, 0.893, -i * turn), [i * 1.779, 0, -0.73], 0.2, 2.57)
    else d.troop('neighbour', 'guard', x, -0.83, -i * 0.588)
    banner(d, x, 1, carts ? 'pennant' : 'standard', 0.433 + i * 0.424)
  }
}
export function door(d: Company, x = 0, z = -1) {
  const frame = d.prop('door', x, z)
  for (const [ms] of marchSounds.knocks) {
    const t = ms / 1000
    flash(d, [x + 0.75, 1.54, z + 0.42], 0.836, p.light, t, 0.306)
  }
  d.during((t) => (frame.rotation.z = 0.022 * Math.sin(t * 35) * (ease(t, 0.35, 0.55) - ease(t, 1.37, 1.56))))
  return frame
}
export function orderCard(d: Company, lines: string[], width = 3.098) {
  d.set('supper', 5.31, 0, 1.951, 0, 0.031)
  d.prop('table', 0, -0.489, 0.894)
  const card = d.titling(lines, [0, 1.961, 0.397], width, 0.497)
  d.prop('seal', width * 0.512, 0.501, 1, 0, 1.715)
  d.during((t) => (card.rotation.y = -0.062 + 0.41 * (1 - ease(t))))
}
export function tally(d: Company) {
  d.set('garden', 7.46, 0, 1.31, 0, 0.266)
  d.prop('table', 0)
  d.prop('sash', 0, 0.379, 1.44, 0, 1.082)
  d.titling([ink.vote], [0, 2.433, -0.393], 1.2, 0.36)
}
