import { Quaternion, Vector3, type Object3D } from 'three'
import { lastBoat as cue } from '../data/storyFilm'
import { type Company, ease, tween } from './storyStage'
import { detail, pier, reachFor, reachWith, sides, turn } from './storyBusiness'
import { captain } from './storyCrown'
import { ferry } from './storyDeck'
import { enamel as p } from './storyProps'
import { planks } from './storyThrone'

const up = new Vector3(0, 1, 0)

function luck(d: Company, baker: Object3D, hero: ReturnType<Company['queen']>) {
  const shoe = d.prop('shoe', 0, 0, 0.896)
  const hand = d.performer(baker).rightHand
  const arm = hand.parent!.parent!
  const catchShoe = reachFor(hero, 1)
  const aim = new Vector3()
  const fist = new Vector3()
  const grip = new Vector3()
  d.during((t) => {
    // Draw the shoe back, then follow through towards the quay.
    const wind = ease(t, 0.076, 0.467)
    const throwIt = ease(t, 0.467, cue.release + 0.106)
    const lower = ease(t, cue.release + 0.168, cue.catch)
    arm.rotation.x += -1.383 * wind + 0.966 * throwIt + 0.417 * lower
    hand.parent!.rotation.x += 0.803 * (throwIt - lower)
    const lift = ease(t, cue.release, cue.catch - 0.155)
    const settle = ease(t, cue.catch, cue.catch + 0.495)
    catchShoe(aim.set(-1.908, 2.104 - 0.294 * settle, 0.874), lift)
    hero.pose.head.rotation.x -= 0.281 * lift * (1 - settle)
  })
  d.fit((t) => {
    const f = Math.max(0, Math.min(1, (t - cue.release) / (cue.catch - cue.release)))
    hand.getWorldPosition(shoe.position)
    shoe.position.lerp(d.hand(hero, 1, fist), f)
    shoe.position.y += 4 * f * (1 - f) * 1.194
    shoe.rotation.set(0.13, -turn - 0.171, 2 * Math.PI * f)
    grip.set(0, 0.411, -0.149).multiplyScalar(shoe.scale.x).applyQuaternion(shoe.quaternion)
    shoe.position.sub(grip)
  })
}

// The count is six passengers. The captain travels in addition to the six
// prisoners. In the other launch the baker herself is sixth, as at the bridge.
export function leaving(d: Company, families = false) {
  d.set('night', 11.71, 0, 1.238, 0, 0.413)
  pier(d, -3.676)
  const hero = d.queen('hero', -2.609, 0.067, 0.652, 'point', 2, 0.925, 0.267)
  const ship = d.ship('hero', 1.755, 0, 0, 1, true, true)
  const shape = ferry(ship)
  // Use the court's actual transport. As on the funeral barge, orient
  // both families of hulls along the keel and give the deck a clear bed.
  const length = cue.reach / shape.length,
    width = cue.width / shape.width
  const yaw = shape.across ? 0 : turn
  ship.rotation.y = yaw
  ship.scale.set(shape.across ? length : width, cue.top / shape.top, shape.across ? width : length)
  const floor = planks(d, cue.boards, 'lastBoat')
  const unturn = new Quaternion().setFromAxisAngle(up, -yaw)
  d.during((t) => {
    const drift = ease(t, 0, 3.951)
    ship.position.x = tween(1.755, 3.239, drift)
    ship.position.z = -0.688 * drift
    floor.position.copy(ship.position)
    floor.quaternion.copy(ship.quaternion).multiply(unturn)
    d.look(tween(11.71, 12.153, drift), tween(0.055, 0.869, drift), 1.481, -0.061, 0.427, -0.077)
  })
  function stand(person: Object3D, x: number, z: number, bearing: number) {
    d.during(() => {
      floor.localToWorld(person.position.set(x, cue.boards.height, z))
      person.quaternion.copy(floor.quaternion)
      person.rotateY(bearing)
    })
  }
  const people = families
    ? (['fisher', 'weaver', 'porter', 'carpenter', 'child', 'baker'] as const)
    : (['weaver', 'porter', 'fisher', 'carpenter', 'weaver', 'porter'] as const)
  for (const [i, role] of people.entries()) {
    const close = i >= 3
    const x = close ? 1.171 - (i - 3) * 1.491 : -1.35 + i * (families ? 1.444 : 1.043)
    const person = d.folk(
      role,
      0,
      0,
      0,
      role === 'baker' ? 'offer' : i === 1 || i === 3 ? 'wave' : 'idle',
      1.043,
      0,
      'hero',
    )
    stand(person, x, close ? 0.382 : -0.374, role === 'baker' ? -1.078 : -0.319)
    if (role === 'baker') luck(d, person, hero)
  }
  if (!families) {
    const officer = captain(d, 0, 0, 0, 1.172)
    stand(officer.root, 1.867, -0.348, -0.591)
  }
}

export function rhythm(d: Company) {
  d.set('deck', 5.331, 0, 1.511, -2.163, 0.158)
  const baker = d.folk('baker', 0.186, -2.595, -0.117, 'offer', 1.586, 0, 'hero')
  const hand = d.performer(baker).rightHand
  const liftShoe = reachWith(hand)
  const shoe = d.prop('shoe', 0, 0, 0.946)
  const contact = new Vector3()
  const rail = detail(
    d,
    'quayRail',
    (g) => {
      g.box([0, -0.077, 0], [4.319, 0.154, 0.254], p.teak)
      g.box([0, -0.015, 0], [4.341, 0.03, 0.264], p.bread)
      for (const side of sides) {
        const x = side * 1.476
        g.rod([x, -1.34, 0], [x, 0.067, 0], 0.089, p.oak)
        for (const y of [-0.173, 0.019]) g.rod([x, y, 0], [x, y + 0.043, 0], 0.107, p.gold)
      }
    },
    0,
    -1.981,
  )
  const shoulder = hand.parent!.parent!
  const rest = new Vector3()
  rail.position.y = 0.795
  d.during((t) => {
    const distance = Math.min(...cue.taps.map((time) => Math.abs(t - time)))
    const lift = ease(distance, 0, 0.199)
    // Solve the two arm lengths to the shoe's collar. The railing stays
    // fixed through the backswing, the downstroke and a single still.
    shoulder.getWorldPosition(rest)
    rest.y = rail.position.y + 0.411 * shoe.scale.y + 0.232 * lift
    rest.z = rail.position.z - 0.149 * shoe.scale.z
    liftShoe(rest)
  })
  d.fit(() => {
    hand.getWorldPosition(contact)
    shoe.position.copy(contact)
    shoe.position.y -= 0.411 * shoe.scale.y
    shoe.position.z += 0.149 * shoe.scale.z
  })
}
