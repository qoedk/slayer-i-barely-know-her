import { expect, test } from 'vitest'
import { airframes, flight, wings } from '../src/data/flight'
import { ranks, battle } from '../src/data/battle'
import { settings } from '../src/data/harbour'
import { factions, allows, house } from '../src/data/dynasty'
import { courts } from '../src/i18n/registry'
import { skirmishText } from '../src/i18n/skirmish'
import { warText } from '../src/i18n/battle'
import { start, step } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { population } from '../src/sim/settlement'
import { registerCamps, trainError, fighter } from '../src/sim/battle'
import { loadSize } from '../src/sim/airlift'
import { decode, snapshot } from '../src/match'
import { water, sq } from '../src/sim/terrain'

test('all 60 Workshop units have their own names, models and era gates across rematches', () => {
  const names = new Set<string>(),
    models = new Set<number>()
  for (const faction of factions) {
    const court = courts[faction]!,
      spec = airframes[court.id]
    if (!spec) throw Error('Missing national flight roster for ' + court.id)
    expect(wings.every(k=>allows(house(faction),k))).toBe(true)
    const s = start({ ...standard, faction })
    skirmishText(s.realm.setup)
    s.sites.push(
      { kind: 'workshop', id: 1, x: 17, z: -10, progress: 9999 },
      { kind: 'house', id: 2, x: 23, z: -9, progress: 9999 },
    )
    registerCamps(s)
    s.stock = { grain: 500, timber: 500, ore: 500 }
    for (const [i, k] of wings.entries()) {
      names.add(court.units[k])
      models.add(spec[i]!)
      expect(warText[k]).toBe(court.units[k])
      s.court.era = 1
      expect(trainError(s, 1, k)).toBe('age')
      s.court.era = 2
      expect(trainError(s, 1, k)).toBe(k === 'bomber' ? 'age' : undefined)
      s.court.era = 3
      expect(trainError(s, 1, k)).toBeUndefined()
    }
  }
  expect(names.size).toBe(60)
  expect(models.size).toBe(60)
})
test('paid Workshop queue produces all three types in order', () => {
  const s = start()
  s.court.era = 3
  s.stock = { grain: 500, timber: 500, ore: 500 }
  s.sites.push(
    { kind: 'workshop', id: 1, x: 17, z: -10, progress: 9999 },
    { kind: 'house', id: 2, x: 23, z: -9, progress: 9999 },
  )
  step(
    s,
    wings.map((kind) => ({ type: 'enlist', site: 1, kind })),
  )
  expect(s.stock.ore).toBe(430)
  for (let i = 0; i < 46 * settings.tick; i++) step(s)
  expect(s.war.army.map((u) => u.kind)).toEqual(wings)
})
test('save a loaded transport, cross water and unload on dry ground without housing exploits', () => {
  const s = start(),
    w = s.war,
    p = { x: 19, z: -6 }
  const ship = fighter('airlift', w.next++, p),
    ids = [ship.id]
  w.army.push(ship, ...Array.from({ length: 5 }, () => fighter('guard', w.next++, p)))
  const count = population(s)
  step(s, [{ type: 'embarkAir', ids }])
  expect(loadSize(ship)).toBe(flight.capacity)
  expect(population(s)).toBe(count)
  const copy = decode(snapshot(s, 'air')).state,
    plane = copy.war.army[0]!
  const target = { x: 27, z: 11 }
  expect(water(target)).toBe(true)
  step(copy, [{ type: 'march', ids, target }])
  for (let i = 0; i < 5 * settings.tick; i++) step(copy)
  expect(plane.position).toEqual(target)
  step(copy, [{ type: 'landAir', ids }])
  expect(loadSize(plane)).toBe(4)
  step(copy, [{ type: 'march', ids, target: p }])
  for (let i = 0; i < 5 * settings.tick; i++) step(copy)
  step(copy, [{ type: 'landAir', ids }])
  expect(loadSize(plane)).toBe(0)
  expect(population(copy)).toBe(count)
  expect(copy.war.army).toHaveLength(6)
})
test('arrows hit troops, melee cannot hit flyers, archers can, bombers damage structures only', () => {
  const s = start(),
    w = s.war,
    p = { x: 21, z: -5 }
  w.aggressive = true
  w.difficulty = 1
  const bow = fighter('airbow', w.next++, p),
    bomb = fighter('bomber', w.next++, p)
  const foe = fighter('guard', w.next++, p)
  foe.raid = true
  w.guards.push(foe)
  w.army.push(bow, bomb)
  step(s)
  expect(foe.hp).toBe(ranks.guard.hp - ranks.airbow.damage)
  expect(bow.hp).toBe(ranks.airbow.hp)
  expect(bomb.attack).toBeLessThan(0)
  const archer = fighter('archer', w.next++, { x: 23, z: -5 })
  archer.raid = true
  w.guards.push(archer)
  step(s)
  expect(bow.hp + bomb.hp).toBeLessThan(ranks.airbow.hp + ranks.bomber.hp)
  const site = w.town.perimeter[0] ?? w.town.sites[0]!
  bomb.position = { x: site.x, z: site.z }
  s.chart.fill(255)
  step(s)
  expect(bomb.attack).toBe(s.tick - 1)
  expect(sq(bomb.aim, site)).toBe(0)
  expect(site.loss).toBeGreaterThan(0)
})
test('a flyer cannot occupy an undefended capital', () => {
  const s = start(),
    w = s.war
  w.town.sites = []
  w.town.perimeter = []
  const u = fighter('airlift', w.next++, battle.door)
  w.army.push(u)
  step(s, [{ type: 'assault', ids: [u.id] }])
  expect(w.occupation).toBe(0)
})
