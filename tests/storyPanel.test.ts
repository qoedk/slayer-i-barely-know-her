import { test, expect } from 'vitest'
import { field, operations as op } from '../src/data/stories'
import { locationOf } from '../src/data/storyMaps'
import { snapshot } from '../src/match'
import { type Battle, dispatch, objectiveHeld, returnEscort } from '../src/sim/storyBattle'
import { closeTo } from '../src/sim/storyEvents'
import { validCheckpoint } from '../src/sim/storyRecords'
import { fromRoute, atCheckpoint, play } from './storyPlay'
import { fightOn } from './storyRetake'
import { leaveCarpet } from './storyPanel'

for (const path of ['AAAAAAABAAA', 'AABAAAABBBB'])
  for (const tactic of ['A', 'B'] as const) {
    const r = fromRoute(path)
    test(path + tactic + ' · votes determine the road, bearer, release and last two batteries', () => {
      const seen: string[] = []
      const { b } = play(r, tactic, true, 60, (s, b) => {
        function check(label: string, ...changes: Partial<Battle>[]) {
          const world = snapshot(s, '')
          seen.push(label)
          expect(validCheckpoint(r, b, world), label).toBe(true)
          for (const change of changes)
            expect(validCheckpoint(r, { ...b, ...change }, world), label + ' ' + JSON.stringify(change)).toBe(
              false,
            )
        }
        const gate = path.endsWith('B')
        if (s.tick === 1)
          check(
            'deed',
            { scheme: gate ? 'fan' : 'escort' },
            { control: { ...b.control, wharf: 1 } },
            { control: { ...b.control, balcony: 1 } },
            { works: {} },
            { delegation: gate ? { post: 'heralds', returning: false, ids: [1, 2] } : undefined },
          )
        if (b.phase === 1 && !b.elapsed)
          check('bridge', { block: gate ? s.tick + 1 : s.tick }, { crossed: [0] })
        if (b.phase === 2 && !b.elapsed)
          check(
            'bearer',
            { bearerGuard: [] },
            { assists: [] },
            { cargo: [{ ...b.cargo[0]!, at: locationOf('score') }] },
          )
        if (b.phase === 3 && b.elapsed === 1) {
          check(
            'door',
            { control: { ...b.control, keys: 1 } },
            { reversedAt: gate ? undefined : 1 },
            gate ? { parade: [] } : { warning: undefined },
            { deadline: s.tick },
          )
        }
        if (b.mode === 'order') check('choice', { pending: tactic }, { deadline: s.tick + op.lockUp })
        if (b.phase === 4 && b.turns === 1) {
          expect(b.flags[0]).toBe(true)
          expect(objectiveHeld(s, b, 0)).toBe(false)
          check('release', { shieldWall: [] }, { turns: b.elapsed + 1 })
        }
        if (b.phase !== 5) return
        if (b.sent === s.tick)
          check(
            'batteries',
            { reserve: [] },
            { otherLane: 'keys' },
            { caution: 'cover' },
            { sent: s.tick + 1 },
          )
        if (b.held === field.defend - 1) {
          expect(objectiveHeld(s, b, 0)).toBe(true)
          check(
            'score',
            { progress: 2 },
            { flags: [false] },
            { turns: 1 },
            { cargo: b.cargo.map((p, i) => (i === 0 ? { ...p, id: undefined } : p)) },
          )
        }
      })
      expect(b.mode).toBe('won')
      expect(seen).toEqual(['deed', 'bridge', 'bearer', 'door', 'choice', 'release', 'batteries', 'score'])
    })
    test(path + tactic + ' · a named recovery returns only the missing guest or fan', () => {
      let won = 0
      play(r, tactic, true, 60, (s, b) => {
        if (b.phase !== 5 || b.held !== 10 || won) return
        for (const serial of [0, 1, 2, 3])
          for (const lost of [false, true]) {
            const away = leaveCarpet(s, b, r, serial, lost)
            const cp = atCheckpoint(away.s, away.b, r)
            expect(cp.b.held).toBe(0)
            expect(cp.b.progress).toBe(serial ? 2 : 3)
            expect(objectiveHeld(cp.s, cp.b, 0)).toBe(false)
            const orders = returnEscort(cp.s, cp.b, serial)
            const ids = orders.flatMap((o) => (o.type === 'march' ? o.ids : []))
            expect(new Set(ids).size).toBe(1)
            if (lost) {
              expect(orders).toHaveLength(2)
              expect(dispatch(cp.s, r, cp.b, 0, true)).toEqual(orders)
              const bare = atCheckpoint(cp.s, cp.b, r)
              bare.s.war.army = bare.s.war.army.filter((u) => bare.b.cargo.some((c) => u.id === c.id))
              expect(returnEscort(bare.s, bare.b, serial)).toEqual([])
              expect(dispatch(bare.s, r, bare.b, 0, true)).toEqual([])
            } else expect(ids).toEqual([cp.b.cargo[serial]!.id])
            const still = cp.b.cargo.filter((c) => c.serial !== serial)
            expect(still.some((c) => ids.includes(c.id!))).toBe(false)
            let first = 0
            for (let i = 0; i < 400 && cp.b.mode === 'play'; i++) {
              fightOn(cp.s, cp.b, r, i ? [] : orders)
              if (still.some((c) => c.id === undefined || !closeTo(c.at, locationOf('score'), field.arrival)))
                throw Error('A different escort left')
              if (!first && cp.b.held) first = cp.s.tick
            }
            expect(cp.b.mode).toBe('won')
            expect(cp.s.tick - first + 1).toBe(field.defend)
            won++
          }
      })
      expect(won).toBe(8)
    })
  }

test('Two empty places use different relief even when the judge is called first', () => {
  const r = fromRoute('AABAAAABBBB')
  let checked = false
  play(r, 'B', true, 60, (s, b) => {
    if (b.phase !== 5 || b.held !== 10 || checked) return
    const party = leaveCarpet(s, b, r, 0, true)
    const guest = party.b.cargo[2]!
    const second = guest.id!
    const to = locationOf('ballroom')
    fightOn(party.s, party.b, r, [{ type: 'march', ids: [second], target: to }])
    for (let i = 0; i < 150 && !closeTo(guest.at, to, 1); i++) fightOn(party.s, party.b, r)
    expect(closeTo(guest.at, to, 1)).toBe(true)
    party.s.war.army = party.s.war.army.filter((u) => u.id !== second)
    fightOn(party.s, party.b, r)
    const cp = atCheckpoint(party.s, party.b, r)
    expect(cp.b.cargo.filter((c) => c.id === undefined).map((c) => c.serial)).toEqual([0, 2])
    const orders = [...returnEscort(cp.s, cp.b, 2), ...returnEscort(cp.s, cp.b, 0)]
    const relief = orders.flatMap((o) => (o.type === 'march' ? o.ids : []))
    expect(relief).toHaveLength(4)
    expect(new Set(relief).size).toBe(2)
    expect(relief.some((id) => cp.b.cargo.some((c) => id === c.id))).toBe(false)
    fightOn(cp.s, cp.b, r, orders)
    const onward = atCheckpoint(cp.s, cp.b, r)
    for (let i = 0; i < 420 && onward.b.mode === 'play'; i++) fightOn(onward.s, onward.b, r)
    expect(onward.b.mode).toBe('won')
    checked = true
  })
  expect(checked).toBe(true)
})
