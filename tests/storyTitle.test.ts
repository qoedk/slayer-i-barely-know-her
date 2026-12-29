import { expect, test } from 'vitest'
import { field } from '../src/data/stories'
import { snapshot } from '../src/match'
import { validCheckpoint } from '../src/sim/storyRecords'
import { closeTo, crew } from '../src/sim/storyEvents'
import { dispatch, objectiveHeld, point, type Battle } from '../src/sim/storyBattle'
import { atCheckpoint, fromRoute, play } from './storyPlay'
import { fightOn, leavePost } from './storyRetake'

for (const orders of ['ABAAABA', 'BAAAABB'])
  for (const tactic of ['A', 'B'] as const) {
    const r = fromRoute(orders)
    test(orders + ' · ' + tactic + ' · the landing, tower and relief column are earned', () => {
      const moments: string[] = []
      const { b } = play(r, tactic, true, 30, (s, b) => {
        function verify(label: string, ...edits: Partial<Battle>[]) {
          moments.push(label)
          const data = snapshot(s, '')
          expect(validCheckpoint(r, b, data)).toBe(true)
          for (const edit of edits) expect(validCheckpoint(r, { ...b, ...edit }, data)).toBe(false)
        }
        if (s.tick === 1) {
          verify('approach', { assists: orders[6] === 'A' ? [] : ['marine'] }, { recalled: 'tower' })
          if (tactic === 'A') {
            verify('water', { crewIds: b.crewIds!.slice(1) }, { flagship: b.flagship! + 1 })
            const cp = atCheckpoint(s, b, r)
            crew(cp.s, cp.b)!.army[0]!.court = r.hero
            expect(validCheckpoint(r, b, snapshot(cp.s, ''))).toBe(false)
          }
        }
        if (b.phase === 1 && b.elapsed === 1) {
          verify(
            'tower',
            { recalled: b.recalled ? undefined : 'tower' },
            { pending: tactic === 'A' ? 'B' : 'A' },
          )
          if (tactic === 'A') verify('ashore', { landed: undefined }, { landed: b.landed!.slice(1) })
        }
        if (b.sent === s.tick)
          verify(
            'breach',
            { control: {} },
            { warning: undefined },
            { counter: 1 },
            { reserve: [] },
            { sent: s.tick + 1 },
          )
        if (b.held === field.hold - 1)
          verify(
            'hold',
            { flags: [true, false] },
            { contested: [true, false] },
            { started: false },
            { sent: undefined },
          )
      })
      expect(b.mode).toBe('won')
      expect(moments).toEqual(
        tactic === 'A'
          ? ['approach', 'water', 'tower', 'ashore', 'breach', 'hold']
          : ['approach', 'tower', 'breach', 'hold'],
      )
    })
    test(orders + ' · ' + tactic + ' · one March retakes a vacant post without abandoning the other', () => {
      let checked = 0
      play(r, tactic, true, 30, (s, b) => {
        if (
          checked ||
          b.phase !== 2 ||
          b.held < 48 ||
          s.war.guards.some((g) => g.hp && b.reserve?.includes(g.id))
        )
          return
        for (const [i, mark] of (['tower', 'palace'] as const).entries()) {
          const cp = leavePost(s, b, r, i)
          const opposite = point(b, i ? 'tower' : 'palace')
          expect(cp.b.held).toBe(0)
          expect(cp.b.started).toBe(true)
          expect(objectiveHeld(cp.s, cp.b, i)).toBe(false)
          expect(objectiveHeld(cp.s, cp.b, 1 - i)).toBe(true)
          const cmd = dispatch(cp.s, r, cp.b, i)
          const ids = cmd.flatMap((o) => (o.type === 'march' ? o.ids : []))
          expect(ids.length).toBeGreaterThan(0)
          expect(
            cp.s.war.army.filter((u) => ids.includes(u.id) && closeTo(u.position, opposite, field.radius)),
          ).toEqual([])
          let held = 0
          for (let n = 0; n < field.hold + 220 && cp.b.mode === 'play'; n++) {
            fightOn(cp.s, cp.b, r, n ? [] : cmd)
            if (cp.b.mode === 'play') {
              if (!cp.b.flags[1 - i]) throw Error('Lost the other post while retaking ' + mark)
              held = cp.b.held
            }
          }
          expect(held).toBe(field.hold - 1)
          expect(cp.b.mode).toBe('won')
          expect(atCheckpoint(cp.s, cp.b, r).b.pending).toBe(tactic)
          checked++
        }
      })
      expect(checked).toBe(2)
    })
  }

test('the last sentry cannot hold two posts, but a paid recruit can still retake the palace', () => {
  const r = fromRoute('BAAAABB')
  let checked = false
  play(r, 'B', true, 30, (world, battle) => {
    if (checked || battle.phase !== 2 || battle.held !== 120) return
    const { s, b } = atCheckpoint(world, battle, r)
    const tower = point(b, 'tower')
    s.war.army = s.war.army.filter((u) => u.hp && closeTo(u.position, tower, field.radius)).slice(0, 1)
    fightOn(s, b, r)
    expect(b.flags).toEqual([true, false])
    expect(b.held).toBe(0)
    expect(dispatch(s, r, b, 1)).toEqual([])
    const alone = atCheckpoint(s, b, r)
    alone.s.war.army = []
    Object.assign(alone.s.stock, { grain: 0, timber: 0, ore: 0 })
    fightOn(alone.s, alone.b, r)
    expect(alone.b).toMatchObject({ mode: 'lost', lost: 'routed', pending: 'B', held: 0 })
    expect(validCheckpoint(r, alone.b, snapshot(alone.s, ''))).toBe(false)
    const site = s.nextSite
    const timber = s.stock.timber
    fightOn(s, b, r, [{ type: 'place', kind: 'barracks', target: { x: 19, z: -5 }, ids: [4, 5] }])
    expect(s.stock.timber).toBeLessThan(timber)
    for (let n = 0; n < 460 && !s.war.camp.some((c) => c.site === site); n++) fightOn(s, b, r)
    expect(s.war.camp.some((c) => c.site === site)).toBe(true)
    const grain = s.stock.grain
    fightOn(s, b, r, [{ type: 'enlist', kind: 'guard', site }])
    expect(s.stock.grain).toBeLessThan(grain)
    const noWatch = atCheckpoint(s, b, r)
    noWatch.s.war.army = []
    fightOn(noWatch.s, noWatch.b, r)
    expect(noWatch.b.mode).toBe('play')
    const cp = atCheckpoint(s, b, r)
    for (let n = 0; n < 300 && cp.s.war.army.length < 2; n++) fightOn(cp.s, cp.b, r)
    expect(cp.s.war.army).toHaveLength(2)
    const cmd = dispatch(cp.s, r, cp.b, 1)
    expect(cmd.flatMap((c) => (c.type === 'march' ? c.ids : []))).toEqual([cp.s.war.army[1]!.id])
    for (let n = 0; n < 1500 && cp.b.mode === 'play'; n++) fightOn(cp.s, cp.b, r, n ? [] : cmd)
    expect(cp.b.mode).toBe('won')
    checked = true
  })
  expect(checked).toBe(true)
})
