import { Vector3 } from 'three'
import { procession as cue } from '../data/storyFilm'
import { type Company, ease, tween } from './storyStage'
import { type Blocking, arch, detail, owner, pier, reachFor, reachWith, sides } from './storyBusiness'
import { enamel as p } from './storyProps'
import { banquetChair } from './storyPageant'
import { gangway } from './storyRescue'
import { planks } from './storyThrone'

type Pass = 'elephant' | 'carpet' | 'level' | 'bow' | 'encore' | 'clear' | 'last'

// Fasten the bells to the forelegs. Their suspension points move with
// the actual ankle, including the last step before the elephant stops.
function anklets(d: Company, mount: ReturnType<Company['animal']>) {
  for (const leg of mount.children) {
    if (!leg.userData.stride || leg.position.z < 0) continue
    const bell = d.prop('bell', 0, 0, 0.419)
    const hook = new Vector3()
    d.fit(() => {
      bell.rotation.x = leg.rotation.x * -0.738
      leg.localToWorld(bell.position.set(0, -0.437, 0.062))
      bell.position.sub(hook.set(0, 0.584, 0).multiply(bell.scale).applyQuaternion(bell.quaternion))
    })
  }
}

// The tassels hang from the leading seam instead of travelling through
// the rider. The fresh wedge disappears under the advancing fringe.
function tassels(d: Company, mat: ReturnType<Company['prop']>) {
  for (let i = -5; i <= 5; i++) {
    const cord = detail(
      d,
      'silkTassel' + (i % 2 === 0 ? 'Gold' : 'Red'),
      (g) => {
        g.rod([0, 0, 0], [0, -0.513, 0], 0.023, p.gold)
        g.ball([0, -0.419, 0], [0.067, 0.077, 0.067], p.light)
        g.rod([0, -0.497, 0], [0, -0.874, 0], 0.045, i % 2 ? p.ruby : p.gold, 0.091)
      },
      0,
    )
    d.fit((t) => {
      mat.localToWorld(cord.position.set(i * 0.213, 0.066, 2.137))
      cord.rotation.x = 0.132 + 0.118 * Math.sin(t * 5.481 + i * 0.593)
      cord.rotation.z = 0.044 * Math.sin(t * 3.212 - i)
    })
  }
}

function band(d: Company) {
  for (const i of sides) {
    const player = d.folk(
      'porter',
      i * 2.983,
      -4.342,
      -i * 0.214,
      (t) => (t > 0.36 && t < 2.962 ? 'walk' : 'idle'),
      1.375,
      0,
      i === 1 ? 'shah' : 'sari',
    )
    const { rightHand, leftHand, face } = d.performer(player)
    const left = reachWith(leftHand),
      right = reachWith(rightHand)
    const horn = d.prop('trumpet', 0, 0, 0.789, -i * 0.191)
    const aim = new Vector3()
    d.during((t) => {
      player.position.z = tween(-5.312, -2.337, ease(t, 0.36, 2.962))
      horn.rotation.x = -0.08 + 0.107 * Math.sin(6.142 * t)
      face.localToWorld(horn.position.set(0, -7.72, 16.9))
      horn.position.sub(aim.set(0, 0.42, -0.393).multiply(horn.scale).applyQuaternion(horn.quaternion))
      left(horn.localToWorld(aim.set(0.096, 0.245, -0.167)))
      right(horn.localToWorld(aim.set(-0.088, 0.267, -0.109)))
    })
  }
}

function paradePair(d: Company, pass: Pass) {
  const opening = pass === 'elephant' || pass === 'carpet'
  const high = pass === 'clear' || pass === 'last'
  const run = pass === 'last' ? cue.last : pass === 'encore' ? cue.encore : cue.pass
  const crossing = pass === 'bow' || pass === 'last' || pass === 'encore'
  const lift = pass === 'clear'
  const elephantFirst = opening ? pass === 'elephant' : d.run.orders.endsWith('A')
  // Follow the arriving pair in profile. The orchard normally stands
  // right across that sight line. Leave the paving under their feet.
  d.set('lane', 14.682, 0, 2.682, 0, 0.084, 0, 6.482)
  const gate = d.prop('gate', 0, 0, cue.gate)
  const beam = d.prop('beam', 0, 0, cue.gate, 0, cue.low)
  gate.scale.x = beam.scale.x = 1.829
  const sideOfGate = elephantFirst ? 1 : -1
  if (opening) {
    // Set the wedge against the near upright. Place the carpenter from
    // the actual mallet head in the contact pose on either side.
    const post = sideOfGate * 1.835 * gate.scale.x
    const carpenter = d.folk('carpenter', 0, 0, sideOfGate * 2.41, 'idle', 1.544)
    const rig = d.performer(carpenter)
    const strike = 0.76
    rig.pose(strike / 1.28, 'work', 0)
    const hammer = rig.leftHand.localToWorld(new Vector3(0, 0, 16))
    const cut = d.prop('offcut', post, 0.48, 1.319)
    carpenter.position.set(post - hammer.x, 0, cut.position.z - hammer.z)
    const height = hammer.y - cut.scale.y * 0.086
    d.during((t) => {
      let wedges = 0
      for (const beat of cue.taps) {
        const dt = t - beat
        if (dt >= -0.547 && dt <= 0.149) rig.pose((strike + dt * 1.164) / 1.28, 'work', 0)
        wedges += ease(t, beat - 0.061, beat + 0.093)
      }
      beam.position.y = cue.low + (2 - wedges) * cue.inch
      const loose = ease(t, cue.taps[1], cue.taps[1] + 0.476)
      cut.position.y = tween(height, 0.094, loose)
      cut.position.x = post + sideOfGate * 0.375 * loose
      cut.rotation.z = -0.538 * ease(t, cue.taps[1], cue.taps[1] + 0.734)
    })
    band(d)
  }
  if (pass === 'encore')
    for (const i of sides)
      for (let k = 0; k < 3; k++)
        d.folk(
          k === 1 ? 'fisher' : 'weaver',
          i * (3.681 + k * 1.006),
          1.014 - k * 0.631,
          -i * 1.059,
          k === 1 ? 'wave' : 'celebrate',
          1.398,
        )
  if (high) {
    const man = d.folk('carpenter', 3.611, 0.499, -0.748, 'wave', 1.687)
    d.during((t) => {
      beam.position.y = tween(cue.low, cue.raised, lift ? ease(t, 0.125, 1.33) : 1)
      man.rotation.y = -0.643 + 0.186 * Math.sin(6.314 * t)
    })
  }
  for (const side of sides) {
    const elephant = side < 0
    const leader = elephant === elephantFirst
    const x = side * 1.073
    const mount = elephant ? d.animal(true, x, 0, 0, 1.332, true) : d.prop('carpet', x, 0, 0.789, 0, 1.546)
    const rider = d.queen(elephant ? 'sari' : 'shah', x, 0, -side * 0.177, 'listen', 2, 0.834, 1.647)
    if (elephant) anklets(d, mount)
    else tassels(d, mount)
    d.during((t) => {
      const arrive = ease(t, leader ? 0.035 : 0.71, leader ? 2.151 : 3.331)
      const join = ease(t, 0.154, 2.662)
      const together = leader ? -2.68 : -5.189
      const wait = -2.414
      const passTime = ease(t, run.start, run.finish)
      const bow = crossing ? ease(t, run.start, run.bow) : 0
      const z = opening
        ? tween(leader ? -6.088 : -7.628, together, arrive)
        : pass === 'level'
          ? tween(together, wait, join)
          : crossing
            ? tween(wait, 2.047, passTime)
            : wait
      const moving = opening ? arrive : pass === 'level' ? join : crossing ? passTime : 0
      const gait = Math.sin(moving * Math.PI)
      mount.position.z = z
      const bob = (elephant ? 0.032 * gait : 0.025) * Math.sin(t * 5.08)
      rider.root.position.set(x, 1.648 + bob, z - 0.044)
      rider.root.rotation.y =
        -side * (0.059 + 0.553 * (pass === 'level' ? join : crossing ? 1 - ease(t, run.start, run.bow) : 0))
      if (elephant) {
        for (const limb of mount.children) if (limb.userData.stride) limb.rotation.x *= gait
      } else {
        mount.position.y = rider.root.position.y - 0.107
        mount.rotation.z = 0.021 * Math.sin(t * 4.748)
      }
      // Bend at the waist before either crown reaches the near face of
      // the beam. The third pair can pass upright but repeat the bow.
      const angle = 1.136 * bow
      const { upper, head } = rider.pose
      upper.rotation.x += angle
      upper.position.y += 57 * (1 - Math.cos(angle))
      upper.position.z = -57 * Math.sin(angle)
      head.rotation.x += 0.299 * bow
    })
  }
  d.during((t) => {
    const f = crossing ? ease(t, run.start, run.finish) : 0
    if (opening) {
      const around = ease(t, 0.247, 3.546)
      d.look(
        tween(15.196, 14.186, around),
        0.185 * sideOfGate * around,
        2.617,
        -3.011,
        0.126,
        sideOfGate * (1.184 + 0.165 * around),
      )
    } else if (pass === 'level') {
      // The second rider comes into view on the other side. Hold a
      // clear line between their faces before they turn towards the beam.
      d.look(14.289, 0, 2.447, 0, -0.014, sideOfGate * 0.154 * (1 - ease(t, 0.076, 2.674)))
    } else d.look(high ? 15.442 : 14.289, 0, high ? 2.825 : 2.433, 0, 0.024 + 0.05 * f, 0.04 + 0.198 * f)
  })
}

// The longship rocks under the landing boards. Both ends of the bridge
// are resolved in world space before placing Yrsa on it, even on a still.
function salute(d: Company, joint: boolean) {
  d.set('river', joint ? 13.717 : 12.411, 0, 1.976, 0, 0.206)
  const x = joint ? 2.232 : 3.162
  pier(d, x)
  arch(d, x, -0.23, 0.963, cue.foot)
  const ship = d.ship('yrsa', joint ? -5.082 : -2.116, 0, 0.018, joint ? 0.801 : 0.956, false, true)
  const deck = joint
    ? { fore: 0.684, aft: 2.182, height: 1.298 }
    : { fore: -2.305, aft: -1.116, height: 1.227 }
  const board = planks(d, deck, joint ? 'arrivalDeck' : 'saluteDeck')
  board.scale.copy(ship.scale)
  const yrsa = d.queen(
    'yrsa',
    0,
    0,
    0.176,
    (t) => (joint && t >= cue.land && t < cue.step ? 'march' : 'show'),
    2,
    0.862,
  )
  const ramp = joint ? gangway(d) : undefined
  const top = new Vector3()
  const foot = new Vector3(0.913, cue.foot, 0.884)
  const along = new Vector3(0, 0, -1),
    span = new Vector3()
  if (joint) {
    const bars = d.prop('bars', x, -0.094, 1.013, 0, cue.foot)
    const autumn = d.queen(
      'autumn',
      x,
      -1.035,
      -0.124,
      (t) => (t < cue.land ? 'point' : t < cue.step ? 'march' : 'show'),
      2,
      0.862,
      cue.foot,
    )
    d.during((t) => {
      const dock = ease(t, 0, cue.land)
      ship.position.x = tween(-5.082, -3.285, dock)
      const open = ease(t, 0.182, cue.land)
      bars.position.y = cue.foot + 3.548 * open
      const step = ease(t, cue.land, cue.step)
      autumn.root.position.set(x + 0.711 * step, cue.foot, -1.288 + 2.172 * step)
      autumn.root.rotation.y = tween(0.303, -0.201, step)
      d.look(tween(14.532, 12.974, step), tween(-0.318, 0.112, step), 2.021, 0, 0.227 - 0.114 * step)
    })
  }
  d.fit((t) => {
    board.position.copy(ship.position)
    board.quaternion.copy(ship.quaternion)
    ship.localToWorld(top.set(joint ? 1.755 : -1.829, deck.height, 0.084))
    const f = joint ? ease(t, cue.land, cue.step) : 0
    yrsa.root.position.copy(top).lerp(foot, f)
    yrsa.root.rotation.set(
      ship.rotation.x * (1 - f),
      joint ? 0.255 + 0.823 * Math.sin(Math.PI * f) : 0.534,
      ship.rotation.z * (1 - f),
    )
    if (ramp) {
      const unfold = ease(t, cue.land - 0.453, cue.land)
      ramp.position.copy(foot)
      span.subVectors(top, foot)
      ramp.visible = unfold > 0
      ramp.scale.z = span.length() * unfold
      ramp.quaternion.setFromUnitVectors(along, span.normalize())
    }
  })
}

function perfect(d: Company) {
  d.set('garden', 12.46, 0, 1.946, 0, 0.105)
  // Sari's attendant turns the key at the last lock. All three leaves
  // lift together, then the judges come forward to show their marks.
  const keeper = d.folk('porter', 3.971, 0.418, -1.124, 'offer', 1.604, 0, 'sari')
  const keys = d.prop('keys', 0, 0, 0.928)
  const { rightHand } = d.performer(keeper),
    grip = reachWith(rightHand)
  const hand = new Vector3()
  d.during((t) => {
    const f = ease(t, 0.074, cue.unlock) - ease(t, cue.unlock + 0.257, 1.832)
    keeper.position.x = 4.261 - f * 0.971
    grip(hand.set(keeper.position.x - 0.756, 1.533 + 0.333 * f, 0.387))
    keys.rotation.z = -0.741 * f
    rightHand.getWorldPosition(keys.position)
    keys.position.sub(hand.set(0, 0.948, 0).multiply(keys.scale).applyQuaternion(keys.quaternion))
    const move = ease(t, 1.49, 3.311)
    d.look(tween(12.634, 10.775, move), 0, tween(2.093, 1.811, move), 0, 0.176)
  })
  for (const [i, role] of (['never', 'yumi', 'joan'] as const).entries()) {
    const x = (i - 1) * 2.404
    const gate = d.prop('bars', x, 0, 0.763)
    gate.scale.y = 1.168
    const q = d.queen(
      role,
      x,
      -1.283,
      (1 - i) * 0.146,
      (t) => (t > 1.724 && t < 2.541 ? 'march' : 'listen'),
      2,
      0.932,
    )
    const card = d.prop('score', x, 1.197, 1.084)
    const lift = reachFor(q, -1)
    const aim = new Vector3()
    d.during((t) => {
      gate.position.y = 4.949 * ease(t, cue.unlock, 1.904)
      gate.visible = gate.position.y < 4.833
      q.root.position.z = tween(-1.215, 0.306, ease(t, 1.667, 2.638))
      const f = ease(t, cue.scores - 0.36 + i * 0.153, cue.scores + 0.217 + i * 0.153)
      lift(aim.set(x - 0.866, 0.873 + 1.251 * f, 0.895), 1)
      card.visible = t > 2.145
      card.rotation.z = tween(0.773, 0.136, f)
      card.position.copy(d.hand(q, -1, aim))
      card.position.z += 0.1
    })
  }
}

function awardFan(d: Company) {
  d.set('lane', 10.729, 0, 1.812, 0, 0.097)
  d.audience(9, -2.083)
  const queens = owner(d, 0.61, 0, 0, 'smile')
  const both = queens.length === 2
  const producer = d.folk(
    'weaver',
    -3.157,
    1.623,
    1.227,
    (t) => (t > 0.132 && t < cue.handover + 1.372 && Math.abs(t - cue.handover) > 0.143 ? 'walk' : 'idle'),
    1.558,
  )
  const { rightHand } = d.performer(producer),
    present = reachWith(rightHand)
  const fan = d.prop('fan', 0, 0, 1.276)
  const left = reachFor(queens[0]!, both ? 1 : -1)
  const right = both ? reachFor(queens[1]!, -1) : undefined
  const p1 = new Vector3(),
    p2 = new Vector3(),
    grip = new Vector3()
  d.during((t) => {
    const give = ease(t, 0.132, cue.handover)
    const show = ease(t, cue.handover, cue.handover + 1.372)
    const x = both ? 0.61 : -0.421
    producer.position.x = tween(-3.382, x - 0.671, give - show)
    producer.position.z = both ? 1.821 : 1.195
    grip.set(x, 1.158 + 0.811 * show, both ? 0.886 : 0.621)
    left(grip, give)
    right?.(grip, give)
    d.hand(queens[0]!, both ? 1 : -1, p1)
    if (both) p1.lerp(d.hand(queens[1]!, -1, p2), 0.5)
    present(grip.set(producer.position.x + 0.641, 1.256, producer.position.z - 0.306).lerp(p1, give - show))
    rightHand.getWorldPosition(fan.position)
    fan.position.lerp(p1, ease(t, cue.handover - 0.16, cue.handover + 0.079))
    fan.position.z += 0.119
    fan.rotation.z = -0.379 * (1 - give) + (both ? 0 : 0.351 * show)
    fan.scale.x = 0.383 + 0.893 * show
  })
}

export const streetShots = {
  clearance(d) {
    d.set('lane', 11.814, 0, 1.989)
    arch(d)
    const worker = d.folk('carpenter', 0.051, -0.043, 0.19, 'offer', 1.605)
    const { leftHand, rightHand } = d.performer(worker)
    const measure = reachWith(leftHand),
      pay = reachWith(rightHand)
    const rule = d.prop('rule', 0, 0, 1.312),
      bag = d.prop('bag', 0, 0, 0.811)
    const point = new Vector3()
    d.during((t) => {
      const f = ease(t, 0.331, 1.958)
      measure(point.set(0.691, 1.632, 0.386))
      leftHand.getWorldPosition(rule.position)
      rule.rotation.z = 0.635
      rule.position.z += 0.086
      pay(point.set(-0.715, 1.143 + 0.255 * f, 0.336))
      rightHand.getWorldPosition(bag.position)
      bag.position.x -= 2.114 * (1 - f)
      bag.position.y += 0.759 * Math.sin(Math.PI * f)
      bag.rotation.z = 0.634 * (1 - f)
    })
  },
  coveredBells(d) {
    paradePair(d, 'elephant')
  },
  fringe(d) {
    paradePair(d, 'carpet')
  },
  prow(d) {
    salute(d, false)
  },
  onStand(d) {
    d.set('lane', 12.638, 0, 1.928, 0, 0.144)
    arch(d, -2.57, 0.041)
    d.prop('grandstand', 2.173, -0.514, 1.292)
    banquetChair(d, 2.173, -0.526, 0.971, 'autumn')
    d.during((t) => {
      const f = ease(t, 0.204, 3.457)
      d.look(tween(12.638, 9.957, f), 1.647 * f, 2.129, 0, 0.154, -0.297 * f)
    })
  },
  joint(d) {
    salute(d, true)
  },
  level(d) {
    paradePair(d, 'level')
  },
  deepBow(d) {
    paradePair(d, 'bow')
  },
  perfect,
  awardFan,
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
