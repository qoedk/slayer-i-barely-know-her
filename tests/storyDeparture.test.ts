import { test, expect } from 'vitest'
import {
  advance,
  dispatch,
  filterCommands,
  order,
  prepare,
  resume,
  type Battle,
} from '../src/sim/storyBattle'
import { setupFor, type Run } from '../src/sim/stories'
import { type State, type Order, start, step } from '../src/sim/harbour'
import { validCheckpoint } from '../src/sim/storyRecords'
import { crew } from '../src/sim/storyEvents'
import { departure, field } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { snapshot } from '../src/match'
import { script } from '../src/i18n/storyScript'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

type Watch = { s: State; b: Battle; r: Run }
function begin() {
  const r = fromRoute('BAAAABB', 1)
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  return { r, s, b }
}
function move({ s, b, r }: Watch, cmd: Order[] = [], time = 1) {
  filterCommands(s, b, cmd)
  for (let i = 0; i < time && b.mode === 'play'; i++) {
    step(s, i ? [] : cmd)
    advance(s, r, b)
  }
}
function copy({ s, b, r }: Watch) {
  return { ...atCheckpoint(s, b, r), r }
}
test('a live battery attacks the unprotected transport with a real delay and survives a save in flight', () => {
  const x = begin()
  const { s, b, r } = x
  const health = crew(s, b)!.hp
  const sail: Order[] = [{ type: 'realm', action: 'sail', index: b.flagship!, p: at('offing') }]
  filterCommands(s, b, sail)
  expect(sail).toHaveLength(0)
  move(x, [], departure.grace + departure.flight - 1)
  expect(b.departure!.shots).toBe(1)
  expect(crew(s, b)!.hp).toBe(health)
  const f = copy(x)
  for (const a of [x, f]) {
    move(a)
    expect(crew(a.s, a.b)!.hp).toBe(health - departure.shot)
    expect(a.b.departure!.shell?.hit).toBe(true)
  }
  move(x, [], 1200)
  expect(x.b).toMatchObject({ mode: 'lost', lost: 'ship' })
  move(f, march(f.s, r, f.b), 580)
  expect(f.b.mode).toBe('play')
  expect(f.b.phase).toBe(1)
})
test('the queen and transport must meet at the pier, and the gate cannot be given away early', () => {
  const x = begin()
  const { s, b, r } = x
  move(x, march(s, r, b), 487)
  expect(b.phase).toBe(1)
  const cmd = march(s, r, b)
  move(
    x,
    cmd.filter((c) => c.type !== 'move'),
    430,
  )
  expect(b.flags).toEqual([true, true])
  expect(b.held).toBe(0)
  expect(s.aboard).toBeUndefined()
  expect(order(r, b, 'byoc2', 'B')).toBe(false)
  move(
    x,
    cmd.filter((c) => c.type === 'move'),
    250,
  )
  expect(b.mode).toBe('order')
  expect(crew(s, b)!.queen).toBe(true)
  expect(b.crewIds!.length).toBeGreaterThanOrEqual(departure.minGuard)
  const raw = snapshot(s, '')
  const d = b.departure!
  expect(validCheckpoint(r, { ...b, departure: { ...d, launch: 1 } }, raw)).toBe(false)
  expect(validCheckpoint(r, { ...b, crewIds: [0, 1] }, raw)).toBe(false)
  expect(validCheckpoint(r, { ...b, mode: 'pledge' }, raw)).toBe(false)
  expect(validCheckpoint(r, { ...b, departure: undefined }, raw)).toBe(false)
  for (const tactic of ['A', 'B'] as const) {
    const c = copy(x)
    expect(order(r, c.b, 'byoc2', tactic)).toBe(true)
    c.b.frame = 2
    const saved = copy(c)
    expect(saved.b).toMatchObject({ mode: 'pledge', pending: tactic, frame: 2 })
    expect(order(r, saved.b, 'byoc2', tactic)).toBe(false)
    expect(script(r, 'pledge', tactic).map((t) => t.shot)).toEqual([
      tactic === 'A' ? 'riverGate' : 'hillGate',
      'spareKeys',
      'captainKeys',
      'guestBoat',
      'dispatches',
    ])
    expect(script(r, 'won', tactic).map((t) => t.shot)).toEqual(['rowers'])
    expect(r.orders).toBe('B')
    resume(r, saved.b)
    expect(saved.b.frame).toBe(0)
    move(saved, dispatch(saved.s, r, saved.b, 0), 440)
    expect(saved.b.held).toBe(0)
    expect(saved.b.departure!.sailed).toBeGreaterThan(0)
    expect(saved.b.flags).toEqual([true, false])
    const check = copy(saved)
    move(check, dispatch(check.s, r, check.b, 1), 480)
    expect(check.b.mode).toBe('won')
    expect(check.b.pending).toBe(tactic)
  }
})
test('when the last home guards have boarded, the garrison answers the march signal', () => {
  const r = fromRoute('BAAAABB', 1)
  let tested = false
  play(r, 'A', true, 60, (s, b) => {
    if (b.departure?.sailed !== s.tick) return
    const x = copy({ s, b, r })
    const watch = x.b.departure!
    const guard = x.s.war.army.filter((u) => watch.relief.includes(u.id))
    x.s.war.army = guard
    const cmd = dispatch(x.s, r, x.b, 0)
    const ids = cmd.flatMap((c) => (c.type === 'march' ? c.ids : []))
    expect(ids).toEqual(watch.relief)
    const broken = copy(x)
    broken.s.war.army = []
    move(broken)
    expect(broken.b.lost).toBe('routed')
    const paper = x.s.realm.ships.find((v) => v.id === watch.letters[0])!
    paper.x -= 2
    expect(validCheckpoint(r, x.b, snapshot(x.s, ''))).toBe(false)
    move(x)
    expect(x.b.lost).toBe('dispatch')
    tested = true
  })
  expect(tested).toBe(true)
})
for (const tactic of ['A', 'B'] as const)
  test(tactic + ' · three dispatch boats, one guest and a relief company at the post left behind', () => {
    const r = fromRoute('AAAAABB', 1)
    const friend = tactic === 'A' ? 'riverGate' : 'hillFort'
    const player = tactic === 'A' ? 'hillFort' : 'riverGate'
    let withdrawn = false
    const { s, b } = play(r, tactic, true, 30, (s, b) => {
      if (!b.departure!.launch || b.mode !== 'play') return
      const watch = b.departure!
      expect(watch.post).toBe(friend)
      expect(b.control![friend]).toBe(r.friend)
      if (b.held !== field.defend - 1 || withdrawn) return
      withdrawn = true
      const x = copy({ s, b, r })
      const ids = [b.flagship!, ...watch.letters]
      const forbidden: Order[] = ids.flatMap((index) =>
        (['land', 'load', 'board', 'beach'] as const).map((action) => ({
          type: 'realm',
          action,
          index,
          p: at('quay'),
        })),
      )
      for (const index of watch.letters)
        forbidden.push({ type: 'realm', action: 'sail', index, p: at('quay') })
      filterCommands(x.s, x.b, forbidden)
      expect(forbidden).toEqual([])
      expect(validCheckpoint(r, { ...b, departure: { ...watch, post: player } }, snapshot(s, ''))).toBe(false)
      expect(validCheckpoint(r, { ...b, departure: { ...watch, letters: [1, 1, 1] } }, snapshot(s, ''))).toBe(
        false,
      )
      const v = crew(x.s, x.b)!
      v.hp = 0
      move(x)
      expect(x.b.mode).toBe('lost')
      expect(x.b.pending).toBe(tactic)
      expect(x.b.lost).toBe('ship')
    })
    expect(withdrawn).toBe(true)
    expect(b.mode).toBe('won')
    expect(b.heldSites.slice(-2)).toEqual([player, 'offing'])
    expect(b.departure!.letters).toHaveLength(3)
    expect(crew(s, b)!.army.map((u) => u.id)).toEqual(b.crewIds)
    expect(s.aboard).toBe(b.flagship)
  })
