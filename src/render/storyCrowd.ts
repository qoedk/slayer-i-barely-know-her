import { Vector3 } from 'three'
import { satrapBearer } from './persia'
import { processionUniform } from './india'
import { festival } from '../data/storyFilm'
import { type Company, ease, tween } from './storyStage'
import { detail, reachFor, reachWith, sides, turn } from './storyBusiness'
import { banquetChair } from './storyPageant'
import { enamel as p, loop } from './storyProps'

// Front and back ranks keep different instruments. A hand grips the
// handle and the mouthpiece follows the musician's actual head.
export function secondBar(d: Company) {
  d.set('lane', 12.683, 0, 1.187, 0, 0.474)
  d.prop('bower', 0.045, -1.736, 0.84)
  for (let row = 0; row < 2; row++)
    for (let n = 0; n < 6; n++) {
      const x = (n - 2.5) * 1.654 + (row - 0.5) * 0.694
      const bell = (n + row) % 3 === 0
      const person = d.folk(row ? 'fisher' : 'porter', x, row ? 1.124 : -0.769, -x * 0.102, 'offer', 1.436)
      const { face, leftHand, rightHand } = d.performer(person)
      const left = reachWith(leftHand),
        right = reachWith(rightHand)
      const instrument = d.prop(bell ? 'bell' : 'trumpet', 0, 0, bell ? 0.894 : 0.836, -x * 0.123)
      const point = new Vector3()
      d.during((t) => {
        const f = ease(t, 1.116, 1.545)
        const beat = Math.sin(t * 9.64 - 0.471)
        if (bell) {
          instrument.rotation.z = 0.529 * beat
          right(person.localToWorld(point.set(-0.246, 0.729 + 0.219 * f + 0.087 * beat, 0.254)))
          rightHand.getWorldPosition(instrument.position)
          instrument.position.sub(
            point.set(0, 0.584, 0).multiply(instrument.scale).applyQuaternion(instrument.quaternion),
          )
        } else {
          instrument.rotation.x = 0.075 - 0.313 * f + 0.053 * beat
          face.localToWorld(instrument.position.set(0, -7.72, 16.9))
          instrument.position.sub(
            point.set(0, 0.42, -0.393).multiply(instrument.scale).applyQuaternion(instrument.quaternion),
          )
          left(instrument.localToWorld(point.set(0.096, 0.245, -0.167)))
          right(instrument.localToWorld(point.set(-0.088, 0.267, -0.109)))
        }
      })
    }
  d.during((t) =>
    d.look(tween(11.721, 10.854, ease(t, 0.2, 2.352)), 0, 1.296, 0, 0.297, 0.255 * ease(t, 0.185, 2.822)),
  )
}

export function cutRibbon(d: Company) {
  d.set('lane', 8.824, 0, 1.304)
  d.prop('bower', 0, -2.636, 0.863)
  const yaw = -0.845,
    horse = d.animal(false, 0, 0, yaw, 0.968, true)
  const girl = d.folk('child', 0, 0, yaw + 0.747, 'offer', 1.656, 0.676)
  const actor = d.performer(girl)
  const reach = reachWith(actor.leftHand),
    hold = reachWith(actor.rightHand)
  const grapes = d.prop('grapes', 0, 0, 0.443)
  const hinge = new Vector3(),
    tip = new Vector3()
  const followers = sides.map((i) => d.folk('child', i * 0.668, -2.647, yaw, 'walk', 1.245))
  d.during((t) => {
    const along = 1.589 * Math.min(3.4, t) - festival.cut * 1.589
    const x = along * Math.sin(yaw),
      z = along * Math.cos(yaw)
    horse.position.set(x, 0, z)
    const bounce = 0.034 * Math.cos(t * 16)
    girl.position.set(x - 0.084 * Math.sin(yaw), 0.681 + bounce, z - 0.084 * Math.cos(yaw))
    for (const { s, hip } of actor.joints)
      if (hip) {
        hip.rotation.x = -0.845
        hip.rotation.z = 0.645 * s
      }
    for (const [i, child] of followers.entries()) {
      child.position.x = x - 3.311 * Math.sin(yaw) + (i - 0.5) * 1.31
      child.position.z = z - 3.311 * Math.cos(yaw)
    }
    hold(girl.localToWorld(tip.set(-0.176, 0.475, 0.179)))
    grapes.position.copy(actor.rightHand.getWorldPosition(tip))
    grapes.position.y -= 0.168
    grapes.position.z += 0.081
    reach(
      girl.localToWorld(
        tip.set(0.343, 0.69 - 0.151 * ease(t, 0.926, 1.421) + 0.164 * ease(t, 1.477, 1.912), 0.22),
      ),
    )
    actor.leftHand.getWorldPosition(hinge)
    hinge.x += 0.183
    hinge.z += 0.012
    const approach = ease(t, 0, 1.269)
    d.look(tween(9.708, 5.816, approach), x + 0.168, tween(1.61, 1.321, approach), z, 0.145, 0.147)
  })
  for (const side of sides) {
    const blade = detail(
      d,
      'blade',
      (g) => {
        loop(g, [-0.189, 0, 0], 0.081, 0.024, p.gold)
        g.box([0.12, 0, 0], [0.579, 0.075, 0.047], p.ice)
        g.ball([0, 0, 0], [0.054, 0.054, 0.056], p.bronze)
      },
      0,
    )
    const line = detail(d, 'finishLine', (g) => g.box([0, 0, 0], [1, 0.092, 0.028], p.ruby), 0)
    const a = new Vector3(3.323 * side, 1.546, 0.388),
      b = new Vector3()
    detail(
      d,
      'finishPost',
      (g) => {
        g.rod([0, 0, 0], [0, 1.675, 0], 0.05, p.bronze)
        g.ball([0, 1.679, 0], [0.125, 0.125, 0.125], p.gold)
      },
      a.x,
      a.z,
    )
    d.during((t) => {
      const f = ease(t, festival.cut - 0.273, festival.cut)
      blade.position.copy(hinge)
      blade.position.z += side * 0.027
      blade.rotation.z = side * (0.503 - 0.497 * f)
      const drop = ease(t, festival.cut, festival.cut + 0.692)
      const meet =
        ease(t, festival.cut - 0.237, festival.cut) * (1 - ease(t, festival.cut, festival.cut + 0.152))
      b.set(0.853 + side * 1.244 * drop, 1.546 - 1.496 * drop, 0.388 + 0.377 * drop)
      b.lerp(hinge, meet)
      b.x += 0.146 * meet
      line.position.copy(a).lerp(b, 0.5)
      line.scale.x = b.distanceTo(a)
      line.quaternion.setFromUnitVectors(tip.set(1, 0, 0), b.sub(a).normalize())
    })
  }
}

// The same producer carries the same horn from the ceremony into the
// close shot. The one audible clap lands on the bell, then the moth flies.
function producer(d: Company, x: number, z: number, close = false) {
  const person = d.folk('weaver', x, z, -0.241, 'offer', 1.609)
  const { leftHand, rightHand } = d.performer(person)
  const keep = reachWith(rightHand),
    tap = reachWith(leftHand)
  const horn = d.prop('trumpet', 0, 0, 0.849, -0.27)
  const point = new Vector3()
  const insect = sides.map((side) =>
    detail(
      d,
      'wing' + side,
      (g) => {
        g.ball([side * 0.095, 0, 0], [0.103, 0.136, 0.021], p.light, [0, 0, -0.266 * side])
        g.ball([side * 0.122, 0.039, 0.02], [0.039, 0.047, 0.007], p.ruby)
        g.rod([0, -0.09, 0], [0, 0.105, 0], 0.017, p.teak)
      },
      0,
    ),
  )
  d.during((t) => {
    const slap = close
      ? 0
      : ease(t, festival.clap - 0.448, festival.clap) - ease(t, festival.clap, festival.clap + 0.449)
    const release = close ? ease(t, 0.28, festival.moth) : 0
    keep(person.localToWorld(point.set(-0.093 + slap * 0.046, 0.75 - slap * 0.029, 0.179 - slap * 0.058)))
    horn.rotation.x = -0.242 - 0.202 * slap + 0.085 * Math.sin(5.346 * t)
    horn.rotation.z = -0.057 - slap * 0.145
    horn.position.copy(rightHand.getWorldPosition(point))
    horn.position.sub(point.set(0, 0.117, -0.079).multiply(horn.scale).applyQuaternion(horn.quaternion))
    tap(horn.localToWorld(point.set(0.95 - 0.552 * slap, 0.397, 0.079 + 0.242 * slap)))
    for (const [i, wing] of insect.entries()) {
      wing.visible = close && t > 0.28
      if (!wing.visible) continue
      horn.localToWorld(wing.position.set(0, 0.432, 0.486))
      wing.rotation.y = (i === 0 ? -1 : 1) * (0.421 + 0.403 * Math.sin(t * 23.58))
      wing.position.x += 1.406 * release
      wing.position.y += release * (0.495 + 0.197 * Math.sin(t * 5.037))
      wing.position.z += release * 0.291
    }
  })
}
export function hollow(d: Company) {
  d.set('jewel', 12.23, 0, 1.887)
  const winner = d.cast.contender === d.cast.sari
  const doorway = d.prop('door', -1.812, -0.39, 1)
  const lock = detail(
    d,
    'audienceLock',
    (g) => {
      g.rod([0, 0, -0.292], [0, 0, -0.027], 0.139, p.bronze)
      loop(g, [0, 0, -0.029], 0.128, 0.019, p.gold)
      g.rod([0, 0, -0.029], [0, 0, 0], 0.056, p.teak)
    },
    -1.473,
    0.18,
    1,
    0,
    1.39,
  )
  const sari = d.queen('sari', -0.066, 0.666, -0.689, (t) =>
    t < 1.552 ? 'inspect' : winner ? 'smile' : 'flinch',
  )
  const turnKey = reachFor(sari, -1),
    point = new Vector3()
  const key = d.prop('key', 0, 0, 0.874)
  const judges = d.judges(-1.861)
  const ruler = winner ? sari : d.queen('shah', 2.161, 0.019, -0.36, 'smile')
  d.prop('throne', 2.136, -0.905, 0.995)
  const crown = d.prop('crown', 0, 0, 0.763)
  const raise = reachFor(ruler, 1)
  producer(d, 4.621, 1.094)
  d.during((t) => {
    const unlock = ease(t, 0.138, 0.627) - ease(t, 0.712, 1.115)
    const slide = ease(t, 1.012, 2.068)
    const take = ease(t, 1.225, 2.722)
    sari.root.position.x = -0.066 + (winner ? 1.663 : 0.694) * take
    sari.root.rotation.y = -0.689 + 0.548 * take
    turnKey(point.set(-0.835, 1.39, 0.18), 1 - take)
    key.rotation.z = -turn * unlock * (1 - take)
    key.position.copy(d.hand(sari, -1, point))
    key.position.sub(point.set(0, 0.78, 0).multiply(key.scale).applyQuaternion(key.quaternion))
    doorway.position.x = -1.812 - 6.467 * slide
    lock.position.x = doorway.position.x + 0.339
    for (const [i, q] of judges.entries()) {
      q.root.position.x = -2.741 + (i - 1) * 1.594
      const f = ease(t, 0.923 + 0.126 * (2 - i), 2.484)
      q.root.position.z = -2.816 + 1.995 * f
      q.root.visible = slide > 0.09 + i * -0.025
    }
    raise(point.set(2.997, 2.226, 0.871), take)
    crown.visible = take > 0.887
    crown.position.copy(d.hand(ruler, 1, point))
    crown.position.y += 0.038
    d.look(13.458, 0.168, 1.673, 0, 0.092)
  })
}
export function moth(d: Company) {
  d.set('jewel', 5.158, -0.078, 1.486, 0, 0.011)
  producer(d, -0.221, 0.272, true)
  d.during((t) => d.look(tween(5.082, 4.21, ease(t, 0.014, 1.471)), 0.113, 1.481, 0, 0.074))
}
export function smallAgain(d: Company) {
  d.set('lane', 8.636, 0, 1.651, 0, 0.094)
  const { q } = banquetChair(d, 0, 0.01, 0, 'hostess', 'seating')
  d.during((t) => {
    const sit = ease(t, 0.148, 1.436)
    q.root.rotation.y = tween(0.918, 0.081, sit)
    q.root.position.z = tween(1.462, 0.591, sit)
    q.root.position.y = 0.281 * sit
    d.look(8.412 - sit * 1.013, 0, 1.412, 0, 0.09)
  })
}
export function tuck(d: Company) {
  d.set('lane', 7.605, 0, 1.44, 0, 0.039)
  const { q } = banquetChair(d, 0, 0)
  feet(d, q, false)
  d.during((t) => d.look(7.401, 0, 1.414, 0, 0.043, 0.217 * ease(t, 0.13, 1.235)))
}
function feet(d: Company, q: ReturnType<Company['queen']>, high: boolean) {
  d.during((t) => {
    for (const { boot, s } of q.pose.sides) {
      if (!boot) continue
      const f = high ? 1 : ease(t, 0.19 + (s + 1) * 0.064, 1.236 + (s + 1) * 0.09)
      boot.position.z += f * 15
      boot.rotation.z = s * 0.371 * f
      boot.position.y += f * 11
    }
  })
}
export function approve(d: Company) {
  d.set('lane', 7.73, 0, 1.449)
  const { q } = banquetChair(d, 0.922, 0, 0, 'sari')
  d.folk('carpenter', -1.409, 0.443, 0.938, 'wave', 1.592)
  d.during((t) => {
    q.pose.head.rotation.y -= 0.883 * ease(t, 0.394, 1.371)
    q.pose.head.rotation.x +=
      0.588 * (ease(t, 0.134, 0.512) - ease(t, 0.584, 1.507)) +
      0.211 * Math.sin(t * 6.811) * ease(t, 1.341, 1.891)
    d.look(7.673, 0, 1.438, 0, 0.107, -0.178)
  })
}

// Lash the shields to the same bearers as the chair. Four pairs of hands
// follow the ends of the shafts from the waist up to the shoulder.
function upHigh(d: Company, fanning: boolean) {
  d.set('river', 12.15, 0, 1.468, 0, 0.165)
  detail(
    d,
    'squareQuay',
    (g) => {
      g.box([0, -0.079, 0], [16, 0.161, 8], p.teak)
      for (let j = 0; j < 20; j++)
        g.box([(j - 9.5) * 0.8, -0.021, 0], [0.793, 0.064, 8], j % 2 ? p.teak : p.bark)
      for (const s of sides) g.box([s * 4.841, 0.116, -3.93], [5.98, 0.271, 0.19], p.bronze)
    },
    0,
    1.5,
  )
  for (const s of sides) d.ship('hostess', s * 4.159, -5.27, -1.232 * s, 0.539)
  d.audience(6, -1.899)
  const lift = (t: number) => (fanning ? 1 : ease(t, 0.21, festival.lift))
  const height = (t: number) => tween(0.848, 1.492, lift(t)) + 0.017 * Math.sin(t * 3.13)
  const shafts = detail(
    d,
    'carryingPoles',
    (g) => {
      for (const s of sides) {
        const z = s * 0.57
        g.rod([-2.81, 0, z], [2.81, 0, z], 0.081, p.teak)
        for (const n of sides) {
          g.ball([n * 2.813, 0, z], [0.107, 0.107, 0.107], p.gold)
          g.box([n * 0.527, 0.104, s * 0.397], [0.136, 0.124, 0.794], p.teak)
        }
      }
    },
    0,
  )
  d.during((t) => (shafts.position.y = height(t)))
  for (const s of sides)
    for (const n of sides) {
      const x = n * 2.276,
        z = 0.57 * s
      // The guard's shield is on the litter. Leave both hands free of weapons.
      const guard = d.folk('weaver', x, z - 0.242, -0.052 * n, 'idle', 1.55, 0, 'hostess')
      const shah = d.cast.hostess === d.cast.shah
      detail(
        d,
        shah ? 'satrapBearer' : 'processionBearer',
        shah ? satrapBearer : processionUniform,
        x,
        z - 0.242,
        1.55,
        -0.052 * n,
      )
      const { rightHand, leftHand } = d.performer(guard)
      const grips = [reachWith(leftHand), reachWith(rightHand)]
      const grip = new Vector3()
      d.during((t) => {
        for (const [i, reach] of grips.entries()) reach(grip.set(x + (0.5 - i) * 0.586, height(t), z))
      })
    }
  for (const s of sides)
    for (const x of [-1.17, 0, 1.17]) {
      const shield = d.prop('shield', x, s * 0.57 + 0.526 * 1.14, 1.14)
      shield.rotation.x = -turn
      d.during((t) => (shield.position.y = height(t) + 0.155))
    }
  const { seat, q } = banquetChair(d, 0, 0.023, 0, 'hostess')
  if (d.cast.hostess === d.cast.shah) feet(d, q, true)
  if (fanning)
    for (const s of sides)
      for (const n of [0, 1]) {
        const x = (n === 0 ? 1.427 : 3.588) * s
        const person = d.folk(n ? 'porter' : 'weaver', x, n ? 0.911 : 1.886, -s * 0.776, 'offer', 1.592)
        const actor = d.performer(person)
        const palm = s < 0 ? actor.leftHand : actor.rightHand,
          liftFan = reachWith(palm)
        const fan = d.prop('fan', 0, 0, 0.864)
        const target = new Vector3()
        d.during((t) => {
          const phase = t * 6.249 + s * 0.952 + n
          liftFan(person.localToWorld(target.set(-0.174 * s, 0.982 + 0.062 * Math.sin(phase), 0.157)))
          palm.getWorldPosition(fan.position)
          fan.rotation.z = s * (0.538 + 0.283 * Math.cos(phase))
          fan.rotation.x = -0.267 + 0.461 * Math.sin(phase)
        })
      }
  d.during((t) => {
    seat.position.y = height(t) + 0.316
    q.root.position.y = seat.position.y + 0.281
    const f = lift(t)
    d.look(
      tween(10.651, 11.845, f),
      0,
      tween(1.68, 1.921, f) - (fanning ? 0.091 : 0),
      0,
      tween(0.167, 0.336, f),
      0.128 * Math.sin(t * 0.571),
    )
  })
}
export const shields = (d: Company) => upHigh(d, false)
export const keepCool = (d: Company) => upHigh(d, true)
