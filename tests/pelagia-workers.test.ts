import { expect, test, vi } from 'vitest'
import { Group, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Sprite, Vector3 } from 'three'
import { factionSlug } from '../src/data/dynasty'
import { courtFor } from '../src/i18n/registry'
import * as craft from '../src/render/craft'
import { makeVillager, type VillagerRole } from '../src/render/villagers'
import { realms } from '../src/render/realms'
import { start } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'

const pelagia = factionSlug('pelagia')!
const art = courtFor(pelagia).art
const roles = ['fisher', 'porter', 'baker', 'weaver', 'carpenter', 'child'] as const
const bell = 'pelagia-bell'
function resident(role: VillagerRole) {
  return makeVillager(role, 7, role !== 'child', art.villagers, false, art.architecture)
}

test('Pelagia residents have pulsing bells, distinct crests and no extra render passes', () => {
  const crests = new Set<string>()
  for (const role of roles) {
    const actor = resident(role)
    const dome = actor.root.getObjectByName(bell)!
    const initial = dome.scale.clone()
    actor.animate(0.7, 'idle')
    expect(dome.scale.equals(initial)).toBe(false)
    expect(dome.scale.x).toBe(dome.scale.z)
    const mesh = dome.children[0] as Mesh
    mesh.geometry.computeBoundingBox()
    crests.add(mesh.geometry.boundingBox!.getSize(new Vector3()).toArray().join())
    // Soldiers also use Pelagia fabric. Their uniform must remain independent.
    const uniform = makeVillager(role, 7, false, art.villagers)
    expect(uniform.root.getObjectByName(bell)).toBeUndefined()
    function cost(root: Group) {
      let calls = 0,
        triangles = 0
      root.traverseVisible((p) => {
        if (!(p instanceof Mesh)) return
        calls++
        triangles += (p.geometry.index?.count ?? p.geometry.getAttribute('position').count) / 3
      })
      return { calls, triangles }
    }
    const original = cost(uniform.root)
    const updated = cost(actor.root)
    expect(updated.calls).toBeLessThanOrEqual(original.calls)
    expect(updated.triangles).toBeLessThanOrEqual(original.triangles)
  }
  expect(crests.size).toBe(roles.length)
})

test('Fishing lines, loads and work impacts keep their attachment points and timing', () => {
  const actor = resident('fisher')
  const original = makeVillager('fisher', 7, true, art.villagers)
  function anchors(rig: typeof actor) {
    return [rig.leftHand, rig.rightHand].map((hand) => hand.getWorldPosition(new Vector3()).toArray())
  }
  for (const load of ['grain', 'timber', 'ore'] as const) {
    for (const rig of [original, actor]) rig.animate(1.2, 'carry', 0, load)
    expect(anchors(actor)).toEqual(anchors(original))
  }
  for (const phase of [0, 0.79, 0.93, 1]) {
    for (const rig of [original, actor]) rig.animate(0.56, 'fish', phase)
    expect(anchors(actor)).toEqual(anchors(original))
  }
  for (const task of [undefined, 'grain', 'timber', 'ore'] as const) {
    let contacts = 0
    for (let frame = 0; frame < 60; frame++) {
      const strike = (rig: typeof actor) => rig.animate(frame / 30, 'work', 0, undefined, true, false, task)
      const impact = strike(actor)
      expect(impact).toBe(strike(original))
      if (impact) contacts++
    }
    expect(contacts).toBeGreaterThan(0)
  }
})

test('A raised hammer, hoe, axe and pick swing clear of the bell', () => {
  const rig = resident('carpenter')
  const dome = rig.root.getObjectByName(bell)!
  const local = new Matrix4(),
    point = new Vector3()
  for (const pose of ['hammer', 'grain', 'timber', 'ore', 'wave', 'celebrate'] as const) {
    const action = pose === 'wave' || pose === 'celebrate' ? pose : 'work'
    const task = pose === 'ore' || pose === 'grain' || pose === 'timber' ? pose : undefined
    let toolVisible = false
    let closest = Infinity
    for (let frame = 0; frame < 60; frame++) {
      rig.animate(frame / 30, action, 0, undefined, true, false, task)
      rig.root.updateMatrixWorld(true)
      rig.leftHand.traverseVisible((part) => {
        if (!(part instanceof Mesh)) return
        toolVisible = true
        const positions = part.geometry.getAttribute('position')
        local.copy(dome.matrixWorld).invert().multiply(part.matrixWorld)
        for (let i = 0; i < positions.count; i++) {
          point.fromBufferAttribute(positions, i).applyMatrix4(local)
          // Measure in centimetres against the solid core, excluding the scalloped fringe.
          if (point.y >= -9 && point.y <= 20) closest = Math.min(closest, Math.hypot(point.x, point.z / 0.93))
        }
      })
    }
    expect(toolVisible).toBe(true)
    expect(closest).toBeGreaterThan(31)
  }
})

test('The visible outpost crew follows the owner on capture and recapture', () => {
  const faction = factionSlug('vikings')!
  const state = start({ ...standard, faction, rival: pelagia, mode: 1 })
  const post = state.realm.towns[0]!
  post.outpost = true
  post.hands[0]!.load = 1
  post.building = { worker: 1, index: 0, left: 30 }
  const root = new Group()
  vi.spyOn(craft, 'glow').mockImplementation(() => new Sprite())
  vi.spyOn(craft, 'shadow').mockImplementation(() => new Mesh(new PlaneGeometry(), new MeshBasicMaterial()))
  try {
    const draw = realms(root, courtFor(faction).art, art)
    for (const ally of [false, true, false]) {
      post.ally = ally
      draw(state, 1)
      let count = 0, hammers = 0
      root.traverseVisible((o) => {
        if (o.name === bell) count++
        if (o.name === 'pelagia-hammer') hammers++
      })
      expect(count).toBe(ally ? 0 : post.hands.length)
      expect(hammers).toBe(ally ? 0 : 1)
    }
  } finally {
    vi.restoreAllMocks()
  }
})
