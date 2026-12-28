import { Group, Mesh } from 'three'
import { expect, test } from 'vitest'
import { factions } from '../src/data/dynasty'
import { text } from '../src/i18n/court'
import { courtFor } from '../src/i18n/registry'
import { courtBeard } from '../src/render/queen/beards'
import { makeQueen } from '../src/render/queen'

function beard(head: Group) {
  const parts = head.getObjectsByProperty('name', 'court-beard')
  expect(parts).toHaveLength(1)
  expect(parts[0]).toBeInstanceOf(Mesh)
  return (parts[0] as Mesh).geometry
}

test('each court has a different sculpt throughout all four ages, including in the same wig', () => {
  const shapes = new Set<string>()
  const labels = new Set<string>()
  for (const id of factions) {
    const d = { ...courtFor(id).queen.design, wig: 'raven' as const }
    labels.add(text.beards[d.regalia])
    for (const age of [0, 1, 2, 3] as const) {
      const rig = makeQueen(age, { ...d, beard: true })
      rig.animate(0.45, 0.8, 0.4)
      const geo = beard(rig.root)
      const p = geo.getAttribute('position')
      expect(p.count).toBeLessThan(6000)
      for (const channel of ['position', 'normal', 'color'])
        expect(Array.from(geo.getAttribute(channel).array).every(Number.isFinite)).toBe(true)
      shapes.add(Array.from(p.array).join())
      const off = makeQueen(age, { ...d, beard: false })
      expect(off.root.getObjectByName('court-beard')).toBeUndefined()
    }
  }
  expect(shapes.size).toBe(factions.length)
  expect(labels.size).toBe(factions.length)
})

test('the plaits take the wig colour and the ceremonial beard keeps its enamel', () => {
  for (const id of [0, 1] as const) {
    const palettes = new Set<string>()
    for (const wig of ['raven', 'silver', 'copper'] as const) {
      const head = new Group()
      courtBeard(head, { ...courtFor(id).queen.design, wig })
      palettes.add(Array.from(beard(head).getAttribute('color').array).join())
    }
    expect(palettes.size).toBe(id === 0 ? 3 : 1)
  }
})

test('Stella’s tendrils move below the jaw, stay attached and return exactly to their pose', () => {
  const d = factions.map((id) => courtFor(id).queen.design).find((d) => d.regalia === 'pelagia')!
  const head = new Group()
  const animate = courtBeard(head, d)!
  const pos = beard(head).getAttribute('position')
  animate(0.2, 0, 0)
  const rest = pos.array.slice()
  animate(0.88, 1, 0.6)
  let changed = 0,
    fixed = 0
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) >= -1) {
      fixed++
      expect(pos.getX(i)).toBe(rest[3 * i])
      expect(pos.getZ(i)).toBe(rest[3 * i + 2])
    } else if (Math.abs(pos.getX(i) - rest[3 * i]!) > 0.3) changed++
  }
  expect(fixed).toBeGreaterThan(10)
  expect(changed).toBeGreaterThan(100)
  animate(0.2, 0, 0)
  expect(pos.array.slice()).toEqual(rest)
})
