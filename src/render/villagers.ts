import type { Resource } from '../data/settlement'
import { Group, MathUtils } from 'three'
import { Batch } from './craft'
import { Sculpt, gold } from './queen/sculpt'
import { clothes, wardrobe, outfit, head, leather, type VillagerRole } from './folk/costume'
import { machineBody, machineLimb } from './folk/automata'
import { jellyBody, jellyLimb } from './folk/jellies'
import { spriteBody } from './folk/sprites'
import { hauler } from './folk/hauler'
import { cargoFor } from './folk/cargo'

export type { VillagerRole }
import type { Gesture as VillagerAction } from '../data/life'
const { sin, cos, max } = Math

function clothedLimb(role: VillagerRole, s: number, body: Group, figure: Group, fabric: string, compact: boolean) {
  const { skin, cloth, sash } = wardrobe(role, fabric)
  const sleeve = new Sculpt(compact),
    arm = new Sculpt(compact),
    leg = new Sculpt(compact)
  sleeve.line(
    [
      [0, 2, 0],
      [0, -6, 0],
      [0, -17, 0],
      [0, -21, 0],
    ],
    [6.5, 8.75, 7.32, 5.87],
    cloth,
    9,
    6,
  )
  sleeve.ball([0, 0, 0], [6.95, 6.51, 6.16], cloth, 7)
  sleeve.line(
    [
      [0, -16, 0],
      [0, -19.5, 0],
    ],
    8.15,
    sash,
    8,
    1,
  )
  sleeve.line(
    [
      [0, -15, 0],
      [0, -16, 0],
    ],
    8.46,
    gold,
    8,
    1,
  )
  const shoulder = sleeve.addTo(body)
  arm.line(
    [
      [0, 0, 0],
      [0, -7, 0],
      [0, -17, 0],
    ],
    [5.68, 5.41, 3.95],
    skin,
    8,
    4,
  )
  arm.line(
    [
      [0, -8, 0],
      [0, -13, 0],
    ],
    [5.51, 4.9],
    leather,
    8,
    1,
  )
  arm.line(
    [
      [0, -9, 0],
      [0, -10.7, 0],
    ],
    5.51,
    gold,
    8,
    1,
  )
  arm.ball([0, -19, 0], [5.1, 6.21, 5.41], skin, 8)
  arm.ball([-s * 3.74, -16.89, 1.91], [2.28, 3.6, 2.17], skin, 6, s * 0.38)
  const elbow = arm.addTo(shoulder)
  if (fabric === 'sprite') return { shoulder, elbow, hip: undefined }
  leg.line(
    [
      [0, 0, 0],
      [0, -16, 0],
      [0, -29, 0],
    ],
    [8.83, 6.7, 5.43],
    0x483a35,
    8,
    3,
  )
  leg.line(
    [
      [0, -20, 0],
      [0, -35, 0],
    ],
    [7.24, 6.65],
    leather,
    9,
    2,
  )
  for (let j = 0; j < 3; j++)
    leg.line(
      [
        [0, -20 - j * 4, 0],
        [0, -22.3 - j * 4, 0],
      ],
      7.49 - j * 0.1,
      j ? 0x996547 : sash,
      8,
      1,
    )
  leg.ball([0, -35.4, 3.1], [7.47, 5.95, 10.38], 0x653c2d, 8)
  leg.ball([0, -39.47, 3.29], [7.74, 2.6, 10.87], 0x352625, 8)
  const hip = leg.addTo(figure)
  return { shoulder, elbow, hip }
}

/** The sculpt uses centimetres locally. The returned hand anchors follow the
 * wrists so handlines can stay attached through the entire catch. */
export function makeVillager(
  role: VillagerRole,
  seed: number,
  worker = false,
  fabric = 'wool',
  compact = false,
  style = '',
  rival = false,
) {
  // Damask is also used in France. Only the kasbah workforce wears the wrapped headcloth.
  if (style === 'kasbah' && fabric === 'damask') fabric = 'kasbah'
  // Only village actors receive the owning settlement style. The troops keep their own wings.
  if (style === 'dandelion' && fabric === 'fae') fabric = 'sprite'
  const root = new Group(),
    figure = new Group(),
    body = new Group()
  root.add(figure)
  figure.add(body)
  figure.scale.setScalar(clothes[role].size * 0.01)
  const armoured = fabric === 'axiomArmour'
  const machine = armoured || (style === 'presswork' && fabric === 'axiom')
  const jelly = style === 'upfall' && fabric === 'pelagia'
  // Armoured troops keep the walker. Porters and carpenters carry a lifting frame on tracks.
  const crawler =
    machine && !armoured && (role === 'porter' || role === 'carpenter')
      ? hauler(body, figure, role, compact, rival)
      : undefined
  if (machine && !armoured) body.name = 'work-machine'
  const flutter = fabric === 'sprite' ? spriteBody(body, role, compact, rival) : undefined
  if (!machine && !jelly && !flutter) outfit(role, fabric, compact, style).addTo(body, [0, 0, 0], 0.82, true)
  const face =
    crawler?.face ??
    (jelly
      ? jellyBody(role, body, rival)
      : machine
        ? machineBody(role, body, armoured, rival)
        : head(role, seed, fabric, compact).addTo(body))
  if (flutter) face.name = 'sprite-face'
  else if (machine && !armoured && !crawler) face.name = 'walker-display'
  const child = role === 'child'
  if (!crawler) {
    face.position.set(0, child ? 99 : 102, 0)
    if (child) face.scale.setScalar(1.13)
  }
  const cargo = cargoFor(role).addTo(body)
  function limb(s: number) {
    const { shoulder, elbow, hip } = jelly
      ? jellyLimb(s, body)
      : machine
        ? machineLimb(s, body, figure)
        : clothedLimb(role, s, body, figure, fabric, compact)
    shoulder.position.set(s * 19.4, 75, 0)
    elbow.position.y = -19.5
    hip?.position.set(s * 9.15, jelly ? 57 : 42, 0)
    const hand = new Group()
    hand.position.y = -19
    elbow.add(hand)
    return { s, hip, shoulder, elbow, hand }
  }
  const right = crawler?.right ?? limb(-1),
    left = crawler?.left ?? limb(1)
  const joints = [right, left]
  const loads = worker
    ? {
        timber: role === 'porter' ? cargo : cargoFor('porter').addTo(body),
        grain: role === 'baker' ? cargo : cargoFor('baker').addTo(body),
        ore: cargoFor('ore').addTo(body),
      }
    : undefined
  const hammer = new Group()
  if (worker || role === 'carpenter') {
    if (jelly) hammer.name = 'pelagia-hammer'
    const b = new Batch()
    b.rod([0, 0, -8], [0, 0, 20], 1.74, 0xac6c31)
    b.box([0, 0, 16], [9.2, 16, 8], 0x754421, [0, 0, 0], 0.9)
    for (const s of [-1, 1]) b.box([0, s * 5.31, 16], [9.6, 1.27, 8.4], 0xe8be6f)
    hammer.add(b.mesh())
    left.hand.add(hammer)
  }
  const workwear = new Map<Resource, Group>()
  if (worker && fabric === 'wool')
    for (const kind of ['grain', 'timber', 'ore'] as const) {
      const kit = new Group(),
        g = new Batch()
      if (kind === 'grain') {
        g.rod([0, 118, 0], [0, 122, 0], 34, 0xd39844, 32, 12)
        g.rod([0, 121, 0], [0, 137, 0], 23, 0xeabb68, 8, 12)
      } else if (kind === 'ore') {
        g.ball([0, 116, 0], [24, 18, 24], 0x404b5f)
        g.rod([0, 118, 21], [0, 118, 26], 7, 0xffbf47)
        g.box([0, 119, 27], [7, 7, 2], 0xffefa8)
      } else {
        for (let j = 0; j < 10; j++)
          g.rock([23 * sin(0.628 * j), 83, 19 * cos(0.628 * j)], [9, 9, 10], j % 2 ? 0x845431 : 0xb28957)
      }
      kit.add(g.mesh())
      kit.visible = false
      body.add(kit)
      workwear.set(kind, kit)
    }
  const implementsByJob = new Map<Resource, Group>()
  if (worker)
    for (const kind of ['timber', 'ore', 'grain'] as const) {
      const prop = new Group(),
        b = new Batch()
      b.rod([0, 10, 0], [0, -42, 0], 2.1, 0x985223, 1.75)
      b.rod([0, -35, 0], [0, -40, 0], 2.6, 0xe8be6f)
      if (kind === 'ore') {
        b.box([0, -41, 0], [7, 7, 9], 0x556675)
        for (const sign of [-1, 1]) {
          b.rod([0, -41, sign * 3], [0, -40, sign * 13], 3.7, 0x8296a3, 2.4)
          b.rod([0, -40, sign * 13], [0, -36, sign * 22], 2.5, 0xdbe7ed, 0.3)
        }
      } else if (kind === 'timber') {
        b.box([0, -41, -3], [7, 9, 16], 0x526372)
        b.box([0, -41, -12], [5, 15, 8], 0x93aab6, [0.09, 0, 0], 1)
        b.box([0, -41, -16], [2, 17, 2], 0xe8f7ff, [0.09, 0, 0])
      } else {
        b.box([0, -40, -6], [15, 3, 14], 0x879597, [-0.38, 0, 0])
      }
      prop.add(b.mesh())
      left.hand.add(prop)
      implementsByJob.set(kind, prop)
    }
  let previousReach = 0
  let offset = seed * 2.347
  function animate(
    t: number,
    action: VillagerAction | 'aim',
    phase = 0,
    load?: Resource,
    tool = role === 'carpenter',
    movingLoad = true,
    task?: Resource,
  ) {
    for (const [kind, kit] of workwear) kit.visible = (task??load) === kind
    const carry = action === 'carry',
      moving = action === 'walk' || (carry && movingLoad)
    const working = action === 'work',
      casting = action === 'fish',
      cheer = action === 'celebrate'
    const beat = t * (child ? 10.6 : carry ? 6.31 : 7.88) + offset
    const breath = sin(t * 2.33 + offset)
    const stride = moving ? sin(beat) : 0
    const pull = casting
      ? MathUtils.smoothstep(phase, 0.68, 0.88) * (1 - MathUtils.smoothstep(phase, 0.93, 1))
      : 0
    const mining = task === 'ore',
      chopping = task === 'timber'
    const cycle = (t * (mining ? 0.86 : chopping ? 1.03 : 1.28) + offset) % 1
    // Lift slowly, strike quickly, then hold the contact pose for a short beat.
    const reach = working
      ? MathUtils.smoothstep(cycle, 0.52, 0.76) + 1 - MathUtils.smoothstep(cycle, 0.04, 0.52)
      : 0
    const impact = working && reach >= 0.95 && previousReach < 0.95 && cycle > 0.5
    previousReach = reach
    const hop = cheer
      ? max(0, sin(t * 8 + offset)) * (child ? 14 : 7)
      : child && moving
        ? max(0, cos(beat)) * 6.41
        : 0
    figure.position.y = hop * figure.scale.y
    const lift = moving ? (1 - cos(beat * 2)) * 1.12 : 0
    body.position.y = lift + breath * 0.56
    body.rotation.y = 0.078 * stride + 0.04 * sin(t * 1.51 + offset)
    body.rotation.x = working ? 0.069 + 0.067 * reach : casting ? 0.051 - 0.134 * pull : 0
    if (working) {
      body.rotation.x = (mining ? 0.58 : chopping ? 0.26 : 0.42) * reach
      body.rotation.y = (chopping ? 0.94 : 0.32) * (0.5 - reach)
      body.position.y -= reach * (mining ? 7 : 3)
    }
    flutter?.(t, offset, moving, reach)
    crawler?.move(t, moving, reach)
    face.rotation.set(
      (casting || working ? 0.14 : -0.18) - 0.19 * pull + 0.026 * breath,
      0.19 * sin(t * 1.36 + offset) - 0.068 * stride,
      0.042 * sin(t * 1.99 + offset),
    )
    // Keep eyes visible beneath the front petal at playing zoom.
    if (flutter && !casting && !working) face.rotation.x -= 0.24
    // Contract the bell on the upstroke. Cargo, tools and handlines keep their rigid anchors.
    const greeting = cheer || action === 'wave'
    const pulse = jelly && moving ? sin(beat * 0.5) : breath
    const windup = jelly && working ? (1 - reach) * (1 + 0.5 * reach) : 0
    if (jelly) {
      const width = (child ? 1.13 : 1) * (1 - 0.047 * pulse)
      face.scale.set(width, (child ? 1.13 : 1) * (1 + 0.077 * pulse), width)
      face.position.y = (child ? 99 : 102) + 2.6 * pulse + (greeting ? 4 : 3.5 * windup)
      face.rotation.x -= 0.15 * windup
      hammer.rotation.x = greeting ? 1.32 : 1.35 * windup
    }
    if (loads) {
      for (const part of Object.values(loads)) part.visible = false
    }
    cargo.visible = carry && !load
    if (loads && load) loads[load].visible = true
    hammer.visible = tool && !carry && !task
    for (const [kind, prop] of implementsByJob) {
      prop.visible = working && task === kind
      if (prop.visible) prop.rotation.set(-0.88 + 0.38 * reach, 0, chopping ? 0.65 * (1 - reach) : 0)
    }
    for (const { s, hip, shoulder, elbow } of joints) {
      if (hip && jelly) {
        // Trail behind the direction of travel and gather the streamers up on a deep dive.
        hip.rotation.x = (moving ? 0.43 : 0.09) + s * 0.16 * pulse - body.rotation.x
        hip.rotation.z = s * (0.12 + 0.14 * sin(t * 3 + offset + s))
        hip.scale.y = 1 - 0.34 * body.rotation.x
      } else if (hip) {
        hip.rotation.x = s * stride * (child ? 0.52 : carry ? 0.29 : 0.37)
        // Lower the support leg through the arc so the planted boot stays on the quay.
        const lean = hip.rotation.x
        hip.position.y =
          42 * cos(lean) -
          3.29 * sin(lean) +
          2.14 * Math.abs(lean) +
          max(0, -s * cos(beat)) * (moving ? 6.3 : 0)
      }
      let upper = -0.076 - s * stride * 0.41,
        lower = -0.24,
        side = 0.125 + 0.037 * breath,
        inward = 0
      if (carry) {
        upper = -0.49
        lower = -1.05
        side = 0.12
        inward = 0.14
      } else if (cheer || (action === 'wave' && s === 1)) {
        const sway = sin(t * 7.9 + offset)
        if (jelly) {
          upper = -1.4 - 0.45 * sway
          lower = -0.95 - 0.15 * sway
          side = 0.9 + 0.15 * sin(t * 8.63 + offset + s)
          inward = -1.34
        } else {
          upper = -1.6
          lower = -1.25 - 0.27 * sway
          side = (cheer ? 0.51 : 0.32) + 0.24 * sin(t * 8.63 + offset + s)
        }
      } else if (action === 'aim') {
        // Keep the head inside the fixed headgear while the weapon arm extends.
        upper = s < 0 ? -1.14 : -0.78
        lower = s < 0 ? -0.33 : -1.16
        side = s < 0 ? 0.21 : 0.58
        inward = s < 0 ? 0.09 : 0.81
      } else if (casting) {
        upper = -0.47 - 0.43 * pull + 0.055 * breath
        lower = -0.78 - 0.41 * pull + 0.084 * sin(t * 2.4 + s)
        inward = 0.64
        side = 0.03
      } else if (working) {
        const lift = jelly ? 1.4 : mining ? 2.54 : chopping ? 1.94 : 1.68
        upper = s < 0 && !task ? -0.63 : -lift + (lift - (chopping ? 1.05 : 0.8)) * reach
        lower = s < 0 && !task ? -0.61 : -1.06 + 0.66 * reach
        // Swing the tool outside the ears and headgear, then bring it back to the same contact point.
        side = task ? -0.24 : 0.07
        inward = task ? 0.36 : 0.56
        if ((flutter || (machine && !armoured)) && s > 0) {
          // Keep the handle outside the face until late in the downstroke.
          const swing = (1 - reach) * (1 + (task ? 0.5 : 1.18) * reach)
          side += (task ? 0.77 : 0.94) * swing
          inward -= (task ? 0.6 : 1.16) * swing
        } else if (armoured && s > 0) side += (task ? 0.65 : 0.27) * (1 - reach)
        // Curl out around the rim, then return to the ordinary strike point.
        if (jelly && (task || s > 0)) {
          side += 0.8 * windup
          inward -= (task ? 0.95 : 1.3) * windup
        }
      }
      shoulder.rotation.set(upper, 0, s * side, 'XZY')
      elbow.rotation.set(lower, -s * inward, 0, 'YXZ')
    }
    return impact
  }
  animate(0, 'idle')
  function pose(t: number, action: VillagerAction | 'aim', actorSeed: number) {
    offset = actorSeed * 2.347
    animate(t, action)
  }
  return { root, animate, pose, cargo, face, joints, rightHand: right.hand, leftHand: left.hand }
}
