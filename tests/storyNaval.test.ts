import { expect, test } from 'vitest'
import { factionSlug } from '../src/data/dynasty'
import { operations as op, pools } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { resolve, setupFor } from '../src/sim/stories'
import { advance, filterCommands, dispatch, order, prepare, resume } from '../src/sim/storyBattle'
import { crew } from '../src/sim/storyEvents'
import { guns, atAnchor } from '../src/sim/storyNaval'
import { start, step, type Order } from '../src/sim/harbour'
import { route } from '../src/sim/paths'
import { water } from '../src/sim/terrain'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

const approach = (orders: string) => fromRoute(orders + 'AAAAAAA', 4)
for (const opening of ['AAA', 'AAB', 'ABA', 'BBB'])
  for (const stage of ['A', 'B'])
    for (const choice of ['A', 'B'] as const) {
      const r = approach(opening + stage)
      const sari = opening === 'AAA' || opening === 'ABA'
      const drummer = opening[1] === 'A'
      const shore = stage === 'A'
      test(r.orders + ' · ' + choice + ' · ' + (sari ? 'Sari' : 'Shah') + ' breaks the blockade', () => {
        let alongside = false,
          docked = false,
          delivered = false,
          shot = false
        const { b, s } = play(r, choice, true, 60, (s, b) => {
          const sea = b.pools!
          if (s.tick === 1) {
            expect(s.realm.setup.theatre).toBe(drummer ? 'lotus' : 'culvert')
            expect(resolve(r).player).toBe(factionSlug(sari ? 'india' : 'persia'))
            const riders = s.war.army.filter((u) => sea.riders.includes(u.id))
            expect(riders.length).toBe(pools.mounted)
            expect(riders.every((u) => (sari ? u.kind === 'berserker' : u.role === 2))).toBe(true)
            expect(crew(s, b)!.army.map((u) => u.id)).toEqual(b.crewIds)
            const a = dispatch(s, r, b, 1)
            expect(a.flatMap((cmd) => (cmd.type === 'march' ? cmd.ids : []))).toEqual(sea.riders)
          }
          if (b.phase === 1 && b.elapsed === 1) {
            expect(guns(s, b)?.court).toBe(factionSlug('atlantis'))
            expect(water(guns(s, b)!)).toBe(true)
            expect(dispatch(s, r, b, 1)).toEqual([
              { type: 'realm', index: b.flagship, action: 'sail', p: at('screen') },
            ])
            expect(sea.stranded).toHaveLength(shore ? pools.landingParty : 0)
            expect(sea.timber).toBe(!shore)
            expect(sea.guard).toHaveLength(drummer ? op.guard : 0)
            const locked: Order[] = [
              { type: 'realm', action: 'land', index: b.flagship!, p: at('seats') },
              { type: 'realm', action: 'beach', index: b.flagship!, p: at('chain') },
            ]
            if (shore && !sea.rescued)
              locked.push({ type: 'realm', action: 'sail', index: sea.raft!, p: at('beach') })
            filterCommands(s, b, locked)
            expect(locked).toEqual([])
          }
          if (sea.last?.tick === s.tick && !shot) {
            expect(sea.last.hit).toBe(shore ? 'ship' : 'timber')
            shot = true
          }
          if (b.mode === 'order') {
            expect(sea.stopped).toBe(drummer)
            expect(atAnchor(crew(s, b)!, 'screen')).toBe(true)
            expect(sea.rescued).toBe(shore)
            if (shore) {
              expect(sea.stranded.every((id) => s.war.army.some((u) => u.id === id))).toBe(true)
              expect(s.realm.ships.find((v) => v.id === sea.raft)!.army).toEqual([])
            }
            expect(sea.garden).toBe(0)
            alongside = true
          }
          if (b.phase === 3 && !b.elapsed && choice === 'A') {
            expect(sea.pavilion).toEqual(pools.pavilion)
            expect(sea.wake?.length).toBe(1)
            docked = true
          }
          if (b.mode === 'won') {
            if (choice === 'A') {
              expect(sea.pavilion.z).toBeCloseTo(at('tow').z - pools.cable)
              expect(sea.wake!.every(water)).toBe(true)
              expect(crew(s, b)!.army.map((u) => u.id)).toEqual(b.crewIds)
            } else {
              expect(b.landed).toEqual(b.crewIds)
              expect(crew(s, b)!.army).toHaveLength(0)
              expect(atAnchor(crew(s, b)!, 'beach')).toBe(true)
              expect(sea.pavilion).toEqual(pools.pavilion)
              expect(sea.wake).toBeUndefined()
            }
            delivered = true
          }
        })
        expect([b.mode, shot, alongside, docked, delivered]).toEqual([
          'won',
          true,
          true,
          choice === 'A',
          true,
        ])
        expect(s.tick).toBeLessThan(2000)
      })
    }

test('the drained channel gives both armies a real shortcut under the quay while ships still pass', () => {
  for (const pair of [
    ['AAAA', 'ABAA'],
    ['AABA', 'BBBA'],
  ]) {
    const [normal, short] = pair.map((opening) => {
      const s = start(setupFor(approach(opening)))
      const bridge = route(at('chain'), at('barrier'), s.sites)
      expect(water({ x: 49, z: -24 })).toBe(true)
      return Math.max(...bridge.map((p) => Math.abs(p.z + 24)))
    })
    expect(normal!).toBeGreaterThanOrEqual(10)
    expect(short).toBe(0)
  }
})
function sailing(prefix: string) {
  const r = approach(prefix)
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  for (let n = 0; n < 1000 && b.phase === 0; n++) {
    step(s, b.elapsed === 40 ? march(s, r, b) : [])
    advance(s, r, b)
  }
  expect(b.phase).toBe(1)
  return { r, s, b }
}
test('without an interposed hull the garden takes three volleys, even after the rescue chain forms', () => {
  const { s, b, r } = sailing('BBBA')
  const hits: number[] = []
  for (let i = 0; i < 1000 && b.mode === 'play'; i++) {
    step(s, i ? [] : dispatch(s, r, b, 0))
    advance(s, r, b)
    if (b.pools!.last?.tick === s.tick) hits.push(i)
  }
  expect(b.pools?.rescued).toBe(true)
  expect(b.lost).toBe('stand')
  expect(hits).toEqual([1, 2, 3].map((n) => op.broadside * n))
  expect(b.pending).toBeUndefined()
})
test('holding the deck alone cannot award the landing. The chosen party has to survive at the second berth', () => {
  const { s, b, r } = sailing('BBBB')
  for (let i = 0; i < 500 && b.mode === 'play'; i++) {
    step(s, i ? [] : dispatch(s, r, b, 1))
    advance(s, r, b)
  }
  expect(b.phase).toBe(1)
  expect(b.flags).toEqual([false, true])
  for (let i = 0; i < 500 && b.mode === 'play'; i++) {
    step(s, i ? [] : dispatch(s, r, b, 0))
    advance(s, r, b)
  }
  expect(b.mode).toBe('order')
  expect(crew(s, b)!.hp).toBeGreaterThanOrEqual(pools.dockRepair)
  for (const tactic of ['A', 'B'] as const) {
    const { s: world, b: rescue } = atCheckpoint(s, b, r)
    expect(order(r, rescue, 'takeover5', tactic)).toBe(true)
    for (let i = 0; i < 1000 && rescue.mode === 'play'; i++) {
      step(world)
      advance(world, r, rescue)
    }
    expect(rescue.lost).toBe(tactic === 'A' ? 'judges' : 'stand')
    expect(rescue.pools!.damage).toBe(op.blockadeHp)
    expect(rescue.pending).toBe(tactic)
  }
})
test('a manual beach click inside the stand works and a lost landing party can be retried', () => {
  const { s, b, r } = sailing('AAAB')
  for (let t = 0; t < 620 && b.mode === 'play'; t++) {
    step(s, t ? [] : march(s, r, b))
    advance(s, r, b)
  }
  expect(order(r, b, 'takeover5', 'B')).toBe(true)
  for (const destroy of [true, false]) {
    const { s: world, b: rescue } = atCheckpoint(s, b, r)
    const ship = crew(world, rescue)!
    const commands: Order[] = [
      ...dispatch(world, r, rescue, 0),
      { type: 'realm', action: 'land', index: ship.id, p: at('seats') },
      { type: 'realm', action: 'beach', index: ship.id, p: at('judges') },
      { type: 'realm', action: 'beach', index: ship.id, p: { x: 44, z: -7 } },
    ]
    filterCommands(world, rescue, commands)
    expect(commands.filter((cmd) => cmd.type === 'realm')).toEqual([
      { type: 'realm', action: 'beach', index: ship.id, p: at('seats') },
    ])
    for (let i = 0; i < 740 && rescue.mode === 'play'; i++) {
      step(world, i ? [] : commands)
      if (!ship.army.length && destroy)
        world.war.army = world.war.army.filter((u) => !rescue.crewIds!.includes(u.id))
      advance(world, r, rescue)
    }
    expect(rescue.lost ?? rescue.mode).toBe(destroy ? 'landing' : 'won')
  }
})
