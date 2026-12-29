import { expect, test } from 'vitest'
import { field, operations as op } from '../src/data/stories'
import { snapshot } from '../src/match'
import { dispatch, point, type Battle } from '../src/sim/storyBattle'
import { closeTo, crew } from '../src/sim/storyEvents'
import { validCheckpoint } from '../src/sim/storyRecords'
import { atCheckpoint, fromRoute, play } from './storyPlay'
import { fightOn, leavePost } from './storyRetake'

const masts = ['first', 'second', 'third'] as const
for (const orders of ['AAABAAA', 'AAAAABB'])
  for (const tactic of ['A', 'B'] as const) {
    const r = fromRoute(orders)
    test(orders + tactic + ' · the harbour needs the real ship or rival and a defeated column', () => {
      const moments: string[] = []
      const { b } = play(r, tactic, true, 30, (s, b) => {
        function verify(label: string, ...edits: Partial<Battle>[]) {
          moments.push(label)
          const data = snapshot(s, '')
          expect(validCheckpoint(r, b, data)).toBe(true)
          for (const edit of edits) expect(validCheckpoint(r, { ...b, ...edit }, data)).toBe(false)
        }
        if (s.tick === 1) {
          verify('start', { assists: orders[6] === 'A' ? [] : ['marine'] }, { recalled: 'first' })
          if (tactic === 'A') {
            const cp = atCheckpoint(s, b, r)
            crew(cp.s, cp.b)!.court = r.hero
            expect(validCheckpoint(r, b, snapshot(cp.s, ''))).toBe(false)
          }
        }
        if (b.phase === 1 && b.elapsed === 1)
          verify(
            'masts',
            { recalled: b.recalled ? undefined : 'first' },
            { pending: tactic === 'A' ? 'B' : 'A' },
            { counter: op.counterTime + 1 },
            { started: true, held: 1, flags: [true, true, true] },
          )
        if (b.sent === s.tick)
          verify(
            'column',
            { counter: 1 },
            { caution: 'first' },
            { reserve: [] },
            { started: true, held: 1 },
            { sent: s.tick + 1 },
            {
              assists: b.assists.includes('first')
                ? b.assists.filter((x) => x !== 'first')
                : [...b.assists, 'first'],
            },
          )
        if (b.phase === 1 && b.held === field.defend - 1) {
          verify(
            'last',
            { flags: [true, true, false] },
            { contested: [true, false, false] },
            { started: false },
            { sent: undefined },
            { salvo: tactic === 'A' ? b.sent! - 1 : s.tick },
          )
          expect(!!b.salvo).toBe(tactic === 'A')
          expect(atCheckpoint(s, b, r).b.held).toBe(field.defend - 1)
        }
      })
      expect(b.mode).toBe('won')
      expect(moments).toEqual(['start', 'masts', 'column', 'last'])
      expect(b.control).toMatchObject({ first: r.hero, second: r.hero, third: r.hero })
    })

    test(orders + tactic + ' · retaking one mast keeps the other two staffed through a full new hold', () => {
      let checked = 0
      play(r, tactic, true, 30, (s, b) => {
        if (b.phase !== 1 || b.held !== 48) return
        for (const [i, mark] of masts.entries()) {
          const cp = leavePost(s, b, r, i)
          expect(cp.b.held).toBe(0)
          expect(cp.b.started).toBe(true)
          expect(cp.b.flags).toEqual(masts.map((m) => m !== mark))
          const cmd = dispatch(cp.s, r, cp.b, i)
          const ids = cmd.flatMap((o) => (o.type === 'march' ? o.ids : []))
          expect(ids.length).toBeGreaterThan(0)
          for (const u of cp.s.war.army.filter((u) => ids.includes(u.id)))
            for (const m of masts)
              if (m !== mark) expect(closeTo(u.position, point(cp.b, m), field.radius)).toBe(false)
          let held = 0
          for (let n = 0; n < field.defend + 220 && cp.b.mode === 'play'; n++) {
            fightOn(cp.s, cp.b, r, n ? [] : cmd)
            if (cp.b.mode === 'play') {
              if (cp.b.flags.some((f, j) => !f && j !== i)) throw Error('Lost another mast at ' + mark)
              held = cp.b.held
            }
          }
          expect(held).toBe(field.defend - 1)
          expect(cp.b.mode).toBe('won')
          expect(atCheckpoint(cp.s, cp.b, r).b.pending).toBe(tactic)
          checked++
        }
      })
      expect(checked).toBe(3)
    })
  }

test('a late detachment can retake a mast before the attack but two troops cannot hold three masts', () => {
  const r = fromRoute('AAAAABB')
  let before = false,
    after = false
  play(r, 'B', true, 30, (s, b) => {
    if (b.phase !== 1) return
    if (!before && b.counter === op.counterTime - 1) {
      const cp = leavePost(s, b, r, 2)
      expect(cp.b.flags).toEqual([true, true, false])
      const left = cp.b.counter
      for (let n = 0; n < op.counterTime; n++) fightOn(cp.s, cp.b, r)
      expect(cp.b.counter).toBe(left)
      expect(cp.b.sent).toBeUndefined()
      expect(cp.b.held).toBe(0)
      const cmd = dispatch(cp.s, r, cp.b, 2)
      for (let n = 0; n < 180 && !cp.b.sent; n++) fightOn(cp.s, cp.b, r, n ? [] : cmd)
      expect(cp.b.sent).toBe(cp.s.tick)
      expect(atCheckpoint(cp.s, cp.b, r).b.held).toBe(0)
      before = true
    }
    if (b.held !== 64) return
    const cp = atCheckpoint(s, b, r)
    const one = (i: number) =>
      cp.s.war.army.find((u) => u.hp && closeTo(u.position, point(cp.b, masts[i]!), field.radius))!
    const spare = one(2)
    cp.s.war.army = [one(0), one(1)]
    fightOn(cp.s, cp.b, r)
    expect(cp.b.flags).toEqual([true, true, false])
    expect(dispatch(cp.s, r, cp.b, 2)).toEqual([])
    expect(atCheckpoint(cp.s, cp.b, r).b.held).toBe(0)
    // The third soldier is on the wrong side of the garden. Send her
    // without disturbing either lone sentry and wait through another hold.
    spare.position = { x: 57, z: -13 }
    spare.path = []
    cp.s.war.army.push(spare)
    const cmd = dispatch(cp.s, r, cp.b, 2)
    expect(cmd.flatMap((o) => (o.type === 'march' ? o.ids : []))).toEqual([spare.id])
    for (let n = 0; n < 900 && cp.b.mode === 'play'; n++) fightOn(cp.s, cp.b, r, n ? [] : cmd)
    expect(cp.b.mode).toBe('won')
    after = true
  })
  expect(before && after).toBe(true)
})

test('a broadside interrupts recovery across a reload when the last sentry survives the shore party', () => {
  const r = { ...fromRoute('AAABAAA'), hero: 0, friend: 8, rival: 7, seed: 79468 }
  let shots = 0
  const { b: result } = play(r, 'A', true, 0, (s, b) => {
    if (b.salvo !== s.tick) return
    const cp = atCheckpoint(s, b, r)
    const struck = cp.s.war.guards.filter((g) => cp.b.reserve?.includes(g.id))
    expect(struck.length).toBeGreaterThan(0)
    for (const g of struck) expect(g.struck).toBe(s.tick)
    shots++
  })
  expect(shots).toBeGreaterThan(1)
  expect(result.mode).toBe('won')
})
