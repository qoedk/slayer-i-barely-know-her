import { Vector3 } from 'three'
import { postage } from '../data/storyFilm'
import { type Company, ease, tween } from './storyStage'
import { coronation, detail, flash, head, reachFor, reachWith, sides, talk } from './storyBusiness'
import { enamel as p, loop } from './storyProps'
import { shoreMuzzle } from './storyLandmarks'
import { finial, mastCloth, posts } from './storyMasts'

// Use the same finials as on the field. The three households arrive
// independently and the exposed harbour road has no escort.
export function threeMasts(d: Company) {
  d.set('lane', 13.712, 0, 2.203, 0, 0.118)
  const guest = d.guests(1, [d.cast.hero, d.cast.friend, d.cast.rival])[0]!
  for (const [i, mark] of posts.entries()) {
    const x = (i - 1) * 4.322
    const id = [d.cast.hero, guest, d.cast.rival][i]!
    d.town(id, x, -4.521, 0.341)
    d.prop('mast', x - 0.794, -0.981, 0.795)
    detail(d, 'mast.' + mark, (g) => finial(g, mark), x - 0.794, -0.981, 0.795)
    detail(
      d,
      'householdRoad',
      (g) => {
        for (let j = 0; j < 11; j++) {
          g.box([0, 0, j * 0.673], [1.667, 0.05, 0.647], j % 2 ? p.bread : p.oak)
          for (const side of sides) g.box([side * 0.922, 0, j * 0.673], [0.12, 0.105, 0.643], p.bronze)
        }
      },
      x + 0.926,
      -3.76,
    )
    const queen = d.queen(id, x + 0.924, -2.732, -0.072, 'march', 2, 0.874)
    d.move(queen.root, [x + 0.924, 0, 1.916], i * 0.429, 3.587 + i * 0.429)
  }
}

export function ranging(d: Company) {
  const gun = d.prop('shoreGun', 0.771, -0.197, 1.046)
  const sparks = postage.shots.map((at) => [
    flash(d, [0, 0, 0], 3.524, p.flame, at, 0.471),
    flash(d, [0, 0, 0], 1.832, p.light, at, 0.288),
  ])
  const muzzle = new Vector3()
  d.during((t) => {
    gun.rotation.y = tween(1.364, 0.614, ease(t, 1.124, 2.155))
    gun.position.set(0.771, 0, -0.197)
    gun.localToWorld(muzzle.set(...shoreMuzzle))
    for (const [i, at] of postage.shots.entries()) {
      for (const spark of sparks[i]!) spark.position.copy(muzzle)
      gun.translateZ(-0.48 * (ease(t, at, at + 0.121) - ease(t, at + 0.163, at + 0.859)))
    }
  })
}

export function goodSides(d: Company) {
  d.set('lane', 9.642, 0.384, 1.733)
  const hero = d.queen('hero', -0.614, 0, -1.368, 'show')
  const rival = d.queen('rival', 0.654, 0, 1.368, 'show')
  d.folk('weaver', 3.619, 0.182, -1.226, 'work', 1.568)
  detail(
    d,
    'easel',
    (g) => {
      for (const side of sides) g.rod([side * 0.475, 0, 0], [0, 2.156, 0], 0.054, p.teak)
      g.rod([0, 0, -0.499], [0, 2.09, 0], 0.055, p.teak)
      g.box([0, 1.514, 0], [1.069, 1.001, 0.071], p.bronze)
      g.box([0, 1.514, 0.052], [0.944, 0.886, 0.037], p.chalk)
      for (const side of sides) {
        g.ball([side * 0.215, 1.616, 0.078], [0.127, 0.144, 0.018], p.grape)
        g.rock([side * 0.215, 1.284, 0.078], [0.193, 0.25, 0.021], side < 0 ? p.ruby : p.blue)
      }
    },
    2.527,
    -0.096,
    1,
    0.738,
  )
  d.during((t) => {
    const show = ease(t, 0.968, 2.772)
    for (const [i, queen] of [hero, rival].entries()) {
      const side = i ? 1 : -1
      queen.root.position.x = side * tween(0.625, 0.839, show)
      queen.root.rotation.y = side * tween(1.368, 0.524, show)
      queen.pose.head.rotation.y -= side * show * 0.426
    }
  })
}

// Put the returning colours above the queens' heads, on staffs held
// by the actual animated hands. The lone palace guard has no banner.
export function lastGuard(d: Company) {
  d.set('jewel', 14.34, 0, 2.006, 0, 0.159)
  d.queen('friend', 0, -1.691, 0, 'flinch')
  d.troop('friend', 'guard', 1.51, -1.322, 0.087)
  const guests = d.guests(4, [d.cast.friend, d.cast.hero, d.cast.rival])
  for (const [i, id] of [d.cast.hero, ...guests, d.cast.rival].entries()) {
    const x = (i - 2.5) * 2.008
    const q = d.queen(id, x, 1.035, -x * 0.064, 'show', 2, 0.739)
    const staff = detail(
      d,
      'held.' + id,
      (g) => {
        g.rod([0, 0, 0], [0, 4.087, 0], 0.055, p.bronze, 0.044)
        g.box([0, 3.805, 0], [2.043, 0.087, 0.106], p.gold)
        g.rock([0, 4.148, 0], [0.108, 0.182, 0.108], p.light)
        mastCloth(g, id)
      },
      x,
      0,
      0.821,
    )
    d.during((t) => {
      d.hand(q, x < 0 ? -1 : 1, staff.position)
      staff.position.y = 0.091 + 0.707 * ease(t, 0.142 + i * 0.246, 1.059 + i * 0.246)
      staff.position.z += 0.113
    })
  }
}

function cushion(d: Company, x: number, y: number, z: number) {
  return detail(
    d,
    'velvet',
    (g) => {
      g.box([0, 0, 0], [1.449, 0.341, 0.976], p.ruby, [0, 0, 0], 0.158)
      for (const i of sides) {
        g.rod([-0.681, 0, i * 0.458], [0.681, 0, i * 0.458], 0.039, p.gold)
        for (const j of sides) {
          g.rock([i * 0.674, 0, j * 0.456], [0.081, 0.09, 0.08], p.light)
          g.rod([i * 0.674, 0, j * 0.456], [i * 0.758, -0.135, j * 0.495], 0.04, p.gold, 0.077)
        }
      }
    },
    x,
    z,
    0.852,
    0.112,
    y,
  )
}
export function youKneel(d: Company) {
  talk(d, 'hero', 'friend', 'jewel', 'kneel', 'flinch')
  d.audience(8)
  const seat = cushion(d, 3.778, 0.995, 1.425)
  for (const side of sides) {
    const guard = d.troop('hero', 'guard', 3.778 + 0.931 * side, 1.429, -1.294, true)
    guard.scale.setScalar(1.064)
    d.during((t) => {
      const carry = ease(t, 0, 1.176)
      const leave = ease(t, 1.347, 2.992)
      guard.position.x = tween(3.778, 1.276, carry) + side * (0.931 + 3.316 * leave)
      guard.rotation.y = tween(-1.294, side * 1.578, ease(t, 1.205, 1.532))
      guard.position.z = 1.429 + leave * 0.795
      guard.visible = leave < 1
    })
  }
  d.during((t) => {
    seat.position.x = tween(3.778, 1.276, ease(t, 0, 1.176))
    seat.position.y = tween(0.995, 0.163, ease(t, 0.813, 1.366))
    d.look(tween(10.731, 9.078, ease(t, 1.452, 2.855)), 0, 1.657, 0, 0.169)
  })
}

export function finishingTouch(d: Company) {
  const [hero, friend] = talk(d, 'hero', 'friend', 'jewel', 'rise', 'hesitate')
  cushion(d, 1.276, 0.163, 1.425)
  const straighten = reachFor(hero, 1)
  const aim = new Vector3()
  d.during((t) => {
    if (t >= postage.crown) return
    const f = ease(t, 0, 0.541) - ease(t, postage.rise, postage.crown)
    hero.root.position.x = tween(-1.276, -0.188, f)
    hero.root.rotation.y = tween(0.69, 0.428, f)
    hero.pose.upper.rotation.x += 0.355 * f
    const smooth = ease(t, 0.391, postage.rise)
    aim.set(0.529 + 0.379 * smooth, 0.412, 0.548)
    straighten(aim, f)
    const hem = friend.pose.hem
    if (hem) hem.rotation.x += (1 - smooth) * 0.179
  })
  coronation(d, hero, friend, 0.83, false, false, postage.crown)
  d.during((t) => {
    const light = ease(t, postage.rise, 2.497)
    const pose = ease(t, 3.416, 4.662)
    friend.pose.head.rotation.y += light * 0.478
    friend.pose.head.rotation.z -= pose * 0.093
    const target = head(friend)
    d.look(
      tween(9.078, 6.102, pose),
      target.x * pose,
      tween(1.657, target.y + 0.178, pose),
      target.z * pose,
      tween(0.169, 0.046, pose),
    )
  })
}

// A bare writing counter keeps the sheet clear of the supper service.
// Raise the felt above the oak. A flush surface shimmers when seen
// almost straight down during the cancellation.
export function postCounter(d: Company) {
  detail(
    d,
    'postCounter',
    (g) => {
      for (const x of sides)
        for (const z of sides) g.rod([1.511 * x, 0, z * 0.425], [1.511 * x, 0.972, z * 0.425], 0.114, p.teak)
      g.box([0, 0.899, 0], [3.693, 0.232, 1.48], p.teak, [0, 0, 0], 0.052)
      g.box([0, 1.014, 0], [3.708, 0.052, 1.485], p.oak)
      g.box([0, 1.044, 0], [3.212, 0.014, 1.246], p.spruce)
      g.box([0, 0.975, 0.747], [3.583, 0.043, 0.035], p.gold)
    },
    0,
    0.496,
  )
}

const paper = { x: 0.555, z: 0.643, y: 1.076, size: 0.242 }
function letterSheet(d: Company) {
  let top
  for (let i = 0; i < 8; i++) {
    // The top left stamp is the one the baker lifts. Its centre also
    // locates the die in the later shot, relative to the same sheet.
    const stamp = d.print(
      'letter',
      paper.x + (i % 4) * 0.273,
      paper.z + Math.floor(i / 4) * 0.337,
      paper.size,
      0,
      paper.y,
    )
    stamp.rotation.x = -Math.PI / 2
    if (!i) top = stamp
  }
  return top!
}

export function lick(d: Company) {
  d.set('salon', 4.261, 0.396, 1.469, 0.249, 0.406)
  const baker = d.folk('baker', 0.216, -0.084, 0.106, 'offer', 1.647, 0, 'hero')
  const { face, leftHand } = d.performer(baker)
  const liftStamp = reachWith(leftHand)
  const bell = face.name === 'pelagia-bell'
  const wings = face.name === 'sprite-face'
  const display = face.name === 'walker-display'
  const tall = bell || wings
  postCounter(d)
  const stamp = letterSheet(d)
  const centre = new Vector3(),
    grip = new Vector3(),
    lip = new Vector3(),
    corner = new Vector3()
  d.during((t) => {
    const lift = ease(t, 0.243, 1.77)
    const taste = ease(t, 1.672, 2.339) - ease(t, 2.533, 3.282)
    const setDown = ease(t, 3.347, 4.556)
    const up = lift - setDown
    baker.position.x = tween(0.216, -0.199, up)
    // Lean over the counter to reach the sheet. Meet the gum with the
    // moving mouth, or the lower rim of the Axiom baker's display.
    baker.position.z = tween(0.078, -0.084, up * up)
    face.rotation.x += (wings ? 0.628 : bell ? 0.665 : 0.356) * taste
    stamp.rotation.set(tween(-Math.PI / 2, -0.216, up), up * 0.123, -0.126 * taste)
    centre.set(0, 0.622 * paper.size, 0).applyQuaternion(stamp.quaternion)
    stamp.position
      .set(
        tween(paper.x, -0.039, up),
        tween(paper.y, 1.321, up),
        tween(paper.z - paper.size * 0.622, bell ? 0.557 : 0.449, up),
      )
      .sub(centre)
    face.localToWorld(lip.set(0, bell ? -1.3 : display ? -11 : -7.72, bell ? 34.6 : display ? 18.7 : 16.9))
    grip.set(-0.177, 1.125, -0.13).multiplyScalar(paper.size).applyQuaternion(stamp.quaternion)
    stamp.position.lerp(lip.sub(grip), taste)
    liftStamp(stamp.localToWorld(corner.set(0.443, 0.212, 0)))
    // At full reach the Pelagian baker's tentacle sets the limit.
    // Keep hold of the corner as the stamp comes away from her bell.
    stamp.position.add(leftHand.getWorldPosition(grip).sub(corner))
    const close = lift - ease(t, 3.059, 4.199)
    d.look(
      tween(tall ? 5.159 : 4.471, tall ? 4.282 : 3.448, close),
      tween(0.396, -0.129, close),
      tween(tall ? 1.692 : 1.493, tall ? 1.774 : 1.572, close),
      0.249,
      tween(0.406, 0.08, close),
    )
  })
}
export function cancel(d: Company) {
  const x = paper.x,
    z = paper.z - 0.622 * paper.size,
    face = paper.y + 0.14 * paper.size
  d.set('salon', 2.144, x + 0.293, face, z + 0.101, 1.041)
  postCounter(d)
  letterSheet(d)
  const hammer = d.prop('hammer', 0, 0, 0.885)
  const mark = detail(
    d,
    'postmark',
    (g) => {
      loop(g, [0, 0, 0], 0.107, 0.014, p.plum, true)
      for (let i = 0; i < 3; i++) g.box([0.11, 0, -0.043 + i * 0.043], [0.319, 0.011, 0.013], p.plum)
    },
    x,
    z,
    1,
    -0.152,
    face + 0.007,
  )
  const hit = postage.strike
  const centre = new Vector3()
  d.during((t) => {
    const drop = ease(t, hit - 0.37, hit) - ease(t, hit + 0.117, hit + 0.687)
    const away = ease(t, hit + 0.268, hit + 0.873)
    hammer.rotation.set(-Math.PI / 2, 0, tween(2.665, 2.094, drop))
    centre.set(0, 0.664, -0.253).multiplyScalar(hammer.scale.x).applyQuaternion(hammer.quaternion)
    hammer.position.set(x + away * 0.814, face + (1 - drop) * 0.808, z).sub(centre)
    mark.visible = t >= hit
  })
}
