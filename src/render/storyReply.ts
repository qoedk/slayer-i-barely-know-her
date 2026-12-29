import { Vector3 } from 'three'
import { reply } from '../data/storyFilm'
import { courtFor } from '../i18n/registry'
import { storyName } from '../i18n/storyCast'
import { inscriptions as ink } from '../i18n/storyScript'
import { courtCrest } from './fittings'
import { type Actor, cloth, detail, meet, reachFor, sides, talk, turn } from './storyBusiness'
import { enamel as p, loop, pigeon, pigeonFoot } from './storyProps'
import { type Company, ease, tween } from './storyStage'

function pocket(d: Company, friend: Actor) {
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
  const palm = new Vector3()
  d.during(() => {
    cuff.position.copy(d.hand(friend, -1, palm))
    cuff.position.x += 0.111
    cuff.position.y += 0.029
    cuff.position.z += 0.123
  })
  return cuff
}

// The twisted sleeve comes from the chosen ally's real arm. The two
// rings also appear over tea, long before the player learns their use.
function perched(d: Company, friend: Actor) {
  const cuff = pocket(d, friend)
  const bird = d.prop('pigeon', 0, 0, 0.54, -0.443)
  d.during(() => {
    bird.position.copy(cuff.position)
    bird.position.y -= 0.226
    bird.rotation.x = 0.137
  })
}

type Move = 'crumb' | 'set' | 'walk' | 'hide' | 'still'
export function cake(d: Company, move: Move) {
  const crumb = move === 'crumb',
    still = move === 'still',
    set = move === 'set'
  d.set(crumb ? 'salon' : 'supper')
  const friend = d.queen('friend', 1.151, 0.235, -0.262, 'listen')
  d.queen('hero', -2.146, -0.582, 0.391, crumb ? 'smile' : 'inspect')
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
  d.prop('grapes', -1.621, 1.173, 0.879, 0, 1.321)
  d.prop('plate', 1.518, 1.144, 0.615, 0, 1.388).rotation.x = -turn
  const sweet = detail(
    d,
    'slice',
    (g) => {
      // Rest the cake on the turned-out braid of the cuff.
      g.box([0.097, -0.015, 0], [0.386, 0.035, 0.173], p.spruce)
      g.box([-0.008, -0.008, 0.084], [0.175, 0.032, 0.024], p.gold)
      g.box([0, 0.045, 0], [0.126, 0.074, 0.114], p.bread)
      g.box([0, 0.09, 0], [0.143, 0.038, 0.123], p.chalk)
      g.ball([0.01, 0.135, 0], [0.036, 0.039, 0.037], p.ruby)
    },
    0,
  )

  const reach = reachFor(friend, -1)
  const aim = new Vector3()
  const opening = (t: number) => (still || crumb ? 1 : move === 'hide' ? ease(t, 0.058, 0.931) : 0)
  d.during((t) => {
    const open = opening(t)
    // Let even a low-slung arm reach over the table. The other hand
    // stays in its own court's pose throughout the glance.
    reach(aim.set(0.333 - 0.093 * open, 1.832 + 0.114 * open, 0.748), 1)
  })
  const cuff = pocket(d, friend)
  const bird = detail(d, 'replyBird', (g) => pigeon(g, false), 0, 0, 0.54)
  const feet = sides.map((i) => detail(d, 'replyFoot' + i, (g) => pigeonFoot(g, i), 0, 0, 0.54))
  const keeper = set ? d.folk('porter', -1.032, 0.427, 0.453, 'offer', 1.814) : undefined
  const palm = keeper && d.performer(keeper).rightHand
  const grip = new Vector3()
  const start = reply.start
  sweet.visible = crumb
  d.during((t) => {
    const lip = cuff.position
    const down = set ? 1 - ease(t, 0.207, reply.place) : 0
    const w = move === 'walk' ? ease(t, reply.walk, reply.stop) : set ? 0 : 1
    const hop = still ? 1 : move === 'hide' ? ease(t, reply.leap, reply.cuff) : 0
    const settle = still ? 1 : move === 'hide' ? ease(t, reply.cuff, reply.rest) : 0
    const step = w * 4
    const beat = Math.sin(Math.PI * step)
    const landing = reply.table + 0.003
    bird.position.set(
      tween(start.x + reply.inches * w - 0.166 * down, lip.x, hop),
      tween(landing, lip.y + 0.024, hop) + 0.422 * down + 0.184 * Math.sin(Math.PI * hop) - 0.25 * settle,
      tween(start.z, lip.z, hop),
    )
    if (keeper && palm) {
      // The porter's palm carries the pigeon until its feet touch
      // the table. Only then can he take his hand away.
      const back = ease(t, reply.place, 2.421)
      keeper.position.set(0, 0, 0)
      palm.getWorldPosition(grip)
      keeper.position.copy(bird.position).sub(grip)
      keeper.position.y -= 0.078 + 0.085 * back
      keeper.position.x -= 2.2 * back
      keeper.position.z -= 0.073 + 0.652 * back
    }
    bird.rotation.x = 0.095 * beat - 0.241 * Math.sin(Math.PI * hop) + 0.137 * settle
    bird.rotation.y = 1.48 - 1.923 * ease(settle, 0, 0.885)
    if (crumb) {
      const peck = 0.5 + 0.5 * Math.sin(t * 5.337)
      sweet.position.copy(lip)
      sweet.position.x -= 0.343
      sweet.position.y += 0.008
      sweet.position.z += 0.037
      bird.position.copy(lip)
      bird.position.x += 0.061
      bird.rotation.y = -1.47
      bird.rotation.x = 0.337 + 0.432 * peck
    }
    // Alternate support feet instead of sliding a rigid bird to the
    // sleeve. The tucked feet follow the body once it leaves the cloth.
    for (const [i, foot] of feet.entries()) {
      foot.position.copy(bird.position)
      foot.rotation.y = bird.rotation.y
      if (move === 'walk') {
        const progress = ease(step, i, i + 1) + ease(step, 2 + i, 3 + i)
        foot.position.x = start.x + 0.5 * reply.inches * progress
        foot.position.y += 0.059 * Math.abs(Math.sin(Math.PI * progress))
      }
    }
    bird.position.y += 0.017 * Math.abs(beat)
    if (still) {
      const look = ease(t, 0, 0.45) - ease(t, 0.97, 1.327)
      const glance = ease(t, 1.031, 1.449) - ease(t, 2.292, 2.992)
      friend.pose.head.rotation.x += 0.255 * look
      friend.pose.head.rotation.y -= 0.679 * glance
      friend.pose.head.rotation.z += 0.154 * glance
      friend.pose.expression(ease(t, 1.49, 1.605) - ease(t, 1.67, 1.84), -0.632, 1.215 * glance)
      d.look(tween(6.187, 5.357, ease(t, 0.223, 2.313)), 0.716, 2.337, 0.435, 0.066)
    } else if (crumb) {
      d.look(2.715, lip.x - 0.25, lip.y + 0.081, lip.z, 0.247)
    } else {
      d.look(3.296, tween(-0.109, lip.x - 0.054, hop), tween(1.742, lip.y + 0.099, hop), 0.912, 0.211)
    }
  })
}

export function question(d: Company) {
  d.set('garden', 8.594, 0, 1.471)
  for (const i of sides)
    for (const far of [0, 1]) {
      const pos = 2.17 + far * 1.397
      const scout = d.troop('hero', far ? 'archer' : 'guard', i * pos, -1.237 - far * 1.383, i * 0.598)
      scout.scale.setScalar(1.122)
      d.during((t) => {
        scout.rotation.y = i * (0.418 + 0.852 * ease(t, 0.841 + far * 0.22, 2.261 + far * 0.22))
      })
    }
  d.folk('weaver', -0.624, 0.342, 0.463, 'offer', 1.574)
  d.prop('dessert', 0, 1.226)
  const bird = d.prop('pigeon', 0.061, 1.361, 0.967, -0.571, 1.043)
  const question = d.titling([ink.question], [0.886, 1.986, 1.751], 1.869, 0.267)
  d.move(question, [0.409, 0.85, 1.981], 0.762, 2.092)
  d.during((t) => {
    bird.rotation.y = -0.571 + 1.38 * ease(t, 1.79, 2.456)
    d.look(tween(9.026, 6.37, ease(t, 1.412, 3.587)), 0, 1.392, 0.863, 0.155)
  })
}

export function napkin(d: Company) {
  // Reverse the angle so she can offer the linen with her free hand.
  const [friend, hero] = talk(d, 'friend', 'hero', 'supper', 'show', 'flinch')
  const take = meet(d, friend, hero, 0.368, 2.625)
  perched(d, friend)
  const napkin = cloth(d, friend, 1)
  const palm = new Vector3()
  d.during((t) => {
    const f = ease(t, 0.283, 2.582)
    napkin.position.lerp(d.hand(hero, -1, palm), take(t)).z += 0.143
    d.look(tween(9.478, 8.441, f), 0, 1.961, 0.431, 0.092)
  })
}

export function herFlag(d: Company) {
  d.set('ashes', 10.451, 0, 1.772)
  d.town('hero', -2.732, -2.381, 0.398)
  const { theme, art } = courtFor(d.cast.friend)
  const x = -0.553
  detail(
    d,
    'occupation.' + d.cast.friend,
    (g) => {
      g.rod([0, 0, 0], [0, 3.537, 0], 0.052, p.bronze, 0.043)
      g.rock([0, 3.581, 0], [0.098, 0.176, 0.097], p.gold)
      g.box([0.902, 2.632, 0], [1.804, 1.322, 0.076], theme.field)
      for (const i of sides) {
        g.box([0.9, 2.632 + i * 0.639, 0], [1.811, 0.073, 0.085], p.gold)
        g.box([0.9, 2.632 + i * 0.553, 0], [1.805, 0.059, 0.085], theme.accent)
      }
      courtCrest(g, art.architecture, 0.884, 2.579, 0.103, 0.416)
    },
    x,
    0.778,
    0.991,
    0.116,
  )
  d.queen('friend', 2.545, 0.161, -0.331, 'shut')
  d.titling([storyName(d.cast.friend)], [0.139, 1.171, 1.344], 2.332, 0.279)
  d.during((t) => {
    const q = ease(t, 0.18, 3.155)
    d.look(tween(11.614, 9.965, q), -0.185 + 0.284 * q, 1.943, 0.101, 0.106)
  })
}

export function ringTheft(d: Company) {
  const [hero, friend] = talk(d, 'hero', 'friend', 'supper', 'inspect', 'listen')
  const steal = meet(d, hero, friend, 0.419, 3.112)
  perched(d, friend)
  const ring = detail(
    d,
    'signet',
    (g) => {
      loop(g, [0, 0, 0], 0.065, 0.017, p.gold)
      g.rock([0.007, 0.064, 0], [0.045, 0.032, 0.037], p.ruby)
    },
    0,
  )
  const palm = new Vector3()
  d.during((t) => {
    const f = steal(t)
    ring.position.copy(d.hand(friend, -1)).lerp(d.hand(hero, 1, palm), f)
    ring.position.z += 0.331
    ring.position.x += tween(-0.109, 0.016, f)
    const shot = ease(t, 1.801, 3.253)
    d.look(
      tween(2.784, 1.558, shot),
      ring.position.x + (1 - shot) * 0.13,
      ring.position.y + 0.057,
      ring.position.z,
      0.142,
    )
  })
}
