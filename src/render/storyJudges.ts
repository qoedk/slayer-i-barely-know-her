import { Vector3 } from 'three'
import { pageant } from '../data/storyFilm'
import { inscriptions } from '../i18n/storyScript'
import { enamel } from './storyProps'
import { type Company, ease, tween } from './storyStage'
import { coronation, flash, head, push, reachFor, reachWith, sides, talk } from './storyBusiness'
import { fanBearer } from './storyToast'

export function slowTurn(d: Company) {
  d.set('jewel', 12.834, 0, 2.824)
  d.prop('stairs', 0, 0.094)
  for (const i of sides)
    for (let k = 0; k < 3; k++) {
      const guard = d.troop('contender', 'guard', i * 2.347, 1.5 - k * 1.204, -i * 0.33, true)
      d.move(guard, [i * 2.58, 0, 2.691 - k * 1.14], 0, 2.923)
    }
  const q = d.queen('never', 0, -1.36, 0.128, (t) => (t < pageant.steps ? 'march' : 'show'), 2, 0.884, 1.977)
  d.during((t) => {
    // Six treads on the palace stair. Settle the skirt on the last one
    // and stop walking before the turn.
    const steps = 5 * ease(t, 0, pageant.steps)
    const n = Math.floor(steps)
    const down = n + ease(steps - n, 0.281, 0.726)
    q.root.position.set(0.13, 1.962 - down * 0.321, -1.446 + steps * 0.608)
    q.root.rotation.y = 0.126 + 2 * Math.PI * ease(t, pageant.steps, pageant.turn)
    const near = ease(t, 1.876, 5.218)
    d.look(tween(12.81, 8.48, near), 0, tween(2.596, 1.788, near), 0, 0.149)
  })
}

export function drawers(d: Company) {
  d.set('jewel', 13.368, 0, 2.519)
  d.prop('chute', -0.167, -2.834, 1.283)
  const judges = d.judges(-1.532)
  const landing = d.prop('drawers', 0, 0.944)
  const card = d.prop('score', 2.693, 1.462, 0.963)
  const joan = judges[2]!,
    lift = reachFor(joan, 1)
  const aim = new Vector3()
  d.during((t) => {
    const f = ease(t, 0.068, pageant.impact)
    const y = 1.392 * (1 - f) + 0.294 * (ease(t, 1.29, 1.437) - ease(t, 1.437, 1.724))
    landing.position.set(0, y, -0.464 + 1.741 * f)
    for (const [i, q] of judges.entries()) q.root.position.set((i - 1) * 1.856, y + 0.19, -1.216 + 1.757 * f)
    const up = ease(t, 1.478, 2.281)
    card.visible = f > 0.959
    lift(aim.set(2.757, y + 1.467 + 0.708 * up, 1.342), 1)
    card.position.copy(d.hand(joan, 1, aim))
    card.rotation.z = tween(-0.233, -0.064, up)
    d.look(tween(13.71, 11.168, f), 0, tween(2.909, 1.987, f), 0, 0.09)
  })
}

export function crowned(d: Company) {
  const [out, winner] = talk(d, 'hostess', 'contender', 'garden', 'show', 'smile')
  d.audience()
  coronation(d, out, winner, 0.748)
  d.look(9.829, 0, 1.861, 0, 0.084)
}

export function fanFace(d: Company) {
  d.set('garden', 10.812, -0.6, 2.296)
  const hold = fanBearer(d)
  const q = d.queen('shah', 0.917, 0.027, -0.212, 'flinch')
  const fan = d.prop('fan', 0, 0, 1.392)
  d.during((t) => {
    const f = ease(t, 0.239, pageant.cover)
    const face = head(q)
    fan.position.copy(hold(tween(0.126, face.x, f), tween(3.128, face.y - 0.731, f)))
    fan.rotation.z = 0.268 * (1 - f)
    d.look(tween(11.329, 9.537, f), tween(-0.667, -0.402, f), tween(2.23, 1.792, f), 0, 0.048)
  })
}

export function twitch(d: Company) {
  d.set('garden', 9.883)
  for (const i of sides) {
    const player = d.folk('porter', i * 2.426, -0.648, -i * 0.49, 'offer', 1.583)
    const horn = d.prop('trumpet', 0, 0, 1.088, -i * 0.555)
    const { face, leftHand, rightHand } = d.performer(player)
    const hold = reachWith(leftHand),
      brace = reachWith(rightHand)
    const lip = new Vector3(),
      tip = new Vector3()
    d.during((t) => {
      horn.rotation.x = -0.065 + 0.038 * Math.sin(7.5 * t)
      face.localToWorld(lip.set(0, -7.72, 16.9))
      tip.set(0, 0.42, -0.393).multiply(horn.scale).applyQuaternion(horn.quaternion)
      horn.position.copy(lip).sub(tip)
      hold(horn.localToWorld(tip.set(-0.075, 0.195, -0.158)))
      brace(horn.localToWorld(tip.set(0.075, 0.296, -0.048)))
    })
  }
  const q = d.queen('sari', 0.053, 0.21, -0.135, 'smile')
  push(d, q, 5.982, 9.846, 0, 0.364, 3.415)
  d.during((t) => {
    const f = ease(t, 1.226, 2.718) * Math.sin(t * 19.887)
    q.pose.head.rotation.z += 0.046 * f
    q.pose.expression(0, 0.32, 0.972 * f)
  })
}

export function alone(d: Company) {
  d.set('garden', 10.657)
  d.audience(8)
  const q = d.queen('contender', 0, 0, 0.068, 'show')
  push(d, q, 6.884, 10.447)
}

export function diamondPrize(d: Company) {
  d.set('jewel', 9.287, 0, 1.907)
  const q = d.queen('contender', 0, -0.526, 0.15, 'flinch')
  const open = reachFor(q, 1),
    point = new Vector3()
  const fan = d.prop('fan', 0, 1.27, 1.813)
  const award = d.titling(inscriptions.next, [0, 1.538, 1.521], 2.36, 0.277, 0, '#ffe5ae')
  d.during((t) => {
    const f = ease(t, 0.27, 1.257),
      reveal = ease(t, 1.252, pageant.prize)
    open(point.set(0.094, 1.034, 0.954), 1)
    fan.position.copy(d.hand(q, 1, point))
    fan.scale.x = 0.165 + 1.811 * f
    award.position.copy(fan.position)
    award.position.y += 1.01
    award.position.z += 0.172
    award.scale.x = 2.36 * reveal
    award.visible = reveal > 0
    const focus = ease(t, 0.111, 1.532)
    d.look(
      tween(9.496, 5.504, focus),
      fan.position.x,
      tween(1.942, award.position.y - 0.105, focus),
      fan.position.z,
      0.024,
    )
  })
  for (let n = -2; n <= 2; n++) {
    const glint = flash(d, [0, 0, 0], 0.168, enamel.pearl, 1.799 + n * 0.138, 0.731)
    d.fit(() => {
      glint.position.copy(fan.position)
      glint.position.x += n * 0.513
      glint.position.y += 1.606 - 0.094 * n * n
      glint.position.z += 0.193
    })
  }
}

export function nextChair(d: Company) {
  d.set('jewel', 9.452, 0, 1.821, 0, 0.182)
  const q = d.queen('hostess', -0.658, 0.416, 0.84, 'listen')
  const chair = d.prop('little', 0.918, 0.243, 1.428)
  const rule = d.prop('rule', 0, 0, 1.162)
  const measure = reachFor(q, 1),
    point = new Vector3()
  d.during((t) => {
    const f = ease(t, 0.35, 1.834)
    // Lean from the waist to lay the rule across the two armrests.
    const { upper, hem, head } = q.pose
    const dip = 0.622 * f
    upper.position.z -= Math.sin(dip) * 52
    upper.position.y += 52 * (1 - Math.cos(dip)) - 6.27 * f
    upper.rotation.x += dip
    if (hem) {
      hem.scale.y *= 1 - 0.111 * f
      hem.position.y -= 6.27 * f
    }
    head.rotation.x += 0.19 * f
    const angle = tween(Math.PI / 2, 0, f)
    rule.rotation.z = angle
    const x = chair.position.x - 0.551 * rule.scale.x
    const y = 0.81 * chair.scale.y + 0.063 * rule.scale.y
    measure(point.set(x, y + 0.416 * (1 - f), chair.position.z + 0.249), 1)
    rule.position.copy(d.hand(q, 1, point))
    rule.position.x += rule.scale.x * (0.551 * Math.cos(angle) + 0.063 * Math.sin(angle))
    rule.position.y += rule.scale.x * (0.551 * Math.sin(angle) - 0.063 * Math.cos(angle))
    // Once laid flat, let the hand rest on the rule without the idle
    // animation lifting it off the chair.
    rule.position.lerp(
      point.set(chair.position.x, 0.81 * chair.scale.y, chair.position.z + 0.249),
      ease(t, 1.639, 1.865),
    )
    d.look(9.616 - f * 0.615, 0.041, 1.553, 0, 0.173 + 0.147 * f)
  })
}
