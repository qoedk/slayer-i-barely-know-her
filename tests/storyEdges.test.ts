import { test, expect } from 'vitest'
import { resolve, valid, type Run } from '../src/sim/stories'
import { advance, order, plan, point, prepare, resume } from '../src/sim/storyBattle'
import { start, step } from '../src/sim/harbour'
import { visibleOpponent } from '../src/sim/scouting'
import { cell } from '../src/sim/terrain'
import { decode, snapshot } from '../src/match'
import { votes } from '../src/data/stories'
import { scenes } from '../src/i18n/stories'
import { setupFor } from '../src/sim/stories'
import { march } from './storyPlay'

const base: Run = {
  story: 'takeover',
  orders: 'AAAAAAAAAA',
  hero: 2,
  friend: 0,
  rival: 1,
  owner: 'Both',
  seed: 9,
}
function setup(r: Run) {
  const s = start(setupFor(r))
  const b = prepare(s, r)
  resume(r, b)
  return { s, b }
}
test('a garrison cannot be targeted through the mist or tracked by its health bar', () => {
  const { s } = setup(base)
  const u = s.war.guards[0] ?? s.war.hilda
  const sector = cell(u.position)
  s.chart[sector] = 100
  expect(visibleOpponent(s, u)).toBe(false)
  s.chart[sector] = 255
  expect(visibleOpponent(s, u)).toBe(true)
  u.hidden = true
  expect(visibleOpponent(s, u)).toBe(false)
  const classic = start()
  classic.chart[cell(classic.war.hilda.position)] = 0
  expect(visibleOpponent(classic, classic.war.hilda)).toBe(true)
})
test('reset palace on contested tick 240 and protect exact reload boundary', () => {
  const { s, b } = setup(base)
  b.phase = 2
  b.wave = true
  b.held = 239
  const p = point(b, 'throne')
  s.position = { ...p }
  s.war.yrsa.position = { ...p }
  b.bar = b.held
  // The actual garrison is present from chapter entry. Clear it before
  // comparing a single last-tick interruption against the quiet control.
  s.war.guards = []
  s.war.army[0]!.position = { ...p }
  const saved = decode(snapshot(s, '')).state
  const copy = structuredClone(b)
  s.war.guards.push({ ...s.war.army[0]!, id: s.war.next++ })
  advance(s, base, b)
  expect(b.held).toBe(0)
  advance(saved, base, copy)
  expect(copy.mode).toBe('order')
  expect(order(base, copy, 'byoc1', 'A')).toBe(false)
  expect(order(base, copy, 'takeover11', 'B')).toBe(true)
  expect(order(base, copy, 'takeover11', 'A')).toBe(false)
  expect(copy.pending).toBe('B')
})
test('world peace takes a split order on tick 600, never 601', () => {
  const r = { ...base, orders: base.orders.slice(1) }
  for (const elapsed of [598, 599, 600]) {
    const { s, b } = setup(r)
    b.phase = 2
    b.wave = true
    b.elapsed = elapsed
    b.flags = [true, false]
    if (elapsed < 600) s.war.army[0]!.position = { ...point(b, 'siegeCrew') }
    advance(s, r, b)
    expect(b.mode).toBe(elapsed < 600 ? 'order' : 'lost')
  }
})
test('every scene has two choices and no votes after the earned finale', () => {
  const ids = new Set<keyof typeof scenes>()
  for (const story of ['byoc', 'takeover'] as const)
    for (let k = 0; k < 2 ** votes[story].length; k++) {
      const history = k
        .toString(2)
        .padStart(votes[story].length, '0')
        .replaceAll('0', 'A')
        .replaceAll('1', 'B')
      const r = { ...base, story, orders: history }
      const x = resolve(r)
      for (let n = 0; n <= history.length; n++) ids.add(resolve({ ...r, orders: history.slice(0, n) }).id)
      for (const tactic of ['A', 'B'] as const) {
        const last = resolve({ ...r, orders: history + tactic })
        expect(last.ending).toBe(x.ending)
        expect(last.support).toEqual(x.support)
        const { stages, decision } = plan(r, tactic)
        expect(stages.length).toBeGreaterThan(decision)
      }
    }
  expect(ids.size).toBe(24)
  for (const id of ids) expect(scenes[id].orders).toHaveLength(2)
  expect(valid({ ...base, orders: 'AAA!' })).toBe(false)
  expect(valid({ ...base, hero: base.rival })).toBe(false)
})
test('the first six passengers survive a save and the baker boards last', () => {
  const r: Run = { ...base, orders: '', story: 'byoc' }
  let { s, b } = setup(r)
  let pursuit = false,
    impact = false
  for (let i = 0; i < 1100 && b.mode === 'play'; i++) {
    step(s, b.elapsed === 40 ? march(s, r, b) : [])
    advance(s, r, b)
    if (i === 90 || (b.roll?.length === 3 && !impact)) {
      if (i === 90) {
        expect(b.rescue).toBeUndefined()
        expect(b.parade[1]?.role).toBe('rival')
        pursuit = true
      } else {
        expect(b.rescue).toBeGreaterThan(90)
        expect(b.salvo).toBeGreaterThan(b.rescue!)
        impact = true
      }
      s = decode(snapshot(s, '')).state
      b = structuredClone(b)
    }
  }
  expect(pursuit && impact).toBe(true)
  expect(b.roll).toEqual([0, 1, 2, 3, 4, 5])
  expect(s.realm.ships.find((v) => v.id === b.flagship)?.crew).toEqual(b.roll)
})
