import { expect, test } from 'vitest'
import { factionSlug } from '../src/data/dynasty'
import { flight } from '../src/data/flight'
import { evening, field } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { snapshot } from '../src/match'
import { start, step, type Order } from '../src/sim/harbour'
import { setupFor } from '../src/sim/stories'
import { advance, dispatch, filterCommands, prepare, resume } from '../src/sim/storyBattle'
import { garden, royalLift } from '../src/sim/storyCarpet'
import { validCheckpoint } from '../src/sim/storyRecords'
import { sq } from '../src/sim/terrain'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

function eveningWear(orders = 'AABAAAABBBB') {
  const r = fromRoute(orders, 7)
  let s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  function run(cmd: Order[] = [], ticks = 1) {
    for (let i = 0; i < ticks; i++) {
      const orders = i === 0 ? cmd : []
      filterCommands(s, b, orders)
      step(s, orders)
      advance(s, r, b)
    }
  }
  function restore() {
    const cp = atCheckpoint(s, b, r)
    s = cp.s
    b = cp.b
  }
  function reach(phase: number) {
    while (b.mode === 'play' && b.phase < phase && s.tick < 1800) run(b.elapsed === 30 ? march(s, r, b) : [])
    expect(b.phase).toBe(phase)
  }
  return {
    get s() {
      return s
    },
    get b() {
      return b
    },
    r,
    run,
    restore,
    reach,
    march: () => march(s, r, b),
  }
}

test('the charter survives group orders, a missed approach, a halt and a save above the service wall', () => {
  const game = eveningWear()
  const id = game.b.navy!
  const early: Order[] = [
    { type: 'march', ids: [id, game.b.lead!], target: at('carpet') },
    { type: 'embarkAir', ids: [id] },
  ]
  filterCommands(game.s, game.b, early)
  expect(early[0]).toMatchObject({ ids: [game.b.lead] })
  expect(early[1]).toMatchObject({ ids: [] })
  game.reach(2)
  expect(game.s.aboard).toBe(id)
  expect(game.b.crewIds?.length).toBeGreaterThanOrEqual(evening.escort)
  const guard = game.b.crewIds!.slice()
  const roof = { x: evening.wall, z: evening.gate }
  game.run([{ type: 'march', ids: [id], target: roof }], 90)
  game.run([{ type: 'landAir', ids: [id] }])
  expect(game.s.position).toEqual(roof)
  expect(game.s.aboard).toBe(id)
  expect(game.b.held).toBe(0)
  game.restore()
  expect(game.s.war.yrsa.position).toEqual(roof)
  game.run(game.march(), 13)
  game.run([{ type: 'halt', ids: [id] }], 10)
  const stuck = royalLift(game.s, game.b)!
  expect(stuck.path).toEqual([])
  expect(stuck.passengers?.map((u) => u.id)).toEqual(guard)
  expect(stuck.position).toEqual(game.s.position)
  game.restore()
  game.run(game.march(), 49)
  expect(game.b.landed).toEqual(guard)
  expect(game.s.aboard).toBeUndefined()
  expect(game.s.position).toEqual(at('carpet'))
  expect(game.s.war.army.filter((u) => guard.includes(u.id))).toHaveLength(guard.length)
  game.restore()
  game.reach(4)
  expect(game.b.mode).toBe('order')
  expect(game.s.realm.works.find((w) => w.service && w.kind === 'gate')).toMatchObject({ rival: false })
  expect(game.b.control?.gate).toBe(factionSlug('persia'))
})

test('the Queen and a living member of the landing party have to reach the garden side in person', () => {
  const game = eveningWear('AAAAAAABBBB')
  game.reach(3)
  const { s, b, r } = game
  const guard = b.landed!
  const approach = dispatch(s, r, b, 0)
  expect(approach.flatMap((c) => (c.type === 'march' ? c.ids : []))).toEqual(expect.arrayContaining(guard))
  game.run(
    approach.filter((c) => c.type !== 'move'),
    114,
  )
  expect(b.held).toBe(0)
  expect(b.phase).toBe(3)
  expect(s.realm.works.find((w) => w.service && w.kind === 'gate')?.rival).toBe(true)
  while (b.mode === 'play' && b.elapsed < 500) game.run()
  expect(b.lost).toBe('shah')
})

test('the gate cannot be opened alone after losing the last guard', () => {
  const game = eveningWear('AAAAAAABBBB')
  game.reach(3)
  const { s, b } = game
  const guard = b.landed!
  game.run(game.march(), 65)
  while (b.mode === 'play' && !b.held && b.elapsed < 670) game.run()
  expect(b.lost).toBeUndefined()
  expect(b.phase).toBe(3)
  expect(b.held).toBeGreaterThan(0)
  // Other soldiers are waiting outside. None of them came in with Shah.
  for (const u of s.war.army) if (guard.includes(u.id)) u.hp = 0
  game.run()
  expect(b.lost).toBe('guard')
})

test('Fly rechecks the garden and uses the next legal square when a new wall covers the landing', () => {
  const game = eveningWear()
  game.reach(2)
  const { s, b } = game
  const from = at('carpet')
  expect(garden(s)).toEqual(from)
  game.run(game.march(), 4)
  s.realm.works.push({ ...from, kind: 'wall', hp: 250 })
  game.run([], 80)
  expect(b.landed).toBeUndefined()
  expect(s.aboard).toBe(b.navy)
  const next = garden(s)!
  expect(sq(next, from)).toBeGreaterThanOrEqual(flight.landing ** 2)
  expect(sq(next, from)).toBeLessThan(field.radius ** 2)
  game.restore()
  game.run(game.march(), 14)
  expect(game.s.position).toEqual(next)
  expect(game.s.aboard).toBeUndefined()
  game.reach(4)
})

test('a flight cannot be forged from a missing queen, stolen guard or a gate raised before its time', () => {
  const game = eveningWear()
  game.reach(2)
  game.run(game.march(), 17)
  const { s, b, r } = game
  const world = snapshot(s, '')
  expect(validCheckpoint(r, b, world)).toBe(true)
  for (const patch of [
    { navy: 0 },
    { navy: undefined },
    { navy: b.lead },
    { crewIds: b.crewIds!.slice(1) },
    { landed: b.crewIds },
    { control: { ...b.control, gate: factionSlug('persia') } },
  ])
    expect(validCheckpoint(r, { ...b, ...patch }, world)).toBe(false)
  for (const change of [
    (w: typeof s) => (w.aboard = undefined),
    (w: typeof s) => w.position.x++,
    (w: typeof s) => (w.realm.works.find((a) => a.service && a.kind === 'gate')!.rival = false),
    (w: typeof s) => royalLift(w, b)!.passengers!.pop(),
  ]) {
    const w = structuredClone(s)
    change(w)
    expect(validCheckpoint(r, b, snapshot(w, ''))).toBe(false)
  }
  royalLift(s, b)!.hp = 0
  game.run()
  expect(b.lost).toBe('column')
})

test.each(['A', 'B'] as const)('both decisions leave the same gate open in Hold that door · %s', (choice) => {
  const r = fromRoute('AAAAAAABBBB', 7)
  const { s, b } = play(r, choice, true, 60)
  expect(b.mode).toBe('won')
  const gate = s.realm.works.find((w) => w.service && w.kind === 'gate')
  const onward = { ...r, orders: r.orders + choice + 'AB' }
  const s2 = start(setupFor(onward)),
    b2 = prepare(s2, onward)
  expect(s2.realm.works.find((w) => w.service && w.kind === 'gate')).toEqual(gate)
  expect(b2.control?.gate).toBe(factionSlug('persia'))
  expect(validCheckpoint(onward, b2, snapshot(s2, ''))).toBe(true)
})

test('Sari’s double picket gets covering bows and the other file keeps its orders after a casualty', () => {
  const game = eveningWear()
  game.reach(1)
  const { s, b, r } = game
  const send = (i: number) => dispatch(s, r, b, i).flatMap((o) => (o.type === 'march' ? o.ids : []))
  const escort = send(0)
  const flank = send(1)
  const army = s.war.army.filter((u) => u.hp && u.role === 2)
  expect([...escort, ...flank].sort((a, c) => a - c)).toEqual(army.map((u) => u.id))
  expect(army.filter((u) => flank.includes(u.id) && u.kind === 'archer')).toHaveLength(evening.coveringBows)
  const fallen = army.find((u) => escort.includes(u.id) && u.kind === 'guard')!
  fallen.hp = 0
  expect(send(1)).toEqual(flank)
  expect(send(0)).toEqual(escort.filter((id) => id !== fallen.id))
})

test.each([0, 1])('the two marches survive a gap and a reload, starting with section %s', (first) => {
  const game = eveningWear()
  game.reach(1)
  game.run([], 60)
  game.run(dispatch(game.s, game.r, game.b, first), 6)
  game.restore()
  game.run(dispatch(game.s, game.r, game.b, 1 - first))
  game.reach(4)
  expect(game.b.mode).toBe('order')
  expect(game.b.landed!.length).toBeGreaterThanOrEqual(evening.escort)
})

test('the last two riders stay with the carpet and a spare scout can hold the switchback', () => {
  const game = eveningWear()
  game.reach(1)
  const { s, b, r } = game
  const crew = s.war.army.filter((u) => u.role === 2 && u.kind !== 'scout').slice(0, evening.escort)
  const scout = s.war.army.find((u) => u.kind === 'scout')!
  s.war.army = s.war.army.filter((u) => u.id === b.navy || crew.includes(u) || u === scout)
  const ids = (i: number) => dispatch(s, r, b, i).flatMap((o) => (o.type === 'march' ? o.ids : []))
  expect(ids(1)).toEqual([scout.id])
  expect(ids(0)).toEqual(crew.map((u) => u.id))
  scout.hp = 0
  expect(ids(1)).toEqual([])
})

test('a late joint march completes against the double picket with a full carpet', () => {
  const { b, s } = play(fromRoute('AABAAAABBBB', 7), 'A', true, 60)
  expect(b.mode).toBe('won')
  expect(b.landed).toHaveLength(flight.capacity)
  expect(s.war.yrsa.hp).toBeGreaterThan(0)
})
