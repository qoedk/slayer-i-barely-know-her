import { test, expect } from 'vitest'
import { district, locationOf } from '../src/data/storyMaps'
import { operations } from '../src/data/stories'
import { advance } from '../src/sim/storyBattle'
import { crew } from '../src/sim/storyEvents'
import { resolve } from '../src/sim/stories'
import { fromRoute, atCheckpoint, play } from './storyPlay'

for (const choice of ['A', 'B'] as const) {
  for (const opening of ['AAA', 'AAB']) {
    test('Judges · ' + opening + ' · ' + choice + ' · three distinct escorts, two rival catapults', () => {
      const r = fromRoute(opening + 'AAAABBBB')
      const shah = resolve(r).player === 9
      let inside = false,
        rescued = false,
        engines = false
      const { b } = play(r, choice, true, 20, (s, b) => {
        if (b.phase === 3 && b.elapsed === 1) {
          inside = true
          expect(b.parade.some((p) => p.role === 'keybearer')).toBe(shah)
          expect(b.deadline !== undefined).toBe(shah)
        }
        if (b.phase === 5 && !rescued) {
          rescued = true
          const list = b.cargo.filter((c) => c.guest !== undefined)
          expect(list.map((c) => c.guest)).toEqual([1, 2, 6])
          expect(new Set(list.map((c) => c.id)).size).toBe(3)
          expect(b.turns).toBeGreaterThanOrEqual(choice === 'A' ? operations.turn : operations.drawers)
          expect(b.control?.keys).toBe(resolve(r).player)
          const copy = atCheckpoint(s, b, r)
          expect(copy.b.cargo).toEqual(b.cargo)
          if (choice === 'A') expect(b.shieldWall).toHaveLength(operations.guard)
          else expect(b.shieldWall).toBeUndefined()
        }
        if (b.phase === 5 && b.sent === s.tick) {
          engines = true
          const siege = s.war.guards.filter((g) => b.reserve?.includes(g.id) && g.kind === 'catapult')
          expect(siege.map((g) => g.court)).toEqual([14, 4])
        }
      })
      expect([inside, rescued, engines]).toEqual([true, true, true])
      expect(b.mode).toBe('won')
    })
  }
  test('Crowd · ' + choice + ' · both stands and the relief column reach the fountain', () => {
    const r = fromRoute('AAAAAAAABBB')
    const { b } = play(r, choice, true, 60)
    expect(b.parade.map((p) => p.role)).toEqual(['west', 'east', choice === 'A' ? 'band' : 'children'])
    expect(b.parade.every((p) => p.arrived)).toBe(true)
    if (choice === 'A') expect(b.distracted).toHaveLength(2)
    else expect(b.distracted).toBeUndefined()
    expect(b.mode).toBe('won')
  })
  test('Street · ' + choice + ' · marines, two advances, physical rendezvous, interrupted beam', () => {
    const r = fromRoute('AAABAAAABBB')
    let attack = false,
      joined = false,
      interrupted = false
    const { b } = play(r, choice, true, 60, (s, b) => {
      if (b.phase === 3 && s.tick === b.sent) {
        const advance = s.war.guards.filter((g) => b.reserve?.includes(g.id))
        expect(advance.filter((g) => g.court === 9).every((g) => g.home.x === locationOf('wharf').x)).toBe(
          true,
        )
        expect(new Set(advance.map((g) => g.court))).toEqual(new Set([9, 5]))
        attack = true
      }
      if (b.phase === 6 && b.alignedAt === s.tick) {
        expect(b.parade.length).toBe(2)
        for (const p of b.parade) {
          expect(p.at).toEqual(district.street.junction)
          expect(p.arrived).toBe(false)
          expect(p.path.at(-1)).toEqual(locationOf('arch'))
        }
        expect(atCheckpoint(s, b, r).b.alignedAt).toBe(s.tick)
        joined = true
      }
      if (b.phase === 6 && b.held === 82 && !interrupted) {
        const copy = atCheckpoint(s, b, r)
        for (const u of copy.s.war.army) u.position = { ...district.assembly }
        advance(copy.s, r, copy.b)
        expect(copy.b.held).toBe(0)
        expect(copy.b.mode).toBe('play')
        expect(copy.b.parade.every((p) => p.arrived)).toBe(true)
        expect(crew(s, b)?.court).toBe(0)
        interrupted = true
      }
    })
    expect(b.parade.map((p) => p.role)).toEqual(
      choice === 'A' ? ['elephants', 'carpet'] : ['carpet', 'elephants'],
    )
    expect(b.landed).toHaveLength(3)
    expect([attack, joined, interrupted]).toEqual([true, true, true])
    expect(b.mode).toBe('won')
  })
}
