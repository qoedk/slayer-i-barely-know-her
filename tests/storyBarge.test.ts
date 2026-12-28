import { expect, test } from 'vitest'
import { field, operations, choreography } from '../src/data/stories'
import { prepare, resume, advance, filterCommands } from '../src/sim/storyBattle'
import { setupFor } from '../src/sim/stories'
import { start, step } from '../src/sim/harbour'
import { crew, closeTo } from '../src/sim/storyEvents'
import { lockWindow } from '../src/sim/storyBarge'
import { atCheckpoint, fixed, march } from './storyPlay'

for (const orders of ['AAA', 'AAB']) {
  const r = { ...fixed, orders }
  test('catch the funeral barge with a real boarding party · ' + orders, () => {
    let s = start(setupFor(r)),
      b = prepare(s, r)
    resume(r, b)
    const riders = orders[2] === 'A'
    let mid = false
    while (b.mode === 'play') {
      const commands = b.elapsed === 40 ? march(s, r, b) : []
      filterCommands(s, b, commands)
      step(s, commands)
      advance(s, r, b)
      const launch = crew(s, b)
      if (!launch?.army.length) expect(b.held < field.defend).toBe(true)
      if (b.block !== undefined && b.held === 55) {
        expect(launch?.army).toHaveLength(2)
        expect(b.crewIds).toEqual(launch?.army.map((u) => u.id))
        expect(s.war.army.some((u) => b.crewIds?.includes(u.id))).toBe(false)
        expect(closeTo(launch!, b.parade[0]!.at, operations.lockReach)).toBe(true)
        const copy = atCheckpoint(s, b, r)
        expect(lockWindow(copy.s, copy.b)).toBe(lockWindow(s, b))
        s = copy.s
        b = copy.b
        mid = true
      }
    }
    expect(mid).toBe(true)
    expect(b.mode).toBe('reveal')
    expect(b.pending).toBeUndefined()
    expect(b.heldSites).toEqual(riders ? ['riders', 'lock'] : ['signal', 'launch', 'hawser'])
    if (riders) expect(b.parade[0]!.at.z).toBeCloseTo(choreography.lastLock.z, 0)
    else expect(b.parade[0]!.at.z).toBeGreaterThan(choreography.lastLock.z)
  })
  test('let the funeral barge pass · ' + orders, () => {
    const s = start(setupFor(r)),
      b = prepare(s, r)
    resume(r, b)
    while (b.mode === 'play') {
      step(s, [])
      advance(s, r, b)
    }
    expect(b.mode).toBe('lost')
    expect(b.lost).toBe('barge')
    expect(b.pending).toBeUndefined()
    expect(lockWindow(s, b)).toBe(0)
    expect(b.turns).toBe(2)
  })
}
