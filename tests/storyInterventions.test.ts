import { expect, test } from 'vitest'
import { field, operations as op } from '../src/data/stories'
import { advance, filterCommands, point } from '../src/sim/storyBattle'
import { crew, screen, closeTo } from '../src/sim/storyEvents'
import { resolve } from '../src/sim/stories'
import { atCheckpoint, fixed, play, fromRoute } from './storyPlay'

for (const orders of ['ABAAABA', 'ABAAABB', 'AAABAAA', 'AAABAAB', 'AABAAAA', 'AABAAAB']) {
  const r = fromRoute(orders)
  const { ending } = resolve(r)
  const safe = orders[6] === 'A'
  const first = ending === 'Courts' ? 'first' : ending === 'Crown' ? 'tower' : 'yard'
  for (const tactic of ['A', 'B'] as const) {
    test(ending + ' · ' + orders + ' · ' + tactic + ' · passage and tactic both take effect', () => {
      let seen = false,
        atSea = false,
        counter = false,
        salvo = false,
        relief = false,
        boarding = false
      const { b, s } = play(r, tactic, true, 0, (state, battle) => {
        if (state.tick === 1) {
          expect(battle.assists.includes('marine')).toBe(safe)
          expect(closeTo(state.position, point(battle, 'marine'), field.radius)).toBe(safe)
        }
        const ship = crew(state, battle)
        if (ending === 'Crown' && tactic === 'A' && ship && !atSea) {
          atSea = true
          const ids = ship.army.map((u) => u.id)
          expect(ids).toEqual(battle.crewIds)
          expect(ids.length).toBe(op.guard)
          expect(ship.army.every((u) => u.court === r.rival)).toBe(true)
          expect(state.war.army.some((u) => ids.includes(u.id))).toBe(false)
          const changes = [
            { type: 'realm' as const, action: 'land' as const, index: ship.id, p: point(battle, 'coffin') },
          ]
          filterCommands(state, battle, changes)
          expect(changes).toHaveLength(0)
        }
        const atFirst = ending === 'Pact' ? battle.phase === 0 : battle.phase === 1
        if (!seen && atFirst && battle.elapsed === 1) {
          const garrison = state.war.guards.filter(
            (u) => battle.posted?.includes(u.id) && closeTo(u.position, point(battle, first), field.radius),
          )
          expect(garrison.length).toBe(
            ending === 'Courts' ? (safe ? op.guards : 0) : safe ? op.guard : op.keys,
          )
          seen = true
        }
        if (ending === 'Courts' && !counter && battle.sent) {
          counter = true
          expect(battle.flags).toEqual([true, true, true])
          const wave = state.war.guards.filter((u) => battle.reserve?.includes(u.id))
          expect(wave.length).toBeGreaterThan(0)
          if (tactic === 'A') {
            salvo = !!battle.salvo
            expect(wave.some((u) => u.hp < 110)).toBe(true)
          } else {
            const company = state.war.army.filter(
              (u) => u.court === r.rival && closeTo(u.position, point(battle, first), field.radius),
            )
            relief = company.length >= op.guard
          }
        }
        if (ending === 'Pact' && battle.roll?.length === 3 && !boarding) {
          boarding = true
          const copy = atCheckpoint(state, battle, r)
          expect(crew(copy.s, copy.b)?.crew).toEqual([0, 1, 2])
          expect(copy.b.pending).toBe(tactic)
        }
      })
      expect(seen).toBe(true)
      expect(b.recalled).toBe(safe ? undefined : first)
      expect(b.mode).toBe('won')
      if (ending === 'Courts') {
        expect(counter).toBe(true)
        expect(salvo).toBe(tactic === 'A')
        expect(relief).toBe(tactic === 'B')
      } else if (ending === 'Crown') {
        expect(atSea).toBe(tactic === 'A')
        if (atSea) {
          expect(b.landed).toEqual(b.crewIds)
          expect(crew(s, b)?.army).toHaveLength(0)
        } else expect(b.assists).toContain('colours')
      } else {
        expect(boarding).toBe(true)
        expect(b.roll).toEqual([0, 1, 2, 3, 4, 5])
        expect(b.heldSites).toContain(tactic === 'A' ? 'prison' : 'boom')
        expect(s.aboard).toBeUndefined()
      }
    })
  }
}

for (const [orders, targets] of [
  ['BAAAABB', ['tower', 'palace']],
  ['AAAAABB', ['first', 'second', 'third']],
  ['AAAAAAAAAA', ['throne']],
  ['BAAAAAAAAA', ['throne']],
] as const) {
  const r = { ...fixed, orders, story: orders.length === 7 ? ('byoc' as const) : ('takeover' as const) }
  test(orders + ' · every single post can break the last tick and each can be reclaimed', () => {
    const throne = targets[0] === 'throne'
    const duration = targets[0] === 'first' ? field.defend : field.hold
    let tested = false
    const { b } = play(r, 'A', true, 0, (s, b) => {
      if (b.phase !== (targets[0] === 'first' ? 1 : 2)) return
      if (throne && b.warning) expect(b.caution).toBe(orders[0] === 'A' ? 'rose' : 'jewels')
      if (targets[0] === 'tower' && b.sent === s.tick)
        expect(s.war.army.some((u) => closeTo(u.position, point(b, 'palace'), field.radius))).toBe(true)
      if (b.held !== duration - 1 || tested) return
      tested = true
      for (const post of targets) {
        const copy = atCheckpoint(s, b, r)
        const p = point(copy.b, post)
        const [guard] = screen(copy.s, copy.b, p, p, 1)
        advance(copy.s, r, copy.b)
        expect(copy.b.held).toBe(0)
        if (throne) expect(copy.b.bar).toBe(0)
        expect(copy.b.mode).toBe('play')
        guard!.hp = 0
        for (let i = 1; i < duration; i++) advance(copy.s, r, copy.b)
        expect(copy.b.held).toBe(duration - 1)
        advance(copy.s, r, copy.b)
        expect(copy.b.mode).toBe(throne ? 'order' : 'won')
      }
    })
    expect(tested).toBe(true)
    expect(b.mode).toBe('won')
  })
}
