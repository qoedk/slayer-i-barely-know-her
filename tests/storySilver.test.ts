import { test, expect } from 'vitest'
import { factionSlug } from '../src/data/dynasty'
import { silver, choreography as cue, field } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { snapshot } from '../src/match'
import { start, step, type Order } from '../src/sim/harbour'
import { complete } from '../src/sim/settlement'
import { setupFor } from '../src/sim/stories'
import { advance, filterCommands, dispatch, prepare, resume } from '../src/sim/storyBattle'
import { crew } from '../src/sim/storyEvents'
import { validCheckpoint } from '../src/sim/storyRecords'
import { fromRoute, play, march, atCheckpoint } from './storyPlay'

const yrsa = factionSlug('vikings')!,
  autumn = factionSlug('woodland')!,
  jade = factionSlug('china')!
const toMine = (order: string) => fromRoute('AAAA' + order + 'AAAAAA', 5)
for (const approach of ['A', 'B'])
  for (const owner of ['Both', 'Yrsa', 'Autumn'] as const) {
    const r = { ...toMine(approach), owner }
    const land = owner !== 'Yrsa'
    const water = owner !== 'Autumn'
    const joint = owner === 'Both'
    test(
      owner + ' takes the wharf and mine via ' + (approach === 'A' ? 'the outer road' : 'the second stage'),
      () => {
        let rallied = false,
          checked = false,
          swapped = false,
          raided = false
        const { b, s } = play(r, 'A', true, 60, (s, b) => {
          const train = b.convoy!
          if (s.tick === 1) {
            expect(train.carts.map((c) => c.at)).toEqual(approach === 'A' ? silver.outside : silver.behind)
            expect(b.control).toMatchObject({ wharf: jade, mine: jade })
            expect(!!b.flagship).toBe(water)
            expect(train.released).toBe(false)
            if (water) {
              const ship = crew(s, b)!
              expect(ship.path).toEqual([])
              expect(ship.army.map((u) => u.id)).toEqual(b.crewIds)
              const orders: Order[] = [{ type: 'realm', action: 'beach', index: ship.id, p: at('wharf') }]
              filterCommands(s, b, orders)
              expect(orders).toHaveLength(0)
            }
          }
          if (!b.phase && train.released && !rallied) {
            expect(s.tick).toBeGreaterThan(60)
            expect(train.carts.every((c) => c.path.length)).toBe(true)
            rallied = true
          }
          if (b.phase === 1 && b.elapsed === 4) {
            expect(train.carts.map((c) => c.at)).toEqual(silver.bays)
            expect(s.stock.ore).toBe(cue.resources.ore + silver.bays.length * silver.ore)
            expect(train.uncovered).toBe(false)
            expect(b.posted!.length > 0).toBe(approach === 'A')
            if (water)
              expect(dispatch(s, r, b, 1)).toEqual([
                { type: 'realm', action: 'beach', index: b.flagship, p: at('wharf') },
              ])
            checked = true
          }
          if (b.phase === 2 && !b.elapsed) {
            expect(b.control!.wharf).toBe(water ? yrsa : autumn)
            expect(b.landed).toEqual(b.crewIds)
            if (water) expect(crew(s, b)!.army).toHaveLength(0)
            const book = atCheckpoint(s, b, r)
            expect(book.b.activeCourt).toBe(joint ? autumn : undefined)
            if (joint) {
              const cmds = dispatch(book.s, r, book.b, 0)
              const ids = cmds.flatMap((o) => (o.type === 'march' ? o.ids : []))
              expect(ids.length).toBeGreaterThan(1)
              expect(book.s.war.army.filter((u) => ids.includes(u.id)).every((u) => u.court === autumn)).toBe(
                true,
              )
              const old: Order[] = [{ type: 'march', ids: b.landed!, target: at('mine') }]
              filterCommands(s, b, old)
              expect(old).toEqual([{ type: 'march', ids: [], target: at('mine') }])
            }
            swapped = true
          }
          if (b.sent === s.tick) {
            expect(b.simultaneous ?? false).toBe(joint)
            expect(b.assists.includes('copse')).toBe(land)
            const horse = s.war.guards.filter((g) => b.reserve!.includes(g.id) && g.role === 2)
            expect(horse.length).toBe(silver.trap)
            expect(horse.every((g) => g.home.z === at(land ? 'copse' : 'mine').z)).toBe(true)
            expect(train.turned).toEqual(land ? horse.map((g) => g.id) : undefined)
            raided = true
          }
        })
        expect([rallied, checked, swapped, raided, b.mode]).toEqual([true, true, true, true, 'won'])
        expect(b.control).toMatchObject({ wharf: water ? yrsa : autumn, mine: land ? autumn : yrsa })
        for (const key of ['mine', 'wharf'] as const) {
          const site = s.sites.find((v) => v.id === b.works![key])!
          expect(complete(site)).toBe(true)
          expect(site.court ?? s.realm.setup.faction).toBe(b.control![key])
        }
      },
    )
  }
test('the ship may navigate before the carts arrive, but losing it fails the landing immediately', () => {
  const r = toMine('A'),
    s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  const move: Order[] = [{ type: 'realm', action: 'sail', index: b.flagship!, p: at('freight') }]
  filterCommands(s, b, move)
  expect(move).toHaveLength(1)
  step(s, move)
  advance(s, r, b)
  expect(crew(s, b)!.path.length).toBeGreaterThan(0)
  expect(crew(s, b)!.army.map((u) => u.id)).toEqual(b.crewIds)
  s.realm.ships = s.realm.ships.filter((v) => v.id !== b.flagship)
  step(s)
  advance(s, r, b)
  expect([b.phase, b.mode, b.lost]).toEqual([0, 'lost', 'ship'])
})
test('Autumn can recapture a port lost to the counterattack without restarting her silver works', () => {
  let enemy = 0,
    reclaimed = 0
  const { b } = play({ ...toMine('B'), owner: 'Autumn' }, 'B', true, 0, (s, b) => {
    if (!b.convoy?.retaken) return
    if (b.control?.wharf === jade) {
      enemy = s.tick
      expect(b.held).toBe(0)
    } else if (!reclaimed) reclaimed = s.tick
  })
  expect(enemy).toBeGreaterThan(0)
  expect(reclaimed).toBeGreaterThan(enemy)
  expect(b.mode).toBe('won')
  expect(b.pending).toBe('B')
})
test('pulling back from the second stage stops the carts and gives the guard one warning', () => {
  const r = toMine('B')
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  for (let i = 0; i < 200 && !b.convoy!.released; i++) {
    step(s, i ? [] : march(s, r, b))
    advance(s, r, b)
  }
  const train = b.convoy!
  expect(train.released).toBe(true)
  const withdrawal: Order = {
    type: 'march',
    ids: s.war.army.filter((u) => u.court === yrsa).map((u) => u.id),
    target: silver.rally,
  }
  for (let i = 0; i < 120 && !train.uncovered; i++) {
    step(s, i ? [] : [withdrawal])
    advance(s, r, b)
  }
  expect(train.uncovered).toBe(true)
  const held = structuredClone(train.carts),
    alarm = structuredClone(b.posted)
  for (let i = 0; i < 40; i++) {
    step(s)
    advance(s, r, b)
  }
  expect(train.carts).toEqual(held)
  expect(b.posted).toEqual(alarm)
  expect(alarm!.length).toBeGreaterThan(0)
  expect(b.held).toBeLessThan(field.visit)
  const w = snapshot(s, '')
  expect(validCheckpoint(r, b, w)).toBe(true)
  expect(validCheckpoint(r, { ...b, convoy: undefined }, w)).toBe(false)
  expect(validCheckpoint(r, { ...b, convoy: { ...train, carts: held.slice(1) } }, w)).toBe(false)
  held[0]!.path.push(s.position)
  expect(validCheckpoint(r, { ...b, convoy: { ...train, carts: held } }, w)).toBe(false)
  expect(validCheckpoint(r, { ...b, control: { ...b.control, wharf: autumn } }, w)).toBe(false)
  for (let i = 0; i < 700 && b.phase === 0; i++) {
    step(s, i ? [] : march(s, r, b))
    advance(s, r, b)
  }
  expect(b.phase).toBe(1)
  expect(s.stock.ore).toBe(cue.resources.ore + silver.bays.length * silver.ore)
})
