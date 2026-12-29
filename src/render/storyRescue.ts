import { Vector3 } from 'three'
import { boardingSpot, embarking as cue, passengerDeck, shoeDrop, shoeSplash } from '../data/storyFilm'
import { courtFor } from '../i18n/registry'
import { type Company, ease, tween } from './storyStage'
import { planks } from './storyThrone'
import { detail, pier, splash, turn } from './storyBusiness'
import { enamel as p } from './storyProps'

const six = ['fisher', 'weaver', 'porter', 'carpenter', 'child', 'baker'] as const
export function waitingPassengers(d: Company) {
  // Stagger the ranks so the front three cannot hide the back three.
  for (const [i, role] of six.entries()) {
    const x = -1.81 - (i % 3) * 1.382 - (i < 3 ? 0 : 0.691)
    d.folk(role, x, i < 3 ? -0.81 : 0.756, 1.12, 'wave', 1.112, cue.foot.y, 'hero')
  }
}

export function gangway(d: Company) {
  return detail(
    d,
    'gangway',
    (g) => {
      const boards = 13
      for (let i = 0; i < boards; i++) {
        const z = -(i + 0.5) / boards
        g.box([0, -0.032, z], [cue.gangway, 0.064, 0.963 / boards], i % 2 ? p.teak : p.oak)
        g.box([0, 0.009, z], [cue.gangway * 0.91, 0.018, 0.012], p.bread)
      }
      for (const side of [-1, 1]) {
        const x = side * cue.gangway * 0.46
        g.box([x, -0.098, -0.5], [0.073, 0.089, 1], p.teak)
        for (const z of [-0.045, -0.941]) g.box([x, 0.142, z], [0.066, 0.304, 0.019], p.gold)
        g.box([x, 0.28, -0.5], [0.046, 0.043, 0.9], p.bread)
      }
    },
    0,
  )
}

export function boarding(d: Company) {
  const bed = passengerDeck(courtFor(d.cast.friend).art.ships)
  const foot = new Vector3(cue.foot.x, cue.foot.y, cue.foot.z)
  const top = new Vector3()
  const step = new Vector3()
  const along = new Vector3(0, 0, -1)
  const tall = bed.height - 1.55
  d.set('river', 12)
  pier(d, -2.681, 4)
  const ship = d.ship(
    'friend',
    cue.mooring.x - bed.centre * cue.scale,
    cue.mooring.z,
    0,
    cue.scale,
    false,
    true,
  )
  const floor = planks(d, bed, 'passengerDeck')
  floor.scale.copy(ship.scale)
  const ramp = gangway(d)
  ramp.position.copy(foot)
  d.fit((t) => {
    ship.localToWorld(top.set(bed.centre, bed.height, cue.rail))
    floor.position.copy(ship.position)
    floor.quaternion.copy(ship.quaternion)
    step.subVectors(top, foot)
    ramp.scale.z = step.length()
    ramp.quaternion.setFromUnitVectors(along, step.normalize())
    // Hold the entire crossing from the waiting baker to the waterline.
    // Only close in on the passengers after the shoe has hit the river.
    const rise = ease(t, 0.91, 3.86)
    const close = ease(t, shoeSplash + 0.12, shoeSplash + 1.82)
    d.look(
      tween(12.987 + tall * 2.483, 8.243, close),
      tween(-0.251, 0.491, rise),
      tween(tween(1.612 - tall * 0.123, 1.587, rise) + tall * 0.716, 2.391 + tall * cue.scale, close),
      tween(tween(0.276, -0.741, rise), -1.579, close),
      tween(0.463, 0.803, rise),
      tween(0.32, 0.454, rise),
    )
  })
  for (const [i, role] of six.entries()) {
    const start = cue.head + i * cue.gap,
      arrive = start + cue.cross,
      end = arrive + cue.settle
    const slot = boardingSpot(bed, i)
    const landing = new Vector3()
    const root = d.folk(
      role,
      0,
      0,
      turn,
      (t) => (t < end ? 'walk' : i === 0 || i === 3 ? 'wave' : 'idle'),
      Math.min(0.929, bed.spacing * 1.332),
      0,
      'hero',
    )
    d.fit((t) => {
      const stepOn = ease(t, start - 0.103, start + 0.117)
      const cross = Math.min(1, Math.max(0, (t - start) / cue.cross))
      const aside = ease(t, arrive, end)
      const face = ease(t, end - 0.063, end + 0.296)
      const bearing = Math.atan2(top.x - foot.x, top.z - foot.z)
      const toward = slot.x < bed.centre ? 4.12 : slot.x > bed.centre ? 2.179 : Math.PI
      const yaw = tween(tween(turn, bearing, stepOn), toward, ease(t, arrive - 0.06, arrive + 0.103))
      ship.localToWorld(landing.set(slot.x, bed.height, slot.z))
      root.position.lerpVectors(foot, top, cross).lerp(landing, aside)
      if (t < start) root.position.x += (t - start) * cue.stride
      root.quaternion.identity().slerp(ship.quaternion, aside)
      root.rotateY(tween(yaw, slot.x < bed.centre ? 2 * Math.PI + 0.35 : 0.238, face))
    })
  }
  const shoe = d.prop('shoe', 0, 0, 0.793)
  const edge = new Vector3()
  d.fit((time) => {
    const fall = Math.min(1, Math.max(0, (time - shoeDrop) / cue.fall))
    shoe.visible = time >= shoeDrop && fall < 1
    edge.lerpVectors(foot, top, cue.shoe)
    shoe.position.set(
      tween(edge.x - 0.22, cue.water.x, fall),
      tween(edge.y + 0.075, -0.167, fall) + (edge.y + 2.193) * fall * (1 - fall),
      tween(edge.z, cue.water.z, fall),
    )
    shoe.rotation.set(fall * 5.73, fall * 2.7 + 0.26, fall * 2.22)
  })
  splash(d, cue.water.x, cue.water.z, shoeSplash - 0.074)
}
