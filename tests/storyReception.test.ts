import { expect, test } from 'vitest'
import { choreography as cue, field, reception as gate } from '../src/data/stories'
import { district, locationOf as at } from '../src/data/storyMaps'
import { factionSlug } from '../src/data/dynasty'
import { advance, dispatch, order, prepare, resume } from '../src/sim/storyBattle'
import { start, step } from '../src/sim/harbour'
import { rankAt, overBridge } from '../src/sim/storyReception'
import { setupFor } from '../src/sim/stories'
import { atCheckpoint, fromRoute, play, march } from './storyPlay'

const opening = fromRoute('AAAAAAABBBB', 0)
const shah = factionSlug('persia')!
const sari = factionSlug('india')!
for (const choice of ['A', 'B'] as const) {
  const lock = choice === 'B'
  const first = lock ? 'lockbox' : 'invitations'
  const target = lock ? 'jewels' : 'rose'
  const other = lock ? 'rose' : 'jewels'
  test(choice + ' · the rider hands over the right item while both processions arrive', () => {
    const bridges = new Set<number>()
    let carrying = false
    const { b, s } = play(opening, choice, true, 120, (s, b) => {
      for (const p of b.parade) {
        if (Math.abs(p.at.x - district.river) < district.halfWidth) bridges.add(p.at.z)
      }
      if (!b.elapsed && b.phase === 1) {
        carrying = true
        expect(b.control).toEqual({ [other]: sari })
        expect(b.cargo[0]?.source).toBe(first)
        expect(b.cargo[0]?.id).toBe(b.lead)
        expect(atCheckpoint(s, b, opening).b.pending).toBe(choice)
      }
      if (b.held && b.phase === 1 && !b.parade.every((p) => p.arrived)) throw Error('Early reception')
    })
    expect(carrying).toBe(true)
    expect(s.war.army).toHaveLength(1)
    expect(s.war.army[0]?.role).toBe(2)
    expect(b.mode).toBe('won')
    expect(b.heldSites).toEqual([first, target])
    expect(b.control).toEqual({ [target]: shah, [other]: sari })
    expect(b.parade[0]?.at).toEqual(gate.meet)
    expect(b.parade[1]?.at).toEqual(lock ? gate.host : at('jewels'))
    expect(b.cargo).toEqual([])
    expect(bridges).toEqual(new Set(district.crossings))
  })
  test(choice + ' · doing nothing cannot give away the first honour or change the order', () => {
    const s = start(setupFor(opening)),
      b = prepare(s, opening)
    resume(opening, b)
    expect(b.mode).toBe('order')
    expect(dispatch(s, opening, b, 0)).toEqual([])
    expect(order(opening, b, 'takeover1', choice)).toBe(true)
    for (let n = 0; n <= gate.admission; n++) {
      step(s)
      advance(s, opening, b)
      if (s.tick === gate.admission) expect(atCheckpoint(s, b, opening).b.pending).toBe(choice)
    }
    expect(b.mode).toBe('lost')
    expect(b.lost).toBe('welcome')
    expect(b.pending).toBe(choice)
    expect(b.control).toEqual({ [other]: sari })
    expect(opening.orders).toBe('')
    expect(order(opening, b, 'takeover1', lock ? 'A' : 'B')).toBe(false)
  })
  const r = { ...opening, orders: choice }
  test(choice + ' · the whole train crosses and only the earned entrance opens', () => {
    const ranks = new Set<number>()
    let rear = false,
      mounted = false,
      early = false,
      sawBand = false
    const { b, s } = play(r, choice, true, 30, (s, b) => {
      const n = overBridge(s, b)
      const column = b.train!
      if (!b.phase && b.sent && b.reserve?.length) {
        mounted = s.war.guards.some((g) => b.reserve!.includes(g.id) && g.role === 2 && g.court === shah)
      }
      if (b.phase === 1 && !b.elapsed) {
        expect(n).toBeLessThan(cue.animals)
        expect(b.control?.[lock ? 'jewels' : 'rose']).toBe(shah)
        if (!lock) expect(b.cargo[0]?.id).toBe(b.lead)
        else expect(b.cargo).toEqual([])
        const split = dispatch(s, r, b, 0)
        rear = split.some(
          (o) =>
            o.type === 'march' &&
            o.target.x === at('elephant').x &&
            o.target.z === at('elephant').z &&
            !o.ids.includes(b.lead!) &&
            o.ids.length > 1,
        )
      }
      if (b.phase === 1 && b.parade[0]?.role === 'band' && b.parade[0].at.z < at('band').z) sawBand = true
      for (const [i, row] of column.entries()) {
        const pos = rankAt(row)
        if (Math.abs(pos.x - district.river) <= district.halfWidth) {
          ranks.add(i)
          if (pos.z !== at('front').z) throw Error('Left the deck')
        }
      }
      if (b.phase === 1 && b.held && n < cue.animals) early = true
      if (b.phase === 1 && b.elapsed === 77) {
        const save = atCheckpoint(s, b, r)
        expect(save.b.train).toEqual(column)
        save.b.train!.pop()
        expect(() => atCheckpoint(save.s, save.b, r)).toThrow()
      }
    })
    expect(rear && mounted).toBe(true)
    expect(early).toBe(false)
    expect(sawBand).toBe(lock)
    expect(ranks.size).toBe(Math.floor(cue.animals / 2))
    expect(overBridge(s, b)).toBe(cue.animals)
    expect(b.heldSites).toEqual(['elephant', lock ? 'band' : 'jewels', lock ? 'wine' : 'bells'])
    expect(b.mode).toBe('won')
  })
}
test('sending every guard ahead leaves the last elephants exposed to the mounted attack', () => {
  const r = { ...opening, orders: 'A' }
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  for (let i = 0; i < cue.processionTimeout && b.mode === 'play'; i++) {
    if (b.phase === 1 && !b.elapsed) {
      const point = at('jewels')
      step(s, [{ type: 'march', ids: s.war.army.map((u) => u.id), target: point }])
    } else step(s, b.elapsed ? [] : march(s, r, b))
    advance(s, r, b)
    if (b.train?.some((row) => row.danger === gate.trapped - 1)) expect(atCheckpoint(s, b, r).b.phase).toBe(1)
  }
  expect(b.lost).toBe('rear')
  expect(b.held).toBeLessThan(field.defend)
  expect(r.orders).toBe('A')
})
