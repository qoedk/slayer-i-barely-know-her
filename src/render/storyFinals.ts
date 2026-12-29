import { Vector3 } from 'three'
import { inscriptions as ink } from '../i18n/storyScript'
import { type Company, ease, tween } from './storyStage'
import { coffin, enamel as p, loop } from './storyProps'
import { standard } from './storyStandard'
import {
  type Blocking,
  arch,
  carried,
  cloth,
  coronation,
  reachFor,
  detail,
  door,
  fire,
  flash,
  head,
  honours,
  landing,
  lineUp,
  owner,
  pass,
  pier,
  push,
  sides,
  talk,
  turn,
} from './storyBusiness'
import { about, captain, carryThrone, shotThrough, standards } from './storyCrown'
import { band, banquetChair, bothBanks } from './storyPageant'

const axis = new Vector3(1, 0, 0)

function aunt(d: Company, x: number, z = 0, y = 0) {
  const guest = d.folk('weaver', x, z, 0.178, 'wave', 1.64, y, 'rival')
  const hat = detail(
    d,
    'aunt',
    (g) => {
      g.ball([0, 0, 0], [0.517, 0.071, 0.438], p.grape)
      g.rod([0, 0.021, 0], [0, 0.27, 0], 0.313, p.grape, 0.245)
      for (let i = 0; i < 3; i++)
        g.ball([0.176, 0.224 + 0.072 * i, 0.151], [0.121, 0.083, 0.061], i % 2 ? p.rose : p.light)
      g.rod([0.241, 0.239, 0], [0.48, 0.624, 0], 0.091, p.silk, 0.006)
    },
    x,
    z,
    1,
    0,
    y + 1.972,
  )
  d.during((t) => {
    hat.position.y = y + 1.933 + 0.023 * Math.sin(t * 2.7)
  })
  return guest
}
function palace(d: Company, third = false, wait = false) {
  d.set('jewel', 11.734, 0, 1.869, 0, 0.172)
  d.prop('throne', -1.297, -2.015, 1.332)
  const hero = d.queen('hero', -1.207, -1.453, 0.116, 'listen', 2, 1.061, 0.144)
  d.queen('friend', -4.087, 0.674, 1.583, third ? 'kneeling' : 'kneel')
  if (third) {
    d.queen('rival', 4.182, 0.527, -1.583, wait ? 'kneeling' : 'kneel')
    const guest = d.guests(1, [d.cast.friend, d.cast.hero, d.cast.rival])[0]!
    const queen = d.queen(guest, 1.474, 0.845, -0.913, 'hesitate', 2, 0.942)
    if (wait) {
      // Leave the third woman upright. Keep the hero in the same eyeline.
      d.during((t) => {
        const h = head(hero)
        const push = ease(t, 0.218, 2.927)
        d.look(
          tween(11.734, 6.886, push),
          0.076 * push,
          tween(1.869, h.y + 0.147, push),
          h.z * push,
          tween(0.172, 0.066, push),
        )
        queen.pose.head.rotation.y -= 0.565 * ease(t, 0.602, 1.717)
      })
    }
  }
}
function keysDesk(d: Company, early = false) {
  d.set('salon', 7.225, 0, 1.497, 0, 0.166)
  d.prop('table', 0, 0.497)
  d.queen('friend', -0.441, -0.504, 0.09, early ? 'inspect' : 'shut')
  for (let i = 0; i < 4; i++) d.prop('letter', -1.189 + i * 0.717, 0.876, 0.528, 0.116 * i, 1.087)
  d.folk('weaver', 1.876, -0.398, -0.571, 'work', 1.62)
  d.titling([ink.stamp], [0.621, 0.72, 1.272], 1.463, 0.288)
}
function turnPortrait(d: Company, pinch = false) {
  d.set('salon', 1.542, 0, 1.845)
  // Keep exactly the same print, lens and lighting. Reveal scale by pulling
  // back to the untouched perforations between a thumb and an index finger.
  const card = d.print(pinch ? 'letter' : 'likeness', 0, 1.463, 0.257, 0.018, 1.645)
  if (pinch) {
    const skin = 0x9f542d
    detail(
      d,
      'fingers',
      (g) => {
        g.rod([0.982, 0.152, -0.063], [0.053, 0.183, -0.038], 0.174, skin, 0.088, 12)
        g.rod([0.071, -0.178, -0.031], [0.646, -0.296, -0.054], 0.091, skin, 0.154, 12)
        for (const i of sides) {
          g.ball([0.08, i * 0.181, -0.032], [0.114, 0.089, 0.092], skin)
          g.ball([0.067, i * 0.195, 0.045], [0.07, 0.041, 0.013], p.rose)
        }
        g.ball([0.663, -0.281, -0.057], [0.193, 0.17, 0.156], skin)
        g.ball([0.96, 0.144, -0.056], [0.224, 0.208, 0.184], skin)
        g.rod([0.652, -0.296, -0.059], [0.998, 0.151, -0.056], 0.182, skin, 0.184, 12)
        g.rod([0.447, 0.169, -0.051], [0.521, 0.167, -0.053], 0.146, p.gold)
      },
      0,
      1.449,
      1,
      0,
      1.803,
    )
  }
  d.during((t) => {
    const q = pinch ? ease(t, 0.924, 2.638) : 0
    d.look(tween(0.432, 3.022, q), 0.231 * q, 1.804, 1.463, 0.012)
    card.rotation.y = 0.034 * Math.sin(t * 2.446)
  })
}
function letterSheet(d: Company) {
  for (let i = 0; i < 8; i++) {
    const stamp = d.print(
      'letter',
      0.818 + ((i % 4) - 1.5) * 0.274,
      1.143,
      0.241,
      0.001,
      1.074 + Math.floor(i / 4) * 0.337,
    )
    stamp.rotation.x = -0.117
  }
}
function leaving(d: Company, families = false) {
  d.set('night', 11.277, 0, 1.238, 0, 0.311)
  pier(d, -3.676)
  const hero = d.queen('hero', -2.609, 0.067, 0.652, 'point', 2, 0.925, 0.267)
  const ship = d.ship('hero', 1.339, 0, 0.001, 0.856, false, true)
  d.move(ship, [3.094, 0.12, -0.688], 0, 3.11)
  for (let i = 0; i < 6; i++) {
    const x = -0.138 + (i % 3) * 1.052 + 0.497 * Math.floor(i / 3),
      z = Math.floor(i / 3) * 0.794 - 0.383
    const person = d.folk(
      families ? (i === 4 ? 'child' : i === 1 ? 'baker' : 'fisher') : 'porter',
      x,
      z,
      -0.361,
      'wave',
      0.98,
      0.844,
    )
    d.move(person, [x + 1.755, 0.844, z - 0.688], 0, 3.11)
  }
  if (!families) {
    const officer = captain(d, 3.125, 0.553, -0.766, 1.071, 0.844)
    d.move(officer.root, [4.88, 0.844, -0.135], 0, 3.11)
  } else {
    const shoe = d.prop('shoe', 1.217, 0.492, 0.839, 0, 1.766)
    d.during((t) => {
      const f = ease(t, 0.422, 2.356)
      shoe.position.set(1.217, 1.739, 0.542).lerp(d.hand(hero, 1), f)
      shoe.position.y += 4 * f * (1 - f) * 1.624
      shoe.rotation.z = f * Math.PI * 4
    })
  }
}
function lateDance(d: Company) {
  d.set('deck', 8.414, 0, 1.696)
  d.folk('baker', -0.16, -2.413, -0.144, 'celebrate', 1.213)
  const hero = d.queen('hero', -1.586, 0.194, 0.928, 'dance')
  const friend = d.queen('friend', 1.545, 0.194, -0.962, 'dance')
  const clasp = [reachFor(hero, 1), reachFor(friend, -1)]
  const contact = new Vector3()
  d.prop('cloak', -3.21, -0.471, 0.957, 0.784, 0.033).rotation.x = -turn
  d.during((t) => {
    const offered = ease(t, 0.137, 1.61),
      waltz = ease(t, 1.571, 5.928)
    const angle = waltz * Math.PI * 2
    for (const [i, q] of [hero, friend].entries()) {
      const side = i ? 1 : -1
      const x = side * tween(1.524, 0.863, offered)
      const sway = 0.097 * Math.sin(5.362 * t) * offered
      q.root.position.set(
        Math.cos(angle) * x,
        0.033 + 0.038 * Math.cos(t * 6.372) * offered,
        0.261 - Math.sin(angle) * x,
      )
      q.root.rotation.y = angle - side * (0.913 - 0.256 * offered)
      q.pose.upper.rotation.z += sway
      q.pose.head.rotation.z += sway - 0.098 * side * offered
      q.pose.head.rotation.y -= side * 0.618 * offered
      const spread = 0.056 * side
      const forward = -0.079
      contact.set(
        Math.cos(angle) * spread + Math.sin(angle) * forward,
        1.879 + sway * 0.424,
        0.261 + Math.cos(angle) * forward - Math.sin(angle) * spread,
      )
      clasp[i]!(contact, offered)
    }
    d.look(tween(8.414, 5.81, ease(t, 1.437, 6.189)), 0, 1.996, 0.349, 0.067, -0.158 * offered)
  })
  cloth(d, hero, 1, true)
}
const royalFinals = {
  mourning(d) {
    d.set('deck', 8.711, 0, 1.692)
    d.queen('rival', -1.664, 0, 0.35, 'show')
    detail(
      d,
      'mourningHat',
      (g) => {
        g.ball([0, 0, 0], [0.771, 0.061, 0.561], p.plum)
        g.rod([0, 0.012, 0], [0, 0.347, 0], 0.361, p.plum, 0.301)
        g.rock([0.284, 0.227, 0.232], [0.168, 0.171, 0.129], p.silk)
      },
      -1.653,
      0,
      1,
      0.324,
      2.88,
    )
    d.prop('pennon', 0.258, -1.131, 1.218)
    aunt(d, 1.963, 0.046)
    d.prop('coffin', 0.243, 1.128, 0.977, turn)
  },
  landing(d) {
    landing(d, true)
  },
  firstRecall(d) {
    standards(d)
    lineUp(d, 'friend', 4, 1.128, 'guard', 5.993)
  },
  armyHarbour(d) {
    d.set('river', 14.1, 0, 1.987, 0, 0.38)
    for (const i of sides) d.ship('hero', i * 3.282, -2.158, -i * 0.34, 0.823)
    d.prop('bridge', 0, 2.266, 1.571)
    lineUp(d, 'hero', 7, 2.25)
  },
  threeMasts(d) {
    standards(d)
    for (const i of sides)
      d.queen(i === 1 ? 'rival' : 'hero', i * 1.716, 0.842, -i * 0.27, 'inspect', 2, 0.928)
  },
  cushion(d) {
    d.set('jewel', 5.111, 0, 1.213)
    d.prop('dais', 0, 0.422, 1.076)
    d.prop('keys', 0.639, 0.392, 0.852, 0.393, 0.811)
    for (const i of sides) {
      const seat = detail(
        d,
        'pillow',
        (g) => {
          g.box([0, 0, 0], [1.322, 0.316, 0.957], p.ruby, [0, 0, 0], 0.14)
          g.rod([-0.64, 0.01, 0.481], [0.64, 0.01, 0.481], 0.029, p.gold)
          for (const a of sides) g.rock([0.609 * a, -0.064, 0.464], [0.068, 0.136, 0.049], p.light)
        },
        i * 0.749,
        0.177,
        1,
        0,
        0.968,
      )
      if (i === 1)
        d.during((t) => {
          const f = ease(t, 0.33, 1.798)
          seat.rotation.z = 0.51 * f
          seat.position.y = 0.968 + 1.017 * f
        })
    }
  },
  twoPlaces(d) {
    d.set('jewel', 8.262)
    for (const i of sides) {
      d.prop('throne', i * 1.287, -0.446, 1.183)
      d.queen(i === 1 ? 'friend' : 'hero', i * 1.282, 0.498, -i * 0.321, i === 1 ? 'smile' : 'hesitate')
    }
  },
  coffinEntry(d) {
    d.set('jewel', 11.67, 0, 1.731, 0, 0.179)
    const scale = 1.975
    detail(d, 'coffinBox', (g) => coffin(g, 'chest'), 0, 0, scale, turn)
    const lid = detail(d, 'coffinLid', (g) => coffin(g, 'lid'), 0, 0, scale, turn)
    // Swing about the rear hinge. The flowers stay attached to the lid.
    const pivot = new Vector3(0, 0.421, -0.445).multiplyScalar(scale)
    d.during((t) => {
      const swing = ease(t, 0.221, 1.198)
      lid.rotation.set(-2.039 * swing, turn, 0)
      lid.position.copy(pivot).negate().applyAxisAngle(axis, lid.rotation.x).add(pivot)
    })
    aunt(d, -4.48, -0.245)
    d.prop('pennon', 4.452, -0.352, 1.193)
    // The four passengers belong to the same court as the guards who
    // actually came ashore. The first pair clears the way for the next.
    for (const pair of [0, 1])
      for (const i of sides) {
        const guard = d.troop('rival', 'guard', i * 0.739, 0.146, i * 0.22, true)
        guard.scale.setScalar(1.196)
        const start = 1.098 + pair * 1.446 + (i > 0 ? 0.109 : 0)
        d.during((t) => {
          const climb = ease(t, start, start + 0.717)
          const out = ease(t, start + 0.593, start + 1.485)
          const step = ease(t, start + 0.784, start + 1.642)
          guard.visible = t >= start
          guard.position.set(
            i * tween(0.739, pair ? 0.982 : 3.013, step),
            tween(-2.829, 0.84, climb) +
              0.181 * 4 * out * (1 - out) -
              0.834 * ease(t, start + 0.995, start + 1.457),
            tween(0.146, 1.694, out),
          )
        })
      }
  },
  bakerEntry(d) {
    d.set('jewel', 9.732, 0, 1.766, 0, 0.216)
    d.prop('stairs', 0)
    for (const i of sides) d.troop('friend', 'guard', i * 2.021, 0.151, -i * 0.25)
    const baker = d.folk('baker', 0, 1.694, 3.083, 'walk', 1.198, 0.339)
    const flag = detail(d, 'march.' + d.cast.hero, (g) => standard(g, d.cast.hero), 0, 1.585, 0.796, 0.065)
    d.during((t) => {
      const f = 5 * ease(t, 0, 3.871)
      baker.position.set(0.088, 0.353 + 0.321 * f, 1.562 - 0.608 * f)
      flag.position.copy(baker.position).x += 0.361
      flag.position.z += 0.065
      d.look(9.732, 0, 1.766 + f * 0.294, 0.11, 0.157)
    })
  },
  standardsUp(d) {
    standards(d, true)
    lineUp(d, 'friend', 5, 0.736, 'guard', 9.18)
  },
  carryThrone(d) {
    carryThrone(d, true)
  },
  kneelOne(d) {
    palace(d)
  },
  kneelTwo(d) {
    palace(d, true)
  },
  letHerWait(d) {
    palace(d, true, true)
  },
  filledPlate(d) {
    d.set('jewel', 3.794, 0, 1.771)
    d.print('blank', 0, 0.459, 1.086, 0.034, 1.097)
    const plate = d.print('standing', 0, 0.474, 1.086, 0.034, 1.097)
    const brush = detail(
      d,
      'brush',
      (g) => {
        g.rod([0, 0, 0], [0.828, -0.673, 0.303], 0.031, p.teak, 0.02)
        g.rod([-0.133, 0.101, -0.071], [0.051, -0.052, 0.051], 0.012, p.blue, 0.043)
      },
      0,
    )
    d.during((t) => {
      const f = ease(t, 0.26, 2.419)
      brush.position.set(
        -0.101 + 0.059 * Math.sin(17 * t) + 1.146 * ease(t, 1.891, 2.303),
        2.079 - 0.315 * f,
        0.789,
      )
      plate.visible = f > 0.47
      d.look(tween(3.564, 2.733, ease(t, 0.56, 2.781)), 0, 1.821, 0.679, 0.051)
    })
  },
  confinement(d) {
    d.set('night', 9.842, 0, 1.712)
    pier(d, 0)
    d.town('friend', 0, -2.074, 0.47)
    d.queen('friend', 0, 0.148, 0.029, 'shut', 2, 1, 0.26)
    d.move(d.prop('bars', 0, 1.064, 1.456, 0, 3.881), [0, 0.25, 1.067], 0, 1.629)
  },
  envelope(d) {
    d.set('salon', 7.038)
    door(d, -1.621, -1.131)
    const q = d.queen('friend', -1.044, 0, 0.663, 'hesitate')
    const footman = d.folk('porter', 1.476, 0.114, -0.757, 'offer', 1.571)
    const packet = d.prop('letter', 1, 0.33, 1.011, 0, 1.159)
    const keys = d.prop('keys', 1, 0.21, 0.617)
    const hand = d.performer(footman).rightHand
    const take = reachFor(q, 1)
    const aim = new Vector3()
    d.during((t) => {
      const f = ease(t, 0.407, 1.717)
      footman.position.x = 1.576 - 0.541 * (ease(t, 0.029, 0.821) - ease(t, 1.771, 2.694))
      hand.getWorldPosition(aim)
      take(aim, ease(t, 0.034, 0.873) - ease(t, 1.371, 2.635))
      packet.position.copy(aim).lerp(d.hand(q, 1), f)
      packet.position.z += 0.292
      packet.position.y -= 0.182
      const reveal = ease(t, 1.702, 3.188)
      keys.visible = reveal > 0
      keys.position.copy(packet.position).y += 0.18 + 0.425 * reveal
      keys.position.z += 0.129
      d.look(tween(7.856, 7.359, f), -0.156, 1.88, 0, 0.094)
    })
  },
  originals(d) {
    d.set('jewel', 5.086)
    const q = d.queen('hero', 0, 0, -0.076, 'curl')
    const keys = carried(d, q, 'keys', -1, 0.944, -0.645, 0.135)
    d.during((t) => {
      const f = ease(t, 0.47, 1.875)
      keys.rotation.y = -0.468 + 0.603 * f
      d.look(tween(4.861, 2.648, f), keys.position.x, keys.position.y + 0.484, keys.position.z, 0.131)
    })
  },
  auntFires(d) {
    d.set('deck', 9.316)
    aunt(d, -2.083, 0.112)
    d.troop('rival', 'catapult', 0.869, 0.327, 0.99)
    for (const i of [0, 1, 2]) flash(d, [2.109 - i * 0.186, 1.411, 0.951], 1.843, p.flame, i * 0.964 + 0.163)
  },
  goodSides(d) {
    d.set('lane', 6.841, 0, 1.728)
    d.queen('hero', -0.765, 0, -0.531, 'show')
    d.queen('rival', 0.799, -0.091, 0.512, 'show')
    d.folk('weaver', 2.769, 0.414, -0.895, 'work')
  },
  lastGuard(d) {
    d.set('jewel', 12.598, 0, 1.824, 0, 0.196)
    d.queen('friend', 0, -1.491, 0, 'flinch')
    d.troop('friend', 'guard', 0.913, -1.183, 0.097)
    const guests = d.guests(4, [d.cast.friend, d.cast.hero, d.cast.rival])
    for (const [i, id] of [d.cast.hero, ...guests, d.cast.rival].entries()) {
      const x = (i - 2.5) * 1.865
      const q = d.queen(id, x, 1.035, -x * 0.096, 'show', 2, 0.76)
      carried(d, q, i % 2 ? 'standard' : 'pennant', -1, 0.842, -0.856, 0.185)
    }
  },
  youKneel(d) {
    talk(d, 'hero', 'friend', 'jewel', 'kneel', 'flinch')
    d.audience(8)
    d.prop('little', -1.446, -0.268, 0.938)
  },
  finishingTouch(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'jewel', 'inspect', 'hesitate')
    coronation(d, hero, friend, 0.83)
    d.during((t) => {
      const f = ease(t, 0.357, 2.411)
      friend.pose.head.rotation.y += f * 0.427
      d.look(tween(7.573, 5.336, f), 0.897 * f, 1.856 + 0.422 * f, 0, 0.048)
    })
  },
  finestPortrait(d) {
    turnPortrait(d)
  },
  pinch(d) {
    turnPortrait(d, true)
  },
  royalMail(d) {
    carryThrone(d, false)
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * 2.662
      d.move(d.prop('letter', 0, 1, 0.763, 0.047, 1.742), [x, 0.364, 1.805], 0.133 * i, 2.307, 0.541)
      d.move(d.prop('keys', 0, 1.071, 0.535, 0.044, 1.955), [x, 0.691, 1.897], 0.133 * i, 2.307, 0.541)
    }
  },
  postOffice(d) {
    keysDesk(d, true)
    d.folk('baker', -2.311, 0.312, 0.828, 'wave', 1.494)
  },
  lick(d) {
    d.set('salon', 3.261, 0, 1.426)
    d.folk('baker', -0.243, 0.061, 0.118, 'idle', 1.581)
    d.prop('table', 0, 1.047)
    letterSheet(d)
    const stamp = d.print('letter', 0.336, 1.047, 0.182, 0, 1.217)
    d.move(stamp, [-0.193, 1.518, 0.447], 0.177, 1.99, 0.179)
    d.during((t) => (stamp.rotation.y = 0.245 * t))
  },
  shutEyes(d) {
    keysDesk(d)
    const hammer = d.prop('hammer', 1.289, 0.577, 0.989, 0, 1.306)
    d.move(hammer, [0.911, 2.348, 0.717], 0.133, 1.423)
    d.during((t) => d.look(tween(6.766, 3.713, ease(t, 0.448, 2.279)), 0.125, 2.16, 0, 0.091))
  },
  cancel(d) {
    d.set('salon', 2.59, 0.817, 1.449, 1.043, 0.219)
    d.prop('table', 0, 0.392)
    letterSheet(d)
    const hammer = d.prop('hammer', 0.953, 1.385, 0.811, 0, 1.111)
    hammer.rotation.z = 3.128
    const mark = detail(
      d,
      'postmark',
      (g) => {
        loop(g, [0, 0, 0], 0.124, 0.016, p.plum)
        for (let i = 0; i < 3; i++) g.box([0.073, -0.044 + i * 0.046, 0], [0.284, 0.013, 0.014], p.plum)
      },
      0.954,
      1.216,
      1,
      0,
      1.223,
    )
    d.during((t) => {
      const f = ease(t, 0, 0.174) - ease(t, 0.238, 0.593)
      hammer.position.y = 2.664 - 0.637 * f
      mark.visible = t > 0.142
    })
  },
  twoHundred(d) {
    keysDesk(d, true)
    aunt(d, -2.551, 0.713)
    const bill = d.titling([ink.twoHundred], [-1.714, 1.261, 1.277], 0.884, 0.605)
    d.during((t) => {
      const f = ease(t, 0.111, 1.447)
      bill.position.y = 1.077 + 0.271 * f
      d.look(tween(7.55, 3.193, f), -2.141 * f, 1.562, 0.492, 0.031)
    })
  },
  prisoners(d) {
    leaving(d)
  },
  thrownShoe(d) {
    leaving(d, true)
  },
  stranded(d) {
    about(d, true, true)
  },
  turnAgain(d) {
    about(d, true)
  },
  samePatch(d) {
    shotThrough(d, true)
  },
  giveKeys(d) {
    const [friend, hero] = talk(d, 'friend', 'hero', 'deck', 'show', 'inspect')
    pass(d, 'keys', friend, hero, 0.789, -0.471)
    cloth(d, hero, -1, true)
  },
  custody(d) {
    const [friend, hero] = talk(d, 'friend', 'hero', 'deck', 'surrender', 'listen')
    coronation(d, hero, friend, 0.854, true)
  },
  embers(d) {
    d.set('night', 8.092)
    d.prop('dais', 0, 0, 0.648)
    d.prop('throne', 0, -0.244, 1.163, 0.086, 0.463)
    for (const i of sides) {
      const f = fire(d, i * 0.533, 0.091, 0.841, 0.14)
      d.during((t) => f.scale.multiplyScalar(1 - ease(t, 0, 3.398)))
    }
  },
  ruinedCloak(d) {
    d.set('deck', 6.186, 0, 1.198)
    const hero = d.queen('hero', -0.672, 0.177, 0.732, 'sit')
    const friend = d.queen('friend', 0.712, 0.082, -0.407, 'sit')
    const hand = reachFor(hero, 1),
      spool = reachFor(friend, -1)
    const aim = new Vector3()
    d.during((t) => {
      hero.pose.head.rotation.x += 0.277
      friend.pose.head.rotation.x += 0.202
      hand(aim.set(-0.174, 1.317, 0.539), 1)
      spool(aim.set(0.116 + 0.086 * Math.sin(5.113 * t), 1.344, 0.543), 1)
    })
    cloth(d, hero, 1, true)
    // One cloth over both shoulders. Continue the green pleats, purple hem
    // and two embroidered rings from the travelling cloak at tea.
    detail(
      d,
      'sharedCloak',
      (g) => {
        g.ball([0, 0.717, -0.338], [1.549, 0.811, 0.367], p.spruce)
        for (const i of sides) {
          g.ball([i * 1.178, 0.921, 0.026], [0.447, 0.807, 0.552], p.spruce, [0, 0, i * 0.49])
          for (let j = 0; j < 4; j++) {
            const x = i * (0.814 + j * 0.09)
            g.rod(
              [x, 1.471, 0.059 - j * 0.077],
              [i * (1.297 + j * 0.12), 0.047, 0.641 - j * 0.133],
              0.197,
              j % 2 ? p.jade : p.spruce,
              0.208,
            )
          }
          g.rope(
            [
              [i * 0.642, 1.593, -0.091],
              [i * 1.086, 1.515, 0.286],
              [i * 1.227, 0.856, 0.602],
              [i * 1.37, 0.106, 0.796],
            ],
            0.024,
            p.gold,
          )
        }
        for (let j = -7; j <= 7; j++) {
          const x = 0.19 * j
          const h = 0.846 - x * x * 0.158 + 0.026 * Math.cos(j * 2.7)
          g.rod([x * 0.84, h, 0.634], [x, 0.069, 1.017], 0.181, j % 2 ? p.jade : p.spruce, 0.143)
          g.box([x, 0.116, 1.131], [0.206, 0.124, 0.07], p.grape)
          if (j < 5) g.box([x, 0.18, 1.13], [0.206, 0.025, 0.04], p.gold)
        }
        for (const i of sides) loop(g, [i * 0.095, 0.62, 0.961], 0.128, 0.018, p.light)
      },
      0,
    )
    d.initialling(0.007, 0.328, 1.108, 0.946)
    const thread = detail(
      d,
      'thread',
      (g) =>
        g.rope(
          [
            [0, 0, 0],
            [0.067, -0.084, 0.081],
            [0.232, 0.013, 0.067],
            [0.314, 0.031, 0],
          ],
          0.011,
          p.gold,
        ),
      0,
    )
    d.during((t) => {
      const h = d.hand(hero, 1)
      thread.position.copy(h).z += 0.167
      thread.scale.x = 0.892 + 0.247 * Math.sin(t * 5.113)
      d.look(tween(6.396, 3.468, ease(t, 1.744, 3.914)), 0, 1.273, 0.38, 0.112)
    })
  },
  rhythm(d) {
    d.set('deck', 4.028, 0, 1.355, -2.186, 0.097)
    d.folk('baker', -0.136, -2.595, -0.162, 'wave', 1.526)
    const shoe = d.prop('shoe', 0.283, -2.276, 0.643, 0.124, 1.097)
    d.during((t) => (shoe.position.y = 1.056 + 0.235 * Math.abs(Math.sin(t * 6.265))))
  },
  dance(d) {
    lateDance(d)
  },
} satisfies Blocking

function custodyOfFan(d: Company) {
  if (d.run.orders[9] === 'A') {
    d.troop('never', 'guard', -0.763, -0.101, 0.193)
    d.prop('fan', -0.526, 0.334, 0.836, 0, 1.16)
  } else {
    d.queen('hostess', -0.439, -0.186, 0.234, 'show')
    d.prop('fan', -0.937, 0.669, 0.863, 0, 1.13)
    d.animal(false, 1.426, -1.37, 0.526, 1.109)
  }
}
function paradePair(d: Company, pass: 'elephant' | 'carpet' | 'level' | 'bow' | 'encore' | 'clear' | 'last') {
  const first = pass === 'elephant' || pass === 'carpet'
  const high = pass === 'clear' || pass === 'last'
  const dip = pass === 'bow' || pass === 'last'
  d.set('lane', 12.896, 0, high ? 2.66 : 2.164, 0, first || pass === 'level' ? 0.073 : 0.156)
  const beam = arch(d, 0, 0.106, 1.12, high ? 0.914 : 0)
  if (first || pass === 'level')
    d.during((t) => d.look(12.741, 0, 2.131, 0, 0.156, 0.515 + 0.143 * Math.cos(t)))
  if (pass === 'clear') {
    d.during((t) => {
      beam.position.y = 3.692 + 0.917 * ease(t, 0.185, 1.423)
    })
  }
  if (high) d.folk('carpenter', 3.3, 0.018, -0.719, 'wave', 1.597)
  if (pass === 'encore') d.audience(9, 2.813)
  const start = pass === 'last' ? 1.572 : 0.336
  for (const i of sides) {
    const elephant = i < 0,
      tail = (pass === 'elephant' && !elephant) || (pass === 'carpet' && elephant)
    const x = i * 1.083
    const mount = elephant
      ? d.animal(true, x, -1, 0.014, 1.332, true)
      : d.prop('carpet', x, -0.74, 0.796, 0.045, 1.49)
    const rider = d.queen(elephant ? 'sari' : 'shah', x, 0, -i * 0.223, 'listen', 2, 0.834, 1.628)
    d.during((t) => {
      const f = ease(t, start, start + 2.113),
        bow = dip ? ease(t, start, start + 1.694) : 0
      const here = first
        ? tail
          ? -1.433
          : 1.591
        : pass === 'level'
          ? -0.813
          : pass === 'clear'
            ? -1.638
            : 1.245
      const z =
        pass === 'level' ? tween(elephant ? -1.139 : -4.028, here, f) : tween(high ? -2.181 : -3.167, here, f)
      mount.position.z = z
      mount.position.x = x
      rider.root.position.z = z - 0.026
      rider.root.position.y = 1.647 + 0.046 * Math.sin(t * 5.126)
      rider.root.rotation.y = -i * (0.18 + (pass === 'level' ? f * 0.481 : 0.033))
      if (!elephant) {
        mount.position.y = rider.root.position.y - 0.097
        mount.rotation.z = 0.048 * Math.sin(t * 4.748)
      }
      const angle = 1.062 * bow
      rider.pose.upper.rotation.x += angle
      rider.pose.upper.position.y += 57 * (1 - Math.cos(angle))
      rider.pose.upper.position.z = -57 * Math.sin(angle)
      rider.pose.head.rotation.x += 0.367 * bow
    })
  }
  if (first) {
    const x = pass === 'elephant' ? -1.116 : 1.078
    for (const a of sides) {
      const ornament = d.prop(
        pass === 'elephant' ? 'bell' : 'ribbon',
        x + a * 0.458,
        0.11,
        0.73,
        0.147,
        1.316,
      )
      d.during((t) => (ornament.position.z = tween(-2.218, 2.397, ease(t, start, start + 2.113))))
    }
  }
  if (dip)
    d.during((t) =>
      d.look(
        tween(12.779, high ? 12.04 : 10.79, ease(t, start, start + 2.732)),
        0,
        high ? 2.667 : 2.396,
        0,
        0.078,
      ),
    )
}
function upHigh(d: Company, fan = false) {
  d.set('lane', 12.121, 0, 2.146)
  const { q, seat } = banquetChair(d, 0, 0.31, 0, 'hostess')
  d.audience(8, -1.876)

  for (let i = 0; i < 5; i++) {
    const x = (i - 2) * 1.136
    const soldier = d.troop('hostess', 'guard', x, 0.221)
    const shield = d.prop('shield', x, 0.541, 1.311, 0, 1.942)
    shield.rotation.x = -turn

    d.during((t) => {
      const f = fan ? 1 : ease(t, 0.21, 2.726)
      soldier.position.x = x + Math.sign(x) * 2.826 * (1 - f)
      shield.position.y = 0.35 + 1.733 * f
      shield.position.x = x * 0.741
    })
    if (fan && i !== 2) {
      const fan = d.prop('fan', x, 1.228, 0.639, 0, 2.107)
      d.during((t) => {
        fan.rotation.z = -Math.sign(x) * (0.597 + 0.41 * Math.sin(6.217 * t + i))
        fan.position.y = 2.134 + 0.094 * Math.cos(t * 7.374)
      })
    }
  }
  d.during((t) => {
    const f = fan ? 1 : ease(t, 0.211, 2.726)
    seat.position.y = 0.197 + 1.89 * f
    q.root.position.y = 0.457 + 1.897 * f
    d.look(tween(12.464, 10.277, f), 0, 1.579 + 1.032 * f, 0, 0.079)
  })
}
function staircase(d: Company) {
  d.set('jewel', 12.852, 0, 2.174, 0, 0.238)
  d.prop('stairs', 0, 0.094)
  for (const i of sides)
    for (let k = 0; k < 3; k++) {
      const guard = d.troop('contender', 'guard', i * 2.347, 1.5 - k * 1.204, -i * 0.33, true)
      d.move(guard, [i * 2.58, 0, 2.691 - k * 1.14], 0, 2.923)
    }
  const q = d.queen('never', 0, -1.36, 0.128, 'march', 2, 0.884, 1.977)
  d.during((t) => {
    const f = ease(t, 0, 2.683)
    q.root.position.set(0.13, 1.972 - 1.612 * f, -1.357 + 3.018 * f)
    q.root.rotation.y = 0.126 + Math.PI * 2 * ease(t, 2.113, 5.394)
    d.look(tween(11.411, 7.109, ease(t, 1.876, 5.218)), 0, 2.275 - 0.656 * f, 0, 0.186)
  })
}
function laundry(d: Company) {
  d.set('jewel', 12.773, 0, 2.415)
  d.prop('chute', -0.167, -2.834, 1.283)
  const judges = d.judges(-1.532)
  const drawers = d.prop('drawers', 0, 0.944)
  const card = d.prop('score', 2.693, 1.462, 0.883, 0, 1.28)
  d.during((t) => {
    const f = ease(t, 0.068, 1.312),
      y = 1.392 * (1 - f) + 0.294 * (ease(t, 1.29, 1.437) - ease(t, 1.437, 1.724))
    drawers.position.set(0, y, -0.464 + 1.741 * f)
    for (const [i, q] of judges.entries()) q.root.position.set((i - 1) * 1.856, y + 0.19, -1.216 + 1.757 * f)
    card.position.y = 1.05 + 1.016 * ease(t, 1.478, 2.281)
    card.visible = f > 0.959
  })
}
const tournament = {
  inPossession(d) {
    d.set('lane', 11.833, 0, 1.714)
    d.town('shah', -2.923, -3.069, 0.483)
    d.queen('shah', -3.143, -0.451, 0.235, 'smile')
    const q = d.queen('sari', -0.781, 0, 0.221, 'show')
    carried(d, q, 'keys', -1, 0.814, -0.558)
    owner(d, 2.693)
  },
  lockedDoor(d) {
    d.set('jewel', 7.062, 0, 1.651)
    door(d)
  },
  heraldRoad(d) {
    bothBanks(d)
    custodyOfFan(d)
  },
  marketRoad(d) {
    bothBanks(d, true)
    custodyOfFan(d)
  },
  balcony(d) {
    d.set('lane', 11.175, 0, 1.889)
    d.prop('dais', 0, -0.548, 1.667)
    d.queen('hostess', 0, -0.736, 0.177, 'point', 2, 0.966, 1.253)
    lineUp(d, 'hostess', 7, 1.676)
  },
  gateControl(d) {
    d.set('lane', 10.441, 0, 1.726)
    arch(d, 0, -0.648, 0.94)
    owner(d)
    d.prop('barrier', 0.015, 1.682, 0.689)
  },
  recount(d) {
    d.set('lane', 9.832)
    for (const i of sides) d.troop(i === 1 ? 'jade' : 'hippolyta', 'catapult', i * 2.793, -0.116, -i * 0.67)
    d.queen('contender', 0, 0.324, 0.066, 'squint')
  },
  calling(d) {
    d.set('lane', 10.273)
    d.audience(9)
    const q = d.queen('hostess', 0, 0.174, 0.143, 'hesitate')
    push(d, q, 5.834, 11.06, 0, 0.927, 3.72)
  },
  clearance(d) {
    d.set('lane', 11.763, 0, 1.852)
    arch(d)
    d.folk('carpenter', 0.064, 0, 0.341, 'idle', 1.65)
    d.prop('rule', 0.414, 0.593, 1.417, 0.034, 0.944)
    d.move(d.prop('bag', 2.168, 0.354, 1, 0.252, 1.244), [0.853, 0.035, 0.526], 0, 1.227, 0.294)
  },
  slowTurn(d) {
    staircase(d)
  },
  drawers(d) {
    laundry(d)
  },
  crowned(d) {
    const [out, winner] = talk(d, 'hostess', 'contender', 'garden', 'show', 'smile')
    d.audience()
    coronation(d, out, winner, 0.748)
  },
  fanFace(d) {
    d.set('garden', 7.223, 0, 1.752)
    d.animal(true, -2.307, -0.216, 0.593, 1.531)
    const q = d.queen('shah', 0.859, 0.27, -0.212, 'flinch')
    const fan = d.prop('fan', 0.742, 1.165, 1.273)
    d.during((t) => (fan.position.y = tween(3.621, head(q).y - 0.437, ease(t, 0.239, 2.774))))
  },
  twitch(d) {
    d.set('garden', 8.608)
    for (const i of sides) {
      d.folk('porter', i * 2.231, -0.766, -i * 0.47, 'work', 1.44)
      d.prop('trumpet', i * 1.98, -0.377, 1.047, -i * 0.87, 1.149)
    }
    const q = d.queen('sari', 0.053, 0.21, -0.135, 'smile')
    push(d, q, 3.154, 7.441, 0, 0.364, 3.415)
    d.during((t) => {
      const f = ease(t, 1.226, 2.718) * Math.sin(t * 19.887)
      q.pose.head.rotation.z += 0.046 * f
      q.pose.expression(0, 0.32, 0.972 * f)
    })
  },
  alone(d) {
    d.set('garden', 9.557)
    d.audience(8)
    const q = d.queen('contender', 0, 0, 0.068, 'show')
    push(d, q, 5.753, 8.845)
  },
  diamondPrize(d) {
    d.set('jewel', 5.164, 0, 1.636)
    d.queen('contender', 0, -0.526, 0.15, 'flinch')
    const fan = d.prop('fan', 0, 1.271, 1.764, 0, 0.724)
    const award = d.titling(ink.next, [0, 1.538, 1.521], 2.119, 0.448, 0.025, null)
    d.during((t) => {
      fan.scale.x = 0.165 + 1.655 * ease(t, 0.27, 1.257)
      award.scale.x = 2.119 * ease(t, 1.232, 1.768)
    })
    for (let n = -2; n <= 2; n++) flash(d, [n * 0.489, 2.197, 1.763], 0.74, p.pearl, 1.789 + n * 0.167, 0.731)
  },
  nextChair(d) {
    d.set('jewel', 6.996, 0, 1.465)
    d.queen('hostess', -0.731, -0.273, 0.518, 'inspect')
    d.prop('little', 0.766, 0.317, 1.428, -0.269)
    const rule = d.prop('rule', 0.113, 1.127, 1.112, 0, 0.103)
    d.during((t) => {
      rule.rotation.z = turn * ease(t, 0.35, 1.281)
      rule.position.x = 0.366 * ease(t, 0.35, 1.281)
    })
  },
  secondBar(d) {
    band(d, true)
    d.during((t) => d.look(13.461, 0, 1.682, 0, 0.263, 0.369 * ease(t, 0.185, 2.822)))
  },
  cutRibbon(d) {
    d.set('lane', 8.872, 0, 1.287)
    d.prop('bower', 0, -2.14, 0.794)
    const mount = d.animal(false, 0, -1.546, 0, 1.481, true)
    const child = d.folk('child', 0, -1.646, 0.091, 'wave', 1.227, 1.556)
    for (const ent of [mount, child]) d.move(ent, [0, ent.position.y, 1.591], 0, 2.641)
    for (const i of sides) {
      const ribbon = detail(
        d,
        'finishLine',
        (g) => g.box([0, 0, 0], [3.544, 0.22, 0.034], p.ruby),
        1.757 * i,
        0.966,
        1,
        0,
        1.024,
      )
      d.during((t) => {
        const f = ease(t, 1.131, 1.976)
        ribbon.rotation.z = i * 0.561 * f
        ribbon.position.y = 1.023 - 0.85 * f
        ribbon.position.x = i * (1.757 + 0.694 * f)
      })
    }
  },
  hollow(d) {
    d.set('jewel', 12.23, 0, 1.887)
    d.queen('contender', 1.904, 0.048, -0.131, 'hesitate')
    d.prop('throne', 2.034, -0.859)
    d.judges(-2.586)
    d.folk('weaver', -3.274, 0.688, 0.391, 'work', 1.511)
    d.prop('trumpet', -2.927, 1.047, 0.821, 0.287, 0.997)
  },
  moth(d) {
    d.set('jewel', 3.837, 0, 1.332)
    d.folk('weaver', -0.617, 0.152, 0.378, 'work', 1.513)
    const horn = d.prop('trumpet', 0.318, 0.634, 0.71, 0.105, 1.112)
    const moth = detail(
      d,
      'moth',
      (g) => {
        for (const i of sides) g.ball([i * 0.077, 0, 0], [0.083, 0.113, 0.025], p.bread, [0, 0, -i * 0.277])
        g.rod([0, -0.091, 0], [0, 0.124, 0], 0.024, p.teak)
      },
      0.012,
      0.886,
      1,
      0.129,
      1.261,
    )
    d.during((t) => {
      horn.rotation.z = 0.235 * Math.sin(10.98 * t)
      moth.scale.x = 0.612 + 0.409 * Math.cos(23.58 * t)
      moth.position.x = 0.577 + 0.673 * ease(t, 0.37, 1.687)
      moth.position.y = 1.29 + 0.291 * Math.sin(t * 5.037)
    })
  },
  smallAgain(d) {
    d.set('lane', 6.83, 0, 1.244)
    const { q } = banquetChair(d, 0, 0.01, 0, 'hostess')
    d.during((t) => (q.root.position.y = tween(0.839, 0.284, ease(t, 0.281, 1.722))))
  },
  tuck(d) {
    d.set('lane', 4.982, 0, 0.985)
    const { q } = banquetChair(d, 0, 0)
    d.during((t) => {
      for (const { boot, s } of q.pose.sides) {
        if (!boot) continue
        const f = ease(t, 0.11, 1.318)
        boot.position.z += f * 15
        boot.rotation.z = s * 0.371 * f
        boot.position.y += f * 11
      }
    })
  },
  approve(d) {
    d.set('lane', 7.261, 0, 1.283)
    const { q } = banquetChair(d, 0.733, 0, 0, 'sari')
    d.folk('carpenter', -1.024, 0.103, 0.771, 'wave', 1.512)
    d.during((t) => {
      q.pose.head.rotation.y -= 0.834 * ease(t, 0.315, 1.132)
      q.pose.head.rotation.x +=
        0.581 * (ease(t, 0.134, 0.512) - ease(t, 0.584, 1.507)) +
        0.187 * Math.sin(t * 6.811) * ease(t, 1.341, 1.891)
    })
  },
  shields(d) {
    upHigh(d)
  },
  keepCool(d) {
    upHigh(d, true)
  },
  coveredBells(d) {
    paradePair(d, 'elephant')
  },
  fringe(d) {
    paradePair(d, 'carpet')
  },
  prow(d) {
    d.set('river', 11.927, 0, 1.767)
    pier(d, 3.319)
    arch(d, 3.623, 0.105, 0.812)
    d.ship('yrsa', -1.918, 0, 0.062, 0.987, false, true)
    d.queen('yrsa', -3.847, 0.25, 0.516, 'show', 2, 0.827, 0.887)
  },
  onStand(d) {
    d.set('lane', 11.661, 0, 1.814)
    arch(d, -2.302, 0.104)
    d.prop('grandstand', 2.211, -0.074, 1.263)
    banquetChair(d, 2.214, 0.062, 0.953, 'autumn')
  },
  joint(d) {
    d.set('river', 12.846, 0, 1.919)
    pier(d, 2.22)
    arch(d, 2.484, -0.394, 0.91)
    d.move(d.prop('bars', 2.376, -0.344, 0.946), [2.376, 3.945, -0.344], 0, 2.12)
    d.move(d.ship('yrsa', -4.278, -0.081, 0.127, 0.842, false, true), [-2.814, 0.14, -0.098], 0, 1.644)
    d.move(
      d.queen('yrsa', -2.617, 0.096, 0.441, 'march', 2, 0.883, 0.884).root,
      [0.627, 0.264, 1.042],
      0,
      3.291,
      0.19,
    )
    d.move(
      d.queen('autumn', 3.206, -0.579, -0.639, 'march', 2, 0.883, 0.269).root,
      [2.458, 0.264, 1.036],
      1.028,
      3.197,
    )
  },
  level(d) {
    paradePair(d, 'level')
  },
  deepBow(d) {
    paradePair(d, 'bow')
  },
  perfect(d) {
    d.set('garden', 9.704, 0, 1.658)
    honours(d, 'score')
    door(d, 0, -2.01)
    d.prop('keys', 3.616, 0.127, 0.648, 0, 1.131)
  },
  awardFan(d) {
    d.set('lane', 9.928)
    d.audience(9)
    const pair = owner(d)
    d.folk('weaver', -2.967, 0.373, 0.846, 'wave', 1.627)
    const fan = d.prop('fan', -2.241, 0.743, 0.932, 0, 0.926)
    d.during((t) => {
      const f = ease(t, 0.186, 2.414)
      const at = d.hand(pair[0]!, pair.length === 2 ? 1 : -1)
      if (pair.length === 2) at.lerp(d.hand(pair[1]!, -1), 0.5)
      fan.position.set(-2.277, 0.941, 0.722).lerp(at, f)
      fan.position.z += 0.105
    })
  },
  encore(d) {
    paradePair(d, 'encore')
  },
  raisedBeam(d) {
    paradePair(d, 'clear')
  },
  voluntary(d) {
    paradePair(d, 'last')
  },
} satisfies Blocking

export const finalShots = { ...royalFinals, ...tournament }
