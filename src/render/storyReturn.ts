import { CanvasTexture, Mesh, MeshStandardMaterial, Vector3, type Object3D } from 'three'
import { lastBoat as cue } from '../data/storyFilm'
import { type Company, ease, tween } from './storyStage'
import { detail, flash, pier, sides, splash } from './storyBusiness'
import { waitingPassengers } from './storyRescue'
import { planks } from './storyThrone'
import { enamel as p } from './storyProps'

// The same rectangle is stitched into the original national sail in both
// outings. Paint only the story ship's own canvas, once per cached rig. This
// makes the patch bend, turn and rock with the same cloth on both sides.
const sewn = new WeakSet<CanvasTexture>()
const centre = { u: 0.574, v: 0.263 }
function mend(ship: Object3D) {
  const sail = ship.getObjectByName('royal-ensign')
  if (!(sail instanceof Mesh) || !(sail.material instanceof MeshStandardMaterial)) return
  const map = sail.material.map
  if (!(map instanceof CanvasTexture) || !(map.image instanceof HTMLCanvasElement)) return
  if (!sewn.has(map)) {
    const paper = map.image
    const c = paper.getContext('2d')!
    c.save()
    c.translate(centre.u * paper.width, (1 - centre.v) * paper.height)
    c.rotate(0.103)
    const w = 0.132 * paper.width,
      h = 0.158 * paper.height
    c.fillStyle = '#fff1cb'
    c.fillRect(-w, -h, w * 2, h * 2)
    c.lineWidth = 5
    c.strokeStyle = '#512d33'
    c.strokeRect(-w, -h, w * 2, h * 2)
    c.fillStyle = '#2c476c'
    for (const sign of sides) {
      for (let i = -3; i <= 3; i++) c.fillRect(sign * w - 13, (i * h) / 3.8, 26, 8)
      for (let i = -4; i <= 4; i++) c.fillRect((i * w) / 4.7, sign * h - 13, 8, 26)
    }
    c.restore()
    map.needsUpdate = true
    sewn.add(map)
  }
  return sail
}

// Attach each tear to a real vertex in the patched panel. The shipyard
// folds and the sail's angle are already in the geometry.
function stitch(sail: Mesh, index: number) {
  const uv = sail.geometry.getAttribute('uv')
  const u = centre.u + (index - 1.5) * 0.055
  const v = centre.v + (index % 2 ? 0.055 : -0.059)
  let distance = Infinity,
    at = 0
  for (let i = 0; i < uv.count; i++) {
    const gap = (uv.getX(i) - u) ** 2 + (uv.getY(i) - v) ** 2
    if (gap < distance) {
      distance = gap
      at = i
    }
  }
  return at
}

function flagship(d: Company, close: boolean) {
  const scale = close ? 1.017 : 0.716
  const ship = d.ship(
    'friend',
    close ? 0 : 2.127,
    close ? 0 : -1.139,
    close ? 0 : Math.PI,
    scale,
    false,
    false,
    'rescue',
  )
  const sail = mend(ship)
  // The actual bow points along -X. Keeping the lookout forward of the
  // yard lets the queen see the pier even with the square sail set.
  const deck = planks(d, cue.bow, 'lookout')
  deck.scale.copy(ship.scale)
  const friend = d.queen('friend', 0, 0, 0, close ? 'flinch' : 'point', 2, 0.837 * scale)
  function stand(heading = 0.263) {
    deck.position.copy(ship.position)
    deck.quaternion.copy(ship.quaternion)
    ship.localToWorld(friend.root.position.set(-3.023, cue.bow.height, 0.066))
    friend.root.quaternion.copy(ship.quaternion)
    friend.root.rotateY(heading - ship.rotation.y)
  }
  if (close) d.during(() => stand())
  return { ship, sail, friend, stand }
}

// Match the direction of the turn, position on deck and interval between
// impacts. The second time the quay holds just one woman.
export function about(d: Company, returning = false, still = false) {
  d.set(returning ? 'night' : 'river', 12.967, 0.144, 1.975, 0, 0.244)
  pier(d, -3.691)
  if (returning) d.queen('hero', -2.502, 0.37, 1.152, 'hesitate', 2, 0.848, 0.265)
  else {
    waitingPassengers(d)
    const rival = d.ship('rival', 5.493, -4.113, 0.091, 0.485)
    d.move(rival, [7.813, 0.146, -4.133], 0.726, 3.669)
  }
  const { ship, friend, stand } = flagship(d, false)
  d.during((t) => {
    const q = still ? 0 : ease(t, 0.401, 2.875)
    ship.rotation.y = Math.PI * (1 - q)
    ship.position.z = -1.139 + 1.563 * q
    ship.position.x = 2.127 + 0.638 * Math.sin(q * Math.PI) - 0.473 * q
    const look = still ? ease(t, 0.51, 1.867) : 1
    stand(tween(1.142, -0.952, look))
    friend.pose.head.rotation.y -= 0.263 * look
  })
  if (!still) for (const z of [-1.732, -0.671, 0.215]) splash(d, 3.361, z, 1.766 + z * 0.599, 6)
}

function comeAboard(d: Company, ship: Object3D) {
  const { stepOn, stepOff } = cue
  const hero = d.queen('hero', 0, 0, 1.12, (t) => (t > stepOn && t < stepOff ? 'march' : 'listen'), 2, 0.691)
  // The quay stays on the left of the picture. The last few
  // boards rest on a platform lashed to the near gunwale, clear of the sail.
  pier(d, -8.294, 2.179)
  const start = new Vector3(-6.257, 0.27, 2.379),
    end = new Vector3()
  const across = new Vector3(1, 0, 0)
  const ledge = detail(
    d,
    'lastStep',
    (g) => {
      for (let i = 0; i < 8; i++)
        g.box([-2.317 + 0.193 * i, 1.254, 0.948], [0.184, 0.084, 1.63], i % 2 ? p.teak : p.bread)
      for (const x of [-2.167, -1.147]) {
        g.rod([x, 0.59, 0.362], [x, 1.197, 1.594], 0.083, p.oak)
        g.box([x, 1.158, 0.91], [0.113, 0.133, 1.625], p.bronze)
      }
    },
    0,
  )
  ledge.scale.copy(ship.scale)
  const ramp = detail(
    d,
    'lastBoard',
    (g) => {
      for (let i = 0; i < 13; i++) {
        const along = (i + 0.5) / 13
        g.box([along, -0.034, 0], [0.074, 0.068, 0.994], i % 2 ? p.teak : p.bread)
      }
      for (const s of sides) g.box([0.5, -0.063, s * 0.49], [1, 0.176, 0.065], p.bronze)
    },
    0,
  )
  ramp.position.copy(start)
  const step = new Vector3()
  d.during((t) => {
    ledge.position.copy(ship.position)
    ledge.quaternion.copy(ship.quaternion)
    ship.localToWorld(end.set(-1.631, 1.296, 1.218))
    step.subVectors(end, start)
    ramp.scale.x = step.length()
    ramp.quaternion.setFromUnitVectors(across, step.normalize())
    hero.root.position.copy(start).lerp(end, ease(t, stepOn, stepOff))
    hero.root.rotation.y = tween(1.818, -1.368, ease(t, stepOff - 0.224, stepOff + 0.334))
  })
}
export function shotThrough(d: Company, again = false) {
  d.set(again ? 'night' : 'river')
  d.during((t) => {
    const away = ease(t, 0.826, cue.stepOn)
    d.look(tween(9.802, 12.822, away), tween(-0.141, -1.241, away), tween(3.553, 2.723, away), 0.772, 0.089)
  })
  const { ship, sail } = flagship(d, true)
  if (again) comeAboard(d, ship)
  if (!sail) return
  for (let i = 0; i < 4; i++) {
    const t = cue.volley + cue.gap * i
    const vertex = stitch(sail, i)
    const hole = detail(
      d,
      'rip',
      (g) => {
        g.rock([0, 0, 0], [0.087, 0.136, 0.043], p.plum)
        g.rod([0.018, -0.015, 0.012], [0.057, -0.178, 0.054], 0.035, p.chalk, 0.008)
      },
      0,
    )
    const bolt = detail(
      d,
      'bolt',
      (g) => {
        g.rod([-1, 0.46, 0], [0, 0, 0], 0.022, p.teak)
        g.rod([-0.149, 0.068, 0], [0, 0, 0], 0.076, p.iron, 0.006)
        g.rock([-0.904, 0.416, 0], [0.14, 0.083, 0.01], p.ruby)
      },
      0,
    )
    const spark = flash(d, [0, 0, 0], 0.924, p.light, t, 0.327)
    const hit = new Vector3()
    d.fit((s) => {
      sail.getVertexPosition(vertex, hit)
      sail.localToWorld(hit)
      hole.position.copy(hit)
      hole.position.z += 0.018
      hole.visible = s >= t
      spark.position.copy(hit).z += 0.089
      bolt.position.copy(hit).addScaledVector(flight, s - t)
      bolt.visible = Math.abs(s - t) < 0.297
    })
  }
}
const flight = new Vector3(18.731, -8.617, -3.707)
