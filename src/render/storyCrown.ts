import { PointLight, Vector3 } from 'three'
import { escapeCues, exposure } from '../data/storyFilm'
import { insignia } from './storyCaptain'
import { shoreMuzzle } from './storyLandmarks'
import { stagehands, throneLoaded } from './storyThrone'
import { storyName } from '../i18n/storyCast'
import { inscriptions as ink } from '../i18n/storyScript'
import { enamel as p, loop } from './storyProps'
import { type Company, ease, tween } from './storyStage'
import {
  type Blocking,
  banner,
  carried,
  cloth,
  coronation,
  detail,
  fire,
  flash,
  gateWatch,
  head,
  lineUp,
  meet,
  mounted,
  orderCard,
  pass,
  pier,
  push,
  reachFor,
  sides,
  splash,
  talk,
  turn,
} from './storyBusiness'

const six = ['fisher', 'weaver', 'porter', 'carpenter', 'child', 'baker'] as const
function people(d: Company, board = false) {
  for (const [i, role] of six.entries()) {
    const x = -1.85 - (i % 3) * 1.046,
      z = i < 3 ? -0.63 : 0.59
    const root = d.folk(role, x, z, 1.12, board ? 'walk' : 'wave', 1.112, 0.269, 'hero')
    if (board) d.move(root, [0.129 + (i % 3) * 1.015, 0.82, z * 0.6], i * 0.468, i * 0.468 + 1.527, 0.36)
  }
}
// Match cut, down to the direction of the turn, position on deck and
// interval between impacts. The second time the quay holds just one woman.
export function about(d: Company, returning = false, still = false) {
  d.set(returning ? 'night' : 'river', 11.77, 0, 1.56, 0, 0.346)
  pier(d, -3.691)
  if (returning) d.queen('hero', -2.502, 0.37, 1.152, 'hesitate', 2, 0.848, 0.265)
  else people(d)
  if (!returning) d.ship('rival', 5.51, -3.2, 0.091, 0.582)
  const ship = d.ship('friend', 2.571, -1.37, Math.PI, 0.78)
  const flag = d.prop('patch', 0, 0, 0.538)
  const queen = d.queen('friend', 0, 0, 0, 'point', 2, 0.643, 0.554)
  const spot = new Vector3()
  d.during((t) => {
    const q = still ? 0 : ease(t, 0.401, 2.875)
    ship.rotation.y = Math.PI * (1 - q)
    ship.position.z = -1.37 + 1.707 * q
    ship.position.x = 2.571 + 0.638 * Math.sin(q * Math.PI) - 1.079 * q
    flag.position.copy(ship.position).y += 0.663
    flag.position.z += 0.907
    flag.position.x += 1.17
    flag.rotation.y = ship.rotation.y
    queen.root.position.copy(ship.localToWorld(spot.set(-1.441, 1.055, 0.943)))
    queen.root.rotation.y = 1.878 - 2.959 * (still ? ease(t, 0.51, 1.867) : q)
  })
  if (!still) for (const z of [-1.732, -0.671, 0.215]) splash(d, 3.913, z, 1.766 + z * 0.599, 6)
}
export function shotThrough(d: Company, again = false) {
  d.set(again ? 'night' : 'river', 6.243, 0, 2.27, 0, 0.098)
  d.ship('friend', 0, 0, 0, 1.18)
  detail(
    d,
    'patchedCanvas',
    (g) => {
      g.box([0, 0, 0], [1.359, 1.133, 0.041], p.chalk, [0, 0, -0.153])
      for (const i of sides)
        for (let n = 0; n < 6; n++) {
          g.box([i * 0.618, (n - 2.5) * 0.177, 0.032], [0.122, 0.046, 0.026], p.blue, [0, 0, 0.331])
          g.box(
            [(n - 2.5) * 0.211, i * 0.507 - (n - 2.5) * 0.03, 0.032],
            [0.041, 0.127, 0.026],
            p.blue,
            [0, 0, 0.126],
          )
        }
    },
    0.018,
    1.678,
    1,
    -0.402,
    2.533,
  )
  d.queen('friend', -1.855, 0.858, 0.263, 'flinch', 2, 0.726, 1.004)
  if (again)
    d.move(
      d.queen('hero', 3.563, 2.533, -0.934, 'march', 2, 0.709, 0.565).root,
      [1.624, 1.083, 1.867],
      0.997,
      2.671,
      0.393,
    )
  for (let i = 0; i < 4; i++) {
    const t = 0.52 + 0.127 * i,
      x = -0.223 + i * 0.177,
      y = 2.533 + 0.087 * (i % 3)
    const hole = detail(
      d,
      'rip',
      (g) => {
        g.rock([0, 0, 0], [0.087, 0.136, 0.021], p.plum)
        g.rod([0.018, -0.015, 0.012], [0.057, -0.178, 0.054], 0.035, p.chalk, 0.008)
      },
      x,
      1.993,
      1,
      0,
      y,
    )
    const bolt = detail(
      d,
      'bolt',
      (g) => {
        g.rod([-1, 0.46, 0], [0, 0, 0], 0.022, p.teak)
        g.rod([-0.149, 0.068, 0], [0.073, -0.032, 0], 0.076, p.iron, 0.006)
        g.rock([-0.904, 0.416, 0], [0.14, 0.083, 0.01], p.ruby)
      },
      -5,
      0.989,
      1,
      0,
      y + 1.47,
    )
    d.during((s) => {
      hole.visible = s >= t
      bolt.position.set(tween(-5, 5, (s - t + 0.267) / 0.534), y - (s - t) * 6.551, 2.126)
      bolt.visible = Math.abs(s - t) < 0.297
    })
    flash(d, [x, y, 2.25], 0.994, p.light, t, 0.327)
  }
}
function replySleeve(d: Company, friend: ReturnType<Company['queen']>) {
  const cuff = detail(
    d,
    'travellingCuff',
    (g) => {
      // Sew the opening into the fall of the sleeve. Let the pocket hang
      // below the palm so that the head is still visible on the held frame.
      g.rod([0.085, -0.224, -0.05], [0, -0.017, 0], 0.255, p.spruce, 0.248, 20)
      g.rod([0, -0.017, 0], [0, 0, 0], 0.244, p.plum, 0.245, 20)
      loop(g, [0, 0, 0], 0.249, 0.018, p.gold, true)
      for (let k = 0; k < 4; k++) {
        const x = k * 0.095
        const end: [number, number, number] = [x + 0.078, -0.632 + k * 0.094, -0.07 - k * 0.076]
        g.rod([x - 0.09, -0.138, -0.085 - k * 0.025], end, 0.141, k % 2 ? p.jade : p.spruce, 0.094)
        g.ball(end, [0.094, 0.027, 0.093], p.gold)
        g.ball([end[0], end[1] - 0.037, end[2]], [0.021, 0.041, 0.023], p.light)
      }
      for (const i of sides) loop(g, [0.062 + i * 0.05, -0.162, 0.211], 0.066, 0.011, p.gold)
    },
    0,
  )
  const bird = d.prop('pigeon', 0, 0, 0.54, -0.443)
  d.during(() => {
    cuff.position.copy(d.hand(friend, -1))
    cuff.position.x += 0.177
    cuff.position.y += 0.034
    bird.position.copy(cuff.position)
    bird.position.z -= 0.039
    bird.position.y -= 0.236
  })
  return bird
}
function cake(d: Company, move: 'crumb' | 'set' | 'walk' | 'hide' | 'still') {
  const crumb = move === 'crumb',
    still = move === 'still'
  d.set(crumb ? 'salon' : 'supper', 4.456, 0, 1.847)
  const friend = d.queen('friend', 1.088, 0, -0.262, 'curl')
  d.queen('hero', -1.797, -0.492, 0.391, crumb ? 'smile' : 'inspect')
  // Leave the walk clear of the grape centrepiece. The same two rings
  // mark the cuff at tea and at the banquet, whichever friend was cast.
  detail(
    d,
    'banquetCloth',
    (g) => {
      g.box([0, 1.125, 0], [4.227, 0.39, 1.517], p.chalk)
      g.box([0, 1.017, 0], [4.246, 0.063, 1.539], p.gold)
    },
    -0.157,
    1.38,
  )
  d.prop('grapes', -1.453, 1.438, 1.047, 0, 1.321)
  d.prop('plate', 1.217, 1.276, 0.642, 0, 1.388).rotation.x = -turn
  const bird = replySleeve(d, friend)
  const sweet = detail(
    d,
    'slice',
    (g) => {
      g.box([0, 0.045, 0], [0.126, 0.074, 0.114], p.bread)
      g.box([0, 0.09, 0], [0.143, 0.038, 0.123], p.chalk)
      g.ball([0.01, 0.135, 0], [0.036, 0.039, 0.037], p.ruby)
    },
    0,
  )
  const hand = new Vector3()
  const side = -1
  d.during((t) => {
    d.hand(friend, side, hand)
    const w = move === 'walk' ? ease(t, 0.28, 1.687) : move === 'set' ? 0 : 1
    const step = Math.sin(w * Math.PI * 6)
    const h = still ? 1 : move === 'hide' ? ease(t, 0.269, 2.197) : 0
    const set = move === 'set' ? 1 - ease(t, 0, 1.204) : 0
    sweet.visible = crumb
    sweet.position.copy(hand).add(new Vector3(-0.055, 0.072, 0.062))
    const climb = crumb ? 1 : ease(h, 0, 0.522)
    const settle = ease(h, 0.58, 1)
    bird.position.set(
      crumb
        ? hand.x - 0.246
        : hand.x - 0.909 + w * 0.475 + 0.611 * ease(h, 0.236, 0.682) - 0.019 * step - set * 0.362,
      tween(1.323, hand.y + 0.039, climb) +
        0.046 * Math.abs(step) +
        set * 0.546 +
        0.134 * Math.sin(Math.PI * h) -
        0.241 * settle,
      tween(0.897, hand.z + 0.089, climb) - 0.128 * settle,
    )
    bird.rotation.x = crumb ? 0.622 + 0.438 * Math.sin(6.7 * t) : step * 0.194 + 0.148 * settle
    bird.rotation.y = 1.068 - 1.511 * settle
    bird.scale.setScalar(0.54)
    if (still) {
      const down = ease(t, 0, 0.45) - ease(t, 0.97, 1.327)
      const glance = ease(t, 1.031, 1.449) - ease(t, 2.292, 2.992)
      friend.pose.head.rotation.x += 0.255 * down
      friend.pose.head.rotation.y -= 0.679 * glance
      friend.pose.head.rotation.z += 0.154 * glance
      friend.pose.expression(ease(t, 1.49, 1.605) - ease(t, 1.67, 1.84), -0.632, 1.215 * glance)
    }
    if (!still)
      d.look(
        crumb ? 2.894 : 2.223,
        hand.x - 0.454,
        crumb ? hand.y + 0.114 : tween(1.526, hand.y + 0.081, climb),
        hand.z,
        0.147,
      )
  })
  if (still) push(d, friend, 3.108, 4.291, 0, 0.613, 2.406)
}
function supper(d: Company) {
  d.set('supper', 9.197, 0, 1.585)
  d.audience(7, -2.61)
  d.prop('table', -1.742, 0.73)
  d.prop('throne', -2.063, -0.916)
  d.queen('hero', -1.836, -0.391, 0.177, 'inspect')
}
function market(d: Company, sold = false) {
  d.set('lane', 8.331, 0, 1.564, 0, 0.166)
  for (const i of sides) d.prop('table', i * 1.651, 0.613)
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.494) * 1.086
    const plate = d.print('supper', x, 0.745, 0.811, (i - 2) * -0.117, 1.052)
    if (sold) d.move(plate, [2.563, 1.211 + i * 0.073, 0.686], 0.271 * i, 1.363 + i * 0.271, 0.62)
  }
  d.folk('porter', -1.938, -0.554, 0.3, 'work')
  if (sold) {
    d.queen('friend', 1.252, -0.594, -0.502, 'shut')
    d.move(d.prop('bag', 1, 0.638, 0.815, 0, 1.494), [-0.728, 1.046, 0.611], 0, 1.06, 0.385)
  } else d.during((t) => d.look(tween(8.273, 3.407, ease(t, 0, 3.27)), -0.563, 1.611, 0, 0.14))
}
function courier(d: Company) {
  d.set('river', 8.916, 0, 1.417, 0, 0.23)
  d.prop('stoneDesk', 0, 0.762)
  const clerk = d.folk('weaver', -0.689, -0.542, 0.22, 'offer', 1.818)
  d.during(() => {
    d.performer(clerk).cargo.visible = false
  })
  d.queen('hero', -2.682, 0, 0.882, 'inspect')
  d.queen('friend', 2.605, 0, -0.932, 'hesitate')
}
function press(d: Company) {
  d.set('deck', 7.393, 0, 1.371, 0, 0.282)
  d.prop('table', 0.044, 0.173)
  const platen = detail(
    d,
    'press',
    (g) => {
      g.box([0, 0, 0], [2.181, 0.175, 1.365], p.teak)
      g.box([0, -0.087, 0], [1.804, 0.073, 1.189], p.bronze)
      g.rod([0, 0.04, 0], [0, 1.06, 0], 0.126, p.iron)
      g.rod([-0.625, 0.975, 0], [0.625, 0.975, 0], 0.055, p.bronze)
    },
    0,
    0,
    1,
    0,
    1.784,
  )
  d.during((t) => {
    platen.position.y = 1.847 - 0.565 * (1 - Math.cos(4.127 * t)) * 0.5
  })
  for (const i of sides) d.prop('barrel', i * 2.114, -1.277, 1.242)
}
function alarm(d: Company) {
  d.set('supper', 8.956)
  d.queen('hero', -1.896, 0, 0.661, 'flinch')
  d.queen('friend', 1.584, 0, -0.376, 'listen')
  d.prop('table', 0, 0.964)
  d.audience(6, -2.243)
}
function home(d: Company) {
  d.set('ashes', 10.269, 0, 1.744, 0, 0.233)
  d.town('hero', 0, -2.926, 0.495)
  d.prop('barrier', 0.031, -0.162)
  d.troop('friend', 'guard', 2.593, 0, -0.744)
  d.folk('baker', -0.992, 0.286, 0.074, 'idle', 1.339, 0.181, 'hero')
}
function safeWay(d: Company, sea: boolean) {
  d.set(sea ? 'river' : 'lane', 11.27, 0, 1.499, 0, 0.234)
  if (sea) {
    pier(d, 3.188)
    d.ship('hero', -1.674, 0, 0.221, 0.866)
    d.prop('mill', 3.261, -1.117, 0.867, 0, 0.26)
  } else {
    d.prop('cart', -2.523, -0.197)
    mounted(d, 'hero')
  }
  d.town('hero', 0.109, -4.107, 0.436)
}
// The same officer takes both the keys and the piece of silk. The cuff
// follows his sword arm even when he turns his back on the escort.
export function captain(
  d: Company,
  x: number,
  z: number,
  turn: number,
  size = 1.811,
  y = 0,
  receiving = false,
) {
  const root = d.folk('fisher', x, z, turn, receiving ? 'aim' : 'idle', size, y, 'friend')
  const person = d.performer(root)
  const decoration = insignia(d.cast.friend)
  const rank = detail(d, 'captainStripes', decoration.cuff, x, z, size)
  const position = new Vector3()
  const medal = detail(d, 'shipBadge', decoration.badge, x, z, size)
  d.fit(() => {
    root.localToWorld(medal.position.set(0.113, 0.684, decoration.depth))
    root.getWorldQuaternion(medal.quaternion)
    person.rightHand.localToWorld(rank.position.set(0, 5, 0))
    person.rightHand.getWorldQuaternion(rank.quaternion)
  })
  return { root, hand: () => person.rightHand.getWorldPosition(position) }
}
function entrust(d: Company, keys: boolean) {
  d.set('deck', 6.841, 0, 1.467, 0, 0.119)
  const q = d.queen(keys ? 'friend' : 'hero', -1.153, 0, 0.436, 'show')
  const officer = captain(d, 1.16, 0, -0.715, 1.889, 0, true)
  const extend = reachFor(q, 1)
  const item = keys ? d.prop('keys', 0, 0, 1.082) : cloth(d, q, 1)
  const target = new Vector3()
  d.during((t) => {
    const f = ease(t, 0.32, 1.212) - ease(t, 1.889, 2.528)
    q.root.position.x = -1.153 + 0.597 * f
    officer.root.position.x = 1.16 - 0.534 * f
    q.pose.head.rotation.x += 0.294 * f
    target.copy(officer.hand())
    extend(target, f)
    item.position.copy(d.hand(q, 1)).lerp(target, ease(t, 1.235, 1.609))
    item.position.y -= keys ? 0.927 : 0.048
    item.position.z += 0.103
    const zoom = ease(t, 0.089, 1.178) - ease(t, 2.025, 3.126)
    d.look(tween(8.017, 6.616, zoom), 0, tween(1.676, 1.588, zoom), 0, 0.126)
  })
}
// The dedication must already be on the reverse as the plate turns.
// The close-up holds the same signature in the same position.
function supperPlate(d: Company, close: boolean) {
  const size = close ? 1.153 : 1.135
  const plate = d.print('supper', 0, close ? 0.757 : 1.543, size, Math.PI, close ? 0.963 : 1.345)
  const label = d.titling(
    [ink.surrender.slice(0, 20), ink.surrender.slice(20), ink.signature + '   ' + storyName(d.cast.hero)],
    [0, 0, 0],
    size * 0.963,
    0.472,
  )
  d.fit(() => {
    plate.localToWorld(label.position.set(0, 0.62, -0.138))
    label.rotation.y = plate.rotation.y - Math.PI
    label.visible = Math.cos(plate.rotation.y) < 0
  })
  return plate
}

export function standards(d: Company) {
  d.set('lane', 11.682, 0, 1.928, 0, 0.194)
  for (let i = 0; i < 3; i++) {
    const x = 3.351 * (i - 1)
    d.town((['hero', 'friend', 'rival'] as const)[i]!, x, -3.943, 0.287)
    d.prop('tower', x, -0.951, 0.65)
    banner(d, x, 0, (['pennant', 'pennon', 'standard'] as const)[i]!, i * 0.521)
  }
  d.titling([ink.signal], [0, 0.681, 1.088], 2.451, 0.27)
}
export function carryThrone(d: Company, guards: boolean) {
  d.set('salon', 11.036, 0, 1.912)
  if (guards) lineUp(d, 'hero', 6, -2.473)
  const chair = d.prop('throne', -2.239, 0.248, 1.02, 0.198, 1.173)
  d.move(chair, [0.082, 1.173, 0.455], 0.12, 2.685)
  for (const i of sides) {
    const actor = guards
      ? d.troop('hero', 'guard', -2.228 + 0.973 * i, 0.334, 0.776, true)
      : d.queen(i === 1 ? 'rival' : 'hero', -2.228 + i * 1.288, 0.336, -i * 0.553, 'march').root
    d.move(actor, [i * (guards ? 0.973 : 1.291), 0, 0.578], 0.12, 2.685)
  }
}
export const crownShots = {
  victoryOrder(d) {
    d.set('supper', 5.118, 0, 1.546, 0, 0.273)
    d.prop('table', 0)
    for (const i of [-1, 0, 1]) d.prop('plate', i * 1.221, 0.341, 0.848, -i * 0.308, 1.051)
    d.folk('weaver', -0.332, -1, 0.302, 'work', 1.688)
    d.queen('hero', 2.213, 0.085, -0.696, 'show')
    d.during((t) => d.look(tween(8.69, 4.523, ease(t, 0, 2.348)), 0.123, 1.645, 0.021, 0.252))
  },
  islandChase(d) {
    d.set('lane', 10.361, 0, 1.258, 0, 0.292)
    for (const i of sides) d.prop('grove', i * 3.1, -2.52, 1.238)
    d.queen('rival', 3, -0.853, -0.598, 'point')
    for (let i = 0; i < 2; i++)
      d.move(
        d.troop(i ? 'hero' : 'rival', 'guard', -2.632 - i * 2.194, 0.153, 1.395, true),
        [2.315 - i * 2.194, 0, 0.351],
        0,
        3.071,
      )
    d.move(d.prop('crown', -2.632, 0.193, 0.74, 0, 1.764), [2.315, 1.764, 0.391], 0, 3.071)
  },
  sixAtQuay(d) {
    about(d, false, true)
  },
  returnShip(d) {
    about(d)
  },
  volley(d) {
    shotThrough(d)
  },
  rescue(d) {
    d.set('river', 9.926, 0, 1.149, 0, 0.352)
    pier(d, -3.698)
    d.ship('friend', 1.212, -0.464, 0.071, 0.876, false, true)
    people(d, true)
    d.move(d.prop('shoe', -2.318, 0.766, 0.686, 0, 0.265), [-1.126, 0.164, 0.977], 2.83, 3.62, 0.532)
    splash(d, -1.115, 1, 3.541)
  },
  shoeBack(d) {
    d.set('supper', 4.341, 0, 0.929, 0, 0.124)
    d.prop('little', -0.331, 0, 1.503)
    d.folk('baker', -0.306, 0.279, 0.016, 'idle', 1.195, 0.479, 'hero')
    d.queen('friend', 1.475, -0.257, -0.697, 'kneel')
    d.move(d.prop('shoe', 1.152, 0.759, 0.771, -0.933, 0.619), [-0.211, 0.011, 0.233], 0.295, 1.925)
    d.during((t) => d.look(tween(6.51, 3.602, ease(t, 0, 2)), 0, 0.55, 0.584, 0.087))
  },
  replacedCrown(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'supper', 'show', 'kneel')
    d.audience(7, -2.622)
    coronation(d, hero, friend, 0.937, false, true)
    const frame = detail(
      d,
      'easel',
      (g) => {
        for (const i of sides) {
          g.box([i * 2.389, 1.63, 0], [0.148, 3.516, 0.185], p.gold)
          g.box([0, 1.63 + i * 1.721, 0], [4.87, 0.146, 0.185], p.gold)
        }
      },
      0,
      3.319,
      1,
      0,
      4.679,
    )
    d.move(frame, [0, 0.175, 3.319], 1.409, 2.391)
    d.folk('weaver', -3.013, 3.731, 2.356, 'work', 1.694)
  },
  missedDance(d) {
    supper(d)
    for (let i = 0; i < 3; i++) d.prop('plate', -2.864 + i * 1.064, 0.989, 0.692, Math.PI, 1.051)
    const friend = d.queen('friend', 1.874, 0, -0.528, 'hesitate')
    push(d, friend, 5.34, 9.094, -0.639, 0.669, 3.61)
  },
  market(d) {
    market(d)
  },
  boughtLot(d) {
    market(d, true)
  },
  repair(d) {
    d.set('deck', 8.329)
    d.prop('patch', -0.891, 0, 1.251)
    d.folk('weaver', 0.636, 0.411, -0.762, 'work', 1.613)
    lineUp(d, 'hero', 5, -1.571)
    captain(d, 2.359, 0.321, -0.822)
  },
  guardhouse(d) {
    d.set('lane', 8.533)
    d.prop('oven', -2.098, -0.863)
    d.folk('baker', -0.973, 0.113, 0.591, 'wave', 1.384, 0, 'hero')
    d.troop('hero', 'guard', 1.166, 0, -0.681)
    d.move(d.prop('key', -0.593, 0.344, 0.905, 0, 1.142), [0.855, 1.081, 0.411], 0.538, 2.018, 0.264)
  },
  emptyThrone(d) {
    d.set('night', 11.45, 0, 1.52)
    d.prop('dais', 0, 0, 0.514)
    const chair = d.prop('throne', 0, 0, 1.15, 0.016, 0.391)
    const halo = d.place(new PointLight(p.gold, 1, 7), 0, -0.4, 1, 0, 1.694)
    d.during((t) => {
      const q = ease(t, 0, 3.641)
      halo.intensity = 2 + q * 17 + 2 * Math.sin(4 * t)
      chair.rotation.y = tween(-0.251, 0.063, q)
      d.look(tween(11.45, 7.592, q), 0, 1.849)
    })
  },
  invitation(d) {
    orderCard(d, ink.throne, 3.657)
  },
  cake(d) {
    cake(d, 'crumb')
  },
  initials(d) {
    d.set('salon', 6.672, 0, 1.89)
    d.queen('hero', -1.586, -0.644, 0.638, 'smile')
    d.queen('friend', 1.633, -0.571, -0.664, 'show')
    d.prop('cloak', 0, 0.471, 1.263, 0, 0.86)
    d.initialling(0, 1.387, 0.683, 1.132)
  },
  riverGate(d) {
    d.set('river', 12.538, 0, 1.607, 0, 0.269)
    pier(d, 3.407)
    d.ship('friend', -2.873, -0.061, -0.081, 0.714, false, true)
    d.prop('gate', 3.13, -1.318, 0.87, 0, 0.264)
    d.prop('beam', 3.13, -1.282, 0.84, 0, 2.652)
    for (const i of sides) {
      const marine = d.troop('friend', 'guard', 3.127 + i * 0.783, 0.608, -0.467, true)
      marine.position.y = 0.276
      d.move(marine, [marine.position.x, 0.276, 1.321], 0.371, 2.438)
    }
  },
  hillGate(d) {
    gateWatch(d, 'friend', 'friend', 'catapult')
  },
  spareKeys(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'deck', 'show', 'smile')
    pass(d, 'keys', hero, friend, 0.998, -0.856)
    d.during((t) => d.look(tween(7.548, 4.736, ease(t, 0.28, 2.576)), 0, 1.866, 0, 0.164))
  },
  captainKeys(d) {
    entrust(d, true)
  },
  guestBoat(d) {
    d.set('river', 10.966, 0, 1.617, 0, 0.318)
    pier(d, 3.717)
    const ship = d.ship('hero', -1.625, -0.492, 0, 0.967, false, true)
    const host = d.queen('hero', -2.147, 0.124, 0.752, 'smile', 2, 0.703, 0.894)
    const guest = d.queen('friend', 2.085, 0.405, -1.472, 'march', 2, 0.709, 0.258)
    const plank = detail(
      d,
      'gangway',
      (g) => {
        for (let i = -3; i <= 3; i++) g.box([i * 0.267, 0, 0], [0.264, 0.11, 1.013], i % 2 ? p.teak : p.oak)
      },
      1.181,
      0.371,
      1,
      0,
      0.562,
    )
    plank.rotation.z = -0.327
    const officer = captain(d, 3.123, 0.626, -0.712, 1.216, 0.271, true)
    const keys = d.prop('keys', 0, 0, 0.807)
    d.during((t) => {
      const f = ease(t, 0.194, 2.089)
      guest.animate(t, 1 - ease(t, 1.61, 2.122), ease(t, 2, 2.61))
      guest.root.position.x = 2.085 - 2.404 * f
      guest.root.position.y = tween(0.269, ship.position.y + 0.75, f)
      guest.root.rotation.y = -1.472 + 0.741 * ease(t, 1.858, 2.534)
      host.root.position.y = ship.position.y + 0.75
      keys.position.copy(officer.hand())
      keys.position.y -= 0.679
      keys.position.z += 0.085
    })
  },
  dispatches(d) {
    d.set('river', 9.637, 0, 0.986, 0, 0.467)
    for (let i = 0; i < 3; i++) {
      const x = 3.651 - i * 2.736,
        z = i * 0.437
      d.move(d.ship('friend', x, z, 0.113, 1.084, true), [x - 2, 0.192, z], 0, 3.512)
      const card = d.print('sketch', x, z + 0.497, 1.106, 0.154, 0.617)
      d.move(card, [x - 2, 0.617, z + 0.497], 0, 3.512)
      d.during((t) => {
        card.rotation.x = -0.178 + 0.061 * Math.cos(t * 2.56 + i)
      })
    }
  },
  rowers(d) {
    d.set('river', 15.627, 0, 1.663, 0, 0.26)
    const fog = d.room.fog as import('three').Fog
    fog.color.setHex(0xacc5cf)
    fog.far = 21.4
    for (const i of sides) {
      d.ship('rival', i * 5.712, -3.336, 0.417 * i, 0.672)
      d.ship('rival', i * 1.951, -5.24, 0.18 * i, 0.467)
    }
    const galley = d.ship('rival', 0, 0, 0, 1.175, false, true)
    const queen = d.queen('rival', -1.824, 0.111, 0.216, 'show', 2, 0.751, 0.961)
    d.during((t) => {
      fog.near = tween(6.517, 14.562, ease(t, 0.024, 2.151))
      const closing = ease(t, 0.611, 3.177)
      queen.root.position.y = galley.position.y + 1.027
      d.look(tween(15.627, 10.502, closing), 0, 1.492, 0, 0.252)
    })
    for (let i = -1; i <= 1; i++) {
      const x = 0.724 + i * 1.347
      const sailor = d.folk('porter', x, 0.728, -0.917, 'work', 1.184, 1, 'rival')
      const sack = d.performer(sailor).cargo
      const velvet = detail(
        d,
        'trainOfState',
        (g) => {
          // A broad ermine hem trails over the gunwale and into the water.
          const path = [
            [0, 0, 0],
            [0.19, -0.218, 0.13],
            [0.31, -0.601, 0.268],
            [0.42, -1.044, 0.412],
            [0.585, -1.378, 0.672],
            [0.693, -1.444, 1.042],
            [0.828, -1.458, 1.352],
          ] as const
          for (let n = 1; n < path.length; n++) {
            const a = path[n - 1]!,
              b = path[n]!
            for (let rib = -4; rib <= 4; rib++) {
              const edge = Math.abs(rib) === 4
              const width = 0.05 + n * 0.009
              g.rod(
                [a[0] + rib * (width - 0.009), a[1] + (rib % 2) * 0.022, a[2]],
                [b[0] + rib * width, b[1] + (rib % 2) * 0.022, b[2]],
                width * 0.72,
                edge ? p.gold : n > 5 ? p.pearl : p.ruby,
                width * 0.82,
                6,
              )
              if (n === 6 && rib % 2)
                g.ball([b[0] + rib * width, b[1] + 0.066, b[2]], [0.03, 0.043, 0.065], p.iron)
            }
          }
        },
        x,
        0.917,
        1,
        0,
        1.604,
      )
      const oar = detail(
        d,
        'paradeOar',
        (g) => {
          g.rod([0, 0, 0], [-0.148, -1.412, 1.337], 0.04, p.oak)
          g.rod([-0.123, -0.881, 0.858], [-0.148, -1.462, 1.404], 0.093, p.gold, 0.137, 6)
        },
        x - 0.324,
        0.837,
        1,
        0,
        1.394,
      )
      d.during((t) => {
        const pull = Math.sin(3.553 * t)
        sack.visible = false
        sailor.position.y = galley.position.y + 0.947
        sailor.rotation.x = 0.143 * pull
        velvet.position.y = 1.575 + 0.043 * Math.sin(t * 1.891)
        velvet.rotation.y = 0.037 * Math.sin(t * 2.18 + i)
        oar.rotation.z = -0.124 + 0.313 * pull
        oar.rotation.x = 0.126 * Math.cos(3.553 * t)
      })
    }
  },
  heralds(d) {
    d.set('lane', 8.334, 0, 1.496)
    d.queen('hero', -3.177, -1, 0.432, 'hesitate')
    d.queen('rival', 3.177, -1, -0.432, 'hesitate')
    for (const i of sides) {
      const herald = d.folk(
        'porter',
        i * 1.467,
        0.137,
        -i * 0.851,
        'wave',
        1.537,
        0,
        i === 1 ? 'rival' : 'hero',
      )
      const horn = d.prop('trumpet', 0, 0.513, 1.067, -i * 0.921, 1.196)
      d.during((t) => {
        const f = ease(t, 0, 0.331) - ease(t, 0.442, 1.031) + ease(t, 1.622, 1.963)
        herald.rotation.x = 0.175 * f
        horn.position.x = i * (1.125 - 0.31 * f)
        horn.position.y = 0.831 + 0.382 * f
        horn.rotation.z = i * (0.18 + f * 0.42)
      })
    }
  },
  duplicates(d) {
    d.set('lane', 8.57, 0, 1.975, 0, 0.076)
    for (const i of sides) {
      const q = d.queen(
        i === -1 ? 'hero' : 'rival',
        2.03 * i,
        -0.1,
        -i * 0.326,
        i === -1 ? 'inspect' : 'squint',
        2,
        1.097,
        0.386,
      )
      const hold = reachFor(q, -i)
      const aim = new Vector3()
      const paper = d.titling(ink.throne, [i * 1.632, 1.43, 1.233], 3.126, 0.513)
      const seal = d.prop('seal', i * 2.844, 1.375, 0.778, 0, 0.804)
      d.during((t) => {
        const f = ease(t, i === -1 ? 0.087 : 0.394, i === -1 ? 0.799 : 1.034)
        const height = 1.316 + 0.144 * f
        hold(aim.set(1.34 * i, height, 0.643), 0.86)
        paper.position.y = height
        paper.rotation.y = -i * 0.312 * (1 - f)
        seal.position.y = height - 0.888
        q.pose.head.rotation.y -= i * 0.433 * ease(t, 1.46, 2.284)
      })
    }
    d.during((t) => {
      const close = ease(t, 0.254, 1.986)
      d.look(tween(8.57, 7.374, close), 0, tween(1.927, 2.018, close), 0.781, 0.025)
    })
  },
  marbleHorse(d) {
    d.set('ashes', 10.086, 0, 1.794, 0, 0.109)
    d.prop('postOffice', -3.461, -4.641, 0.795)
    for (const i of sides) fire(d, -3.78 + i, -4.267, 1.667, 2.268)
    lineUp(d, 'rival', 3, -3.558, 'archer', 0, 2.521)
    d.animal(false, -1.07, 0.411, 1.128, 2.429, false, true)
    const friend = d.queen('friend', 1.398, 1.712, 0.549, 'kneel', 2, 0.954)
    const hero = d.queen('hero', 3.391, 1.816, -0.512, 'kneel', 2, 0.961)
    const pull = reachFor(friend, 1),
      hold = reachFor(hero, -1),
      grip = new Vector3()
    d.during((t) => {
      const step = ease(t, 0.096, 1.834)
      const link = 1 - ease(t, 1.786, 2.37)
      friend.root.position.x = 1.398 - 3.72 * step
      friend.root.rotation.y = 0.549 - 1.026 * step
      hero.root.position.x = 3.391 - 3.649 * ease(t, 0.271, 1.914)
      grip.set((hero.root.position.x + friend.root.position.x) * 0.5, tween(1.374, 1.005, step), 2.013)
      pull(grip, link)
      hold(grip, link)
      friend.pose.head.rotation.y += 0.566 * step
      hero.pose.head.rotation.y += 0.814 * ease(t, 1.679, 2.669)
      d.look(tween(10.086, 9.365, step), -0.546 * step, tween(1.794, 1.703, step), 0.591, 0.104)
    })
    for (let i = 0; i < 3; i++) {
      const arrow = detail(
        d,
        'stoneArrow',
        (g) => {
          g.rod([0, 0, 0], [1.121, 0.17, -0.49], 0.033, p.bark)
          g.rock([0, 0, 0], [0.116, 0.057, 0.056], p.iron, [0, 0.492, 0])
          for (const y of [-1, 1])
            g.box([1.019, 0.149 + y * 0.037, -0.438], [0.292, 0.079, 0.034], p.ruby, [0, 0.439, y * 0.294])
        },
        0,
      )
      const hit = 0.478 + 0.693 * i
      const x = -0.259 + 0.213 * i,
        y = 2.673 - 0.167 * i
      d.during((t) => {
        const f = ease(t, hit - 0.326, hit)
        arrow.visible = t > hit - 0.326
        arrow.position.set(tween(2.435 + i * 0.78, x, f), tween(2.269, y, f), tween(-3.276, 0.671, f))
        arrow.rotation.z = 0.108 * Math.sin((t - hit) * 52) * (1 - ease(t, hit, hit + 0.306))
      })
      flash(d, [x, y, 0.765], 1.118, p.light, hit, 0.327)
    }
  },
  towline(d) {
    d.set('river', 10.638, 0, 1.013, 0, 0.365)
    const tow = d.ship('friend', -2, 0.414, 0, 1.2, true),
      hull = d.ship('hero', 2.722, 0, 0, 0.708)
    const line = detail(
      d,
      'tow',
      (g) =>
        g.rope(
          [
            [-1, 0.316, 0.436],
            [0.104, 0.35, 0.2],
            [1.241, 0.536, 0],
          ],
          0.045,
          p.light,
        ),
      0,
    )
    for (const item of [tow, hull, line])
      d.move(item, [item.position.x - 1.654, item.position.y, item.position.z], 0, 4)
  },
  siegeYard(d) {
    gateWatch(d, 'hero', 'hero', 'catapult')
    fire(d, 2.035, -2.673, 2.098)
  },
  postRoad(d) {
    d.set('ashes', 12.314, 0, 1.346, 0, 0.368)
    d.prop('postOffice', 2.485, -1.778)
    fire(d, 1.94, -1.424, 1.827, 3.141)
    d.prop('book', 1.814, 0.515, 2.025, 0.134, 0.286)
    d.prop('stoneDesk', -2.551, 0.743)
    d.folk('weaver', -1.651, -0.722, 0.397, 'wave', 1.434)
  },
  wetBook(d) {
    courier(d)
    const book = d.prop('book', 0.195, 0.362, 1.316, 0.026, 1.572)
    d.during((t) => {
      const f = ease(t, 0.112, 0.537)
      book.rotation.x = tween(-0.253, -turn, f)
      book.position.set(tween(0.202, 0.054, f), tween(1.343, 1.24, f), tween(0.312, 1.406, f))
      const read = ease(t, 0.285, 2.911)
      d.look(tween(7.92, 3.713, read), 0, tween(1.63, 1.27, read), 0.723, tween(0.142, 1.132, read))
    })
    for (let i = 0; i < 16; i++) {
      const a = i * 2.39
      const x = Math.cos(a),
        z = Math.sin(a)
      const drop = detail(
        d,
        'stoneDrop',
        (g) => g.ball([0, 0, 0], [0.051, 0.061, 0.051], p.ice),
        0.498 * x,
        0.762 + z * 0.469,
        1,
        0,
        1.129,
      )
      d.move(
        drop,
        [1.011 * x, 1.087, 0.732 + z * 0.722],
        0.514,
        0.896 + i * 0.022,
        0.366 + 0.301 * Math.abs(x),
      )
      d.during((t) => {
        drop.visible = t >= 0.514
        drop.scale.y = 1 - 0.813 * ease(t, 0.814 + i * 0.022, 0.936 + i * 0.022)
      })
    }
  },
  threeNights(d) {
    // All three itineraries end at the same three empty boxes. Contrast
    // the routes by the shape of the ink even in a monochrome frame.
    d.set('salon', 7.482, 0, 1.644, 0, 0.004)
    for (const i of [-1, 0, 1]) {
      const person = [d.cast.hero, d.cast.friend, d.cast.rival][i + 1]!
      const strokes =
        i === -1
          ? [-0.529, -0.645, 0.463, 0.581, -0.134, 0]
          : i
            ? [0.647, 0.493, -0.627, -0.451, 0.357, 0]
            : [-0.439, 0.267, -0.269, 0.573, 0.281, 0]
      const tint = [p.ruby, p.blue, p.spruce][i + 1]!
      const map = detail(
        d,
        'itinerary.' + i,
        (g) => {
          g.box([0, 0, 0], [2.217, 2.327, 0.051], p.chalk)
          for (const side of sides) {
            g.box([side * 1.058, 0, 0.032], [0.026, 2.223, 0.019], p.bronze)
            g.box([0, side * 1.103, 0.031], [2.105, 0.027, 0.022], p.bronze)
          }
          let j = 0
          for (const x of strokes) {
            const y = 0.594 - 0.208 * j
            if (j) g.rod([strokes[j - 1]!, y + 0.208, 0.058], [x, y, 0.058], 0.027, tint)
            g.rod([x, y, 0.054], [x, y, 0.081], 0.066, tint, 0.066, 8)
            g.rod([x, y, 0.083], [x, y, 0.102], 0.031, p.light, 0.031, 8)
            j++
          }
          for (const n of [-1, 0, 1]) {
            const x = 0.551 * n
            g.box([x, -0.802, 0.058], [0.478, 0.435, 0.031], p.bronze)
            g.box([x, -0.802, 0.079], [0.437, 0.391, 0.021], p.plum)
            g.rod([x, -0.802, 0.091], [x, -0.802, 0.103], 0.142, p.light, 0.142, 20)
            g.rod([x + 0.063, -0.758, 0.105], [x + 0.063, -0.758, 0.113], 0.122, p.plum, 0.122, 20)
          }
        },
        0,
      )
      const label = d.titling([storyName(person)], [0, 0, 0], 1.979, 0.179)
      const share = i === 0 ? 0 : i === 1 ? 1.011 : 0.363
      d.during((t) => {
        const f = i ? ease(t, share, share + 0.651) : 1
        const x = 2.327 * i * f
        map.position.set(x, 1.826, i ? 0.17 * i - 0.23 : 0.291)
        label.position.set(x, 2.729, map.position.z + 0.096)
      })
    }
    const key = d.titling([ink.lock], [0, 0.343, 0.611], 2.273, 0.198)
    d.during((t) => {
      key.visible = t > 1.653
    })
    for (const i of [-1, 0, 1]) flash(d, [i * 2.327, 1.043, 0.891], 2.21, p.light, 1.643 + 0.143 * i, 0.671)
  },
  herLetter(d) {
    d.set('salon', 6.429, 0, 1.736, 0, 0.059)
    const q = d.queen('friend', 0.866, 0, -0.224, 'hesitate')
    const lift = reachFor(q, -1)
    const aim = new Vector3()
    d.during((t) => {
      const f = ease(t, 0.415, 1.549)
      lift(aim.set(-0.914, 2.174, 0.662), 0.631 + 0.369 * f)
      q.pose.head.rotation.y -= 0.453 * ease(t, 1.688, 2.47)
      const focus = head(q)
      d.look(tween(6.429, 4.629, f), 0.114, tween(1.579, (focus.y + 2.175) * 0.5, f), 0, 0.061)
    })
    const letter = carried(d, q, 'letter', -1, 1.254, -0.396, 0.223)
    d.during((t) => {
      letter.position.x -= 0.446
      letter.rotation.z = tween(-0.366, 0.124, ease(t, 0.112, 1.264))
    })
  },
  ridersAhead(d) {
    d.set('lane', 11.041)
    d.queen('rival', -3.259, 1.214, 0.617, 'point')
    lineUp(d, 'rival', 3, -2.631, 'archer', -4.431, 2.392)
    mounted(d, 'rival')
    for (let i = 0; i < 3; i++) {
      const x = -4.5 - 2.67 * i
      d.move(
        d.prop('letter', x + 0.389, 0.447 - 1.17 * i, 0.697, 0.238, 1.714),
        [x + 8.389, 1.714, 2.017 - 1.17 * i],
        0,
        4,
      )
    }
  },
  handwriting(d) {
    const [friend, rival] = talk(d, 'friend', 'rival', 'lane', 'inspect', 'squint')
    const paper = carried(d, friend, 'letter', 1, 1.071, -0.113, 0.151)
    const signal = d.prop('pennon', -1.913, 0.847, 0.723, 0.218, -2.171)
    const wave = reachFor(friend, -1)
    const aim = new Vector3()
    d.during((t) => {
      const lift = ease(t, 0.228, 0.68)
      paper.rotation.z = -0.318 * lift
      wave(aim.set(-2.532, 2.141, 0.498), lift)
      d.hand(friend, -1, signal.position)
      signal.position.add(aim.set(-0.081, -2.467 + 2.031 * lift, 0.126))
      signal.rotation.z = lift * (0.25 + 0.079 * Math.sin(6.527 * t))
      const suspect = ease(t, 0.717, 2.561)
      rival.pose.head.rotation.y -= suspect * 0.361
      rival.pose.head.rotation.z += suspect * 0.159
      const face = head(rival)
      d.look(
        tween(8.771, 3.678, suspect),
        tween(0, face.x - 0.028, suspect),
        tween(1.877, face.y, suspect),
        0,
        0.037,
      )
    })
  },
  breakfast(d) {
    d.set('garden', 7.764, 0, 1.622, 0, 0.148)
    const rival = d.queen('rival', -1.637, -0.421, 0.486, 'flinch')
    const aunt = d.folk('weaver', 1.125, -0.385, -0.294, 'wave', 1.798)
    d.prop('table', 0, 1.017)
    d.prop('lunch', 0.15, 1.03, 0.913, 0.261, 1.062)
    const hat = detail(
      d,
      'auntsHat',
      (g) => {
        g.rod([0, 0, 0], [0, 0.064, 0], 0.643, p.plum, 0.673, 20)
        g.rod([0, 0.058, 0], [0, 0.375, 0], 0.421, p.plum, 0.324, 16)
        g.rod([0, 0.091, 0], [0, 0.179, 0], 0.433, p.rose, 0.411, 16)
        for (const i of [-1, 0, 1])
          g.ball([0.334 + 0.136 * i, 0.42, 0.077], [0.066, 0.313, 0.11], i ? p.rose : p.light, [
            0,
            0,
            -0.351 - i * 0.363,
          ])
      },
      1.115,
      -0.326,
      1,
      0,
      2.034,
    )
    d.during((t) => {
      const beat = ease(t, 0.411, 1.517)
      const glance = ease(t, 1.517, 2.886)
      rival.pose.head.rotation.y += 0.591 * beat - 1.018 * glance
      rival.pose.expression(0.816 * glance, 1.1 * glance, -0.756 * glance)
      const face = head(rival)
      const close = ease(t, 0.484, 2.139)
      hat.rotation.z = -0.118 + 0.041 * Math.sin(4.197 * t)
      hat.position.x = aunt.position.x + 0.018
      d.look(tween(7.764, 6.531, close), -0.213, tween(1.62, face.y - 0.291, close), -0.126, 0.074)
    })
  },
  funeral(d) {
    d.set('river', 9.437, 0, 1.513, 0, 0.235)
    d.ship('rival', 0, 0, 0, 1.137, false, true)
    d.prop('coffin', -0.305, 0.944, 1.157, turn, 1.014)
    d.prop('pennon', 2.122, 0.742, 1.064, 0, 0.978)
    for (let i = 0; i < 4; i++) d.folk('weaver', i - 1.831, -0.144, 0.049, 'wave', 1.227, 1.081)
  },
  rideLocks(d) {
    d.set('river', 10.267)
    d.prop('bridge', 0)
    mounted(d, 'rival', 1, 4)
  },
  privateSignal(d) {
    d.set('deck', 7.361)
    const q = d.queen('friend', -0.671, 0, 0.319, 'show')
    carried(d, q, 'seal', 1, 1.512)
    d.prop('pennon', 1.452, -0.541)
  },
  auntOverboard(d) {
    d.set('river', 9.109, 0, 1.386, 0, 0.346)
    d.ship('rival', -2.772, -1.536, 0.186, 0.852)
    d.move(d.prop('coffin', -0.877, 0.03, 1.118, 1.191, 0.871), [2.747, 0.135, 0.277], 0, 3.392, 0.166)
    const q = d.queen('rival', -2.73, -0.523, 0.984, 'surrender', 2, 0.817, 0.797)
    d.move(q.root, [1.292, -1.511, 0.821], 0.56, 2.215, 1.397)
    d.during((t) => (q.root.rotation.x = 1.36 * (ease(t, 0.69, 1.855) - ease(t, 1.918, 2.546))))
    splash(d, 1.135, 0.632, 1.426, 21)
  },
  wetPlates(d) {
    d.set('deck', 6.986, 0, 1.293, 0, 0.461)
    d.prop('coffin', 0, -0.365, 1.833, turn)
    for (let i = 0; i < 8; i++) {
      const plate = d.print(i % 2 ? 'blank' : 'supper', 0, -0.319, 0.83, 0, 0.935)
      d.move(
        plate,
        [((i % 4) - 1.5) * 1.312, 0.027 + Math.floor(i / 4) * 1.21, 0.989 - (i % 2) * 0.258],
        i * 0.146,
        1.579 + i * 0.146,
        0.626,
      )
    }
  },
  peel(d) {
    d.set('deck', 5.437, 0, 1.186)
    d.queen('rival', -1.032, -0.432, 0.724, 'squint')
    d.folk('porter', 1.06, 0, Math.PI, 'work', 1.713)
    d.move(d.prop('plate', 1.029, 0.251, 0.699, 0, 0.567), [-0.496, 1.315, 0.895], 0.72, 1.518, 0.287)
  },
  falseFloor(d) {
    press(d)
    for (const i of sides) d.prop('bag', i * 1.041, 0.539, 0.798, -0.377 * i, 1.065)
    d.move(d.titling([ink.bill], [0, 1.312, 0.851], 1.57, 0.344), [0, 1.716, 0.853], 0.221, 1.937)
  },
  blankFace(d) {
    d.set('deck', 3.534, 0, 1.65)
    const plate = d.print('blank', 0, 0.566, 1.096, 0, 0.95)
    d.during((t) => (plate.rotation.y = -0.12 + 0.344 * (1 - ease(t))))
  },
  printingPass(d) {
    press(d)
    d.prop('letter', 0, 1, 1.374, 0.042, 1.051)
  },
  twelveLids(d) {
    d.set('supper', 11.123, 0, 1.149, 0, 0.463)
    for (let i = -1; i <= 1; i++) d.prop('table', i * 3.314, 0.665)
    for (let i = 0; i < 12; i++) d.prop('lunch', 0.802 * (i - 5.5), 0.568, 0.728, 0.023, 1.051)
    d.move(d.queen('rival', 1.978, -0.426, turn, 'march').root, [6.379, 0, -0.42], 0, 3.592)
  },
  figs(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'garden', 'show', 'smile')
    pass(d, 'bag', hero, friend, 0.731, -0.441)
    d.folk('child', 0, 1.245, 0.264, 'wave')
    d.prop('grapes', 0.337, 1.436, 0.94, 0, 0.743)
    d.titling([ink.bill], [-0.512, 1.126, 1.485], 1.345, 0.298)
  },
  bandage(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'garden', 'listen', 'inspect')
    const strip = pass(d, 'ribbon', hero, friend, 0.352, 0.045, 0.243, 1.975, true)
    const ribbon = cloth(d, hero, 1, true)
    d.during((t) => {
      ribbon.scale.setScalar(ease(t, 1.035, 1.781))
      strip.visible = t < 1.287
      const h = d.hand(hero, 1),
        q = ease(t, 0, 2.635)
      d.look(tween(7.03, 1.66, q), q * h.x, q * h.y + (1 - q) * 1.69, h.z, 0.181)
    })
  },
  frontPass(d) {
    gateWatch(d, 'hero', 'friend')
    d.prop('cage', 1.398, 1.039)
    d.prop('letter', -1.766, 0.68, 1.038, 0, 1.322)
  },
  backStair(d) {
    d.set('garden', 9.718)
    d.prop('stairs', 0.358, -0.813)
    d.queen('rival', -2.127, 0, 0.265, 'point')
    d.prop('cage', 2.444, -0.8)
  },
  question(d) {
    d.set('garden', 6.633, 0, 1.703)
    lineUp(d, 'hero', 4, -2.051)
    d.folk('weaver', -0.954, 0.157, 0.28, 'wave', 1.545)
    d.prop('table', 0, 1.226)
    d.prop('pigeon', 0.222, 1.328, 0.839, 0.454, 1.05)
    d.move(d.titling([ink.question], [1.021, 1.781, 1.621], 1.638, 0.267), [0.63, 1.173, 1.571], 0.27, 1.961)
  },
  tableBird(d) {
    cake(d, 'set')
  },
  sixInches(d) {
    cake(d, 'walk')
  },
  sleeve(d) {
    cake(d, 'hide')
  },
  pretend(d) {
    cake(d, 'still')
  },
  runner(d) {
    alarm(d)
    d.move(d.folk('porter', 3.24, 2.73, -1.778, 'walk', 1.693), [2.467, 0, 1.046], 0, 1.906)
  },
  napkin(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'supper', 'flinch', 'show')
    const take = meet(d, hero, friend, 0.173, 2.5)
    replySleeve(d, friend)
    const napkin = cloth(d, friend, -1)
    d.during((t) => {
      const f = ease(t, 0.173, 2.5)
      napkin.position.lerp(d.hand(hero, 1), take(t)).z += 0.102
      d.look(tween(7.055, 4.805, f), 0, 1.896)
    })
  },
  herFlag(d) {
    d.set('ashes', 10.531, 0, 1.746)
    d.town('hero', -1.855, -2.331, 0.6)
    banner(d, -1.3, 1.169, 'pennant')
    const friend = d.queen('friend', 1.473, 0.446, -0.067, 'shut')
    d.titling([storyName(d.cast.friend)], [1.437, 1.261, 1.344], 2.866, 0.303)
    push(d, friend, 7.383, 11.261, -1.228)
  },
  highTable(d) {
    alarm(d)
    d.folk('porter', 0, 1.414, 0, 'wave', 1.423, 1.052)
    const table = d.prop('table', -3.918, 0.74, 1.183)
    d.during((t) => {
      table.rotation.z = turn * ease(t, 0.391, 2.356)
      table.position.y = 1.664 * ease(t, 0.391, 2.356)
    })
  },
  ringTheft(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'supper', 'inspect', 'curl')
    const steal = meet(d, hero, friend, 0.291, 2.257)
    replySleeve(d, friend)
    const ring = detail(
      d,
      'signet',
      (g) => {
        loop(g, [0, 0, 0], 0.065, 0.017, p.gold)
        g.rock([0.007, 0.064, 0], [0.045, 0.032, 0.037], p.ruby)
      },
      0,
    )
    d.during((t) => {
      const f = steal(t)
      ring.position.copy(d.hand(friend, -1)).lerp(d.hand(hero, 1), f).z += 0.129
      d.look(1.275, ring.position.x, ring.position.y, ring.position.z, 0.142)
    })
  },
  turncoats(d) {
    d.set('supper', 11.147)
    const guests = d.guests(4, [d.cast.friend, d.cast.hero])
    for (const [i, guest] of guests.entries()) {
      const x = (i - 1.5) * 2.281
      d.queen(guest, x, -1.59, -x * 0.151, 'flinch')
      const coat = d.prop('cloak', x, 0.663, 1.017, Math.PI, 0.31)
      const guard = d.troop(i % 2 ? 'friend' : 'rival', 'guard', x, 0.222)
      d.during((t) => {
        coat.rotation.y = guard.rotation.y = Math.PI * (1 - ease(t, i * 0.278, 1.416 + i * 0.278))
      })
    }
  },
  handoverSketch(d) {
    d.set('salon', 4.61, 0, 1.684)
    d.print('sketch', 0, 0.073, 1.39, 0, 0.811)
    d.troop('friend', 'guard', 1.281, -0.425, -0.233)
  },
  backTurned(d) {
    d.set('supper', 9.323, 0, 1.579, 0, 0.204)
    d.prop('bells', 2.862, -3.147, 0.882)
    const officer = captain(d, 0.153, 0.989, -0.65)
    const { turn: start, beat, beats } = escapeCues
    const end = start + beats * beat
    d.during((t) => {
      const away = ease(t, start, start + beat) - ease(t, end, end + beat)
      officer.root.rotation.y = -0.65 + Math.PI * away
    })
    // Let the whole column get clear before the captain looks back.
    // They pass in front of the steps, never through the bell stand.
    for (let i = 0; i < beats; i++) {
      const x = -6.914 - i * 1.597
      const veteran = d.troop('hero', 'guard', x, -1.011, 1.524, true)
      d.during((t) => {
        veteran.position.x = x + (3.592 * Math.min(t, end + beat)) / beat
      })
    }
  },
  mirror(d) {
    d.set('supper', 5.891, 0, 2.049)
    const q = d.queen('friend', -0.69, 0, 0.413, 'smile')
    const mirror = d.print('mirror', 0.832, 0.593, 0.947, Math.PI, 1.177)
    const invitation = d.prop('letter', 0.832, 1.107, 1.486, 0, 1.407)
    d.during((t) => {
      const open = ease(t, 0.327, 1.447)
      invitation.rotation.z = -0.376 * open
      invitation.position.y = 1.407 - 1.913 * open
      mirror.rotation.y = Math.PI * (1 - ease(t, 0.702, 2.283))
      q.pose.head.rotation.y += 0.31 * ease(t, 0.381, 1.355)
    })
  },
  reversePlate(d) {
    const [hero, friend] = talk(d, 'hero', 'friend', 'supper', 'flinch', 'shut')
    const plate = supperPlate(d, false)
    d.during((t) => {
      const f = ease(t, 0.291, 1.586)
      plate.position.x = tween(d.hand(friend, -1).x, head(hero).x, f)
      plate.rotation.y = tween(0.183, Math.PI, ease(t, 1.566, 2.766))
      d.look(tween(7.31, 5.464, f), -0.537 * f, 1.976)
    })
  },
  dedication(d) {
    d.set('supper', 3.097, 0, 1.674)
    supperPlate(d, true)
  },
  tableCover(d) {
    d.set('supper', 11.042, 0, 1.704)
    lineUp(d, 'friend', 6, -1.917)
    for (const i of sides) {
      d.queen(i === 1 ? 'rival' : 'hero', i * 1.194, -0.225, -i * 0.12, 'point')
      const table = d.prop('table', i * 1.663, 1.335, 1, 0, 0.698)
      table.rotation.x = -turn
    }
  },
  sealPass(d) {
    gateWatch(d, 'hero', 'friend')
    d.prop('seal', -0.473, 0.638, 1.749, 0.072, 1.585)
  },
  gunsHome(d) {
    d.set('deck', 10.221, 0, 1.48, 0, 0.187)
    const shot = escapeCues.fire
    // The last two riders have a clear lane beyond the rail. Keep them
    // off the gun platform while the barrels swing out and recoil.
    for (const x of [-7.362, -10.649]) {
      const mount = d.animal(false, x, -4.5, Math.PI / 2, 1.369, true)
      const rider = d.troop('hero', 'guard', x, -4.5, Math.PI / 2)
      rider.scale.setScalar(1.015)
      d.during((t) => {
        mount.position.x = x + 4.231 * Math.min(t, exposure.wait)
        rider.position.x = mount.position.x
        rider.position.y = 1.016 + 0.039 * Math.sin(t * 16 + 2 * x)
      })
    }
    for (const i of sides) {
      const gun = d.prop('shoreGun', i * 2.091, -0.123, 1.19)
      const flare = flash(d, [0, 0, 0], 3.417, p.flame, shot, 0.549)
      const core = flash(d, [0, 0, 0], 1.877, p.light, shot, 0.299)
      d.during((t) => {
        gun.rotation.y = i * tween(turn * 0.894, -0.205, ease(t, 0, shot - 0.131))
        gun.position.set(i * 2.091, 0, -0.123)
        gun.localToWorld(flare.position.set(...shoreMuzzle))
        core.position.copy(flare.position)
        const recoil = ease(t, shot, shot + 0.109) - ease(t, shot + 0.143, shot + 0.91)
        gun.translateZ(-0.641 * recoil)
      })
    }
  },
  breachRide(d) {
    d.set('lane', 11.478)
    d.prop('gate', 1.524, -0.792)
    d.folk('porter', 3.268, -0.417, 0.159, 'wave')
    d.prop('letter', 3.256, 0.14, 0.692, 0.137, 0.945)
    mounted(d, 'hero')
  },
  throneLoaded,
  stagehands,
  homeFog(d) {
    home(d)
    const cord = detail(
      d,
      'bindings',
      (g) => {
        for (let i = 0; i < 3; i++) loop(g, [0, i * 0.05, 0], 0.321, 0.028, p.bronze, true)
      },
      -0.994,
      0.276,
      1,
      0,
      0.871,
    )
    d.during((t) => {
      const f = ease(t, 0, 2.971)
      ;(d.room.fog as import('three').Fog).near = tween(9, 15, f)
      d.look(tween(10.726, 5.389, f), -0.392, 1.325, 0.334, 0.167)
      cord.rotation.y = 0.198 * Math.sin(t * 5)
    })
  },
  shoeMap(d) {
    d.set('ashes', 3.532, 0, 0.567, 0, 0.416)
    const shoe = d.prop('shoe', -0.513, 0.325, 1.098, -0.56)
    d.move(shoe, [-0.922, 0, 0.41], 0, 1.151)
    const plan = detail(
      d,
      'plan',
      (g) => {
        g.box([0, 0, 0], [1.257, 0.746, 0.052], p.chalk)
        for (let i = -1; i <= 1; i++) {
          g.box([i * 0.323, 0, 0.033], [0.04, 0.662, 0.014], p.plum, [0, 0, 0.355])
          g.box([0, i * 0.173, 0.033], [1.174, 0.025, 0.014], p.plum, [0, 0, 0.088])
        }
        for (const i of sides) g.box([0.262, 0.199, 0.055], [0.16, 0.041, 0.016], p.ruby, [0, 0, i * 0.685])
      },
      -0.42,
      0.32,
      0.196,
      0,
      0.111,
    )
    d.during((t) => {
      const f = ease(t, 0.566, 1.89)
      plan.position.set(tween(-0.42, 0.372, f), 0.19 + 0.343 * f, 0.537)
      plan.scale.setScalar(f)
    })
  },
  millRace(d) {
    safeWay(d, true)
  },
  quarryRoad(d) {
    safeWay(d, false)
  },
  breadCart(d) {
    d.set('lane', 6.751, 0, 1.282, 0, 0.373)
    d.prop('cart', -0.395, -0.356, 1.433, 1.112)
    d.folk('baker', 1.899, 0.226, -0.231, 'wave')
    for (let i = -2; i <= 2; i++)
      d.move(
        d.prop('letter', -0.458, 0, 0.742, i * 0.131, 0.742),
        [i * 0.862, 1.283, 0.823],
        (i + 2) * 0.154,
        1.845 + i * 0.173,
        0.243,
      )
  },
  relay(d) {
    standards(d)
  },
  hundredQueens(d) {
    d.set('jewel', 11.084, 0, 1.805, 0, 0.32)
    d.queen('friend', 0, -2.323, 0, 'show', 3)
    for (const [i, id] of d.guests(8, [d.cast.friend, d.cast.hero]).entries()) {
      const x = (i % 4) - 1.5
      d.queen(id, x * 2.438, Math.floor(i / 4) * 1.659, -2.877 * Math.sign(x), 'kneel', 2, 0.74)
    }
  },
  silk(d) {
    entrust(d, false)
  },
  bearers(d) {
    d.set('river', 9.961)
    d.ship('hero', 0, 0, 0, 1.044, false, true)
    for (const i of [-1, 0, 1]) {
      const x = i * 1.66
      d.troop('hero', 'guard', x, 0.418).position.y = 0.782
      const flag = d.prop(i ? 'pennant' : 'standard', x - 0.291, 1.107, 1.031, 0, 0.771)
      d.during((t) => (flag.rotation.z = 0.472 * Math.sin(t * 3.499)))
    }
  },
  veterans(d) {
    d.set('lane', 10.477, 0, 1.87, 0, 0.433)
    for (const i of sides)
      for (let j = 0; j < 4; j++)
        d.troop('hero', 'guard', i * (1.448 + j * 0.602), -1.473 + j * 1.441, -i * 1.211)
    d.queen('hero', 0, -1.356, 0.093, 'inspect')
  },
  sovereigns(d) {
    d.set('lane', 10.157)
    for (const [i, id] of d.guests(3, [d.cast.hero, d.cast.friend, d.cast.rival]).entries()) {
      const x = (i - 1) * 3.042
      d.move(d.queen(id, x, -1.503, -x * 0.063, 'march').root, [x, 0, 0.491], 0, 2.64)
      banner(d, x - 1.176, 0.677, (['pennant', 'standard', 'pennon'] as const)[i]!, i * 0.251)
    }
  },
  officers(d) {
    gateWatch(d, 'hero', 'friend')
    d.move(d.prop('bars', -1.081, -0.214), [-1.081, 3.737, -0.214], 0, 2.37)
  },
} satisfies Blocking
