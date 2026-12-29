import * as T from 'three'
import { choreography as cue } from '../data/stories'
import { settings as cfg } from '../data/harbour'
import { district } from '../data/storyMaps'
import { markers } from '../data/storyScenery'
import type { State } from '../sim/harbour'
import type { Battle } from '../sim/storyBattle'
import { alongside } from '../sim/storyBarge'
import { crew } from '../sim/storyEvents'
import { courtFor } from '../i18n/registry'
import { Batch } from './craft'
import { makeHull } from './realms'
import { deckOf } from './storyDeck'
import { lockBridge } from './storyLandmarks'
import { rope } from './storyNaval'
import { enamel, propModel } from './storyProps'

const { light, gold, teak, bronze, plum, ruby } = enamel
const lock = markers.lock
const sides = [-1, 1]

// Some ferries are built fore-and-aft along local Z. Measure the fittings
// once, before the launch joins the second lane and the angle changes.
function ferry(model: T.Object3D) {
  const box = new T.Box3()
  const v = new T.Vector3()
  model.updateWorldMatrix(true, true)
  const inverse = model.matrixWorld.clone().invert()
  const local = new T.Matrix4()
  model.traverse((part) => {
    if (!(part instanceof T.Mesh)) return
    const points = part.geometry.getAttribute('position')
    local.multiplyMatrices(inverse, part.matrixWorld)
    for (let i = 0; i < points.count; i++)
      box.expandByPoint(v.fromBufferAttribute(points, i).applyMatrix4(local))
  })
  const x = Math.max(box.max.x, -box.min.x),
    z = Math.max(box.max.z, -box.min.z)
  const across = x >= z
  return { across, length: Math.max(x, z), width: Math.min(x, z), top: box.max.y }
}

// The trestle hides the roofs of the smaller craft. Leave the court's
// construction visible at both ends, including from the bank behind it.
function ends(g: Batch, owner: number, y: number) {
  const { id, theme } = courtFor(owner)
  if (id === 'fae' || id === 'pelagia' || id === 'axiom') return
  const { field, accent } = theme
  for (const d of sides) {
    const z = d * 1.748
    for (const i of sides) g.rod([i * 0.386, 0.308, d * 1.162], [i * 0.386, y - 0.18, z], 0.07, bronze)
    if (id === 'fjord') {
      for (const i of [-1, 0, 1]) {
        g.rod([i * 0.377, y - 0.23, z], [i * 0.377, y - 0.23, z + d * 0.135], 0.247, i ? field : accent)
        g.rock([i * 0.377, y - 0.23, z + d * 0.15], [0.107, 0.107, 0.1], gold)
      }
    } else if (id === 'horizon') {
      g.rod([0, y - 0.149, z], [0, y + 0.986, d * 2.351], 0.238, teak, 0.138)
      g.rod([0, y + 0.742, d * 2.206], [0, y + 0.742, d * 2.42], 0.319, gold)
    } else if (id === 'japan' || id === 'china') {
      const tiers = id === 'china' ? 2 : 1
      g.box([0, y - 0.072, z], [0.894, 0.546, 0.694], field)
      for (let j = 0; j < tiers; j++)
        for (const i of sides)
          g.box([i * 0.345, y + 0.208 + 0.297 * j, z], [0.755, 0.136, 0.96], j ? gold : accent, [
            0,
            0,
            i * (tiers === 2 ? 0.31 : -0.38),
          ])
    } else if (id === 'mexicana' || id === 'andes') {
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 0.324
        if (id === 'mexicana')
          g.box([x, y - 0.214, z], [0.302, 0.294, i === 0 || i === 3 ? 1.203 : 0.793], i % 2 ? accent : field)
        else
          g.rod(
            [x, y - 0.275, d * 1.296],
            [x, y + (i === 0 || i === 3 ? 0.682 : 0.194), d * 2.435],
            0.158,
            i % 2 ? gold : teak,
            0.071,
          )
      }
    } else if (id === 'india' || id === 'persia' || id === 'rus') {
      const n = id === 'rus' ? 3 : 1
      for (let j = 0; j < n; j++) {
        const x = (j - (n - 1) / 2) * 0.462,
          a = n === 3 ? 0.272 : 0.553
        g.rod([x, y - 0.235, z], [x, y + 0.038, z], a, field)
        if (id === 'persia') g.rod([x, y + 0.038, z], [x, y + 0.816, z], a + 0.143, accent, 0.047, 5)
        else
          g.ball(
            [x, y + (j === 1 ? 0.337 : 0.03), z],
            [a, a * (n === 1 ? 0.742 : 1.524), a],
            j === 1 ? gold : accent,
          )
      }
    } else if (id === 'france') {
      g.box([0, y - 0.061, z], [1.337, 0.414, 0.78], field)
      for (const i of [-1, 0, 1]) g.box([i * 0.513, y + 0.249, z], [0.294, 0.315, 0.789], accent)
    } else if (id === 'atlantis' || id === 'woodland') {
      for (let j = -2; j <= 2; j++) {
        const leaf = id === 'woodland'
        g.rock(
          [j * 0.248, y + 0.184 - Math.abs(j) * 0.092, z],
          [0.195, leaf ? 0.57 : 0.427, 0.241],
          j % 2 ? accent : field,
          [leaf ? 0.882 * d : -0.317 * d, 0, -0.309 * j],
        )
      }
    } else if (id === 'greece' || id === 'amazons') {
      for (const i of sides) {
        if (id === 'greece') {
          g.box([0.542 * i, y + 0.027, z], [0.246, 0.54, 0.336], gold)
          g.box([0.324 * i, y + 0.433, z], [0.856, 0.227, 0.45], field, [0, 0, -i * 0.364])
        } else
          for (let j = 0; j < 3; j++) {
            g.rod(
              [0.226 * i, y - 0.212, d * (1.244 + j * 0.278)],
              [0.755 * i, y + 0.541 - j * 0.169, d * (1.822 + j * 0.293)],
              0.096,
              j === 1 ? accent : gold,
              0.116,
            )
          }
      }
    } else if (id === 'arctic' || id === 'mali' || id === 'morocco') {
      g.box([0, y - 0.201, z], [1.099, 0.184, 0.74], field)
      for (const i of sides) {
        if (id === 'arctic')
          g.rod([0.422 * i, y - 0.23, d * 1.38], [0.662 * i, y + 0.744, d * 2.48], 0.235, light, 0.036)
        else if (id === 'mali') {
          g.rod([0.335 * i, y - 0.173, z], [0.335 * i, y + 0.678, z], 0.262, teak, 0.186)
          g.rod([0.335 * i, y + 0.628, z], [0.335 * i, y + 0.775, z], 0.273, gold)
        } else
          g.box([0.278 * i, y + 0.119, z], [0.731, 0.422, 0.986], i < 0 ? field : accent, [i * 0.62, 0, 0])
      }
    }
  }
}

// Both narrow lanes must fit under the same bridge. The coffin rests on
// a trestle spanning the particular court's cabin, oars and decorations.
export function funeralBarge(owner: number) {
  const root = new T.Group()
  const hull = makeHull(courtFor(owner).art.ships, cue.raft)
  const hullSize = ferry(hull)
  const width = Math.min(1.95, lock.halfWidth / hullSize.width)
  const length = lock.reach / hullSize.length
  const height = Math.min(1.32, lock.height / hullSize.top)
  hull.rotation.y = hullSize.across ? Math.PI / 2 : 0
  hull.scale.set(hullSize.across ? length : width, height, hullSize.across ? width : length)
  const coffin = propModel('coffin')
  const bier = new Batch(true)
  const deck = hullSize.top * height + 0.134
  ends(bier, owner, deck)
  bier.box([0, deck - 0.085, 0], [1.347, 0.158, 2.553], plum)
  for (const side of sides) {
    bier.box([side * 0.663, deck - 0.024, 0], [0.054, 0.065, 2.527], gold)
    for (const dir of sides) {
      const z = dir * 0.829,
        x = side * 0.454
      bier.rod([x, 0.164, z], [x, deck - 0.061, z], 0.081, teak)
      bier.box([side * 0.675, deck - 0.164, z], [0.06, 0.383, 0.181], ruby)
      bier.box([side * 0.685, deck - 0.344, z], [0.06, 0.097, 0.181], light)
    }
    const flag = propModel('pennon', true)
    flag.position.set(-0.49, deck - 0.137, side * 1.196)
    flag.rotation.y = (Math.PI / 2) * side
    flag.scale.setScalar(0.564)
    root.add(flag)
  }
  coffin.position.y = deck
  root.add(hull, bier.mesh(), coffin)
  return root
}

// Keep the planks under the crossing troops, but let the player see the
// hulls beneath them. Neither the ground hit nor the route changes.
export function towpath(group: T.Group, s: State, b: Battle) {
  const bridges = district.crossings.map((z) => {
    const { span, rail } = lockBridge()
    span.position.set(district.river, cfg.height, z)
    rail.position.copy(span.position)
    group.add(span, rail)
    return { span, rail }
  })
  const gate = new Batch(true)
  const arms = sides.map((side) => {
    const x = side * lock.sill
    gate.rod([x, 0, 0], [x, 1.336, 0], 0.226, teak)
    gate.rod([x, 1.197, 0], [x, 1.457, 0], 0.268, bronze, 0.176)
    gate.rock([x, 1.559, 0], [0.144, 0.23, 0.144], light)
    const g = new Batch(true)
    const tip = -x * 0.99
    g.box([tip / 2, 0, 0], [Math.abs(tip), 0.393, 0.39], ruby)
    for (const sign of sides) g.box([tip / 2, sign * 0.185, 0], [Math.abs(tip), 0.067, 0.425], gold)
    for (const t of [0.15, 0.42, 0.69, 0.96]) g.box([tip * t, 0, 0], [0.128, 0.454, 0.45], light)
    const mesh = g.mesh()
    mesh.position.set(district.river + x, lock.beam, lock.gate)
    group.add(mesh)
    return { mesh, side }
  })
  const piers = gate.mesh()
  piers.position.set(district.river, 0, lock.gate)
  group.add(piers)
  const hawser = rope(group)
  let launch: T.Object3D | undefined, shape: ReturnType<typeof ferry> | undefined
  return () => {
    const p = b.parade[0]!.at
    const v = crew(s, b)
    const model = v && deckOf(v)
    if (v && model) {
      if (launch !== model) {
        launch = model
        shape = ferry(model)
      }
      const next = v.path.find((q) => q.z !== v.z)
      const down = next ? next.z > v.z : v.z >= district.moorings.z
      model.rotation.y = (shape!.across ? -Math.PI / 2 : 0) + (down ? Math.PI : 0)
      model.scale.setScalar(Math.min(model.scale.x, lock.launchWidth / shape!.width))
    }
    hawser(v ?? p, 0.916, p, 1.232, alongside(s, b))
    const open = b.heldSites.includes('riders')
      ? b.phase > 1
        ? 0
        : 1 - Math.min(1, b.elapsed / cfg.tick)
      : 1
    for (const { mesh, side } of arms) mesh.rotation.z = -side * lock.swing * open
    for (const { span, rail } of bridges) {
      const z = span.position.z
      const distance = Math.min(Math.abs(p.z - z), v ? Math.abs(v.z - z) : Infinity)
      const fade = T.MathUtils.smoothstep(
        distance,
        district.halfPaving + lock.clearance,
        district.halfPaving + lock.clearance * 1.5,
      )
      span.material.opacity = T.MathUtils.lerp(lock.bridgeFade, 1, fade)
      rail.material.opacity = T.MathUtils.lerp(lock.railFade, 1, fade)
      for (const part of [span, rail]) {
        const mat = part.material
        if (mat.transparent !== fade < 1) {
          mat.transparent = fade < 1
          mat.depthWrite = part.castShadow = !mat.transparent
          mat.needsUpdate = true
        }
      }
    }
  }
}
