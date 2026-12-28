import { expect, test } from 'vitest'
import { interview, operations as op } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { snapshot } from '../src/match'
import { start, step, type Order } from '../src/sim/harbour'
import { landowner, setupFor } from '../src/sim/stories'
import { advance, dispatch, filterCommands, prepare, resume } from '../src/sim/storyBattle'
import { validCheckpoint } from '../src/sim/storyRecords'
import { sq } from '../src/sim/terrain'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'
import { silverEscort, splitEscort } from './storyEscort'

for (const charge of ['witness', 'bag'] as const) {
  for (const send of [112, 113]) {
    test(charge + ' recovery signal after ' + send + ' ticks of enemy possession', () => {
      const separated = splitEscort(charge, send)
      const { original, r } = separated
      let { s, b } = atCheckpoint(separated.s, separated.b, r)
      const missing = b.cargo.find((c) => c.source === charge)!
      expect(missing.id).toBeUndefined()
      expect(s.war.army.some((u) => u.id === original)).toBe(false)
      const orders = dispatch(s, r, b, 0, true)
      expect(orders.some((o) => o.type === 'march' && sq(o.target, missing.at) === 0)).toBe(true)
      filterCommands(s, b, orders)
      const stop = s.tick + interview.seizure - send
      while (s.tick < stop - 1 && b.mode === 'play') {
        step(s, s.tick === separated.s.tick ? orders : [])
        advance(s, r, b)
      }
      expect(b.interview![charge]).toBe(interview.seizure - 1)
      expect(b.held).toBe(0)
      const reload = atCheckpoint(s, b, r)
      s = reload.s
      b = reload.b
      step(s)
      advance(s, r, b)
      expect(s.tick).toBe(stop)
      if (send === 113) {
        expect(b.mode).toBe('lost')
        expect(b.lost).toBe(charge === 'witness' ? 'witness' : 'evidence')
        expect(b.pending).toBeUndefined()
        return
      }
      expect(b.interview![charge]).toBe(0)
      expect(b.mode).toBe('play')
      expect(b.cargo.find((c) => c.source === charge)!.id).toBeDefined()
      expect(b.cargo.find((c) => c.source === charge)!.id).not.toBe(original)
      while (b.mode === 'play' && s.tick < stop + 700) {
        step(s, s.tick === stop ? march(s, r, b) : [])
        advance(s, r, b)
      }
      expect(b.mode).toBe('reveal')
      expect(new Set(b.interview!.arrived).size).toBe(2)
      expect(atCheckpoint(s, b, r).b.interview).toEqual(b.interview)
    })
  }
}
test('neither a lone fetch party nor a missing guide can start the interview', () => {
  const r = silverEscort,
    s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  const command = (orders: Order[]) => {
    filterCommands(s, b, orders)
    step(s, orders)
    advance(s, r, b)
  }
  for (let i = 0; i < 240; i++) command([])
  expect(b.phase).toBe(0)
  for (let i = 0; i < 700 && b.phase === 0; i++) command(i ? [] : march(s, r, b))
  expect(b.phase).toBe(1)
  const guide = b.cargo[0]!.id!
  command([
    { type: 'march', ids: [guide], target: interview.rally },
    { type: 'march', ids: s.war.army.filter((u) => u.id !== guide).map((u) => u.id), target: at('bag') },
  ])
  for (let i = 0; i < 500; i++) command([])
  expect(b.phase).toBe(1)
  expect(b.flags).toEqual([true])
  expect(b.held).toBe(0)
  command(dispatch(s, r, b, 0, true))
  for (let i = 0; i < 600 && b.phase === 1; i++) command([])
  expect(b.phase).toBe(2)
})
for (const prefix of ['AAAAAA', 'AABAAA', 'AAAAAB', 'AABAAB']) {
  test('the escort takes the earned approach with both participants for ' + prefix, () => {
    const r = { ...fromRoute(prefix + 'AAAAA', 6), owner: 'Autumn' as const }
    const lane = prefix.endsWith('B')
    let stalked = false,
      posts = false
    const { b, s } = play(r, 'B', true, 30, (s, b) => {
      if (b.phase !== 2 || !b.elapsed) return
      if (b.elapsed === 1) {
        const ids = b.interview!.watch
        expect(ids.length).toBe(lane ? interview.posts.length * op.patrol : 0)
        expect(b.caution).toBe(lane ? 'bridge' : 'orchardGate')
        expect(b.warning).toBe(lane ? 'docks' : 'silver')
        expect(b.counter).toBe(interview.notice - 1)
        if (lane) {
          expect(
            s.war.army.filter((u) => ids.includes(u.id)).every((u) => u.court === landowner(r, 'wharf')),
          ).toBe(true)
          const idsSent = march(s, r, b).flatMap((o) => (o.type === 'march' ? o.ids : []))
          expect(ids.every((id) => !idsSent.includes(id))).toBe(true)
        }
        posts = true
      }
      if (b.sent && s.war.guards.some((g) => b.reserve!.includes(g.id) && sq(g.home, b.cargo[1]!.at) === 0))
        stalked = true
    })
    expect(posts).toBe(true)
    expect(stalked).toBe(true)
    expect(b.mode).toBe('won')
    expect(b.interview?.arrived).toHaveLength(2)
    const changed = { ...r, orders: r.orders + 'B' }
    const world = snapshot(s, '')
    expect(validCheckpoint(r, b, world, changed)).toBe(true)
    expect(
      validCheckpoint(r, { ...b, interview: { ...b.interview!, arrived: [3, 3] } }, world, changed),
    ).toBe(false)
  })
}
test('reject corrupt pursuit state before restoring it', () => {
  const { s, b, r } = splitEscort('bag', 20),
    world = snapshot(s, '')
  const altered = (patch: Partial<NonNullable<typeof b.interview>>) =>
    validCheckpoint(r, { ...b, interview: { ...b.interview!, ...patch } }, world)
  expect(validCheckpoint(r, b, world)).toBe(true)
  expect(altered({ bag: interview.seizure })).toBe(false)
  expect(altered({ witness: 1 })).toBe(false)
  expect(altered({ watch: [0] })).toBe(false)
  expect(altered({ arrived: [2, 3] })).toBe(false)
  b.cargo[0]!.at = at('hall')
  expect(validCheckpoint(r, b, world)).toBe(false)
})
