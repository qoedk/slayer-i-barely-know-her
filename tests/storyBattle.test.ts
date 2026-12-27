import { test, expect } from 'vitest'
import { play, fromRoute, reference } from './storyPlay'
for (const route of reference) {
  for (let n = 0; n <= route.length; n++) {
    if (n !== route.length && !['BAAAABB', 'AAAAAAABBBB'].includes(route)) continue
    for (const tactic of ['A', 'B'] as const)
      test(route + ' ' + (n + 1) + tactic, () => {
        const r = fromRoute(route, n)
        const { s, b, split } = play(r, tactic, true)
        expect(b.mode, JSON.stringify([s.tick, b.lost, b.phase, b.cargo, b.flags, split])).toBe('won')
        expect(b.pending).toBe(tactic)
        expect(r.orders).toBe(route.slice(0, n))
        if (b.scenario === 'Pact' || b.scenario === 'byoc1') {
          expect(b.roll).toEqual([0, 1, 2, 3, 4, 5])
          expect(s.realm.ships.find((v) => v.id === b.flagship)?.crew).toEqual(b.roll)
          expect(s.aboard).toBeUndefined()
        }
        if (b.scenario === 'byoc6')
          expect(b.released).toEqual(tactic === 'A' ? ['admirals', 'cavalry'] : ['cavalry', 'admirals'])
        if (b.scenario === 'takeover8') expect(b.landed?.length).toBeGreaterThan(0)
        if (b.scenario === 'Street' || b.scenario === 'Crowd') {
          expect(b.parade.length).toBe(b.scenario === 'Street' ? 2 : 3)
          expect(b.parade.every((q) => q.arrived)).toBe(true)
        }
      })
  }
}
test('all six workers reach the barracks before building work begins', () => {
  const { s, b } = play(fromRoute('AAAAAAA', 6), 'B', true)
  expect(b.mode).toBe('won')
  expect(b.saved?.slice().sort()).toEqual([0, 1, 2, 3, 4, 5])
  expect(s.sites.find((v) => v.id === b.works?.barracks)?.kind).toBe('barracks')
})
test('an escort brings back the fan and all three judges after the market closes', () => {
  for (const t of ['A', 'B'] as const) {
    const { b } = play(fromRoute('AAAAAAABBAA'), t, true)
    expect(b.mode).toBe('won')
    expect(b.heldSites).toContain('fan')
    expect(b.heldSites).toContain('score')
  }
})
