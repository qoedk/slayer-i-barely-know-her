import { PointLight, Vector3 } from 'three'
import { cargoDeck } from '../data/storyFilm'
import { courtFor } from '../i18n/registry'
import { railHeight, railWidth } from './ship/hull'
import { type Company, ease, tween } from './storyStage'
import { detail, fire, flash, pier, sides } from './storyBusiness'
import { enamel as p, loop } from './storyProps'

// Lash a temporary load bed to the existing rowing benches. The crew
// unloads it with the throne. No hull, sail or national fitting changes.
export function planks(
  d: Company,
  deck: Pick<ReturnType<typeof cargoDeck>, 'fore' | 'aft' | 'height'>,
  key = 'cargoDeck',
) {
  const { fore, aft, height } = deck
  const width = (aft - fore) / 8
  return detail(
    d,
    key,
    (g) => {
      for (let i = 0; i < 8; i++) {
        const x = fore + (i + 0.5) * width
        g.box([x, height - 0.041, 0], [width - 0.012, 0.082, 1.224], i % 2 ? p.teak : p.oak)
      }
      for (const z of [-0.473, 0.473]) {
        g.box([(fore + aft) / 2, height - 0.135, z], [aft - fore, 0.109, 0.112], p.bronze)
        if (key === 'lookout') {
          // The bow narrows beyond the last rowing bench. Brace each end
          // against the flared rail, below the lookout’s platform.
          for (const x of [fore + 0.293, aft - 0.247]) {
            const foot = Math.sign(z) * railWidth(x) * 0.643
            g.rod([x, railHeight(x) - 0.067, foot], [x, height - 0.121, z], 0.079, p.teak)
          }
          continue
        }
        for (const x of [-1.23, -0.62, 0.62, 1.23]) {
          if (x < fore || x > aft) continue
          g.box([x, (height + 0.454) / 2, z], [0.179, height - 0.81, 0.17], p.teak)
        }
      }
    },
    0,
  )
}

// The same empty chair seen at the invitation is lifted off the quay.
// Once the sling lands, the chair rolls with the ship.
export function throneLoaded(d: Company) {
  d.set('night', 14.163, 0, 2.391, 0, 0.21)
  const ship = d.ship('friend', -1.353, 0, 0.043, 1.218, false, true)
  const deck = cargoDeck(courtFor(d.cast.friend).art.ships)
  const bed = planks(d, deck)
  bed.scale.copy(ship.scale)
  const queen = d.queen('friend', 0, 0, 0.21, 'show', 2, 0.849)
  pier(d, 5.981, 0.467)
  d.folk('porter', 6.079, 0.267, -1.093, 'wave', 1.497, 0.266, 'friend')
  const chair = d.prop('throne', 4.782, 0.527, 1.083)
  const sling = detail(
    d,
    'chairSling',
    (g) => {
      for (const i of sides) {
        g.box([0, -0.024, i * 0.552], [1.672, 0.099, 0.134], p.oak)
        for (const j of sides) g.rod([i * 0.778, 0, j * 0.548], [i * 0.778, 2.389, 0], 0.031, p.bread)
        g.rod([i * 0.778, 2.389, 0], [0, 2.98, 0], 0.032, p.bread)
      }
      g.box([0, 2.391, 0], [1.691, 0.119, 0.137], p.teak)
      loop(g, [0, 3.018, 0], 0.132, 0.041, p.gold)
      g.rod([0, 3.115, 0], [0, 8, 0], 0.044, p.bread)
    },
    0,
    0,
    chair.scale.x,
  )
  const landing = new Vector3()
  d.fit((t) => {
    const lift = ease(t, 0.149, 1.353)
    const cross = ease(t, 1.203, 2.794)
    const lower = ease(t, 2.794, 3.843)
    bed.position.copy(ship.position)
    bed.quaternion.copy(ship.quaternion)
    ship.localToWorld(queen.root.position.set(deck.queen, deck.bridge ?? deck.height, 0))
    queen.root.quaternion.copy(ship.quaternion)
    queen.root.rotateY(0.167)
    // The feet of the sling take the weight, clear of the stern roof.
    ship.localToWorld(landing.set(deck.chair, deck.height + (0.0735 * chair.scale.y) / ship.scale.y, 0))
    chair.position.set(
      tween(4.782, landing.x, cross),
      tween(0.346 + lift * 3.293, landing.y, lower),
      tween(0.527, landing.z, cross),
    )
    chair.rotation.set(ship.rotation.x * lower, ship.rotation.y * cross, ship.rotation.z * lower)
    sling.position.copy(chair.position)
    sling.quaternion.copy(chair.quaternion)
    d.look(tween(14.163, 12.211, lower), -lower, tween(2.391 + lift * 1.098, 2.468, lower), 0, 0.21)
  })
}

function furnace(d: Company) {
  detail(
    d,
    'throneFurnace',
    (g) => {
      g.box([0, 1.182, 0], [2.41, 2.364, 1.224], p.iron)
      g.box([0, 1.585, 0.626], [1.834, 1.319, 0.062], p.bark)
      g.box([0, 1.5, 0.692], [1.558, 1.118, 0.053], p.ruby)
      for (const side of sides) {
        g.box([side * 1.094, 1.193, 0.647], [0.202, 2.405, 0.248], p.bronze)
        g.rod([side * 0.712, 2.211, 0], [side * 0.712, 3.377, 0], 0.303, p.iron, 0.23)
        g.rod([side * 0.712, 3.187, 0], [side * 0.712, 3.327, 0], 0.298, p.gold)
      }
      for (const y of [0.86, 2.327]) g.box([0, y, 0.91], [2.522, 0.134, 0.387], p.bronze)
      for (let i = -3; i <= 3; i++) g.rod([i * 0.269, 0.892, 1.174], [i * 0.269, 2.314, 1.174], 0.044, p.iron)
    },
    -0.32,
    -1.938,
  )
  const flame = fire(d, -0.32, -1.05, 0.984, 0.928)
  const lamp = d.place(new PointLight(p.flame, 1, 6), -0.32, -0.562, 1, 0, 1.751)
  return (power: number) => {
    flame.scale.y *= 0.38 + 0.62 * power
    lamp.intensity = 0.9 + 12 * power
  }
}

// One hand actually turns the crank. Use the elbow as the axis so the
// handle stays in the grip through each turn, even in a paused frame.
export function stagehands(d: Company) {
  d.set('deck', 10.891, 0, 1.519, 0, 0.145)
  const heat = furnace(d)
  const power = (t: number) => ease(t, 0.427, 3.691)
  for (let i = 0; i < 5; i++) {
    const x = -0.32 + (i - 2) * 1.436
    const z = 0.383 + Math.abs(i - 2) * 0.333
    const hand = d.folk('porter', x, z, -0.079 * x, 'idle', 1.368)
    const shield = d.prop('shield', x, z + 0.409, 1.233, -0.118 * x, 0.042)
    const highlight = flash(d, [x, 0.938, z + 0.773], 1.815, p.light, 0.879 + i * 0.49, 1.096)
    d.during((t) => {
      const polish = ease(t, 0.326 + i * 0.49, 1.716 + i * 0.49)
      hand.rotation.y = -0.079 * x - (1 - polish) * 0.498
      shield.rotation.y = -0.118 * x - (1 - polish) * 0.937
      shield.rotation.x = -0.218 * polish
      highlight.position.x = x + (polish - 0.76) * 1.39
    })
  }
  const operator = d.folk('carpenter', 4.099, 0.497, -0.584, 'idle', 1.682)
  const wrist = d.performer(operator).rightHand
  const elbow = wrist.parent!
  const wheel = detail(
    d,
    'sunWheel',
    (g) => {
      loop(g, [0, 0, 0], 0.541, 0.055, p.bronze)
      loop(g, [0, 0, 0.061], 0.441, 0.033, p.gold)
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5
        const x = Math.sin(a),
          y = Math.cos(a)
        g.rod([0, 0, 0], [x * 0.53, y * 0.53, 0], 0.038, p.oak)
        g.rod([x * 0.521, y * 0.521, 0], [x * 0.754, y * 0.754, 0], 0.096, p.gold, 0.012, 5)
      }
      g.rod([0, 0, -0.304], [0, 0, 0.094], 0.115, p.bronze)
      g.ball([0, 0, 0.118], [0.166, 0.166, 0.094], p.light)
      g.rod([0, -0.332, -0.316], [0, -0.332, 0.142], 0.047, p.teak)
      g.ball([0, -0.332, 0.146], [0.126, 0.126, 0.091], p.ruby)
    },
    0,
  )
  const mount = detail(
    d,
    'crankStand',
    (g) => {
      g.box([0, -0.49, 0], [0.229, 1.129, 0.158], p.iron)
      g.box([0, -1.047, 0], [0.74, 0.146, 0.61], p.bronze)
    },
    0,
  )
  d.during((t) => {
    const raised = power(t)
    const angle = raised * 3 * Math.PI + 0.309
    elbow.parent!.rotation.set(-1.249, 0, -0.386)
    elbow.parent!.getWorldQuaternion(elbow.quaternion).invert()
    elbow.rotateZ(angle)
    elbow.getWorldPosition(wheel.position)
    wheel.position.z += 0.248
    wheel.rotation.z = angle
    mount.position.set(wheel.position.x, 1.114, wheel.position.z - 0.183)
    heat(raised)
    d.look(tween(10.891, 9.672, raised), -0.202 * (1 - raised), 1.519, 0, 0.145)
  })
}
