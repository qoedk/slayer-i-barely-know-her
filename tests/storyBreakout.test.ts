import { test, expect } from 'vitest'
import { breakout, field, type Choice } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { type State, type Order, start, step } from '../src/sim/harbour'
import { setupFor, type Run } from '../src/sim/stories'
import { advance, filterCommands, order, prepare, resume, type Battle } from '../src/sim/storyBattle'
import { blockadeShip } from '../src/sim/storyBreakout'
import { screen, closeTo } from '../src/sim/storyEvents'
import { validCheckpoint } from '../src/sim/storyRecords'
import { fieldBeat } from '../src/storyPercussion'
import { snapshot } from '../src/match'
import { atCheckpoint, fixed, march, play } from './storyPlay'

type Party = { s: State; b: Battle; r: Run }
function startPrison(orders = 'AAAAA') {
  const r = { ...fixed, orders }
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  return { s, b, r }
}
function move({ s, b, r }: Party, commands: Order[] = [], time = 1) {
  for (let i = 0; i < time && b.mode === 'play'; i++) {
    const cmd = i ? [] : commands
    filterCommands(s, b, cmd)
    step(s, cmd)
    advance(s, r, b)
  }
}
function every(p: Party) {
  const { s, b, r } = p
  move(p, b.elapsed === 30 ? march(s, r, b) : [])
}
function reach(p: Party, phase: number, choice: Choice = 'A') {
  const { b, r } = p
  while (b.phase < phase && b.mode !== 'won' && b.mode !== 'lost') {
    if (b.mode === 'order') expect(order(r, b, b.scenario, choice)).toBe(true)
    else every(p)
  }
  expect(b.phase).toBe(phase)
}
function copy(p: Party) {
  return { ...atCheckpoint(p.s, p.b, p.r), r: p.r }
}
test('four audible beats match the captain and only the orchestra shortcut', () => {
  for (const orders of ['AAAAA', 'BAAAA']) {
    const p = startPrison(orders)
    reach(p, 1)
    const beats: number[] = []
    while (p.b.phase === 1 && p.b.mode === 'play') {
      every(p)
      if (fieldBeat(p.b, p.s.tick)) beats.push(p.b.held)
    }
    expect(beats).toEqual(orders[0] === 'A' ? [1, 17, 33, 49] : [])
  }
})
test('the first rescue changes the second operation on all four approaches', () => {
  for (const orders of ['AAAAA', 'AAAAB', 'BAAAA', 'BAAAB']) {
    for (const choice of ['A', 'B'] as const) {
      const naval = choice === 'A',
        veterans = orders[0] === 'A'
      const { b, s } = play({ ...fixed, orders }, choice, true, 30)
      expect(b.mode).toBe('won')
      expect(b.entry).toBe(orders[4] === 'A' ? 'tables' : 'seal')
      expect(b.assists.includes('orchestra')).toBe(veterans)
      expect(b.assists.includes('tables')).toBe(orders[4] === 'A')
      const x = b.breakout!
      expect(b.released).toEqual(naval ? ['admirals', 'cavalry'] : ['cavalry', 'admirals'])
      expect(b.heldSites[3]).toBe(naval ? 'turnGuns' : 'stableCourt')
      expect(x.opened!).toBeGreaterThan(x.freed! + (naval ? breakout.flight : breakout.stableHold))
      expect(x.saved!).toBeGreaterThan(x.opened!)
      expect(x.shots > 0).toBe(naval)
      expect(blockadeShip(s, b)).toBeUndefined()
      const gates = s.realm.works.filter((w) => w.service && w.kind === 'gate')
      expect(gates).toHaveLength(Number(!naval) + Number(!veterans))
      expect(gates.every((g) => !g.rival)).toBe(true)
      expect(new Set(x.arrived).size).toBe(2)
      expect(closeTo(s.position, at('quay'), field.radius)).toBe(true)
    }
  }
})
test('a manual halt overrides the vanguard signal without dismissing the escort', () => {
  const p = startPrison('BAAAB')
  reach(p, 1)
  const { s, b, r } = p
  move(p, march(s, r, b))
  expect(copy(p).b.breakout?.follow).toEqual(breakout.guardPosts.gallery)
  const stand = { ...s.position }
  move(p, [{ type: 'stopQueen' }], 350)
  expect(b.flags[0]).toBe(true)
  expect(b.held).toBe(0)
  expect(s.position).toEqual(stand)
  expect(b.breakout?.follow).toBeUndefined()
  move(p, march(s, r, b), 260)
  expect(b.mode).toBe('order')
  expect(b.control?.gallery).toBe(r.hero)
})
test('the first party alone cannot win and the last recovery tick counts', () => {
  const p = startPrison()
  reach(p, 4)
  const { b, s, r } = p
  expect(b.cargo).toHaveLength(1)
  expect(b.deadline).toBe(b.breakout!.freed! + breakout.capture)
  while (b.mode === 'play' && b.held < field.visit - 1) every(p)
  expect(b.held).toBe(field.visit - 1)
  const exact = copy(p),
    late = copy(p)
  // Hold the live scene fixed while varying only the remaining time.
  exact.b.deadline = exact.s.tick + 1
  late.b.deadline = late.s.tick
  move(exact)
  expect(exact.b.phase).toBe(5)
  expect(exact.b.deadline).toBeUndefined()
  move(late)
  expect(late.b.lost).toBe('hostage')
  expect(late.b.released).toEqual(['admirals'])
  expect(r.orders).toHaveLength(5)
  expect(validCheckpoint(r, b, snapshot(s, ''))).toBe(true)
})
test('a shot in the air survives withdrawal, then the gun waits for the admiral', () => {
  const p = startPrison()
  reach(p, 3)
  while (!p.b.breakout!.shots && p.b.mode === 'play') every(p)
  expect(p.b.breakout!.shots).toBe(1)
  const replay = copy(p)
  for (const x of [p, replay]) {
    const { s, b, r } = x
    const stop = march(s, r, b).filter((o) => o.type === 'march')
    for (const cmd of stop) if (cmd.type === 'march') cmd.target = at('seal')
    move(x, stop, breakout.flight + 1)
    expect(b.breakout!.shot?.hit).toBe(true)
    move(x, [], breakout.salvo * 2)
    expect(b.breakout!.shots).toBe(1)
    expect(b.phase).toBe(3)
    expect(b.lost).toBeUndefined()
  }
  // Compare the entire persisted world. UI notices, elapsed wall time and
  // the already delivered contact event are outside that contract.
  expect(copy(p).s).toEqual(copy(replay).s)
  expect(p.b.breakout).toEqual(replay.b.breakout)
})
test('the stable winch drops back when the queen withdraws', () => {
  const p = startPrison()
  reach(p, 3, 'B')
  const { s, b, r } = p
  while (b.held < breakout.stableHold - 35 && b.mode === 'play') every(p)
  expect(b.breakout!.opened).toBeUndefined()
  const replay = copy(p)
  move(p, [{ type: 'move', target: at('cavalry') }], 60)
  expect(b.held).toBe(0)
  expect(b.control?.stableCourt).toBe(r.friend)
  move(p, march(s, r, b), 160)
  expect(b.control?.stableCourt).toBe(r.hero)
  move(replay, [], 35)
  expect(replay.b.control?.stableCourt).toBe(r.hero)
  expect(replay.b.breakout!.opened!).toBeLessThan(b.breakout!.opened!)
})
test('the queen can stop the captain mid-turn and take the orchestra again', () => {
  const p = startPrison()
  reach(p, 1)
  const { s, b, r } = p
  while (b.mode === 'play' && b.held < breakout.beat) every(p)
  expect(b.held).toBe(breakout.beat)
  move(p, [{ type: 'move', target: at('tables') }], 68)
  expect(b.held).toBe(0)
  expect(b.assists).not.toContain('orchestra')
  move(p, march(s, r, b), 186)
  expect(b.mode).toBe('order')
  expect(b.assists).toContain('orchestra')
})
test('a fallen escort can be replaced, but the warders can recapture an abandoned company', () => {
  const p = startPrison()
  reach(p, 3, 'B')
  const { s, b, r } = p,
    former = b.cargo[0]!.id
  const prisoner = { ...b.cargo[0]!.at }
  for (const u of s.war.army) {
    if (u.id === former) u.hp = 0
    else {
      u.position = { ...at('gallery') }
      u.path = []
    }
  }
  // Withdraw the queen too, otherwise the warders can kill her before
  // the separate recapture deadline expires.
  s.position = { ...at('gallery') }
  s.path = []
  s.waypoints = []
  screen(s, b, prisoner, prisoner, 2, r.friend)
  // Stop the existing formation orders. Otherwise the rear rank
  // answers the previous march and breaks the enemy cordon.
  const halt: Order = { type: 'halt', ids: s.war.army.filter((u) => u.hp).map((u) => u.id) }
  move(p, [halt])
  expect(b.cargo[0]!.id).toBeUndefined()
  expect(b.breakout!.risk).toBe('cavalry')
  const help = copy(p)
  // A nearby guard takes the same rescued company, with no second vote.
  help.s.war.army[0]!.position = prisoner
  move(help)
  expect(help.b.cargo[0]!.id).toBeDefined()
  expect(help.b.cargo[0]!.id).not.toBe(former)
  expect(help.b.breakout!.danger).toBe(0)
  expect(help.b.pending).toBe('B')
  const routed = copy(p)
  for (const g of routed.s.war.guards) g.hp = 0
  move(routed)
  expect(routed.b.breakout!.danger).toBe(0)
  expect(routed.b.cargo[0]!.id).toBeUndefined()
  move(p, [], breakout.loose - 2)
  expect(b.mode).toBe('play')
  expect(copy(p).b.breakout!.danger).toBe(breakout.loose - 1)
  move(p)
  expect(b.mode).toBe('lost')
  expect(b.lost).toBe('hostage')
  expect(b.pending).toBe('B')
})
test('a recovered party must bring both escorts and the queen to the quay', () => {
  const p = startPrison('BAAAB')
  reach(p, 5, 'B')
  const { s, b, r } = p
  const second = b.cargo[1]!.id!
  const across = march(s, r, b)
  for (const o of across) if (o.type === 'march') o.ids = o.ids.filter((id) => id !== second)
  move(p, across, 620)
  expect(b.phase).toBe(5)
  expect(b.held).toBe(0)
  expect(b.cargo[1]?.id).toBe(second)
  expect(closeTo(b.cargo[1]!.at, at('quay'), field.arrival)).toBe(false)
  const next = copy(p)
  move(next, march(next.s, r, next.b), 620)
  expect(next.b.mode).toBe('won')
  expect(next.b.breakout!.arrived).toContain(second)
})
test('reject a false release, wrong courts, impossible coordinates, shell and grille', () => {
  for (const choice of ['A', 'B'] as const) {
    const p = startPrison('BAAAA')
    reach(p, 3, choice)
    const { s, b, r } = p
    if (choice === 'A') while (b.mode === 'play' && !b.breakout!.shots) every(p)
    const world = snapshot(s, '')
    const corrupt = (change: (b: Battle) => void) => {
      const edited = structuredClone(b)
      change(edited)
      expect(validCheckpoint(r, edited, world)).toBe(false)
    }
    expect(validCheckpoint(r, b, world)).toBe(true)
    corrupt((b) => b.released.reverse().push('cavalry'))
    corrupt((b) => b.breakout!.relief.push(b.breakout!.cover[0]!))
    corrupt((b) => (b.control!.admirals = r.hero))
    corrupt((b) => b.deadline!++)
    corrupt((b) => (b.breakout!.opened = s.tick))
    corrupt((b) => (b.breakout!.saved = s.tick))
    corrupt((b) => (b.breakout!.follow = at('seal')))
    corrupt((b) => (b.breakout!.danger = 2))
    if (choice === 'A') {
      corrupt((b) => (b.breakout!.shot!.tick = s.tick + 1))
      corrupt((b) => (b.breakout!.cutter = s.war.next))
      corrupt((b) => (b.breakout!.sunk = s.tick))
      corrupt((b) => (b.breakout!.shot!.hit = true))
    }
    const gate = s.realm.works.find((w) => w.service && w.kind === 'gate' && w.x === breakout.gallery.x)!
    gate.rival = true
    expect(validCheckpoint(r, b, snapshot(s, ''))).toBe(false)
  }
})

test('a five-stop Crown 6 checkpoint can keep either order and its original cavalry post', () => {
  for (const choice of ['A', 'B'] as const) {
    // Before the prison was added, the seal route had no garrison or gate at entry.
    const p = startPrison('AAAAB')
    const { b, r, s } = p
    const damaged = structuredClone(b)
    delete damaged.breakout
    expect(validCheckpoint(r, damaged, snapshot(s, ''))).toBe(false)
    delete b.breakout
    delete b.control
    delete b.entry
    expect(validCheckpoint(r, b, snapshot(s, ''))).toBe(true)
    reach(p, 2)
    expect(order(r, b, b.scenario, choice)).toBe(true)
    const again = copy(p)
    expect(again.b.pending).toBe(choice)
    expect(again.b.breakout).toBeUndefined()
    if (choice === 'A') reach(again, 3, choice)
    const target = march(again.s, again.r, again.b).find((o) => o.type === 'march')
    expect(target?.target).toEqual({ x: 63, z: -12 })
    reach(again, 5, choice)
    expect(copy(again).b.mode).toBe('won')
    expect(again.b.released).toEqual(choice === 'A' ? ['admirals', 'cavalry'] : ['cavalry', 'admirals'])
  }
})
