import { expect, test } from 'vitest'
import { field, fleet, operations as op } from '../src/data/stories'
import { snapshot } from '../src/match'
import { controlled, dispatch, objectiveHeld, point, type Battle } from '../src/sim/storyBattle'
import { closeTo, crew } from '../src/sim/storyEvents'
import { validCheckpoint } from '../src/sim/storyRecords'
import { atCheckpoint, fromRoute, play, march } from './storyPlay'
import { fightOn, leavePost } from './storyRetake'
import { lateSignal, loseQuay } from './storyQuay'

for (const orders of ['AABAAAA', 'AABAAAB'])
  for (const tactic of ['A', 'B'] as const) {
    const r = { ...fromRoute(orders), hero: 0, friend: 1, rival: 7, seed: 298784 }
    test(orders + tactic + ' · keep a watch through the order and count each passenger once', () => {
      const moments: string[] = []
      let embarked = 0
      const { b, s } = play(r, tactic, true, 120, (s, b) => {
        function verify(label: string, ...changes: Partial<Battle>[]) {
          moments.push(label)
          const data = snapshot(s, '')
          expect(validCheckpoint(r, b, data)).toBe(true)
          for (const change of changes) expect(validCheckpoint(r, { ...b, ...change }, data)).toBe(false)
        }
        if (s.tick === 1)
          verify(
            'yard',
            { assists: orders[6] === 'A' ? [] : ['marine'] },
            { recalled: b.recalled ? undefined : 'yard' },
            { flagship: 1 },
          )
        if (b.phase === 1 && b.elapsed === 1)
          verify('recall', { counter: op.counterTime + 1 }, { warning: 'yard' }, { roll: [] })
        if (b.sent === s.tick)
          verify(
            b.phase === 1 ? 'first' : 'last',
            { counter: 1 },
            { caution: 'yard' },
            { reserve: [] },
            { sent: s.tick + 1 },
          )
        if (b.phase === 1 && b.held === field.defend - 1) {
          const item = b.cargo[0]!
          verify(
            'signal',
            { cargo: [{ ...item, id: undefined }] },
            { cargo: [{ ...item, at: point(b, 'yard') }] },
            { flags: [true, false] },
            { started: false },
          )
          expect(objectiveHeld(s, b, 0)).toBe(true)
        }
        if (b.mode === 'order')
          verify('order', { control: { landing: r.hero } }, { control: { recall: r.hero } })
        if (b.phase === 2 && b.elapsed === 120) {
          const ids = march(s, r, b).flatMap((c) => (c.type === 'march' ? c.ids : []))
          expect(ids.length).toBeGreaterThan(0)
          const post = s.war.army.filter(
            (u) => controlled(b, u) && closeTo(u.position, point(b, 'landing'), field.radius),
          )
          const sentries = post.filter((u) => !ids.includes(u.id))
          expect(sentries.length).toBeGreaterThan(0)
          expect(dispatch(s, r, b, 0)).toEqual(march(s, r, b))
          moments.push('split')
        }
        if (b.phase !== 3) return
        if (b.elapsed === 1) {
          verify(
            'launch',
            { pending: tactic === 'A' ? 'B' : 'A' },
            { exposed: op.pressure },
            { roll: [0] },
            { rescue: s.tick + 1 },
          )
          const copy = atCheckpoint(s, b, r)
          crew(copy.s, copy.b)!.court = r.friend
          expect(validCheckpoint(r, b, snapshot(copy.s, ''))).toBe(false)
          expect(crew(s, b)!.army).toHaveLength(0)
        }
        if (b.roll!.length > embarked) {
          const cp = atCheckpoint(s, b, r)
          embarked++
          expect(cp.b.roll).toEqual(Array.from({ length: embarked }, (_, i) => i))
          expect(crew(cp.s, cp.b)!.crew).toEqual(cp.b.roll)
          if (embarked === 3) {
            verify('aboard', { roll: [0, 0, 2] }, { roll: [0] }, { rescue: undefined })
            const loading = atCheckpoint(s, b, r)
            loading.b.roll!.pop()
            const restore = atCheckpoint(loading.s, loading.b, r)
            for (let i = 0; i < 150 && restore.b.roll!.length < 3; i++) fightOn(restore.s, restore.b, r)
            expect(restore.b.roll).toEqual([0, 1, 2])
            expect(crew(restore.s, restore.b)!.crew).toEqual([0, 1, 2])
            const copy = atCheckpoint(s, b, r)
            crew(copy.s, copy.b)!.crew.reverse()
            expect(validCheckpoint(r, b, snapshot(copy.s, ''))).toBe(false)
          }
        }
        if (b.held === field.defend - 1)
          verify('safe', { flags: [false] }, { roll: b.roll!.slice(0, -1) }, { sent: undefined })
      })
      expect(moments.sort()).toEqual(
        ['yard', 'recall', 'first', 'signal', 'order', 'split', 'launch', 'last', 'aboard', 'safe'].sort(),
      )
      expect(b.mode).toBe('won')
      expect(embarked).toBe(fleet.passengers)
      expect(crew(s, b)!.crew).toEqual([0, 1, 2, 3, 4, 5])
      expect(s.aboard).toBeFalsy()
    })
  }

test('a clear signal yard still needs the actual standard, even after reloading', () => {
  const r = { ...fromRoute('AABAAAA'), hero: 0, friend: 1, rival: 7, seed: 298784 }
  let delivered = false
  play(r, 'A', true, 0, (state, battle) => {
    if (battle.phase !== 1 || battle.elapsed) return
    const { s, b } = lateSignal(state, battle, r)
    const id = b.cargo[0]!.id
    expect(b.flags).toEqual([true, true])
    expect(b.held).toBe(0)
    expect(objectiveHeld(s, b, 0)).toBe(false)
    expect(objectiveHeld(s, b, 1)).toBe(true)
    const cp = atCheckpoint(s, b, r)
    const send = dispatch(cp.s, r, cp.b, 0, true)
    expect(send.flatMap((c) => (c.type === 'march' ? c.ids : []))).toEqual([id])
    fightOn(cp.s, cp.b, r, send)
    for (let i = 0; i < 1200 && cp.b.mode === 'play'; i++) fightOn(cp.s, cp.b, r)
    expect(cp.b.mode).toBe('order')
    expect(cp.b.control).toMatchObject({ landing: r.hero, recall: r.hero })
    delivered = true
  })
  expect(delivered).toBe(true)
})

test('the last pair can retake either post after the carrier changes ranks', () => {
  const r = { ...fromRoute('AABAAAA'), hero: 0, friend: 1, rival: 7, seed: 298784 }
  let restored = 0
  play(r, 'A', true, 0, (state, battle) => {
    if (battle.phase !== 1 || battle.held !== 48) return
    const { s, b } = atCheckpoint(state, battle, r)
    const carrier = s.war.army.find((u) => u.id === b.cargo[0]!.id)!
    const guard = s.war.army.find(
      (u) => controlled(b, u) && closeTo(u.position, point(b, 'landing'), field.radius),
    )!
    // The original bearer can fall. A soldier from either file can pick up
    // the standard. Only that soldier belongs at the recall post.
    for (const pair of [
      [guard, carrier],
      [carrier, guard],
    ]) {
      s.war.army = pair
      for (const i of [1, 0]) {
        const cp = leavePost(s, b, r, i)
        expect(cp.b.flags).toEqual([!!i, !i])
        expect(cp.b.held).toBe(0)
        const cmd = dispatch(cp.s, r, cp.b, i)
        const ids = cmd.flatMap((o) => (o.type === 'march' ? o.ids : []))
        expect(ids).toEqual([i ? guard.id : carrier.id])
        for (let n = 0; n < field.defend + 220 && cp.b.mode === 'play'; n++) {
          fightOn(cp.s, cp.b, r, n ? [] : cmd)
          if (cp.b.mode === 'play' && !cp.b.flags[1 - i]) throw Error('Lost the other post')
        }
        expect(cp.b.mode).toBe('order')
        expect(atCheckpoint(cp.s, cp.b, r).b.control).toMatchObject({ landing: r.hero, recall: r.hero })
        restored++
      }
    }
  })
  expect(restored).toBe(4)
})

test('direct orders can abandon the landing or bring relief before a family falls', () => {
  const r = { ...fromRoute('AABAAAA'), hero: 0, friend: 1, rival: 7, seed: 298784 }
  let attempted = false
  play(r, 'B', true, 0, (state, battle) => {
    if (battle.mode !== 'order') return
    const { s, b } = loseQuay(state, battle, r)
    expect(b.exposed).toBe(1)
    expect(b.roll).toEqual([])
    const cp = atCheckpoint(s, b, r)
    fightOn(cp.s, cp.b, r, march(cp.s, r, cp.b))
    for (let i = 0; i < 1500 && cp.b.mode === 'play'; i++) fightOn(cp.s, cp.b, r)
    expect(cp.b.mode).toBe('won')
    expect(cp.b.roll).toEqual([0, 1, 2, 3, 4, 5])
    for (let i = 0; i < op.pressure && b.mode === 'play'; i++) {
      expect(s.workers.slice(0, fleet.passengers).every((w) => w.aboard !== -1 && w.hp !== 0)).toBe(true)
      fightOn(s, b, r)
    }
    expect(b.lost).toBe('workers')
    expect(s.workers.slice(0, fleet.passengers).some((w) => w.aboard === -1 || w.hp === 0)).toBe(true)
    attempted = true
  })
  expect(attempted).toBe(true)
})
