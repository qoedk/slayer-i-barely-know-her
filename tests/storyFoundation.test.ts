import { expect, test } from 'vitest'
import { factionSlug } from '../src/data/dynasty'
import { foundation as fair } from '../src/data/stories'
import { district, fieldLots } from '../src/data/storyMaps'
import { pageantGuests, hopefuls, panel } from '../src/data/storyGuests'
import { courtFor } from '../src/i18n/registry'
import { soldierLabel, vesselLabel, worksComment, worksLabel } from '../src/i18n/storyRoster'
import { snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import { complete, settlementCommand } from '../src/sim/settlement'
import { plans } from '../src/data/settlement'
import { landowner, resolve, setupFor } from '../src/sim/stories'
import { advance, prepare, resume } from '../src/sim/storyBattle'
import { validCheckpoint } from '../src/sim/storyRecords'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

const opening = fromRoute('AAAAAAABBBB', 0)
test('a hand-placed hall counts once and neither roof can lock in an unfunded retry', () => {
  const r = { ...opening, orders: 'AAA' }
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  while (b.mode === 'play' && !b.foundation!.delivered && s.tick < 700) {
    step(s, b.elapsed === 30 ? march(s, r, b) : [])
    advance(s, r, b)
  }
  const id = s.nextSite,
    wood = s.stock.timber
  settlementCommand(s, {
    type: 'place',
    kind: 'hall',
    target: fieldLots.settle,
    ids: s.workers.map((w) => w.id),
  })
  expect(s.nextSite).toBe(id + 1)
  expect(s.stock.timber).toBe(wood - plans.hall.cost.timber)
  const remaining = s.stock.timber
  s.stock.timber = 0
  while (b.mode === 'play' && s.tick < 1150) {
    step(s)
    advance(s, r, b)
  }
  expect(b.works?.settle).toBe(id)
  expect(b.mode).toBe('play')
  expect(b.engineer?.plot).toBe('stand')
  expect(atCheckpoint(s, b, r).b.held).toBe(0)
  s.stock.timber += remaining
  while (b.mode === 'play' && s.tick < 1450) {
    step(s)
    advance(s, r, b)
  }
  expect(b.engineer).toBeUndefined()
  expect(s.sites.filter((v) => v.kind === 'hall')).toHaveLength(1)
  expect(b.mode).toBe('order')
})
test('the three judges and nine hopefuls are exactly the guests who came over the bridge', () => {
  expect(hopefuls).toHaveLength(9)
  expect(new Set([...hopefuls, ...panel])).toEqual(new Set(pageantGuests))
  expect(pageantGuests).toHaveLength(12)
})
for (const orders of ['AAA', 'AAB', 'ABB', 'BAA']) {
  const r = { ...opening, orders }
  const { player, hostess } = resolve(r)
  const kitchen = orders[2] === 'A'
  test(
    hostess + ' · ' + orders + ' · deliver the timber over the right bridge and survive both waves',
    () => {
      const seen = new Set<number>()
      let wood = 0,
        delivery = 0,
        attack = 0,
        riders = 0,
        traps = 0
      const choice = orders === 'AAA' || orders === 'AAB' ? 'A' : 'B'
      const { s, b } = play(r, choice, true, 120, (s, b) => {
        const f = b.foundation!
        const p = b.parade[0]
        if (p && !f.delivered) {
          if (Math.abs(p.at.x - district.river) < district.halfWidth) seen.add(p.at.z)
          if (b.works?.settle !== undefined) throw Error('Missing cargo')
          wood = s.stock.timber
        } else if (p && !delivery) {
          delivery = s.tick
          expect(f.delivered).toEqual(delivery)
          expect(s.stock.timber - wood).toBe(kitchen ? fair.cart.timber : fair.herd.timber)
          expect(atCheckpoint(s, b, r).b.foundation).toEqual(f)
        }
        if (f.raid.length && !attack) {
          attack = s.tick
          const world = snapshot(s, '')
          expect(validCheckpoint(r, b, world)).toBe(true)
          const raiders = f.raid.map((id) => s.war.guards.find((u) => u.id === id)!)
          expect(raiders.map((u) => u.court)).toEqual(hopefuls)
          expect(
            raiders.every(
              (u) =>
                u.raid &&
                u.operation?.objective.kind === 'siege' &&
                u.operation.objective.site === b.works?.settle,
            ),
          ).toBe(true)
          const engine = raiders.find((u) => u.kind === 'catapult')!
          expect(soldierLabel(s, engine, false)).toBe(courtFor(factionSlug('china')).units.catapult)
          const hall = s.sites.find((v) => v.id === b.works?.settle)!
          expect(hall.kind).toBe('hall')
          expect(hall.court).toBe(player)
          expect({ x: hall.x, z: hall.z }).toEqual(fieldLots.settle)
          expect(complete(hall)).toBe(false)
          expect(validCheckpoint(r, { ...b, works: { ...b.works, settle: hall.id + 9 } }, world)).toBe(false)
          for (const patch of [
            { raid: f.raid.slice(1) },
            { raid: f.raid.map(() => f.raid[0]) },
            { source: kitchen ? 'haul' : 'timber' },
            { meals: 999 },
            { delivered: undefined },
          ]) {
            expect(validCheckpoint(r, { ...b, foundation: { ...f, ...patch } as typeof f }, world)).toBe(
              false,
            )
            traps++
          }
        }
        if (f.riders.length && !riders) {
          riders = s.tick
          expect(f.repelled).toBeGreaterThan(attack)
          const horse = s.war.guards.find((u) => u.id === f.riders[0])!
          expect(horse.role).toBe(2)
          expect(soldierLabel(s, horse, false)).toBe(courtFor(factionSlug('amazons')).mount)
          expect(atCheckpoint(s, b, r).b.pending).toBe(choice)
        }
      })
      expect(traps).toBe(5)
      expect(seen).toEqual(new Set([district.crossings[kitchen ? 1 : 0]]))
      expect(b.mode).toBe('won')
      expect(b.foundation!.safe).toBeGreaterThan(riders)
      expect(attack).toBeGreaterThan(delivery)
      expect(b.foundation!.meals > 0).toBe(kitchen)
      expect(s.sites.some((v) => v.kind === 'store' && complete(v))).toBe(kitchen)
      const lot = s.sites.find((v) => v.id === b.works?.[choice === 'A' ? 'stand' : 'build'])!
      expect(lot.kind).toBe(choice === 'A' ? 'house' : 'yard')
      expect(lot.x).toBeGreaterThan(district.river + district.bankClearance)
      expect(lot.court).toBe(choice === 'A' ? player : landowner(r, 'build'))
      expect(complete(lot)).toBe(true)
    },
  )
}
for (const owner of ['Yrsa', 'Autumn', 'Both'] as const) {
  test(owner + ' · the yard and its building notices belong to the landowner', () => {
    const r = { ...opening, orders: 'AAA', owner }
    const { s, b } = play(r, 'B', true, 60)
    const c = courtFor(landowner(r, 'build'))
    const yard = s.sites.find((v) => v.id === b.works?.build)!
    expect(worksLabel(s, yard, true)).toBe(c.buildings.yard)
    expect(worksLabel(s, yard, false)).toBe(c.puns.yard)
    expect(worksComment(s, yard)).toBe(c.comments.yard)
    expect(b.mode).toBe('won')
  })
}
test('crew manifests use the court of the hull and regular matches keep their own labels', () => {
  const r = { ...opening, orders: 'AA' }
  const s = start(setupFor(r))
  prepare(s, r)
  const v = s.realm.ships[0]!
  expect(vesselLabel(s, v, false)).toBe(courtFor(factionSlug('vikings')).ships[v.kind])
  expect(soldierLabel(start(), s.war.army[1]!, false)).toBeUndefined()
})
test('leaving the timber at the picket loses the supply and never starts the automatic build', () => {
  const r = { ...opening, orders: 'AAA' }
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  while (b.mode === 'play' && s.tick < 1100) {
    step(s, !b.phase && b.elapsed === 30 ? march(s, r, b) : [])
    advance(s, r, b)
  }
  expect(b.lost).toBe('column')
  expect(b.works?.settle).toBeUndefined()
  expect(b.foundation!.delivered).toBeUndefined()
})
