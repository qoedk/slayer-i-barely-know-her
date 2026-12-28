import { expect, test } from 'vitest'
import { Group, Mesh, Vector3 } from 'three'
import { factionSlug } from '../src/data/dynasty'
import { courtFor } from '../src/i18n/registry'
import { makeVillager } from '../src/render/villagers'
import { model } from '../src/render/war'
import { formation } from '../src/render/folk/formation'

const art = courtFor(factionSlug('axiom')!).art

test('Axiom tools and loads still use the same wrist anchors on the machine chassis', () => {
  for (const role of ['porter', 'baker', 'weaver', 'carpenter', 'fisher'] as const) {
    const machine = makeVillager(role, 7, true, art.villagers, false, art.architecture)
    const standard = makeVillager(role, 7, true, art.villagers)
    const chassis: Mesh[] = []
    machine.root.traverseVisible((p) => {
      if (p instanceof Mesh && p.geometry.userData.craft) chassis.push(p)
    })
    expect(chassis.length).toBeGreaterThanOrEqual(8)
    for (const action of ['walk', 'carry', 'fish', 'idle'] as const) {
      const samples = [standard, machine].map((actor) => {
        actor.animate(0.71, action, 0.79, action === 'carry' ? 'ore' : undefined)
        return [actor.leftHand, actor.rightHand].map((hand) => hand.getWorldPosition(new Vector3()).toArray())
      })
      expect(samples[1]).toEqual(samples[0])
    }
  }
})

test('Axiom formation swaps retain the animated joints at both detail levels', () => {
  const world = new Group()
  const actor = model('guard', false, 2, art).rig
  const group = formation(world, actor.root)
  actor.pose(0.4, 'walk', 2)
  group.pose(new Vector3())
  group.finish()
  group.swap(() => model('guard', false, 2, art, 0, true).rig.root)
  actor.pose(0.64, 'work', 2)
  group.pose(new Vector3(1, 0, 1))
  group.finish()
  expect(world.children.length).toBeGreaterThan(1)
})

test('Each Knock Knock ram has an independent sliding head and a fixed chassis', () => {
  const home = model('ram', false, 1, art).gear
  const rival = model('ram', true, 1, art).gear
  const piston = home.getObjectByName('ram-piston')!
  const other = rival.getObjectByName('ram-piston')!
  expect(piston).toBeInstanceOf(Mesh)
  expect(other).toBeInstanceOf(Mesh)
  const frame = home.children.find((child) => child !== piston)!
  const start = frame.position.clone()
  piston.position.z += 0.3
  expect(other.position.z).toBe(0)
  expect(frame.position).toEqual(start)
})
