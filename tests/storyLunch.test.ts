import { expect, test } from 'vitest'
import { field, operations as op } from '../src/data/stories'
import { factionSlug } from '../src/data/dynasty'
import { locationOf } from '../src/data/storyMaps'
import { advance, dispatch, order, prepare, resume } from '../src/sim/storyBattle'
import { start, step } from '../src/sim/harbour'
import { setupFor } from '../src/sim/stories'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

const r = fromRoute('AAAAAAABBBB', 2)
for (const owner of ['Yrsa', 'Autumn', 'Both'] as const) {
  for (const choice of ['A', 'B'] as const) {
    test(owner + ' takes both dishes to ' + (choice === 'A' ? 'Shah' : 'Sari'), () => {
      const witnesses: number[][] = []
      const run = { ...r, owner }
      const result = play(run, choice, true, 60, (s, b) => {
        if (b.elapsed || b.mode === 'won') return
        expect(b.cargo).toHaveLength(2)
        expect(new Set(b.cargo.map((p) => p.id)).size).toBe(2)
        witnesses.push(b.cargo.map((c) => s.war.army.find((u) => u.id === c.id)!.court!))
        if (b.mode === 'order') expect(b.deadline! - s.tick).toBe(op.serve)
      })
      const river = [factionSlug('vikings'), factionSlug('vikings')]
      const land = [factionSlug('woodland'), factionSlug('woodland')]
      expect(witnesses).toEqual(owner === 'Both' ? [river, land] : owner === 'Yrsa' ? [river] : [land])
      expect(result.b.mode).toBe('won')
      expect(result.b.cargo).toEqual([])
      expect(result.b.heldSites.at(-1)).toBe(choice === 'A' ? 'kitchen' : 'service')
    })
  }
}
test('a late handover still allows the full serving time and each dish needs its own carrier', () => {
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  for (let i = 0; i < op.spoil && b.mode === 'play'; i++) {
    step(s, b.elapsed ? [] : march(s, r, b))
    // Boundary fixture. Freeze the last tick of the approach budget here.
    if (b.phase === 1 && b.held === field.visit - 1) b.deadline = s.tick
    advance(s, r, b)
  }
  expect(b.mode).toBe('order')
  expect(b.deadline).toBe(s.tick + op.serve)
  const { s: reload, b: next } = atCheckpoint(s, b, r)
  expect(order(r, next, 'takeover3', 'B')).toBe(true)
  const [first, other] = next.cargo
  const original = first!.id
  // Isolate one casualty from the rest of the company. River troops
  // waiting at the gate must not become immovable substitute carriers.
  reload.war.army = reload.war.army.filter((u) => u.id !== original)
  for (const u of reload.war.army)
    if (u.court === factionSlug('woodland') && u.id !== other!.id) u.position = { ...locationOf('service') }
  step(reload)
  advance(reload, r, next)
  expect(first!.id).toBeUndefined()
  expect(other!.id).toBeDefined()
  const queued = dispatch(reload, r, next, 0, true)
  expect(queued.length).toBeGreaterThan(0)
  for (let i = 0; i < 240 && first!.id === undefined; i++) {
    step(reload, i ? [] : queued)
    advance(reload, r, next)
  }
  expect(first!.id).toBeDefined()
  expect(first!.id).not.toBe(other!.id)
  expect(first!.id).not.toBe(original)
  const copy = atCheckpoint(reload, next, r)
  for (let i = 0; i < op.serve && copy.b.mode === 'play'; i++) {
    step(copy.s, i ? [] : march(copy.s, r, copy.b))
    advance(copy.s, r, copy.b)
  }
  expect(copy.b.mode).toBe('won')
})
