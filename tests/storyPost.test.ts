import { test, expect } from 'vitest'
import { advance, dispatch, filterCommands, prepare, resume, type Battle } from '../src/sim/storyBattle'
import { setupFor, type Run } from '../src/sim/stories'
import { type State, type Order, start, step } from '../src/sim/harbour'
import { validCheckpoint } from '../src/sim/storyRecords'
import { crew } from '../src/sim/storyEvents'
import { barge, gatehouse } from '../src/sim/storyPost'
import { field, operations, postHouse as post } from '../src/data/stories'
import { campaignRules } from '../src/data/saga'
import { locationOf as at } from '../src/data/storyMaps'
import { snapshot } from '../src/match'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

type Watch = { s: State; b: Battle; r: Run }
function begin(marine = true) {
  const r = fromRoute(marine ? 'AAAAABB' : 'ABAAABB', 2)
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
function reach(x: Watch, phase: number) {
  const { s, b, r } = x
  while (b.phase < phase && b.mode === 'play') move(x, b.elapsed === 30 ? march(s, r, b) : [])
  expect(b.mode).toBe('play')
  expect(b.phase).toBe(phase)
}
test('the queen is on the second hull and the tug can turn back after the landing', () => {
  const x = begin()
  const { s, b, r } = x
  const tug = crew(s, b)!,
    raft = barge(s, b)!
  expect(raft.queen).toBe(true)
  expect(raft.id).toBe(s.aboard)
  expect(tug.court).toBe(r.friend)
  expect(raft.court).toBe(r.hero)
  const forbidden: Order[] = [{ type: 'realm', index: raft.id, action: 'sail', p: at('towline') }]
  for (const index of [tug.id, raft.id])
    for (const action of ['land', 'load', 'board', 'beach'] as const)
      forbidden.push({ type: 'realm', action, index, p: post.bow })
  filterCommands(s, b, forbidden)
  expect(forbidden).toEqual([])
  move(
    x,
    [{ type: 'realm', index: tug.id, action: 'sail', p: { x: 49, z: -44 } }, ...dispatch(s, r, b, 0)],
    365,
  )
  expect(b.phase).toBe(0)
  expect(b.postHouse!.hits).toBeGreaterThan(0)
  expect(raft.z - tug.z).toBeCloseTo(post.cable)
  expect(s.position).toEqual({ x: raft.x, z: raft.z })
  const lost = copy(x)
  barge(lost.s, lost.b)!.hp = 0
  move(lost)
  expect(lost.b).toMatchObject({ mode: 'lost', lost: 'ship' })
  move(x, dispatch(s, r, b, 1), 104)
  expect(raft.z).toBeLessThan(tug.z)
  expect(tug.path).toEqual([])
  expect(b.phase).toBe(0)
  const saved = copy(x)
  for (const v of [x, saved]) {
    move(v, [], 50)
    expect(v.b.phase).toBe(1)
    expect(v.b.assists.filter((q) => q === 'marine')).toHaveLength(1)
    expect(v.b.landed).toEqual(v.b.crewIds)
    expect(v.s.aboard).toBeUndefined()
    expect(v.s.position).toEqual(post.steps)
    expect(v.b.deadline).toBe(v.b.postHouse!.entered! + operations.fire)
  }
  expect(saved.b).toEqual(b)
  expect(saved.s.war.army).toEqual(s.war.army)
})
test('no phantom engines, damage or passage through the service gate', () => {
  const x = begin(false)
  const { s, b, r } = x
  const engines = b.postHouse!.engines
  move(
    x,
    dispatch(s, r, b, 0).filter((c) => c.type !== 'march' || !c.ids.some((id) => engines.includes(id))),
    330,
  )
  expect(b.flags).toEqual([true])
  expect(b.held).toBe(0)
  expect(gatehouse(s)?.hp).toBe(campaignRules.workHP.gate)
  const lost = copy(x)
  lost.s.war.army = lost.s.war.army.filter((u) => !engines.includes(u.id))
  move(lost)
  expect(lost.b).toMatchObject({ mode: 'lost', lost: 'catapults' })
  move(x, march(s, r, b))
  reach(x, 1)
  move(x, march(s, r, b))
  while (b.mode === 'play' && !b.postHouse!.hits) move(x)
  expect(gatehouse(s)!.hp).toBeGreaterThan(1)
  expect(gatehouse(s)!.hp).toBeLessThan(campaignRules.workHP.gate)
  expect(b.control?.yardGate).toBe(r.rival)
  const saved = copy(x)
  for (const v of [x, saved]) {
    reach(v, 2)
    expect(gatehouse(v.s)).toMatchObject({ rival: false, hp: 1 })
    expect(v.b.postHouse!.opened).toBeLessThanOrEqual(v.s.tick)
    expect(v.b.control?.yardGate).toBe(r.hero)
    expect(v.b.deadline).toBe(v.s.tick + operations.fire)
    expect(v.b.assists.includes('marine')).toBe(false)
  }
  expect(saved.b).toEqual(b)
  expect(saved.s.tick).toBe(s.tick)
})
test('a witness at the desk or with no second escort cannot take the dispatch book', () => {
  const x = begin()
  reach(x, 2)
  const { s, b, r } = x
  const id = b.cargo[0]!.id!
  move(
    x,
    march(s, r, b).filter((c) => c.type !== 'march' || !c.ids.includes(id)),
    240,
  )
  expect(b.flags).toEqual([true])
  expect(b.phase).toBe(2)
  expect(b.held).toBe(0)
  const solo = copy(x)
  solo.s.war.army = solo.s.war.army.filter((u) => u.id === id)
  move(solo, march(solo.s, r, solo.b), 210)
  expect(solo.b.flags).toEqual([true])
  expect(solo.b.held).toBe(0)
  expect(solo.b.cargo).toHaveLength(1)
  move(x, dispatch(s, r, b, 0, true), 210)
  expect(b.phase).toBe(3)
  expect(new Set(b.cargo.map((c) => c.id)).size).toBe(2)
})
test('rescuing the book on the final tick of the fire succeeds, a single tick later fails', () => {
  const x = begin()
  reach(x, 2)
  const { s, b, r } = x
  const id = b.cargo[0]!.id!
  move(
    x,
    march(s, r, b).filter((c) => c.type !== 'march' || !c.ids.includes(id)),
    400,
  )
  const check = copy(x)
  move(check, dispatch(check.s, r, check.b, 0, true))
  reach(check, 3)
  const ticks = check.s.tick - s.tick
  move(x, [], b.deadline! - s.tick - ticks)
  const late = copy(x)
  move(x, dispatch(s, r, b, 0, true), ticks - 1)
  expect(b.held).toBe(field.visit - 1)
  const saved = copy(x)
  for (const v of [x, saved]) {
    move(v)
    expect(v.b.postHouse!.rescued).toBe(v.b.postHouse!.entered! + operations.fire)
    expect(v.b.phase).toBe(3)
    expect(v.b.deadline).toBeUndefined()
    copy(v)
  }
  move(late)
  move(late, dispatch(late.s, r, late.b, 0, true), ticks)
  expect(late.b).toMatchObject({ mode: 'lost', lost: 'stores' })
  expect(late.b.postHouse!.rescued).toBeUndefined()
})

for (const charge of ['book', 'post'] as const)
  test(charge + ' · protect the loose objective until its last recoverable tick', () => {
    const x = begin()
    reach(x, 3)
    const { s, b, r } = x
    const parcel = b.cargo.find((c) => c.source === charge)!
    const id = parcel.id!
    // Leave the bearer on the far bank, march the remainder back, lose
    // the exposed soldier. No one can pick up two charges at once.
    move(
      x,
      march(s, r, b).filter((c) => c.type !== 'march' || !c.ids.includes(id)),
      240,
    )
    expect(b.held).toBe(0)
    expect(b.mode).toBe('play')
    s.war.army = s.war.army.filter((u) => u.id !== id)
    move(x, [], post.unattended - 1)
    expect(parcel.id).toBeUndefined()
    expect(b.postHouse).toMatchObject({ danger: post.unattended - 1, risk: charge })
    expect(b.held).toBe(0)
    const lost = copy(x)
    const raw = snapshot(s, '')
    expect(
      validCheckpoint(
        r,
        { ...b, postHouse: { ...b.postHouse!, risk: charge === 'post' ? 'book' : 'post' } },
        raw,
      ),
    ).toBe(false)
    move(lost)
    expect(lost.b).toMatchObject({ mode: 'lost', lost: charge === 'post' ? 'custody' : 'stores' })
    const recovery = dispatch(s, r, b, 0, true)
    expect(
      recovery.some((c) => c.type === 'march' && c.target.x === parcel.at.x && c.target.z === parcel.at.z),
    ).toBe(true)
    const reserve = s.war.army.find((u) => !b.cargo.some((c) => c.id === u.id))!
    reserve.position = { ...parcel.at }
    reserve.path = []
    move(x)
    expect(b.mode).toBe('play')
    expect(parcel.id).toBe(reserve.id)
    expect(b.postHouse!.danger).toBe(0)
    const resumed = copy(x)
    move(resumed, march(resumed.s, r, resumed.b), 760)
    expect(resumed.b.mode).toBe('reveal')
    expect(new Set(resumed.b.postHouse!.arrived).size).toBe(2)
    expect(resumed.b.postHouse!.arrived).not.toContain(id)
  })
test('reject substituting a hull, a clerk, a gate opening or a different fire clock on reload', () => {
  for (const marine of [true, false]) {
    const x = begin(marine)
    const { s, b, r } = x
    move(x, march(s, r, b), 92)
    const raw = snapshot(s, '')
    const office = b.postHouse!
    expect(validCheckpoint(r, { ...b, postHouse: undefined }, raw)).toBe(false)
    expect(validCheckpoint(r, { ...b, postHouse: { ...office, boat: b.flagship ?? 1 } }, raw)).toBe(false)
    expect(validCheckpoint(r, { ...b, postHouse: { ...office, opened: 1 } }, raw)).toBe(false)
    if (marine)
      expect(validCheckpoint(r, { ...b, postHouse: { ...office, wake: [at('book')] } }, raw)).toBe(false)
    else expect(validCheckpoint(r, { ...b, postHouse: { ...office, engines: [1, 1] } }, raw)).toBe(false)
    reach(x, marine ? 2 : 3)
    const found = snapshot(s, '')
    expect(validCheckpoint(r, { ...b, deadline: b.deadline! + 1 }, found)).toBe(false)
    expect(validCheckpoint(r, { ...b, postHouse: { ...office, found: office.entered } }, found)).toBe(false)
    expect(validCheckpoint(r, { ...b, cargo: [] }, found)).toBe(false)
    expect(validCheckpoint(r, { ...b, cargo: [{ ...b.cargo[0]!, source: 'book' }] }, found)).toBe(false)
  }
})
test('the fire is out of play before the decision, and no next battle can pre-empt the discovery', () => {
  for (const order of ['A', 'B'] as const) {
    const r = fromRoute(order === 'A' ? 'ABAAABB' : 'AAAAABB', 2)
    let revealed = false
    const { b } = play(r, order, true, 60, (s, b) => {
      if (b.mode !== 'reveal') return
      expect(b.pending).toBeUndefined()
      expect(b.cargo).toEqual([])
      expect(b.postHouse!.arrived).toHaveLength(2)
      expect(b.deadline).toBeUndefined()
      const c = atCheckpoint(s, b, r)
      expect(c.b.mode).toBe('reveal')
      revealed = true
    })
    expect(revealed).toBe(true)
    expect(b.pending).toBe(order)
    expect(b.mode).toBe('won')
  }
})
