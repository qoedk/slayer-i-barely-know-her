import { expect, test } from 'vitest'
import { field, operations, choreography } from '../src/data/stories'
import { district } from '../src/data/storyMaps'
import { prepare, resume, advance, filterCommands, objectiveHeld } from '../src/sim/storyBattle'
import { setupFor } from '../src/sim/stories'
import { start, step, type Order } from '../src/sim/harbour'
import { crew, closeTo } from '../src/sim/storyEvents'
import { alongside, lockArrival, lockWindow } from '../src/sim/storyBarge'
import { snapshot } from '../src/match'
import { validCheckpoint } from '../src/sim/storyRecords'
import { lockParty } from './storyEscort'
import { atCheckpoint, fixed, march, play } from './storyPlay'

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
        expect(alongside(s, b)).toBe(true)
        const valid = () => validCheckpoint(r, b, snapshot(s, ''))
        expect(valid()).toBe(true)
        const original = launch!.court
        launch!.court = r.hero
        expect(valid()).toBe(false)
        launch!.court = original
        b.crewIds!.reverse()
        expect(valid()).toBe(false)
        b.crewIds!.reverse()
        b.block--
        expect(valid()).toBe(false)
        b.block++
        const path = b.parade[0]!.path
        b.parade[0]!.path = []
        expect(valid()).toBe(false)
        b.parade[0]!.path = path
        const z = b.parade[0]!.at.z
        b.parade[0]!.at.z += 1
        expect(valid()).toBe(false)
        b.parade[0]!.at.z = z
        expect(valid()).toBe(true)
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
    const end = lockWindow(s, b)
    const stops: number[] = []
    while (b.mode === 'play') {
      step(s, [])
      advance(s, r, b)
      if ((b.turns ?? 0) > stops.length) stops.push(s.tick)
      if (s.tick + lockWindow(s, b) !== end) throw Error('The pursuit clock drifted at ' + s.tick)
    }
    expect(stops).toEqual([lockArrival(0), lockArrival(1)])
    expect(s.tick).toBe(end)
    expect(end).toBe(lockArrival(2))
    expect(b.mode).toBe('lost')
    expect(b.lost).toBe('barge')
    expect(b.pending).toBeUndefined()
    expect(lockWindow(s, b)).toBe(0)
    expect(b.turns).toBe(2)
  })
}

const riders = { ...fixed, orders: 'AAA' }
test('one sentry can shut the gate but cannot board alone', () => {
  const { s, b } = lockParty(riders, 1, lockArrival(2) + 25)
  expect(b.block).toBe(lockArrival(2))
  expect(b.flags[0]).toBe(true)
  expect(objectiveHeld(s, b, 0)).toBe(false)
  expect(crew(s, b)?.army).toHaveLength(0)
  expect(alongside(s, b)).toBe(false)
  expect(b.held).toBe(0)
  const turn = b.turns
  b.turns = 1
  expect(validCheckpoint(riders, b, snapshot(s, ''))).toBe(false)
  b.turns = turn
  const p = b.parade[0]!
  p.pause!++
  expect(validCheckpoint(riders, b, snapshot(s, ''))).toBe(false)
  p.pause!--
  expect(validCheckpoint(riders, b, snapshot(s, ''))).toBe(true)
})
test('one boards while the second keeps watch and can still lose the ship', () => {
  const { s, b } = lockParty(riders, 2, 300)
  expect(crew(s, b)?.army).toHaveLength(1)
  expect(objectiveHeld(s, b, 0)).toBe(false)
  while (b.mode === 'play') {
    step(s, [])
    advance(s, riders, b)
  }
  expect(b.lost).toBe('ship')
  expect(b.pending).toBeUndefined()
})
for (const late of [0, 1]) {
  test(
    'reload at the gate and call reinforcements ' + (late ? 'one tick late' : 'on the last possible tick'),
    () => {
      const end = lockArrival(2) + operations.lockHalt
      // Twenty-six ticks from order to second boarding. The first tick
      // of the hold is the tick that guard steps aboard.
      const { s, b } = lockParty(riders, 1, end - field.defend - 25 + late)
      const orders = march(s, riders, b)
      filterCommands(s, b, orders)
      while (b.mode === 'play') {
        step(s, orders.splice(0))
        advance(s, riders, b)
        if (s.tick === end - 1) atCheckpoint(s, b, riders)
      }
      expect(b.lost).toBe(late ? 'barge' : undefined)
      expect(b.mode).toBe(late ? 'lost' : 'reveal')
      expect(s.tick).toBe(end + late)
      expect(b.pending).toBeUndefined()
    },
  )
}
for (const hero of [2, 9, 13, 14]) {
  test('send relief while the signal guard covers the boat · ' + hero, () => {
    const r = { ...fixed, orders: 'ABB', hero, friend: hero === 13 ? 2 : 6 }
    const { s, b } = play(r, 'A', true, 120)
    expect(b.mode).toBe('won')
    expect(crew(s, b)?.hp).toBeGreaterThan(0)
    expect(b.pending).toBe('A')
    expect(b.heldSites).toEqual(['signal', 'launch', 'hawser'])
  })
}

for (const orders of ['AAA', 'AAB']) {
  test('leaving the bank resets the hold but not the escape clock · ' + orders, () => {
    const r = { ...fixed, orders }
    let s = start(setupFor(r)),
      b = prepare(s, r)
    resume(r, b)
    let stop: number | undefined,
      recovered = 0
    while (b.mode === 'play') {
      const commands: Order[] = b.elapsed === 30 ? march(s, r, b) : []
      if (b.block !== undefined && b.held === 21 && stop === undefined) {
        const launch = crew(s, b)!
        stop = b.block
        // Stale ship buttons may not remove either of the two guards.
        const stale: Order[] = [
          { type: 'realm', action: 'land', index: launch.id, p: district.assembly },
          { type: 'realm', action: 'sail', index: launch.id, p: district.mouth },
        ]
        filterCommands(s, b, stale)
        expect(stale).toEqual([])
        commands.push({
          type: 'march',
          ids: s.war.army.filter((u) => u.hp).map((u) => u.id),
          target: district.assembly,
        })
      }
      if (stop !== undefined && b.held === 0 && !recovered) {
        const saved = atCheckpoint(s, b, r)
        s = saved.s
        b = saved.b
        expect(alongside(s, b)).toBe(true)
        expect(b.block).toBe(stop)
        expect(lockWindow(s, b)).toBe(stop + operations.lockHalt - s.tick)
        commands.push(...march(s, r, b))
        recovered = s.tick
      }
      filterCommands(s, b, commands)
      step(s, commands)
      advance(s, r, b)
    }
    expect(recovered).toBeGreaterThan(0)
    expect(s.tick - recovered).toBeGreaterThanOrEqual(field.defend)
    expect(b.block).toBe(stop)
    expect(b.mode).toBe('reveal')
  })
}
