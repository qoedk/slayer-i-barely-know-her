import { expect, test } from 'vitest'
import { snapshot } from '../src/match'
import { peace } from './storyTiming'
import { battery } from '../src/data/storyMaps'
for (const [orders, horses, siege] of [
  ['AAAAAAABB', 15, 45],
  ['AABAAABBB', 120, 30],
] as const)
  test('silence each command separately across a reload · ' + orders, () => {
    const continuous = peace(orders, 20, horses, siege, false)
    const { b, s, reloaded, cut } = peace(orders, 20, horses, siege)
    expect(reloaded).toBe(true)
    expect(b.mode).toBe('order')
    expect(b.pending).toBeUndefined()
    expect(b.crewIds).toHaveLength(6)
    expect(new Set(battery.map((q) => q.x + '/' + q.z)).size).toBe(6)
    expect(cut.every((tick) => tick > 0 && tick <= 600)).toBe(true)
    expect(b.signed).toEqual(expect.arrayContaining([...(b.guards ?? []), ...(b.crewIds ?? [])]))
    expect(JSON.parse(snapshot(s, '')).state).toEqual(JSON.parse(snapshot(continuous.s, '')).state)
    expect(b).toEqual(continuous.b)
  })
test('unanswered world peace deadline gives no vote', () => {
  const { b, s, ready, r, cut } = peace('AAAAAAABB', 0, 0, 601)
  expect(b.mode).toBe('lost')
  expect(b.lost).toBe('time')
  expect(b.pending).toBeUndefined()
  expect(s.tick - ready).toBe(600)
  expect(cut[0]).toBeGreaterThan(0)
  expect(cut[1]).toBe(0)
  expect(r.orders).toHaveLength(9)
})
test('the first skirmish fort stays neutral on the gallery approach', () => {
  const { s, b, cut } = peace('AABAAAABB', 0, 105, 15)
  expect(s.forts[0]?.banner).toBe(false)
  expect(s.forts[0]?.rival).toBe(false)
  expect(b.mode).toBe('order')
  expect(cut.every((tick) => tick > 0 && tick <= 600)).toBe(true)
})
test('a late cavalry order can still relieve a defeated siege party', () => {
  const stalled = peace('AABAAAABB', 0, 105, 15, true, false, 2)
  expect(stalled.b.mode).toBe('lost')
  expect(stalled.b.lost).toBe('time')
  expect(stalled.b.pending).toBeUndefined()
  expect(stalled.cut[1]).toBe(0)
  const relief = peace('AABAAAABB', 0, 105, 15, true, true, 2)
  expect(relief.reinforced).toBe(true)
  expect(relief.cut[0]).toBe(stalled.cut[0])
  expect(relief.b.mode).toBe('order')
  expect(relief.cut[1]).toBeGreaterThan(relief.cut[0]!)
  expect(relief.cut[1]).toBeLessThanOrEqual(600)
})
