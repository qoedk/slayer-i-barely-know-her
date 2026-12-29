import { expect, test } from 'vitest'
import { field, operations as op } from '../src/data/stories'
import { snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import {
  advance,
  dispatch,
  filterCommands,
  objectiveHeld,
  order,
  prepare,
  resume,
} from '../src/sim/storyBattle'
import { unsealed } from '../src/sim/storyEvents'
import { setupFor, type Run } from '../src/sim/stories'
import { validCheckpoint } from '../src/sim/storyRecords'
import { aviaryGuard } from './storyEscort'
import { atCheckpoint, fixed, march } from './storyPlay'

function reach(r: Run, phase: number) {
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  while (b.phase < phase && b.mode === 'play') {
    const cmd = b.elapsed === 30 ? march(s, r, b) : []
    filterCommands(s, b, cmd)
    step(s, cmd)
    advance(s, r, b)
  }
  expect(b.phase).toBe(phase)
  return atCheckpoint(s, b, r)
}

for (const orders of ['AAAA', 'ABBB']) {
  const r = { ...fixed, orders }
  for (const what of ['keeper', 'north', 'east', 'bird', 'home'] as const) {
    test(orders + ' · call back a split party at the aviary · ' + what, () => {
      const atPost = what === 'bird' || what === 'home'
      const first = reach(r, atPost ? 3 : 2)
      const { s, b } = aviaryGuard(first.s, first.b, r, what === 'home' ? 'keeper' : what)
      expect(b.flags[0]).toBe(true)
      expect(b.held).toBe(0)
      expect(objectiveHeld(s, b, 0)).toBe(false)
      expect(!!unsealed(b)).toBe(what === 'north' || what === 'east')
      expect(b.deadline).toBe(atPost ? undefined : op.fig)
      const good = () => validCheckpoint(r, b, snapshot(s, ''))
      expect(good()).toBe(true)
      const keeper = b.cargo[0]!,
        id = keeper.id
      keeper.id = s.war.next + 1
      expect(good()).toBe(false)
      keeper.id = id
      const x = keeper.at.x
      keeper.at.x += 1
      expect(good()).toBe(false)
      keeper.at.x = x
      b.entry = orders.endsWith('A') ? 'stair' : 'front'
      expect(good()).toBe(false)
      b.entry = orders.endsWith('A') ? 'front' : 'stair'
      b.deadline = atPost ? op.fig : undefined
      expect(good()).toBe(false)
      b.deadline = atPost ? undefined : op.fig
      expect(good()).toBe(true)
      const now = s.tick
      const escorts = dispatch(s, r, b, 0, true)
      const recalled = escorts.flatMap((c) => (c.type === 'march' ? c.ids : []))
      expect(recalled.sort()).toEqual(b.cargo.map((c) => c.id).sort())
      while (b.mode === 'play') {
        const cmd =
          s.tick === now ? escorts : b.phase === 3 && !atPost && b.elapsed === 30 ? march(s, r, b) : []
        filterCommands(s, b, cmd)
        step(s, cmd)
        advance(s, r, b)
        if (b.held === 1) {
          expect(objectiveHeld(s, b, 0)).toBe(true)
          atCheckpoint(s, b, r)
        }
      }
      expect(b.mode).toBe('reveal')
      expect(b.cargo).toEqual([])
      expect(b.pending).toBeUndefined()
      expect(b.heldSites).toEqual([b.entry, 'keeper', 'bird', 'postmistress'])
      expect(s.tick - now).toBeGreaterThan(field.defend)
      expect(order(r, b, 'byoc5', 'B')).toBe(false)
      b.mode = 'order'
      expect(order(r, b, 'byoc5', 'B')).toBe(true)
      const saved = atCheckpoint(s, b, r)
      expect(saved.b.pending).toBe('B')
      expect(order(r, saved.b, 'byoc5', 'A')).toBe(false)
    })
  }
  for (const late of [0, 1]) {
    test(orders + ' · recall from the north cage at the limit plus ' + late + ' tick', () => {
      const first = reach(r, 2)
      const party = aviaryGuard(first.s, first.b, r, 'north')
      // These recalls leave just enough time to walk back and hold the seal.
      const wait = (orders === 'AAAA' ? 1352 : 1309) + late
      for (let i = 0; i < wait; i++) {
        step(party.s, [])
        advance(party.s, r, party.b)
      }
      const { s, b } = atCheckpoint(party.s, party.b, r)
      const recall = dispatch(s, r, b, 0, true)
      filterCommands(s, b, recall)
      step(s, recall)
      advance(s, r, b)
      while (s.tick < op.fig && b.mode === 'play') {
        step(s, [])
        advance(s, r, b)
      }
      expect(s.tick).toBe(op.fig)
      expect(b.phase).toBe(late ? 2 : 3)
      expect(b.held).toBe(late ? field.visit - 1 : 0)
      const saved = atCheckpoint(s, b, r)
      step(saved.s, [])
      advance(saved.s, r, saved.b)
      expect(saved.b.lost).toBe(late ? 'witness' : undefined)
      expect(saved.b.cargo.map((c) => c.source)).toEqual(late ? ['keeper'] : ['keeper', 'bird'])
    })
  }
  test(orders + ' · the last reply bird goes to the kitchen if the keeper never arrives', () => {
    const { s, b } = reach(r, 2)
    while (b.mode === 'play') {
      if (s.tick === op.fig) atCheckpoint(s, b, r)
      step(s, [])
      advance(s, r, b)
    }
    expect(b.lost).toBe('witness')
    expect(s.tick).toBe(op.fig + 1)
    expect(b.pending).toBeUndefined()
  })
}
