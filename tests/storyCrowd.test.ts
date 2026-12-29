import { test, expect } from 'vitest'
import { choreography as cue, field, operations as op } from '../src/data/stories'
import { doorKnocks } from '../src/data/storyFilm'
import { fieldBeat } from '../src/storyPercussion'
import { type Battle, helpStand, objectiveHeld, returnEscort, dispatch } from '../src/sim/storyBattle'
import { validCheckpoint } from '../src/sim/storyRecords'
import { snapshot } from '../src/match'
import { atCheckpoint, fromRoute, play } from './storyPlay'
import { fightOn } from './storyRetake'
import { cutOff, leaveSquare } from './storyFestival'

for (const orders of ['AAAAAAAABBB', 'AABAABBAAAA'])
  for (const choice of ['A', 'B'] as const) {
    const r = fromRoute(orders)
    test(orders + choice + ' · two stands, one rescue and the fan all have to arrive', () => {
      const milestones = new Set<string>()
      let early = 0
      const door: number[] = []
      const { b } = play(r, choice, true, 30, (s, b) => {
        function reject(...changes: Partial<Battle>[]) {
          const world = snapshot(s, '')
          expect(validCheckpoint(r, b, world)).toBe(true)
          for (const entry of changes)
            expect(validCheckpoint(r, { ...b, ...entry }, world), Object.keys(entry)[0]).toBe(false)
        }
        if (b.phase === 3 && b.elapsed <= 40 && fieldBeat(b, s.tick)) door.push(b.elapsed)
        if (b.phase === 4 && b.elapsed === 5) {
          reject({
            pending: undefined,
            parade: [{ role: 'east', at: { x: 1, z: 1 }, path: [], danger: 0, arrived: true, start: s.tick }],
          })
          milestones.add('cordon')
        }
        if (b.mode === 'order') {
          reject({ parade: b.parade.slice(0, 1) }, { parade: [...b.parade].reverse() })
          milestones.add('stands')
        }
        if (b.phase !== 7) return
        if (b.elapsed === 0) {
          reject({
            parade: b.parade.map((v, i) =>
              i === 2 ? { ...v, role: choice === 'A' ? 'children' : 'band' } : v,
            ),
          })
          milestones.add('rescue')
        }
        if (b.flags[0] && b.parade.some((p) => !p.arrived)) {
          expect(objectiveHeld(s, b, 0)).toBe(false)
          early++
        }
        if (b.sent === s.tick) {
          expect(b.distracted).toEqual(choice === 'A' ? b.reserve!.slice(1) : undefined)
          reject({ distracted: choice === 'A' ? [] : b.reserve?.slice(1) }, { reserve: b.reserve!.slice(1) })
          milestones.add('counter')
        }
        if (b.held === 9 && !milestones.has('full')) {
          expect(objectiveHeld(s, b, 0)).toBe(true)
          expect(b.progress).toBe(3)
          reject(
            { progress: 2 },
            { parade: b.parade.map((p, i) => (i === 1 ? { ...p, at: { x: 1, z: 1 } } : p)) },
            { cargo: b.cargo.map((c) => ({ ...c, id: undefined })) },
          )
          milestones.add('full')
        }
      })
      expect(b.mode).toBe('won')
      expect(door).toEqual([...doorKnocks.strikes])
      expect(early).toBeGreaterThan(0)
      expect([...milestones]).toEqual(['cordon', 'stands', 'rescue', 'counter', 'full'])
    })
  }

for (const choice of ['A', 'B'] as const) {
  const r = fromRoute('AAAAAAAABBB')
  test('At the fountain · ' + choice + ' · repair a split, return the fan and keep the watch', () => {
    const started = new Set<number>()
    let fans = 0
    play(r, choice, true, 30, (s, b) => {
      const i = b.phase - 5
      if (i >= 0 && i < 3 && b.elapsed === 0 && !started.has(i)) {
        started.add(i)
        const cp = cutOff(s, b, r, choice, i)
        expect(helpStand(cp.s, cp.b, i + 1)).toEqual([])
        const orders = helpStand(cp.s, cp.b, i)
        const posted = orders[0]
        expect(posted?.type).toBe('march')
        if (posted?.type !== 'march') throw Error('Missing relief')
        expect(posted.ids).toHaveLength(op.patrol)
        expect(posted.ids).not.toContain(cp.b.cargo[0]?.id)
        expect(orders[1]).toMatchObject({ type: 'march', append: true, ids: posted.ids })
        fightOn(cp.s, cp.b, r, orders)
        const next = atCheckpoint(cp.s, cp.b, r)
        for (let n = 0; n < 370 && !next.b.parade[i]!.arrived && next.b.mode === 'play'; n++)
          fightOn(next.s, next.b, r)
        expect(next.b.parade[i]!.danger).toBeLessThan(cue.escortDanger)
        expect(next.b.parade[i]!.arrived).toBe(true)
      }
      if (b.phase !== 7 || b.held !== 18 || fans) return
      for (const lost of [false, true]) {
        const cp = leaveSquare(s, b, r, lost)
        expect(cp.b.held).toBe(0)
        expect(cp.b.progress).toBe(3)
        expect(objectiveHeld(cp.s, cp.b, 0)).toBe(false)
        const orders = returnEscort(cp.s, cp.b, 0)
        expect(orders).toHaveLength(lost ? 2 : 1)
        expect(orders).toEqual(dispatch(cp.s, r, cp.b, 0, true))
        let first = 0
        for (let n = 0; n < 450 && cp.b.mode === 'play'; n++) {
          fightOn(cp.s, cp.b, r, n ? [] : orders)
          if (!first && cp.b.held) first = cp.s.tick
        }
        expect(cp.b.mode).toBe('won')
        expect(cp.s.tick - first + 1).toBe(field.defend)
        fans++
      }
    })
    expect([started.size, fans]).toEqual([3, 2])
  })
}
