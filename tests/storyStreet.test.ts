import { test, expect } from 'vitest'
import { choreography as cue, field, operations as op } from '../src/data/stories'
import { beamDrop, beamStrikes } from '../src/data/storyFilm'
import { locationOf, district } from '../src/data/storyMaps'
import { fieldBeat } from '../src/storyPercussion'
import { type Battle, helpStand, objectiveHeld, dispatch } from '../src/sim/storyBattle'
import { validCheckpoint } from '../src/sim/storyRecords'
import { snapshot } from '../src/match'
import { atCheckpoint, fromRoute, play } from './storyPlay'
import { fightOn, leavePost } from './storyRetake'
import { cutOff, leaveSquare, withdraw } from './storyFestival'

for (const [orders, owner, choice, delay] of [
  ['AAABABBBBAB', 'Both', 'A', 0],
  ['AABBABBBBAB', 'Both', 'B', 0],
  ['AABBABBBABA', 'Both', 'B', 60],
  ['AABBABBBAAB', 'Yrsa', 'A', 120],
  ['AABBABBBBBB', 'Autumn', 'B', 60],
  ['AABBABBBBBB', 'Autumn', 'A', 120],
] as const) {
  const r = { ...fromRoute(orders), owner }
  test(orders + choice + ' · ' + owner + ' · hold the posts and escort both riders', () => {
    const seen = new Set<string>()
    const strikes: number[] = []
    let premature = 0
    const result = play(r, choice, true, delay, (s, b) => {
      function reject(...changes: Partial<Battle>[]) {
        const world = snapshot(s, '')
        expect(validCheckpoint(r, b, world)).toBe(true)
        for (const change of changes)
          expect(validCheckpoint(r, { ...b, ...change }, world), Object.keys(change)[0]).toBe(false)
      }
      if (b.phase === 3 && b.sent === s.tick) {
        expect(b.reserve).toHaveLength(op.waveSize + op.patrol)
        const ship = owner === 'Autumn' ? { flagship: 1 } : { crewIds: b.crewIds!.slice(1) }
        reject(
          ship,
          { otherLane: undefined },
          { control: { ...b.control, crossing: undefined } },
          { reserve: b.reserve!.slice(1) },
        )
        seen.add('posts')
      }
      if (b.phase === 5 && b.elapsed === 1) {
        const p = b.parade[0]!
        reject(
          { parade: [] },
          { parade: [{ ...p, role: 'band' }] },
          { parade: [{ ...p, start: p.start + 1 }] },
        )
        seen.add('first')
      }
      if (b.phase !== 6) return
      const [a, c] = b.parade
      if (b.elapsed === 1) {
        expect(c!.start).toBe(s.tick - 1 + op.feed)
        reject(
          { parade: [c!, a!] },
          { parade: [a!, { ...c!, start: s.tick }] },
          { alignedAt: s.tick },
          { late: s.tick },
        )
        seen.add('second')
      }
      if (b.flags[0] && (!a!.arrived || !c!.arrived) && objectiveHeld(s, b, 0)) premature++
      if (b.late === s.tick) {
        reject({ late: undefined }, { late: s.tick + 1 })
        expect(b.parade.filter((p) => p.waiting)).toHaveLength(1)
      }
      if (b.alignedAt === s.tick) {
        for (const p of b.parade) expect(p.at).toEqual(district.street.junction)
        reject(
          { alignedAt: s.tick + 1 },
          { progress: 1 },
          { parade: [{ ...a!, path: [], waiting: true }, c!] },
        )
        seen.add('together')
      }
      if (b.sent === s.tick) {
        expect(b.reserve).toHaveLength(choice === 'A' ? op.waveSize : op.patrol)
        reject({ caution: 'orchardGate' }, { counter: op.counterTime }, { warning: 'outpost' })
        seen.add('attack')
      }
      if (b.held === 1) {
        expect(b.late).toBeUndefined()
        expect(b.progress).toBe(2)
        reject(
          { progress: 1 },
          { alignedAt: undefined },
          { parade: [{ ...a!, at: locationOf('fringe') }, c!] },
        )
        const old = atCheckpoint(s, { ...b, late: s.tick }, r)
        fightOn(old.s, old.b, r)
        expect(old.b.late).toBeUndefined()
        seen.add('arch')
      }
      if (fieldBeat(b, s.tick) === 'knock') strikes.push(b.held)
    })
    expect(result.b.mode).toBe('won')
    expect([...seen].sort()).toEqual(['arch', 'attack', 'first', 'posts', 'second', 'together'])
    expect(premature).toBe(0)
    expect(strikes).toEqual(beamStrikes)
    expect(strikes.map(beamDrop)).toEqual([1, 2])
    expect(beamDrop(0)).toBe(0)
  })
}

for (const choice of ['A', 'B'] as const) {
  const r = fromRoute('AAABABBBAAA')
  test('Street ' + choice + ' · retake a post, rescue a column and return the fan', () => {
    let count = 0
    const { b } = play(r, choice, true, 30, (s, b) => {
      if (b.phase === 3 && b.held === 48) {
        const cp = leavePost(s, b, r, 1)
        expect(cp.b.flags).toEqual([true, false, true])
        expect(cp.b.held).toBe(0)
        const orders = dispatch(cp.s, r, cp.b, 1)
        for (let i = 0; i < 300 && !cp.b.held; i++) fightOn(cp.s, cp.b, r, i ? [] : orders)
        expect(cp.b.held).toBe(1)
        count++
      }
      if (b.phase !== 6) return
      if (!b.elapsed) {
        const cp = cutOff(s, b, r, choice, 0)
        const abandoned = atCheckpoint(cp.s, cp.b, r)
        withdraw(abandoned.s, abandoned.b, r, 0)
        for (let i = 0; i < cue.escortDanger && abandoned.b.mode === 'play'; i++)
          fightOn(abandoned.s, abandoned.b, r)
        expect(abandoned.b.lost).toBe('column')
        const orders = helpStand(cp.s, cp.b, 0)
        expect(orders).toHaveLength(2)
        const front = cp.b.parade[0]!
        for (let i = 0; i < cue.escortDanger && front.danger; i++) fightOn(cp.s, cp.b, r, i ? [] : orders)
        expect(front.danger).toBe(0)
        const advance = dispatch(cp.s, r, cp.b, 0)
        for (let i = 0; i < 500 && !cp.b.parade.every((p) => p.arrived); i++)
          fightOn(cp.s, cp.b, r, i ? [] : advance)
        expect(cp.b.parade.every((p) => p.arrived)).toBe(true)
        count++
      }
      if (b.held === 55) {
        const cp = leaveSquare(s, b, r, choice === 'B')
        const orders = dispatch(cp.s, r, cp.b, 0, true)
        expect(objectiveHeld(cp.s, cp.b, 0)).toBe(false)
        expect(orders[0]).toMatchObject({ type: 'march', ids: [expect.any(Number)] })
        expect(orders.at(-1)).toMatchObject({ target: locationOf('arch') })
        // Both riders can wait for more than a minute. Only the normal
        // mission clock should keep running once they are together.
        for (let i = 0; i < cue.processionTimeout + 1 && cp.b.mode === 'play'; i++) fightOn(cp.s, cp.b, r)
        expect(cp.b.mode).toBe('play')
        expect(cp.b.held).toBe(0)
        const check = atCheckpoint(cp.s, cp.b, r)
        let first = 0
        for (let i = 0; i < 500 && check.b.mode === 'play'; i++) {
          fightOn(check.s, check.b, r, i ? [] : orders)
          if (check.b.held === 1) first = check.s.tick
        }
        expect(check.b.mode).toBe('won')
        expect(check.s.tick - first + 1).toBe(field.defend)
        count++
      }
    })
    expect(b.mode).toBe('won')
    expect(count).toBe(3)
  })
}
