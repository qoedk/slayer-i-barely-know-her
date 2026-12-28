import { inscriptions as ink } from '../i18n/storyScript'
import { type Company, ease, tween } from './storyStage'
import { enamel as p, loop } from './storyProps'
import {
  type Blocking,
  arch,
  banner,
  bridge,
  carried,
  cloth,
  detail,
  door,
  flash,
  gateWatch,
  head,
  honours,
  lineUp,
  mounted,
  owner,
  panelAtTable,
  pier,
  push,
  reachFor,
  reaction,
  sides,
  splash,
  talk,
  tally,
  turn,
} from './storyBusiness'
import { drum, goblet, hoist, proposal, salute } from './storyToast'
import { pageantGuests } from '../data/storyGuests'
import { storyName } from '../i18n/storyCast'
import type { Character } from '../i18n/storyCast'

function gallery(d: Company, action: 'arrive' | 'toast' | 'turn' = 'arrive') {
  detail(
    d,
    'gallerySteps',
    (g) => {
      g.box([0, 0.411, -2.046], [11.788, 0.83, 2.666], p.spruce)
      g.box([0, 0.799, -2.046], [11.938, 0.078, 2.724], p.light)
      g.box([0, 0.242, -0.6], [11.982, 0.481, 0.971], p.teak)
      g.box([0, 0.426, -0.6], [12.042, 0.121, 1.013], p.gold)
    },
    0,
  )
  for (const [i, id] of pageantGuests.entries()) {
    const back = Math.floor(i / 6),
      x = ((i % 6) - 2.5) * 1.868 + (back ? -0.344 : 0.344),
      z = back ? -2.387 : 0.326
    const q = d.queen(id, x, z, -x * 0.092, action === 'arrive' ? 'march' : 'smile', 1, 0.684, back * 0.842)
    if (action === 'arrive') d.move(q.root, [x, q.root.position.y, z + 0.78], 0.113 * i, 1.782 + i * 0.109)
    else if (action === 'turn')
      d.during((t) => {
        q.root.rotation.y = -x * 0.09 + 1.316 * ease(t, 0.78, 1.311)
      })
    else {
      const cup = goblet(d, 0.605)
      const reach = reachFor(q, 1),
        goal = cup.position.clone()
      d.during((t) => {
        const f = ease(t, 0.434, 1.416),
          sip = ease(t, 1.735, 2.284)
        const face = head(q)
        goal.copy(face)
        goal.x += 0.401 * f - 0.229 * sip
        goal.y += -0.31 + 0.712 * f - 0.622 * sip
        goal.z += 0.393
        reach(goal, f)
        cup.position.copy(d.hand(q, 1)).lerp(goal, 0.31 * f)
        cup.rotation.x = -0.752 * sip
        q.pose.head.rotation.x -= 0.222 * sip
      })
    }
  }
}
function parade(d: Company, toast = false) {
  d.set('garden', 18.486, 0, 0.878, -0.815, 0.637)
  for (let n = 0; n < 22; n++) {
    const i = n < 7 ? 0 : n < 15 ? 1 : 2,
      x = (i === 1 ? n - 10.5 : i === 2 ? n - 18 : n - 3) * 1.698,
      z = 1.351 - i * 3.107
    if (toast) salute(d, x, z, 0.931, -x * 0.016)
    else {
      const elephant = d.animal(true, x, z, 0.084, 0.962, true)
      d.move(elephant, [x, 0, z + 0.932], 0.016 * n, 2.617)
    }
  }
  if (toast)
    d.during((t) => {
      const f = ease(t, 2.359, 3.951)
      d.look(
        tween(18.486, 5.495, f),
        0,
        tween(0.878, 1.237, f),
        tween(-0.815, 2.482, f),
        tween(0.637, 0.149, f),
        -0.186 * f,
      )
    })
}
function grape(d: Company) {
  return detail(
    d,
    'grape',
    (g) => {
      g.ball([0, 0, 0], [0.152, 0.167, 0.155], p.grape)
      g.ball([-0.052, 0.066, 0.136], [0.037, 0.019, 0.016], p.rose)
      g.rod([0, 0.135, 0], [0.044, 0.24, 0], 0.014, p.teak)
      g.rock([0.112, 0.219, 0], [0.114, 0.062, 0.025], p.green)
    },
    0,
    0.35,
    1,
    0,
    0.888,
  )
}
function rewind(d: Company, write = false) {
  d.set('salon', 5.549, 0, 1.598, 0, 0.167)
  d.queen('sari', -1.176, -0.352, 0.281, 'smile')
  d.prop('table', 1.117, 0.821)
  d.titling([ink.invitation], [0.979, 1.918, 1.397], 1.731, 0.716)
  if (write) {
    const stroke = detail(
      d,
      'redLine',
      (g) => g.box([0, 0, 0], [1, 0.042, 0.024], p.ruby, [0, 0, 0.061]),
      0.939,
      1.431,
      1,
      0,
      1.937,
    )
    const word = d.titling([ink.correction], [0.971, 1.419, 1.503], 1.739, 0.257)
    d.during((t) => {
      stroke.scale.x = ease(t, 0.418, 0.866)
      word.scale.x = 1.739 * ease(t, 1.157, 1.869)
    })
  } else {
    d.titling([ink.before], [1.008, 1.182, 1.671], 2.386, 0.261)
    const watch = detail(
      d,
      'watch',
      (g) => {
        loop(g, [0, 0, 0], 0.242, 0.035, p.gold)
        g.rod([0, 0, 0], [0, 0.207, 0], 0.026, p.chalk)
        g.rod([0, 0, 0], [0.104, -0.055, 0], 0.034, p.light)
      },
      0.018,
      1.54,
      1,
      0,
      2.332,
    )
    d.during((t) => (watch.rotation.z = ease(t, 0, 1.876) * Math.PI * 4.68))
  }
}
export function band(d: Company, gather = false, waiting = false) {
  d.set('lane', 12.683, 0, 1.187, 0, 0.474)
  d.prop('bower', 0.045, -1.736, 0.84)
  for (let i = 0; i < 12; i++) {
    const x = ((i % 6) - 2.5) * 1.839 + (i < 6 ? -0.432 : 0.432),
      z = Math.floor(i / 6) * 2.336 - 1.071
    d.folk(i % 2 ? 'fisher' : 'porter', x, z, 0.087, waiting ? 'idle' : 'work', 1.218)
    const horn = d.prop(i % 3 ? 'trumpet' : 'bell', x - 0.09, z + 0.299, 0.784, 0.185, 1.012)
    if (waiting) {
      horn.rotation.x = 0.998
      horn.position.y -= 0.271
    } else d.during((t) => (horn.rotation.z = 0.043 + 0.197 * Math.sin(7.361 * t + (gather ? 0 : i % 3))))
  }
}
export function banquetChair(
  d: Company,
  x: number,
  z: number,
  y = 0,
  who: Character = 'shah',
  act: Parameters<Company['queen']>[4] = 'sit',
) {
  const seat = d.prop('little', x, z, 1.39, 0, y)
  const q = d.queen(who, x, z + 0.577, 0.051, act, 2, 0.858, y + 0.281)
  return { seat, q }
}
function company(d: Company) {
  d.set('garden', 8.557)
  d.prop('table', 0, 0.587)
  d.queen('shah', -1.638, -0.384, 0.386, 'squint')
  d.queen('sari', 1.638, -0.384, -0.386, 'flinch')
}
function field(d: Company) {
  d.set('garden', 11.233, 0, 1.676, 0, 0.273)
  d.town('contender', -2.853, -3.512, 0.546)
  d.prop('grove', 2.583, -3.011)
  d.queen('hostess', 1.651, -0.187, -0.261, 'point')
  d.folk('carpenter', -0.713, 0, 0.336, 'wave', 1.43)
  d.prop('rule', -0.662, 0.451, 1.098, 0.177, 0.818)
}
export function bothBanks(d: Company, market = false) {
  bridge(d, market)
  d.town('neighbour', -4.044, -2.576, 0.306)
  d.town(d.run.owner === 'Both' ? 'autumn' : 'neighbour', 4.044, -2.576, 0.306)
  d.ship(d.run.owner === 'Autumn' ? 'autumn' : 'yrsa', -4.826, 2.884, 0.201, 0.537)
  d.during((t) => d.look(tween(9.123, 14.352, ease(t, 0, 2.592)), 0, 1.117, 0, 0.45))
}
function witness(d: Company, focus: 'opening' | 'present' | 'producer' | 'carpenter' | 'nails' | 'bag') {
  const hostess = d.cast.hostess === d.cast.sari
  const presenting = focus === 'present'
  d.set(focus === 'opening' ? 'garden' : 'lane', 8.871)
  if (focus !== 'opening') {
    // Keep the interview in the place the player reached. The two sides
    // frame the table without covering up either of the speakers.
    for (const i of sides) {
      if (d.run.orders[5] === 'A') d.prop('silverStage', i * 3.213, -1.883, 0.745, -i * 0.463)
      else if (i === 1) d.prop('watchpost', 3.438, -2.356, 0.614, -0.218)
      else {
        d.troop('neighbour', 'guard', -3.564, -1.263, 0.573)
        d.folk('fisher', -3.084, -2.427, 0.378, 'wave', 1.462)
      }
    }
  }
  const act = focus === 'nails' ? 'inspect' : presenting ? (hostess ? 'show' : 'surrender') : 'hesitate'
  const sari = d.queen('sari', 0.016, -0.689, -0.042, act)
  if (hostess) carried(d, sari, 'sash', -1, 0.728, -0.426)
  const man = d.folk('carpenter', 1.927, -0.099, -0.625, presenting ? 'wave' : 'idle', 1.538)
  d.folk('weaver', -1.973, -0.129, 0.538, 'wave', 1.631)
  d.prop('trumpet', -1.389, 0.394, 0.91, 1.074, 1.066)
  // The interview has a wide proof table under the lamps. All thirteen
  // bundles must fit in the overhead shot, clear of the two loose pieces.
  detail(
    d,
    'evidenceTable',
    (g) => {
      g.box([0, 0.91, 0], [6.472, 0.261, 2.726], p.spruce)
      for (const i of sides) {
        g.box([0, 1.013, i * 1.318], [6.492, 0.069, 0.067], p.gold)
        g.box([i * 3.178, 1.013, 0], [0.063, 0.069, 2.744], p.gold)
        for (const a of sides) {
          g.rod([i * 2.942, 0, a * 1.157], [i * 2.942, 0.899, a * 1.157], 0.124, p.teak)
          g.rock([i * 3.178, 1.05, a * 1.318], [0.102, 0.09, 0.092], p.pearl)
        }
      }
      for (let i = -7; i <= 7; i++)
        g.rock([i * 0.413, 0.795, 1.321], [0.269, 0.142, 0.071], i % 2 ? p.jade : p.gold)
    },
    0,
    1.838,
  )
  const bag = d.prop('bag', 0.938, 0.81, 0.861, 0, 1.066)
  if (presenting) {
    const grasp = reachFor(sari, 1)
    const base = bag.position.clone(),
      grip = base.clone(),
      hand = base.clone()
    d.during((t) => {
      const turn = ease(t, 0.157, 0.836)
      const lift = ease(t, 0.789, 1.827)
      const glance = ease(t, 1.963, 2.71)
      d.look(tween(9.424, 6.946, lift), 0.048, 1.624, 0, 0.127)
      sari.pose.head.rotation.y += (hostess ? 0.827 : -0.774) * (turn - glance)
      if (hostess) {
        sari.root.position.z += 0.477 * turn
        grip.copy(base)
        grip.y += 0.735 + 0.932 * lift
        grip.x += 0.18 * lift
        grip.z -= 0.501 * lift
        grasp(grip, turn)
        const held = ease(t, 0.58, 0.805)
        bag.position.copy(base).lerp(d.hand(sari, 1, hand), held)
        bag.position.y -= 0.713 * held
        bag.rotation.z = 0.088 * lift * Math.sin(6.092 * t)
      } else {
        // A faultless smile for the panel, right up to his little wave.
        sari.pose.head.rotation.z += 0.176 * lift
        sari.pose.expression(0.79 * (1 - glance), 0.572 * glance, 1.041 * glance)
        sari.pose.head.rotation.y += 0.734 * glance
      }
    })
  } else if (focus === 'opening') {
    d.look(8.622, 0, 1.596, 0, 0.182)
  } else if (focus === 'bag') {
    d.move(bag, [0.582, 1.733, 1.234], 0, 0.906)
    d.during((t) => (bag.rotation.z = 2.478 * ease(t, 0.182, 1.082)))
  } else if (focus === 'nails') {
    d.during((t) => (sari.pose.sides[0]!.arm.rotation.z -= 0.856 * ease(t, 0.942, 1.818)))
  } else {
    const producer = focus === 'producer'
    d.during((t) => {
      const f = ease(t, 0.02, 1.351)
      if (!producer) {
        man.rotation.y = -0.625 + 0.467 * ease(t, 0.117, 0.827)
        man.rotation.x = 0.121 * Math.sin(ease(t, 0.27, 1.316) * Math.PI)
      }
      d.look(tween(7.453, 3.892, f), f * (producer ? -1.893 : 1.877), 1.499, 0.397, 0.079)
    })
  }
}
function evidence(d: Company, all = false, still = false) {
  witness(d, all ? 'bag' : 'nails')
  for (const i of sides) {
    const end = i === 1 ? 0.905 : 0.406
    const chip = d.prop('offcut', 0.812, 1.279, 1.103, 0.084, 1.643)
    d.move(chip, [i * 0.257 - 0.438, 1.047, 1.036], all ? -0.999 : end - 0.399, all ? -0.1 : end, 0.225)
  }
  if (!all) {
    d.during((t) => d.look(tween(4.082, 6.239, ease(t, 1.116, 2.046)), 0, 1.746, 0.895, 0.151))
    return
  }
  const start = still ? -6 : 0.587
  for (let i = 0; i < 13; i++) {
    const x = (i < 7 ? i - 3 : i - 9.5) * 0.873,
      z = i < 7 ? 2.654 : 1.847
    const bundle = detail(
      d,
      'bundle',
      (g) => {
        for (const a of sides)
          for (const b of sides) {
            const c = a * 0.144,
              k = b * 0.144
            g.rod([c, 0, k], [c, 0.275, k], 0.138, p.teak, 0.133, 10)
            g.rod([c, 0.27, k], [c, 0.304, k], 0.134, p.bread, 0.136, 10)
            loop(g, [c, 0.314, k], 0.079, 0.012, p.teak, true)
          }
        for (const a of sides) g.box([0, 0.135, a * 0.278], [0.513, 0.091, 0.044], p.ruby)
        g.box([0, 0.321, 0], [0.091, 0.028, 0.601], p.ruby)
        g.box([0, 0.321, 0], [0.589, 0.028, 0.091], p.ruby)
      },
      0.215,
      1.244,
      1,
      0.057 * (i % 3),
      2.011,
    )
    const phase = start + 0.167 * i
    d.during((t) => (bundle.visible = t >= phase))
    d.move(bundle, [x, 1.045, z], phase, phase + 0.788, 0.432)
  }
  d.during((t) => {
    const tip = ease(t, start, start + 2.831)
    d.look(7.162, 0, tween(1.982, 1.224, tip), 1.727, tween(0.195, 1.119, tip))
  })
}
function landings(d: Company) {
  d.set('river', 10.128, 0, 1.353, 0, 0.335)
  pier(d, 3.179)
  if (d.run.owner !== 'Autumn') d.ship('yrsa', -1.958, 0.157, 0.142, 0.723)
  if (d.run.owner !== 'Yrsa') d.prop('grove', 3.263, -2.239)
  owner(d, 1.979, 0.063, 0.272)
}
function mirror(d: Company) {
  d.set('garden', 11.319, 0, 1.462, 0, 0.217)
  for (const [i, role] of (['contender', 'hippolyta', 'jade'] as const).entries()) {
    const x = (i - 1) * 3.19
    d.queen(role, x, -0.543, -x * 0.269, 'inspect')
    for (const a of sides) d.troop(role, 'guard', x + 1.14 * a, -1.636, -x * 0.291)
  }
  const glass = d.prop('lookingGlass', 0.969, 1.073, 0.883, 0.456)
  d.during((t) => {
    const nudge = ease(t, 0.44, 1.557) - ease(t, 2.573, 3.8)
    glass.position.x = 0.969 - 0.826 * nudge
    glass.rotation.y = 0.456 - 0.993 * nudge
  })
}
function pearlScreen(d: Company, i: number) {
  return detail(
    d,
    'pearls',
    (g) => {
      for (let x = 0; x < 12; x++) {
        const at = (x - 5.5) * 0.24
        g.rod([at, 0.097, 0], [at, 2.545, 0], 0.032, p.gold)
        for (let j = 0; j < 10; j++)
          g.ball([at, 0.138 + j * 0.248, 0], [0.115, 0.12, 0.114], (j + x) % 11 ? p.pearl : p.light)
      }
      for (const y of [0.07, 2.538]) g.box([0, y, 0], [2.892, 0.076, 0.165], p.gold)
    },
    i * 1.429,
    1.312,
    1,
    0,
    0.211,
  )
}
export const pageantShots = {
  spoon(d) {
    d.set('garden', 6.311, 0, 0.976, 0, 0.287)
    for (const i of sides) {
      const person = d.folk('porter', i * 2.195, 0.134, -i * turn, 'idle', 1.227, 0.327)
      person.rotation.order = 'YXZ'
      person.rotation.x = 1.391
      d.prop('spoon', i * 0.965, 0.532, 0.816, 0.016, 0.42).rotation.z = i * turn
    }
    d.folk('carpenter', 0, -1.558, -0.186, 'work', 1.298)
    const berry = grape(d)
    berry.position.set(0.66, 0.32, 0.334)
    d.move(berry, [0.043, 0.171, 0.344], 0.622, 1.117)
  },
  sightline(d) {
    d.set('garden', 8.489)
    d.prop('throne', 0, -0.466, 1.273)
    d.queen('shah', 0, 0, 0.064, 'smile')
    d.prop('dessert', 0, 1.464)
    for (const i of sides) d.prop('little', i * 2.613, 0.761, 1.345, -i * 0.69)
    const berry = grape(d)
    berry.position.set(0, 1.215, 1.604)
    d.during((t) => {
      const f = ease(t, 0.101, 3.376)
      d.look(tween(9.177, 4.312, f), 0, 1.911, 0, 0.036, tween(-0.713, 0.052, f))
    })
  },
  arrivals(d) {
    d.set('garden', 15.478, 0, 1.482, 0, 0.338)
    gallery(d)
    lineUp(d, 'never', 5, 3.178, 'guard', 2.861, 0.159)
  },
  elephants(d) {
    parade(d)
  },
  dispute(d) {
    d.set('lane', 6.871, 0, 1.186, 0, 0.186)
    d.prop('bower', 0, -1.288, 0.918)
    for (const i of sides) {
      const court = i < 0 ? 'shah' : 'sari'
      const herald = d.folk('porter', i * 1.061, 0, -i * 0.988, 'wave', 1.56, 0, court)
      const letter = d.prop('letter', i * 0.56, 0.68, 1.225, -i * 0.332, 1.12)
      d.during((t) => {
        const press = ease(t, 0.182 + i * 0.149, 0.692 + i * 0.152)
        const shake = Math.sin(t * 7.921 + i)
        herald.rotation.z = i * 0.084 * press
        letter.rotation.x = -1.223
        letter.rotation.z = -i * (0.223 + 0.196 * shake)
        letter.position.y = 0.833 + 0.351 * press + 0.102 * shake
      })
    }
    d.during((t) => d.look(tween(6.871, 4.323, ease(t, 0.4, 2.211)), 0, 1.274, 0, 0.096))
  },
  welcomeShah(d) {
    d.set('garden', 10.118, 0, 1.648)
    for (const [i, id] of pageantGuests.slice(0, 3).entries())
      d.queen(id, -4.322 + 1.386 * i, -1.993, 0.613, 'smile', 1, 0.717)
    d.queen('shah', -0.721, 0, 0.417, 'show')
    d.prop('bower', -1.715, -1.731, 0.749)
    d.folk('weaver', 2.616, -0.323, -0.516, 'work')
    d.prop('dessert', 2.746, 0.829, 0.762)
    d.prop('diamonds', 2.608, 0.973, 0.992, 0, 0.813)
    for (let i = 0; i < 3; i++) flash(d, [2.288 + 0.32 * i, 1.325, 1.074], 0.474, p.ice, 1.461 + 0.409 * i)
    d.during((t) => {
      const f = ease(t, 0.896, 2.341)
      d.look(tween(10.118, 4.238, f), 2.508 * f, tween(1.648, 1.263, f), f * 0.682, 0.122 + 0.214 * f)
    })
  },
  welcomeSari(d) {
    d.set('garden', 12.437, 0, 2.414, 0, 0.098)
    d.animal(true, 0, 0, 0.19, 1.56)
    const sari = d.queen('sari', 0, 0.216, 0.32, 'bow', 2, 0.849, 2.167)
    for (const [i, id] of pageantGuests.entries()) {
      const side = i < 6 ? -1 : 1
      d.queen(
        id,
        side * (2.414 + (i % 3) * 1.479),
        2.853 + Math.floor((i % 6) / 3) * 1.359,
        -side * 2.569,
        'listen',
        1,
        0.517,
      )
    }
    d.during((t) => {
      const f = ease(t, 0.538, 2.841),
        face = head(sari)
      d.look(tween(12.437, 6.071, f), face.x * f, tween(2.414, face.y - 0.334, f), face.z * f, 0.098)
    })
    for (const i of sides) d.animal(true, i * 3.296, -1.598, -i * 0.361, 1.634)
  },
  smallCushion(d) {
    d.set('garden', 9.281, 0, 1.319, 0, 0.231)
    d.prop('throne', -2.318, -0.694, 1.176)
    d.queen('sari', -2.311, -0.348, 0.29, 'sit', 2, 1.177, 0.21)
    d.prop('low', 1.536, 0.496)
    d.folk('porter', 3.3, 0.864, -0.79, 'work')
    const seat = d.prop('little', 1.466, 0.713, 1.188, 0.388)
    const letters = d.titling(
      [
        storyName(d.cast.shah, 'takeover')
          .split(' ')
          .map((w) => w[0])
          .join(' · '),
      ],
      [1.466, 0.806, 0.713],
      0.827,
      0.565,
      0.388,
      null,
    )
    d.move(seat, [1.931, 0, 1.918], 0.289, 1.614)
    letters.rotation.set(-turn, 0.388, 0, 'YXZ')
    d.move(letters, [1.931, 0.806, 1.918], 0.289, 1.614)
    d.during((t) => {
      const f = ease(t, 0.391, 2.718)
      d.look(
        tween(9.337, 2.243, f),
        f * 1.931,
        tween(1.317, 0.803, f),
        1.918 * f,
        tween(0.237, 1.071, f),
        0.388 * f,
      )
    })
  },
  overThere(d) {
    const q = reaction(d, 'sari', 'point')
    d.prop('little', -1.822, 0.477)
    d.during((t) => (q.pose.head.rotation.y -= 0.245 * ease(t, 0.423, 1.52)))
  },
  vanish(d) {
    d.set('garden', 4.863, 0, 1.446, 0, 0.053)
    const { q } = banquetChair(d, 0, -1.068)
    d.prop('low', 0, 0.159, 1.225)
    const berry = grape(d)
    berry.position.set(0, 0.913, 1.456)
    d.during((t) => {
      const f = ease(t, 0.438, 1.964)
      q.root.position.y = tween(1.113, 0.291, f)
      berry.scale.setScalar(tween(1, 6.538, f))
      berry.position.y = 0.913 + 0.903 * f
      d.look(tween(7.874, 5.816, f), 0, 1.822, 0, 0.028)
    })
  },
  rewind(d) {
    rewind(d)
  },
  correction(d) {
    rewind(d, true)
  },
  secondVisit(d) {
    d.set('salon', 8.063)
    const sari = d.queen('sari', 1.54, 0, -0.537, 'point')
    d.prop('door', -2.844, -0.743)
    const carpenter = d.folk('carpenter', -0.063, 0.113, -1.385, 'walk', 1.468)
    const saw = d.prop('saw', -0.6, 0.391, 0.832, 0, 0.831)
    const grip = d.performer(carpenter).rightHand
    d.during((t) => {
      const first = ease(t, 0.118, 1.125)
      const back = ease(t, 1.323, 2.273)
      const again = ease(t, 2.956, 4.217)
      const distance = first - back + again
      const heading = ease(t, 1.125, 1.346) - ease(t, 2.432, 2.956)
      carpenter.position.set(-0.063 - 2.613 * distance, 0, 0.113 - 0.412 * distance)
      carpenter.rotation.y = -1.385 + 2.812 * heading
      grip.getWorldPosition(saw.position)
      saw.rotation.z = 0.108 * Math.sin(t * 7)
      saw.rotation.y = Math.PI * heading
      saw.translateX(-0.424)
      saw.translateY(-0.142)
      sari.pose.head.rotation.z += 0.148 * (ease(t, 1.492, 1.993) - ease(t, 2.46, 2.654))
      sari.pose.sides[0]!.arm.rotation.z -= 0.495 * (ease(t, 2.261, 2.492) - ease(t, 3.012, 3.332))
    })
  },
  diamonds(d) {
    d.set('jewel', 9.22)
    d.animal(true, -2.36, -0.628, 0.467, 1.673)
    d.prop('dais', 1.436, 0.033)
    d.prop('diamonds', 1.494, 0.026, 2.282, 0, 0.745)
    for (const n of [-1, 0, 1])
      flash(d, [1.483 + 0.726 * n, 1.868, 0.187], 1.066, p.ice, 1.689 + 0.424 * n, 0.561)
  },
  bandArch(d) {
    band(d)
  },
  cups(d) {
    parade(d, true)
  },
  aToast(d) {
    d.set('garden', 13.644, 0, 1.467, -0.326, 0.285)
    gallery(d, 'toast')
    d.during((t) => {
      const f = ease(t, 1.173, 2.411)
      d.look(tween(14.316, 6.508, f), 0.428 * f, 1.348, 0.895 * f, 0.271)
    })
  },
  theProposal: proposal,
  wine(d) {
    d.set('garden', 17.081, 1.431, 1.378, 0, 0.292)
    gallery(d, 'turn')
    d.queen('shah', 8.416, 0.893, -0.622, 'point', 2, 0.913)
    const fountain = d.prop('wine', 6.595, 2.187, 0.772)
    d.during((t) => {
      fountain.scale.y = 0.235 + 0.711 * ease(t, 0.311, 1.163)
      const f = ease(t, 1.782, 3.586)
      d.look(tween(17.081, 7.976, f), tween(1.431, 6.652, f), 1.378, 0.748 * f, 0.292 - 0.146 * f)
    })
    splash(d, 6.595, 2.187, 0.911, 22)
  },
  cutGrape(d) {
    d.set('garden', 6.173, 0, 1.518, 0, 0.158)
    const { q } = banquetChair(d, 0.948, -0.909)
    d.prop('low', 0, 0.17)
    grape(d).position.set(0, 0.763, 0.397)
    d.folk('child', -1.189, 0.29, 0.655, 'wave', 1.785)
    const spoon = d.prop('spoon', -0.474, 0.791, 0.854, 0.081, 0.826)
    d.during((t) => {
      const f = ease(t, 0.648, 1.42)
      spoon.rotation.z = -0.885 + 0.824 * f
      spoon.position.x = -0.61 + f * 0.326
      q.pose.head.rotation.x += 0.431 * f
      q.pose.head.rotation.y -= 0.418 * f
    })
  },
  foldCloth(d) {
    d.set('garden', 5.179, 0, 1.538, 0.382, 0.36)
    const { q } = banquetChair(d, 0, -0.873)
    d.prop('low', 0, 0.17)
    grape(d).position.set(-0.828, 0.862, 0.344)
    const fold = reachFor(q, 1)
    for (const i of sides) {
      const panel = detail(
        d,
        'fold' + i,
        (g) => {
          g.box([i * 0.257, 0, 0], [0.519, 0.033, 0.761], p.chalk)
          for (const z of sides) g.box([i * 0.257, 0, z * 0.307], [0.519, 0.043, 0.033], p.jade)
        },
        0,
        0.221,
        1,
        0,
        0.635,
      )
      if (i < 0) continue
      const grip = panel.position.clone()
      d.during((t) => {
        const f = ease(t, 0.34, 2.221)
        panel.position.y = 0.635 + 0.044 * f
        panel.rotation.z = Math.PI * f
        grip.set(0.474, 0, 0.023)
        panel.localToWorld(grip)
        fold(grip, ease(t, 0, 0.411) - ease(t, 2.236, 2.739))
        q.pose.head.rotation.x += 0.401 * (1 - ease(t, 2.137, 2.813))
        d.look(
          5.179 - 1.661 * ease(t, 0.428, 1.282) + 1.396 * ease(t, 2.331, 3.244),
          0,
          1.508 - 0.616 * ease(t, 0.429, 1.282) + 0.956 * ease(t, 2.333, 3.219),
          0.212,
          0.419,
        )
      })
    }
  },
  kitchenLeaves(d) {
    d.set('lane', 10.415)
    arch(d, -2.485, -0.919, 0.972)
    d.move(d.queen('shah', 0.631, 0, -1.225, 'march').root, [-3.011, 0, 0.464], 0, 2.987)
    for (let i = 0; i < 4; i++)
      d.move(
        d.folk(i === 0 ? 'baker' : 'porter', 2.1 + i * 1.496, 0.158, -1.308, 'carry'),
        [-1.588 + i * 1.496, 0, 0.343],
        0,
        2.987,
      )
    d.move(d.prop('cart', 4.428, 1.46, 1.046, -1.331), [0.724, 0, 1.754], 0, 2.987)
    d.move(d.prop('oven', 4.356, 1.498, 0.616, -0.463, 0.68), [0.652, 0.68, 1.794], 0, 2.987)
  },
  judgesAppoint(d) {
    panelAtTable(d, 'fan')
  },
  linen(d) {
    panelAtTable(d, 'score')
    d.prop('lunch', 2.04, 0.617, 1.12, 0, 1.04)
  },
  prize(d) {
    d.set('jewel', 5.989, 0, 1.618)
    d.prop('dais', 0, 0.237)
    const fan = d.prop('fan', 0, 0.298, 2.185, 0, 0.749)
    d.during((t) => (fan.scale.x = 0.184 + 2 * ease(t, 0.2, 1.199)))
    d.titling([ink.final], [0, 0.631, 0.918], 2.116, 0.282)
    d.during((t) => d.look(6.364, 0, 1.532, 0, 0.093, 0.37 * Math.cos(t)))
  },
  cook(d) {
    landings(d)
    d.folk('baker', 4.184, 0.969, -0.66, 'carry', 1.425, 0.262)
    d.prop('cloche', 3.759, 1.421, 0.861, -0.228, 1.291)
  },
  hotDish(d) {
    d.set('garden', 10.611)
    d.move(d.folk('baker', -1.341, 0.015, -turn, 'carry'), [-4.494, 0, 0.051], 0, 2.613)
    d.move(d.prop('cloche', -1.963, 0.208, 0.859, 0, 1.037), [-5.116, 1.047, 0.243], 0, 2.613)
    for (const [i, id] of pageantGuests.slice(0, 4).entries()) {
      const x = 0.1 + i * 2.276
      d.move(d.queen(id, x, 0, -1.174, 'march', 1, 0.98).root, [x - 3, 0, 0.127], 0, 2.67)
      d.move(d.prop('little', x - 0.563, 0.671, 1.011, 0.169, 0.579), [x - 3.563, 0.579, 0.787], 0, 2.67)
    }
  },
  peacock(d) {
    d.set('garden', 7.72, 0, 1.538, 0, 0.161)
    d.prop('table', -0.517, 0.444)
    const shah = d.queen('shah', -1.708, -0.65, 0.686, 'squint')
    const sari = d.queen('sari', 0.961, -0.41, -0.493, 'show')
    const raise = reachFor(sari, -1)
    const dish = d.prop('roast', 0.137, 0.609, 1.083, 0.611, 1.159)
    const lid = d.prop('lid', dish.position.x, dish.position.z, 1.104, 0, dish.position.y + 0.046)
    const anchor = lid.position.clone()
    const grip = anchor.clone()
    const hand = anchor.clone()
    d.prop('barrel', 1.982, 1.146, 0.798)
    const bird = detail(
      d,
      'peacock',
      (g) => {
        for (let i = -5; i <= 5; i++) {
          const s = Math.sin(0.21 * i),
            c = Math.cos(0.21 * i)
          g.rod([0, 0.31, 0], [0.94 * s, 0.286 + 0.94 * c, 0], 0.083, i % 2 ? p.spruce : p.jade, 0.127)
          g.ball([0.883 * s, 0.279 + 0.883 * c, 0.103], [0.084, 0.092, 0.057], p.gold)
          g.ball([0.883 * s, 0.279 + 0.883 * c, 0.15], [0.049, 0.057, 0.032], p.blue)
        }
        g.ball([0, 0.302, 0.238], [0.353, 0.256, 0.512], p.blue)
        for (const side of sides) {
          g.rod([side * 0.098, 0.232, 0.173], [side * 0.124, -0.119, 0.196], 0.027, p.bronze)
          g.rock([side * 0.124, -0.126, 0.218], [0.062, 0.03, 0.119], p.gold)
          g.ball([side * 0.117 - 0.137, 0.792, 0.654], [0.039, 0.046, 0.04], p.chalk)
          g.ball([side * 0.118 - 0.161, 0.789, 0.671], [0.022, 0.026, 0.024], p.iron)
        }
        g.rod([0, 0.261, 0.459], [-0.132, 0.762, 0.579], 0.123, p.jade, 0.077)
        g.ball([-0.137, 0.743, 0.58], [0.154, 0.154, 0.151], p.blue)
        g.rod([-0.207, 0.733, 0.59], [-0.441, 0.67, 0.67], 0.071, p.gold, 0.002)
      },
      2.231,
      0.988,
      1.194,
      -0.389,
      0.071,
    )
    d.during((t) => {
      const up = ease(t, 0.623, 1.682),
        glance = ease(t, 2.013, 2.606)
      const lean = ease(t, 0, 0.514)
      sari.root.position.z = -0.41 + 0.502 * lean
      grip.copy(anchor)
      grip.y += 0.715 + 0.848 * up
      grip.x -= 0.214 * up
      grip.z -= 0.521 * up
      raise(grip, lean)
      lid.position.copy(anchor).lerp(d.hand(sari, -1, hand), ease(t, 0.537, 0.693))
      lid.position.y -= 0.715 * ease(t, 0.537, 0.693)
      lid.rotation.z = -0.239 * up
      lid.position.x -= 0.153 * up
      bird.position.x = 3.417 - glance * 1.321
      bird.position.y = 0.163 + 0.761 * glance + 0.524 * Math.sin(Math.PI * glance)
      bird.rotation.y = -0.209 - glance * 0.454
      bird.rotation.z = 0.121 * ease(t, 2.716, 3.22)
      shah.pose.head.rotation.y += glance * 0.283
      sari.pose.head.rotation.y += 1.184 * ease(t, 3.164, 3.72)
      d.look(7.72 - 0.903 * up, 0.146 * up, 1.672, 0, 0.139 + 0.013 * up)
    })
  },
  reachSash(d) {
    company(d)
    const sash = d.prop('sash', 0, 0.849, 1.425, 0.075, 1.174)
    d.move(sash, [0, 1.452, 0.932], 0.224, 1.491)
    for (const [i, actor] of Array.from(d.royalty.values()).entries())
      if (actor.root.parent === d.room)
        d.move(actor.root, [Math.sign(actor.root.position.x) * 0.939, 0, 0.107], i * 0.031, 1.74)
  },
  turnSash(d) {
    d.set('garden', 6.092, 0, 1.847)
    d.queen('yumi', -0.628, -0.643, 0.221, 'show')
    const sash = d.prop('sash', 0.29, 0.877, 1.678, 0.019, 1.052)
    d.during((t) => (sash.rotation.y = Math.PI * ease(t, 0.426, 2.458)))
  },
  ineligible(d) {
    tally(d)
    const rule = d.titling(ink.rule, [0.023, 1.917, 1.616], 2.929, 0.417)
    d.during((t) => {
      rule.rotation.y = tween(1.538, 0, ease(t, 0, 0.893))
      d.look(4.961, 0, 1.853, 0, 0.104)
    })
  },
  bouquet(d) {
    const q = reaction(d, 'shah', 'shut')
    carried(d, q, 'sash', -1, 1.062, -0.48)
    const flowers = detail(
      d,
      'bouquet',
      (g) => {
        for (let i = -2; i <= 2; i++) {
          const x = i * 0.123,
            y = 0.489 + (i % 2 === 0 ? 0.139 : 0)
          g.rod([0, 0, 0], [x, y, 0], 0.026, p.green)
          g.ball([x, y, 0.046], [0.119, 0.129, 0.124], i % 2 ? p.ruby : p.rose)
          g.rock([x, y, 0.136], [0.064, 0.061, 0.061], p.light)
        }
      },
      0,
    )
    d.during((t) => flowers.position.copy(d.hand(q, -1)).lerp(d.hand(q, 1), ease(t, 0.356, 2.244)))
  },
  introduce(d) {
    talk(d, 'shah', 'sari', 'garden', 'hesitate', 'smile')
    d.audience()
  },
  points(d) {
    reaction(d, 'shah', 'point')
  },
  foldKiss(d) {
    const [shah, sari] = talk(d, 'shah', 'sari', 'garden', 'inspect', 'smile')
    const napkin = cloth(d, shah, 1)
    d.folk('porter', -3.08, 0.446, 0.754, 'wave')
    const kiss = detail(
      d,
      'kiss',
      (g) => {
        for (const i of sides) g.ball([i * 0.066, 0.061, 0], [0.096, 0.05, 0.043], p.ruby, [0, 0, -i * 0.214])
        g.ball([0, -0.006, 0], [0.152, 0.064, 0.043], p.rose)
      },
      0,
    )
    d.during((t) => {
      const f = ease(t, 0.382, 1.525),
        g = ease(t, 1.665, 2.252)
      kiss.position.copy(head(sari)).addScalar(0.266).lerp(napkin.position, f)
      kiss.visible = t < 1.949
      napkin.scale.y = 1 - 0.645 * g
      napkin.position.lerp(d.hand(shah, -1), g)
      napkin.position.x -= 1.043 * ease(t, 2.563, 3.471)
      napkin.position.y -= 0.651 * ease(t, 2.563, 3.471)
    })
  },
  objection(d) {
    company(d)
    for (const [i, word] of ink.seat.entries())
      d.titling([word], [i ? 1.016 : -1.016, 1.576, 1.302], 1.759, 0.439)
  },
  explaining(d) {
    d.set('garden', 9.311)
    d.audience(8)
    const q = d.queen('sari', 0, 0, 0.076, 'hesitate')
    push(d, q, 5.729, 9.481)
  },
  whoElse(d) {
    reaction(d, 'sari', 'flinch')
  },
  menuBack(d) {
    d.set('garden', 8.91)
    d.folk('child', 0, 0, 0.224, 'wave', 1.718)
    for (const i of sides) d.prop('table', 1.641 * i, 0.569)
    for (let i = -2; i <= 2; i++) {
      const cover = d.titling([ink.menu], [1.352 * i, 1.453, 0.92], 1.19, 0.622)
      const back = d.titling(ink.seat, [1.353 * i, 1.453, 0.92], 1.19, 0.622)
      d.during((t) => {
        const f = ease(t, 0.136 + Math.abs(i) * 0.738, 0.75 + Math.abs(i) * 0.738)
        cover.rotation.y = f * Math.PI
        back.rotation.y = cover.rotation.y - Math.PI
        cover.visible = f < 0.5
        back.visible = !cover.visible
      })
    }
  },
  buysField(d) {
    field(d)
    d.move(d.prop('bag', 1, 0.133, 0.859, 0.234, 1.124), [-0.296, 0.068, 0.451], 0.23, 1.57, 0.304)
  },
  newField(d) {
    field(d)
    d.prop('pennant', 2.847, 0.367)
  },
  woodCart(d) {
    field(d)
    d.move(d.prop('dray', -5.665, 1.732, 0.91, -0.077), [-1.593, 0, 2.053], 0, 2.896)
    d.move(d.folk('baker', -3.307, 1.864, 1.486, 'walk', 1.214), [0.76, 0, 2.19], 0, 2.896)
  },
  haul(d) {
    d.set('lane', 13.976, 0, 1.639, 0, 0.307, -0.232)
    for (const i of sides) {
      const x = -0.757 - i * 0.924,
        z = i * 1.433
      d.move(d.animal(true, x, z, 1.459, 1.336, true), [x + 3.683, 0, z + 0.49], 0, 3.456)
      d.move(d.prop('dray', x - 3.309, z - 0.366, 0.938, -0.106), [x + 0.374, 0, z + 0.123], 0, 3.456)
    }
  },
  frontRow(d) {
    d.set('garden', 10.867)
    d.prop('grandstand', 0, -2.147)
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.41
      d.prop('little', x, 0.138, 1.351)
      d.folk(
        (['baker', 'porter', 'weaver', 'carpenter', 'fisher'] as const)[i]!,
        x,
        0.304,
        0.121,
        'celebrate',
        1.152,
        0.339,
      )
    }
  },
  yard(d) {
    d.set('river', 10.308, 0, 1.061, 0, 0.346)
    pier(d, 3.485)
    const patron = d.run.owner === 'Yrsa' ? 'yrsa' : 'autumn'
    d.town(patron, 3.24, -1.7, 0.344).position.y = 0.258
    d.queen(patron, 3.73, 0.543, -0.633, 'point', 2, 0.781, 0.262)
    if (d.run.owner === 'Both') d.ship('yrsa', -3.772, -1.682, 0.269, 0.504)
    d.folk('carpenter', 1.78, 0.297, -0.531, 'work', 1.554, 0.256)
    for (let i = 0; i < 4; i++) {
      const beam = d.prop('beam', 1.593, i * 0.46, 0.464, 1.386, 0.761)
      d.move(beam, [-1.761 + i * 0.608, 0.02, 0.459], i * 0.221, 1.093 + i * 0.221, 0.354)
      splash(d, -1.761 + i * 0.603, 0.416, 1.017 + i * 0.221, 4)
    }
  },
  extraStep(d) {
    d.set('garden', 12.889, 0, 2.178)
    for (const [i, role] of (['shah', 'sari'] as const).entries()) {
      const x = i ? 3.13 : -3.13
      d.town('sari', x, -2.987, 0.511)
      d.prop('stairs', x, 0.092, 0.777)
      const queen = d.queen(role, x, -0.993, -Math.sign(x) * 0.66, i ? 'inspect' : 'smile', 2, 0.811, 1.538)
      if (!i) {
        const step = detail(
          d,
          'extraStep',
          (g) => {
            g.box([0, 0.16, 0], [2.033, 0.321, 0.872], p.chalk)
            g.box([0, 0.329, 0], [1.367, 0.034, 0.881], p.ruby)
            for (const d of sides) g.box([d * 0.762, 0.329, 0], [0.099, 0.039, 0.894], p.gold)
          },
          x,
          -0.927,
          1,
          0,
          1.512,
        )
        d.during((t) => {
          const rise = ease(t, 0.696, 1.769)
          step.scale.y = rise
          queen.root.position.y = 1.538 + rise * 0.335
        })
      } else d.during((t) => (queen.pose.head.rotation.x -= ease(t, 1.42, 2.319) * 0.21))
    }
  },
  liftStand: hoist,
  brick(d) {
    d.set('lane', 12.52, 0, 2.249, 0, 0.154)
    d.sun.color.set(0xffbf89)
    d.rim.color.set(0xff875b)
    d.fly.color.set(0xe4c3e6)
    for (const i of sides) {
      const x = 3.262 * i
      const first = i < 0 === (d.cast.hostess === d.cast.shah)
      d.town(i > 0 || d.cast.hostess === d.cast.shah ? 'sari' : 'shah', x, -3.423, 0.548)
      detail(
        d,
        'parapet',
        (g) => {
          for (let n = 0; n < 4; n++) {
            g.box([0, 0.246 + n * 0.398, -0.461], [3.316, 0.39, 1.976], n === 3 ? p.gold : p.bread)
            for (let j = 0; j < 4; j++)
              g.box(
                [(j - 1.5) * 0.768, 0.244 + n * 0.398, 0.534],
                [0.743, 0.354, 0.112],
                n === 3 ? p.gold : p.chalk,
              )
          }
          g.box([0, 1.634, -0.434], [3.658, 0.168, 2.321], p.light)
          for (let j = 0; j < 8; j++) {
            g.rod([(j - 3.5) * 0.456, 1.713, 0.607], [(j - 3.5) * 0.456, 2.113, 0.607], 0.057, p.bronze)
            g.ball([(j - 3.5) * 0.456, 1.929, 0.607], [0.09, 0.127, 0.09], p.gold)
          }
          g.box([0, 2.155, 0.607], [3.601, 0.095, 0.151], p.gold)
        },
        x,
      )
      const queen = d.queen(i === 1 ? 'sari' : 'shah', x, -0.183, -i * 0.498, 'squint', 2, 0.853, 1.714)
      const base = 1.927 * i
      detail(
        d,
        'ladder',
        (g) => {
          for (const corner of sides)
            g.rod([corner * 0.338, 0, 1.551], [corner * 0.338, 2.337, 0.57], 0.066, p.teak)
          for (let j = 1; j <= 7; j++)
            g.rod(
              [-0.343, j * 0.278, 1.551 - j * 0.1167],
              [0.343, j * 0.278, 1.551 - j * 0.1167],
              0.054,
              p.oak,
            )
        },
        base,
      )
      const man = d.folk('carpenter', base, 2.016, i * 1.665, 'carry', 1.081)
      const builder = d.performer(man)
      const brick = detail(
        d,
        'brick',
        (g) => {
          g.box([0, 0, 0], [0.577, 0.236, 0.263], p.ruby)
          g.box([0, 0.112, 0], [0.556, 0.051, 0.242], p.rose)
          for (const j of sides) g.box([j * 0.136, 0.141, 0], [0.133, 0.008, 0.118], p.bark)
        },
        base,
      )
      d.during((t) => {
        const turn = ease(t, first ? 0.191 : 0.918, first ? 0.799 : 1.591)
        queen.root.rotation.y = -i * (0.154 + turn * 0.982)
        queen.pose.upper.rotation.z += i * turn * 0.123
        queen.pose.head.rotation.y += i * 0.229 * ease(t, 2.592, 3.376)
        const start = 1.505 + (first ? 0 : 0.323)
        const ascent = ease(t, start, start + 2.068)
        const rung = ascent * 5
        const rise = (Math.floor(rung) + ease(rung % 1, 0.098, 0.946)) * 0.278
        builder.animate(2.645 * ascent, 'carry', 0, undefined, false)
        builder.cargo.visible = false
        man.position.set(base, 0.065 + rise, 1.969 - rise * 0.42)
        man.rotation.y = i * (1.565 + 0.814 * ease(t, start - 0.408, start))
        const hand = i < 0 ? builder.leftHand : builder.rightHand
        hand.getWorldPosition(brick.position)
        brick.position.y += 0.12
        brick.position.z += 0.434
        brick.rotation.y = -0.235 * i
      })
    }
  },
  pearls(d) {
    d.set('river', 10.376, 0, 1.693)
    d.ship('aqua', 0, 0, 0, 1.164, false, true)
    d.queen('aqua', 0, 1.066, 0.041, 'show', 2, 0.926, 1.032)
    for (const i of sides) pearlScreen(d, i)
  },
  aqua(d) {
    d.set('river', 11.187, 0, 1.754, 0, 0.269)
    d.ship('aqua', 0, 0, 0.043, 1.203, false, true)
    d.queen('aqua', 0, 1.173, 0.163, 'smile', 2, 0.879, 1.009)
    for (const i of sides) {
      const screen = pearlScreen(d, i)
      d.during((t) => {
        const f = ease(t, 0.263, 1.096)
        screen.rotation.z = -i * turn * f
        screen.position.y = 0.211 - 4 * f
      })
      splash(d, i * 2.407, 1.356, 0.56, 19)
      for (let n = 0; n < 2; n++) {
        const x = (1.057 + n * 1.092) * i
        const tube = detail(
          d,
          'salutingGun',
          (g) => {
            g.box([0, -0.219, -0.372], [0.518, 0.269, 0.833], p.teak)
            g.rod([0, 0, -0.817], [0, 0.079, 0.11], 0.277, p.iron, 0.228)
            g.rod([0, 0.074, 0.073], [0, 0.076, 0.144], 0.264, p.gold)
            g.rod([0, 0.076, 0.142], [0, 0.078, 0.165], 0.177, p.plum)
          },
          x,
          1.316,
          1,
          i * 0.134,
          1.169,
        )
        const start = 1.334 + n * 0.17
        d.during((t) => {
          tube.visible = t > 0.58
          tube.position.z =
            0.811 +
            0.634 * ease(t, 0.597, 1.117) -
            0.28 * (ease(t, start, start + 0.113) - ease(t, start + 0.136, start + 0.633))
        })
        flash(d, [x, 1.256, 1.675], 0.93, p.light, start, 0.288)
      }
    }
  },
  snapFans(d) {
    panelAtTable(d, 'fan')
  },
  drummer(d) {
    d.set('garden', 9.193)
    for (const i of sides) d.animal(true, i * 2.198, -0.58, -i * 0.296, 1.388, true)
    drum(d, 0, 0.426)
  },
  dryPool(d) {
    d.set('garden', 10.316, 0, 1.313, 0, 0.423)
    d.prop('dryPool', -0.755, 0.721, 1.197)
    lineUp(d, 'contender', 4, -1.758, 'guard', 3.74, -1.675)
    d.during((t) => d.look(tween(10.316, 9.462, ease(t, 0.6, 2.38)), -0.165, 1.248, 0, 0.422))
  },
  iceBucket(d) {
    d.set('river', 7.886, 0, 1.789, 0, 0.23)
    d.prop('pavilion', 0, -0.562, 1.462)
    d.prop('champagne', 0.649, 0.816, 0.788, 0.137, 0.792)
    for (const [i, id] of [d.cast.never, d.cast.yumi, d.cast.joan].entries()) {
      const judge = d.queen(id, (i - 1) * 1.712, -0.688, (1 - i) * 0.209, 'inspect', 1, 0.833, 0.787)
      d.during((t) => {
        judge.root.rotation.z = 0.083 * Math.sin(t * 3.251 + 0.183 * i)
        judge.root.rotation.y = (1 - i) * 0.209 + 0.464 * ease(t, 1.882, 2.433)
      })
    }
    d.during((t) => d.look(tween(8.522, 6.921, ease(t, 0.482, 2.328)), 0.103, 1.924, 0, 0.214))
  },
  beaching(d) {
    d.set('river', 10.812, 0, 1.884, 0, 0.147)
    d.prop('bridge', 0)
    d.ship('contender', -3.57, -1.908, 0.671, 0.586)
    const royal = d.queen('contender', -1.446, 0, 0.284, 'show', 2, 0.839, 1.657)
    const raft = d.prop('shield', -1.446, 0, 1.966, 0, 1.67)
    raft.rotation.x = -turn
    const people = ['weaver', 'fisher', 'porter', 'baker', 'weaver', 'fisher'] as const
    for (const [i, role] of people.entries()) {
      const bearing = i < 4
      const x = bearing ? (i % 2 ? -0.796 : 0.796) : i % 2 ? -1.925 : 1.955
      const z = i < 2 ? 0.467 : -0.754
      const f = d.folk(role, x, z, 1.012, bearing ? 'walk' : 'celebrate', 1.148, 0.059)
      d.during((t) => {
        f.position.x = x + tween(-1.436, 1.304, ease(t, 0, 3.713))
        f.rotation.y = bearing ? 1.012 : x > 0 ? -1.09 : 0.817
      })
    }
    d.during((t) => {
      const stride = ease(t, 0, 3.713)
      royal.root.position.x = raft.position.x = tween(-1.436, 1.304, stride)
      royal.root.position.y = 1.617 + 0.076 * Math.sin(t * 7.71)
      raft.position.y = royal.root.position.y - 0.037
      raft.position.z = 0.709
      d.look(tween(10.911, 10.317, stride), tween(-0.541, 0.338, stride), 2.017, 0, 0.133)
    })
  },
  royalEnclosure(d) {
    d.set('river', 10.617, 0, 1.41, 0, 0.267)
    // The striped roof of the actual stand is all that stays above water.
    const roof = d.prop('grandstand', -2.431, 0, 1.346, 0, -3.659)
    const passengers = (['baker', 'child', 'fisher', 'weaver'] as const).map((role, i) =>
      d.folk(role, 0, -0.181, 0.656, i === 3 ? 'wave' : 'celebrate', 1.18, 0.453),
    )
    const tickets = [-1, 0, 1].map((n) => d.prop('letter', 0, 0.289, 0.544, -0.21, 1.73 + 0.09 * n))
    pier(d, 4.611, 0)
    const footman = d.folk('porter', 3.532, -0.174, -1.263, 'wave', 1.615, 0.266)
    d.move(footman, [2.82, 0.266, -0.117], 1.26, 2.327)
    d.prop('gate', 4.136, -1.882, 0.81)
    splash(d, -0.32, 0.681, 0.209)
    d.during((t) => {
      const x = tween(-2.431, -0.348, ease(t, 0, 2.596))
      const bob = 0.101 * Math.sin(2.964 * t)
      roof.position.set(x, -3.659 + bob, 0)
      for (const [i, f] of passengers.entries()) {
        f.position.set(x + (i - 1.5) * 1.011, 0.453 + bob, -0.181)
      }
      for (const [i, paper] of tickets.entries()) {
        const sale = ease(t, 1.993, 2.632)
        paper.visible = sale > 0
        paper.position.x = x + 2.146 + (i - 1) * 0.256 * sale
        paper.position.y = 1.147 + bob + 0.372 * sale
        paper.rotation.z = (1 - i) * 0.438 * sale
      }
    })
  },
  servantsStair(d) {
    d.set('river', 11.348, -0.331, 1.923, 0, 0.197)
    d.prop('pavilion', -3.486, -0.462, 0.934)
    d.prop('stairs', -0.185, -0.36, 1, -turn, 0.121)
    pier(d, 3.933, 0)
    const footman = d.folk('porter', 4.42, 0.833, -0.7, 'walk', 1.414, 0.266)
    const bucket = d.prop('champagne', 4.121, 1.237, 0.553, -0.219, 1.373)
    d.during((t) => {
      footman.position.x = tween(4.42, 3.192, ease(t, 0.62, 2.96))
      bucket.position.x = footman.position.x - 0.674
      bucket.position.y = 1.122 + 0.047 * Math.sin(7.08 * t)
    })
    for (const [i, who] of [d.cast.never, d.cast.yumi, d.cast.joan].entries()) {
      const q = d.queen(who, 0, -0.267, 1.266, 'march', 1, 0.774)
      d.during((t) => {
        const x = tween(-4.066, -1.893, ease(t, 0, 3.128)) + i * 1.482
        q.root.position.x = x
        q.root.position.y = Math.max(0.502, 0.321 * Math.round((x + 2.279) / 0.608) + 0.137)
        q.root.rotation.y = 1.266 - ease(t, 2.87 + i * 0.107, 3.461 + i * 0.107)
      })
    }
  },
  disqualified(d) {
    d.set('river', 12.381)
    pier(d, -0.125)
    d.queen('aqua', 0, 0.476, 0.289, 'inspect', 2, 1, 0.263)
    for (const i of sides) {
      d.ship('aqua', i * 3.86, -1.378, -i * 0.417, 0.623)
      const guard = d.troop('aqua', 'guard', i * 3.693, -1.461)
      guard.position.y = 0.69
      d.during((t) => (guard.rotation.x = 0.699 * ease(t, 0.598, 1.839)))
    }
  },
  bullseye(d) {
    d.set('lane', 10.332, 0, 1.572, 0, 0.154)
    const steed = d.animal(false, -3.994, 0.069, 1.408, 1.54, true)
    const rider = d.troop('contender', 'archer', -3.994, 0.069, 1.408)
    rider.scale.setScalar(1.098)
    rider.position.y = 1.136
    const target = detail(
      d,
      'target',
      (g) => {
        for (const i of sides) g.rod([i * 0.43, 0, 0.07], [0, 2.4, 0], 0.07, p.teak)
        for (let j = 0; j < 5; j++) {
          const z = 0.054 * j
          g.rod(
            [0, 2.05, z],
            [0, 2.05, z + 0.058],
            0.935 - 0.18 * j,
            j % 2 ? p.chalk : j === 4 ? p.gold : p.ruby,
          )
        }
      },
      3.567,
      -0.36,
      1,
      -1.022,
    )
    const arrow = detail(
      d,
      'arrow',
      (g) => {
        g.rod([-0.888, 0, 0], [0, 0, 0], 0.026, p.bronze)
        g.rod([-0.084, 0, 0], [0.06, 0, 0], 0.074, p.iron, 0.014)
        g.box([-0.797, 0, 0], [0.176, 0.141, 0.062], p.ruby, [0, 0, 0.129])
      },
      -3.771,
      0,
    )
    d.during((t) => {
      const step = ease(t, 0, 4.76)
      const x = tween(-3.994, 0.795, step)
      steed.position.x = rider.position.x = x
      rider.position.y = 1.136 + Math.sin(7.285 * t) * 0.051
      const flight = ease(t, 0.687, 1.216)
      arrow.position.set(
        tween(x + 0.976, 3.319, flight),
        2.041 + 0.377 * flight * (1 - flight),
        tween(0.403, -0.196, flight),
      )
      target.rotation.z = -0.176 * Math.sin(ease(t, 1.201, 1.651) * Math.PI)
    })
  },
  almond(d) {
    d.set('lane', 9.999, 0, 1.573)
    d.queen('jade', -2.966, 0, 0.689, 'show')
    d.troop('jade', 'catapult', -0.424, 0, 1.033)
    d.move(
      detail(
        d,
        'almond',
        (g) => g.ball([0, 0, 0], [0.151, 0.12, 0.143], p.chalk),
        0.251,
        0.675,
        1,
        0.358,
        1.568,
      ),
      [5.79, 1.426, 0.33],
      0.657,
      1.647,
      1.386,
    )
  },
  boxOffice(d) {
    d.set('lane', 9.83, 0, 1.484)
    const stand = d.prop('grandstand', 0, 0)
    const ticket = d.folk('weaver', 0.024, 0.317, 0.081, 'wave', 1.262, 0.761)
    const ruin = d.prop('ruins', 0, 0, 1, 0, -1.96)
    d.during((t) => {
      const f = ease(t, 0.502, 1.273)
      stand.rotation.z = -f * 1.255
      stand.position.x = f * 1.36
      stand.position.y = -1.173 * f
      stand.visible = f < 0.85
      ruin.position.y = tween(-1.96, 0, ease(t, 0.662, 1.196))
      ticket.position.set(
        tween(0.024, -1.91, f),
        tween(0.761, 0, f) + 0.862 * Math.sin(f * Math.PI),
        0.317 + f * 0.926,
      )
    })
    flash(d, [0.012, 1.817, 0.851], 3.472, p.flame, 0.446, 0.575)
    for (const i of sides)
      d.move(d.folk('porter', i * 1.477, 0.68, i * 1.431, 'walk'), [i * 4.992, 0, 1.198], 0.498, 2.139)
  },
  laneOpen(d) {
    d.set('lane', 11.768, 0, 1.35, 0, 0.285)
    d.queen('contender', 1.162, -1.649, 0.143, 'show')
    for (const i of sides) d.troop('contender', 'guard', 1.162 + i * 1.637, -1.894)
    for (let i = 0; i < 2; i++) {
      const x = -2.622 - i * 4.181
      const cart = d.prop('tipper', x, 1.116, 0.768)
      const porter = d.folk('porter', x + 1.548, 1.116, turn, 'walk', 1.287, 0, 'neighbour')
      d.move(cart, [x + 5.73, 0, 1.116], 0, 4.56)
      d.move(porter, [x + 7.278, 0, 1.116], 0, 4.56)
    }
  },
  secondStand(d) {
    d.set('lane', 11.824, 0, 1.246, 0, 0.201)
    const cart = d.prop('tipper', -5.61, -2.811, 0.892)
    const porter = d.folk('porter', -3.798, -2.811, turn, 'walk', 1.321, 0, 'neighbour')
    d.move(cart, [5.267, 0, -2.811], 0, 4.325)
    d.move(porter, [7.079, 0, -2.811], 0, 4.325)
    for (const i of sides) d.prop('grandstand', i * 2.406, -1.053, 0.837)
    d.audience(7, 1.042)
  },
  glare(d) {
    d.set('lane', 11.911, 0, 2.103, 0, 0.213)
    honours(d, 'score', 0.827)
    for (let i = -1; i <= 1; i++) {
      d.prop('silverStage', i * 2.444, -0.802, 0.747, 0, 0.272)
      flash(d, [i * 2.469, 1.272, 0.991], 3.067, p.ice, 0.972 + i * 0.129, 0.894)
    }
  },
  dockworkers(d) {
    d.set('lane', 12.514, 0, 2.412, 0, 0.146)
    d.prop('watchpost', 0, -1.103)
    d.folk('porter', 0.741, -1.427, -0.222, 'wave', 1.104, 2.557)
    for (const i of sides) {
      d.folk('fisher', i * 1.889, 0.136, 0.323 * i, 'work', 1.526, 0, 'neighbour')
      d.prop('shield', i * 1.948, 0.602, 0.994, 0, 0.55)
      d.troop('neighbour', 'guard', i * 3.117, 0.097)
    }
  },
  portMine(d) {
    landings(d)
    d.look(12.851, 0.421, 1.982, 0, 0.258)
    banner(d, 3.866, -0.464, 'standard')
  },
  producer(d) {
    witness(d, 'opening')
  },
  silverStage(d) {
    d.set('lane', 10.836, 0, 2.127, 0, 0.158)
    d.prop('silverStage', 0)
    d.folk('carpenter', 0, 0.138, 0.046, 'wave', 1.456, 0.768)
    d.prop('bag', 0.628, 0.121, 1, 0, 0.778)
    lineUp(d, 'shah', 4, -1.489)
  },
  watchpost(d) {
    d.set('lane', 12.342, 0, 2.446, 0, 0.126)
    d.prop('watchpost', 0, -1.791)
    lineUp(d, 'neighbour', 4, 0)
    d.folk('carpenter', -3.418, 0.188, 0.934, 'walk')
  },
  presentWitness(d) {
    witness(d, 'present')
  },
  interview(d) {
    witness(d, 'producer')
  },
  anInch(d) {
    witness(d, 'carpenter')
  },
  twice(d) {
    witness(d, 'carpenter')
    d.during((t) => d.look(tween(3.832, 2.176, ease(t, 0.178, 0.655)), 1.887, 1.53, 0.39, 0.057))
  },
  twoOffcuts(d) {
    evidence(d)
  },
  thirteen(d) {
    evidence(d, true)
  },
  measured(d) {
    evidence(d, true, true)
  },
  originalPlan(d) {
    d.set('jewel', 5.429, 0, 1.45)
    d.prop('table', 0)
    d.queen('yumi', -0.704, -0.665, 0.314, 'inspect')
    for (const i of [-1, 0, 1]) d.prop('little', i * 0.844, 0.339, 0.567, 0, 1.066)
    d.move(d.prop('seal', 0, 0.76, 1.26, 0.196, 2.11), [0, 1.071, 0.756], 0.411, 0.935)
  },
  silverTray(d) {
    d.set('garden', 6.322, 0, 1.077, 0, 0.342)
    d.audience(5, -1.666)
    const tray = d.prop('plate', -2.133, 0.809, 1.589, 0, 1.076)
    tray.rotation.x = -turn
    d.move(tray, [1.912, 1.076, 0.838], 0, 3.535)
    for (const i of sides)
      d.move(
        d.prop('offcut', -2.132 + i * 0.278, 0.014, 1, 0.174, 1.197),
        [1.912 + i * 0.278, 1.197, 0.016],
        0,
        3.535,
      )
  },
  heels(d) {
    const pair = talk(d, 'shah', 'sari', 'garden', 'squint', 'squint')
    d.during((t) => {
      const f = ease(t, 0.871, 1.776)
      for (const q of pair) q.pose.head.rotation.x += 0.598 * f
      d.look(
        tween(6.293, 4.888, ease(t, 1.651, 2.939)),
        0,
        tween(2.093, 0.744, ease(t, 1.693, 2.923)),
        0,
        0.077,
      )
    })
  },
  admission(d) {
    if (d.cast.hostess === d.cast.sari) {
      gateWatch(d, 'sari', 'sari')
      d.prop('sash', -1.071, 0.224, 1.411, 0.057, 0.695)
      const desk = d.prop('dessert', 1.588, 0.829, 0.693)
      const roll = d.prop('book', 1.588, 0.829, 0.954, 0.101, 0.721)
      d.folk('porter', desk.position.x, -0.193, -0.394, 'work', 1.307)
      d.during((t) => {
        roll.rotation.y = 0.101 + 0.138 * Math.sin(t * 7.42)
      })
      return
    }
    // The operator follows the train until the hem arrives at lunch.
    d.set('lane', 10.96, -1.803, 1.3, 0, 0.266)
    arch(d, -2.811, -2.773)
    d.queen('sari', -3.392, 0.226, -0.503, 'show')
    for (let i = 0; i < 5; i++) {
      const skirt = d.prop('cloak', -2.614 + i * 1.471, 0.233 + 0.197 * Math.sin(i), 1.409, -turn, 0.131)
      skirt.rotation.order = 'YXZ'
      skirt.rotation.x = -turn
    }
    d.folk('weaver', 2.441, -0.983, 0.641, 'celebrate', 1.337)
    d.folk('baker', 4.68, -0.821, -0.814, 'idle', 1.317)
    d.prop('table', 4.024, 0.178, 0.77)
    d.prop('cloche', 3.874, 0.208, 0.868, 0, 0.81)
    d.during((t) => {
      const walk = ease(t, 0.461, 3.911)
      d.look(9.493 + 3.683 * Math.sin(Math.PI * walk), -2.096 + 5.164 * walk, 1.637 - 0.537 * walk, 0, 0.278)
    })
  },
  doubleGuard(d) {
    reaction(d, 'sari', 'point', 'lane')
    lineUp(d, 'sari', 6, -1.347, 'guard', 1.212)
  },
  shade(d) {
    d.set('garden', 9.95, 0, 1.582)
    const n = d.queen('never', 0, -0.139, 0.056, 'point')
    const protest = d.prop('letter', 0, 0, 0.918)
    const grasp = reachFor(n, -1)
    const grip = protest.position.clone()
    const carpet = d.prop('carpet', -4.654, -0.06, 0.997, 1.571, 3.682)
    d.move(carpet, [9.713, 3.682, -0.06], 0, 4.514)
    const rider = d.queen('shah', -4.643, 0, 0.489, 'sit', 2, 0.76, 3.816)
    d.move(rider.root, [9.724, 3.816, 0], 0, 4.514)
    d.during((t) => {
      const f = ease(t, 0.641, 1.634) - ease(t, 1.797, 2.818)
      const appeal = ease(t, 1.615, 2.873)
      const bob = 0.163 * Math.sin(t * 2.15)
      carpet.position.y += bob
      rider.root.position.y += bob
      d.sun.intensity = 2.49 - 1.89 * f
      n.pose.head.rotation.y += f * carpet.position.x * 0.345
      n.pose.head.rotation.x -= f * 0.534
      n.pose.expression(appeal * 0.435, 1.121 * appeal, -1.082 * appeal)
      grasp(grip.set(-1.064, 1.384 + 0.954 * appeal, 0.37), 1)
      protest.position.copy(d.hand(n, -1))
      protest.rotation.z = 0.2 - 0.487 * appeal
      protest.rotation.y = -0.185
      protest.position.x -= 0.178
      protest.position.y -= 0.234
      const zoom = ease(t, 2.526, 4.129)
      d.look(14.842 - 9.167 * zoom, -0.24 * zoom, 2.853 - 0.505 * zoom, 0, 0.069)
    })
  },
  carpetRoad(d) {
    d.set('lane', 10.015, 0, 1.519, 0, 0.257)
    arch(d, 0, -1.873)
    const runner = d.prop('carpet', 0, 1.498, 1.215)
    const shah = d.queen('shah', 0, -0.57, -0.453, 'march')
    d.move(shah.root, [-2.8, 0, 1.154], 0, 2.203)
    for (const i of sides) {
      d.troop('shah', 'guard', i * 3.095, -1.214, -i * 0.764)
      for (let j = 0; j < 3; j++) {
        const guest = d.folk(
          j === 0 ? 'weaver' : j === 1 ? 'fisher' : 'baker',
          i * 0.719,
          -2.847 - 1.243 * j,
          0,
          'walk',
          1.23,
        )
        d.move(guest, [i * 0.724, 0.169, 1.39 - 1.339 * j], 1.193 + 0.327 * j, 3.907 + 0.217 * j)
      }
    }
    d.during((t) => {
      runner.scale.z = 1.215 * ease(t, 0.107, 1.673)
      runner.position.z = -1.396 + runner.scale.z * 1.873
    })
  },
  builders(d) {
    d.set('lane', 9.44, 0, 1.574, 0, 0.227)
    arch(d)
    for (const i of sides) {
      d.folk('carpenter', i * 1.246, -0.132, -i * 0.283, 'work', 1.554)
      const timber = detail(
        d,
        'garden.post',
        (g) => {
          g.box([0, 1.091, 0], [0.197, 2.182, 0.217], p.oak)
          g.box([0, 2.16, 0], [0.301, 0.16, 0.284], p.bronze)
          g.box([0, 0.169, 0], [0.34, 0.36, 0.351], p.teak)
        },
        i * 2.507,
        0.766,
      )
      d.during((t) => (timber.scale.y = 0.025 + ease(t, i < 0 ? 0.25 : 0.956, 2.151)))
    }
    const lintel = detail(
      d,
      'garden.lintel',
      (g) => {
        g.box([0, 0, 0], [5.522, 0.204, 0.267], p.oak)
        for (const i of sides) g.box([i * 2.53, 0, 0], [0.211, 0.247, 0.29], p.gold)
      },
      0,
      0.77,
      1,
      0,
      0.129,
    )
    d.move(lintel, [0, 2.392, 0.77], 2.116, 3.247)
    const saw = d.prop('saw', 0.283, 0.783, 1.187, 0, 0.199)
    d.during((t) => {
      saw.position.x = 0.203 + 0.277 * Math.sin(t * 11)
      saw.visible = t < 2.113
    })
  },
  steward(d) {
    d.set('lane', 7.666)
    d.queen('shah', 1.079, 0, -0.526, 'hesitate')
    d.move(d.folk('porter', -3.998, 0.118, 1.176, 'walk', 1.665), [-0.956, 0, 0.428], 0, 1.287)
  },
  myself(d) {
    reaction(d, 'shah', 'show', 'lane')
  },
  oneMirror(d) {
    mirror(d)
  },
  bothBanks(d) {
    bothBanks(d)
  },
  riverTitles(d) {
    bothBanks(d)
  },
  clearBridge(d) {
    bothBanks(d)
    owner(d)
  },
  marketBridge(d) {
    bothBanks(d, true)
    owner(d)
  },
  stillMirror(d) {
    mirror(d)
    d.during((t) => d.look(tween(11.138, 6.328, ease(t, 0, 2.819)), 0.363, 1.889, 0, 0.098))
  },
  yrsaDeeds(d) {
    bothBanks(d)
    const q = d.queen('yrsa', 0, 0.379, 0.163, 'point')
    carried(d, q, 'letter', 1, 0.981)
    push(d, q, 5.051, 11.685, 0, 1.12, 3.139)
  },
  hedgeMove(d) {
    d.set('garden', 11.864, 0, 1.573, 0, 0.526)
    for (const [i, who] of (['never', 'yumi', 'joan'] as const).entries()) {
      const { seat, q } = banquetChair(d, (i - 1) * 2.497, 0.823, 0, who)
      seat.rotation.y = q.root.rotation.y = -0.51
      q.root.position.x -= 0.271
      d.during((t) => (q.pose.head.rotation.y = -0.498 * ease(t, i * 0.137, 0.566 + i * 0.137)))
    }
    d.move(d.queen('autumn', 4.694, -1.973, -1.374, 'march').root, [1.699, 0, -1.793], 0.694, 2.886)
    d.move(d.prop('privet', 1.808, -1.815, 1.033), [-1.187, 0, -1.746], 0.694, 2.886)
  },
  toll(d) {
    d.set('river', 9.633, 0, 1.432, 0, 0.204)
    d.prop('bridge', 0)
    for (const i of sides) {
      const queen = d.queen(i === -1 ? 'yrsa' : 'autumn', 3.467 * i, 0, -1.341 * i, 'march', 2, 1, 0.092)
      d.move(queen.root, [1.334 * i, 0.092, 0], 0.07, 1.433)
      d.during((t) => (queen.root.rotation.y = -i * (1.341 - 0.912 * ease(t, 1.227, 2.483))))
    }
    const board = d.prop('tollBoard', 0, 0.887, 0.989, 0.274, 0.098)
    const sign = d.titling([ink.otherSide], [0, 0.755, 1.143], 2.125, 0.269)
    d.during((t) => {
      board.rotation.y = 0.274 + (Math.PI - 0.274) * ease(t, 1.344, 2.299)
      sign.visible = t >= 2.329
      sign.rotation.y = -1.52 * (1 - ease(t, 2.329, 2.701))
    })
  },
  peace(d) {
    d.set('lane', 11.613)
    d.queen('hippolyta', 0, -0.61, 0, 'point')
    mounted(d, 'hippolyta', 1, 5)
    d.queen('contender', -2.552, -0.084, 0.52, 'flinch')
    d.queen('jade', 2.45, -0.368, -0.481, 'hesitate')
  },
  sixCatapults(d) {
    d.set('garden', 15.11, 0, 1.607, 0, 0.376)
    d.judges(-3.199)
    for (let i = 0; i < 6; i++)
      d.troop('jade', 'catapult', (i - 2.5) * 2.324, 2.623, Math.PI + (i - 2.5) * 0.242)
  },
  galleryPass(d) {
    gateWatch(d, 'contender', 'never')
    d.prop('letter', -0.424, 0.587, 1, 0, 1.451)
  },
  woodenRings(d) {
    d.set('lane', 7.258, 0, 1.278)
    d.audience(6, -0.381)
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * 1.28
      d.prop('ribbon', x, 0.715, 0.856, 0.178, 0.821)
      detail(d, 'ring', (g) => loop(g, [0, 0, 0], 0.131, 0.03, p.oak), x, 0.784, 1, 0, 0.821)
    }
  },
  heraldFan(d) {
    d.set('lane', 9.516)
    d.queen('contender', 1.168, 0.12, -0.523, 'show')
    d.troop('never', 'guard', -1.39, 0.14, 0.338)
    d.move(d.prop('fan', 0.649, 0.721, 1.077, 0, 1.717), [-0.951, 1.176, 0.737], 0.285, 2.117)
  },
  lap(d) {
    d.set('lane', 10.447)
    d.audience(8)
    d.move(d.queen('hostess', -1.723, 0, 1.146, 'march').root, [2.357, 0, 0.771], 0, 3.248)
    lineUp(d, 'hippolyta', 4, -0.431, 'guard', 3.491, -4.371)
  },
  ladders(d) {
    d.set('lane', 11.617)
    d.town('shah', 0, -3.596, 0.579)
    for (const i of sides) {
      d.queen(i === 1 ? 'sari' : 'shah', i * 2.881, 0, -i * 0.646, 'point')
      const ladder = detail(
        d,
        'ladder',
        (g) => {
          for (const a of sides) g.rod([a * 0.332, 0, 0], [a * 0.332, 3.72, 0], 0.068, p.teak)
          for (let j = 0; j < 10; j++)
            g.rod([-0.334, 0.124 + j * 0.34, 0], [0.334, 0.124 + j * 0.34, 0], 0.055, p.bread)
        },
        i * 1.801,
        0.073,
        1,
        0,
        0,
      )
      d.during((t) => (ladder.rotation.z = -i * tween(1.217, -0.367, ease(t, 0, 1.91))))
    }
  },
  lockUp(d) {
    d.set('jewel', 9.267)
    d.judges(-2.446)
    d.queen('sari', 2.285, 0.056, -0.328, 'smile')
    const door = d.prop('door', -3.078, -0.65, 1.829)
    d.move(door, [0, 0, -0.639], 0.13, 1.18)
    const key = d.prop('key', 0.913, 0.127, 1.187, 0.09, 1.399)
    d.during((t) => (key.rotation.z = -turn * ease(t, 1.119, 1.868)))
  },
  firstBar(d) {
    band(d, true, true)
    const conductor = d.folk('weaver', 0, 2.413, 2.912, 'wave', 1.112)
    const baton = d.prop('rule', -0.44, 2.409, 0.494, 0.092, 1.356)
    d.during((t) => {
      const wait = ease(t, 0.387, 1.287)
      baton.rotation.z = 0.95 - 0.547 * wait
      conductor.rotation.y = 2.912 - 0.785 * ease(t, 1.152, 2.824)
    })
  },
  chairBack(d) {
    reaction(d, 'sari', 'surrender', 'jewel')
    d.prop('little', -1.053, 1, 1.258, 0.191, 0.209)
  },
  wantThrone(d) {
    reaction(d, 'shah', 'point', 'jewel')
    d.prop('throne', 1.361, -1.008, 1.167, -0.156)
  },
  supplyStair(d) {
    d.set('lane', 8.929, 0, 1.796, 0, 0.199)
    d.prop('stairs', 0)
    for (let n = 0; n < 5; n++) {
      const z = 1.5 - n * 0.608,
        h = (n + 1) * 0.321 + 0.052,
        side = n % 2 ? 1 : -1
      d.folk(n % 2 ? 'fisher' : 'porter', 0.594 * side, z, -1.346 * side, 'work', 1.08, h)
      const box = d.prop('lunch', 0, z, 0.968, 0, h + 0.749)
      d.during((t) => {
        const take = ease(t, n * 0.544, n * 0.544 + 0.511)
        box.visible = t >= n * 0.544
        box.position.y = h + 0.427 + take * 0.367
        box.position.x = side * 0.32 * (1 - take)
      })
    }
  },
  coveredWay(d) {
    d.set('lane', 10.882)
    d.prop('shelter', 0, -0.514, 1.214)
    for (const i of sides) d.prop('barrier', 2.828 * i, 0.348, 0.918, 1.222 * i)
    lineUp(d, 'shah', 3, 0.011, 'guard', 1.157)
  },
  address(d) {
    d.set('lane', 12.392, 0, 2.158)
    d.prop('gallery', 0, -0.558, 1.064)
    d.prop('dais', 0, -0.453, 1.546)
    d.queen('hostess', 0, -0.671, -0.183, 'show', 2, 1.015, 1.153)
    d.audience(9, 1.438)
  },
  roadOwner(d) {
    d.set('lane', 10.872)
    arch(d)
    owner(d)
    banner(d, 2.721, 0.432, 'pennant')
  },
  palaceWon(d) {
    d.set('jewel', 9.455)
    d.prop('throne', -1.628, -0.343, 1.328)
    d.queen('shah', -1.683, -0.042, 0.228, 'sit', 2, 1.076, 0.276)
    d.queen('sari', 1.444, 0.024, -0.371, 'hesitate')
  },
  keptKeys(d) {
    const q = reaction(d, 'sari', 'show', 'jewel')
    carried(d, q, 'keys', -1, 0.92, -0.431)
    d.during((t) => d.look(5.046, -0.313, 2.014, 0, 0.05, 0.04 * ease(t)))
  },
  tapThree(d) {
    d.set('jewel', 6.307, 0, 1.366)
    door(d)
    const card = d.prop('three', 0.265, 0.279, 1.13, 0, -1.16)
    d.move(card, [0.265, 0.21, 0.369], 1.319, 1.789)
  },
} satisfies Blocking
