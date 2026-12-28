import { Box3, Mesh, type Group } from 'three'
import { expect, test } from 'vitest'
import { identities } from '../src/data/queenIdentity'
import { courts } from '../src/i18n/registry'
import { makeQueen } from '../src/render/queen'
import { rivalQueen } from '../src/render/frostholm'

// Test the underlying cheek and chin without cosmetics, braids, regalia or
// paint. The first 48 rings form the sculpt before its features are added.
function faceOf(root: Group) {
  const face = root.getObjectByName('royal-portrait')!.children[0] as Mesh
  const points = face.geometry.getAttribute('position')
  return [7, 11, 16, 19, 21, 24, 27, 30].flatMap((y) =>
    [0, 4, 8, 12, 16].flatMap((x) => {
      const i = 64 * y + x
      return [points.getX(i), points.getY(i), points.getZ(i)]
    }),
  )
}
test('without colour or wardrobe, each completed portrait and figure remains distinct', () => {
  const faces = new Set<string>(),
    bodies = new Set<string>()
  for (const [id, shape] of Object.entries(identities)) {
    const d = courts.find((c) => c.id === id)!.queen.design
    const { root } = makeQueen(0, { ...d, beard: false, wig: 'raven' })
    const face = faceOf(root)
    expect(face.every(Number.isFinite)).toBe(true)
    faces.add(face.join())
    expect(new Box3().setFromObject(root.getObjectByName('royal-bodice')!, true).isEmpty()).toBe(false)
    bodies.add(shape.figure.join())
  }
  expect(faces.size).toBe(Object.keys(identities).length)
  expect(bodies.size).toBe(faces.size)
})

for (const court of courts) {
  if (!identities[court.queen.design.regalia]) continue
  test(court.id + ' retains her portrait, beard and identity across both thrones at every age', () => {
    let original: number[] | undefined
    const suits = new Set<string>()
    for (const n of [0, 1, 2, 3] as const) {
      const hero = makeQueen(n, { ...court.queen.design, beard: true })
      const foe = rivalQueen(n, court)
      original ??= faceOf(hero.root)
      for (const [i, rig] of [hero, foe].entries()) {
        expect(rig.root.name).toBe(court.id)
        expect(faceOf(rig.root)).toEqual(original)
        expect(rig.root.getObjectsByProperty('name', 'court-beard')).toHaveLength(i === 0 ? 1 : 0)
        const head = rig.root.getObjectByName('royal-head')!
        rig.animate(1.43, 0, 0)
        const rest = head.rotation.clone()
        rig.animate(2.16, 1, 1)
        expect(head.rotation.equals(rest)).toBe(false)
        const bounds = new Box3().setFromObject(rig.root, true)
        expect([...bounds.min.toArray(), ...bounds.max.toArray()].every(Number.isFinite)).toBe(true)
        expect(bounds.max.y).toBeGreaterThan(2)
      }
      const bodice = hero.root.getObjectByName('royal-bodice')!.children[0] as Mesh
      const p = bodice.geometry.getAttribute('position')
      suits.add([p.count, p.getX(80), p.getZ(80)].join())
    }
    expect(suits.size).toBeGreaterThan(1)
  })
}

test('the raven clears the striped sail and banks with its own wingbeats', () => {
  const rig = makeQueen(3, courts[0]!.queen.design)
  const bird = rig.root.getObjectByName('frost-raven')!
  const wing = bird.children[1]!
  const phases = new Set<number>()
  for (let i = 0; i < 120; i++) {
    rig.animate((5.6 * i) / 120, 0.73, 0.11)
    const { x, y, z } = bird.position
    expect(Math.hypot(x, z)).toBeGreaterThan(69)
    if (Math.abs(x) > 68) expect(Math.hypot(x, z)).toBeGreaterThan(83)
    if (z < 0 && Math.abs(x) < 19) expect(y).toBeGreaterThan(132)
    if (z > 35) expect(y).toBeLessThan(65)
    phases.add(Math.round(wing.rotation.z * 10))
  }
  expect(phases.size).toBeGreaterThan(8)
})

test('the solar scarab banks outside the coronation wings and presents the sun', () => {
  const rig = makeQueen(3, courts.find((c) => c.id === 'horizon')!.queen.design)
  const beetle = rig.root.getObjectByName('solar-scarab')!
  const sun = beetle.children[1]!
  const wing = beetle.children[2]!
  const phases = new Set<number>()
  let rear = false,
    front = false
  for (let i = 0; i < 120; i++) {
    rig.animate((7.8 * i) / 120, 0.9, 0.11)
    const { x, y, z } = beetle.position
    if (z < -90 && y > 115) rear = true
    if (z > 45 && y < 47) front = true
    if (z < 0) expect(Math.hypot(x, z)).toBeGreaterThan(108)
    expect(sun.position.y).toBeGreaterThan(17)
    phases.add(Math.round(wing.rotation.y * 10))
  }
  expect(sun.rotation.z).toBeGreaterThan(4)
  expect(phases.size).toBeGreaterThan(8)
  expect(rear && front).toBe(true)
})
