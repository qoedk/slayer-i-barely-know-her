import { watchAccount } from '../src/sim/accounts'
import { expect, test } from 'vitest'
import { factions, type Faction } from '../src/data/dynasty'
import { berths, boat } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { start, step, type State } from '../src/sim/harbour'
import { decree } from '../src/sim/court'
import {
  collection,
  direct,
  fisher,
  launch,
  mooring,
  orderShip,
  standard,
  transport,
  warship,
  type Collection,
} from '../src/sim/realm'
import { demolish, type Site } from '../src/sim/settlement'
import { decode, snapshot } from '../src/match'

function coast(faction: Faction = 0) {
  const s = start({ ...standard, faction })
  s.stock = { grain: 2000, timber: 2000, ore: 2000 }
  function port(index: number): Site {
    const site: Site = {
      ...berths[index]!,
      id: index + 1,
      kind: 'harbour',
      progress: 999,
      level: 3,
      fleet: { trips: [], build: 0, trade: false },
    }
    s.sites.push(site)
    return site
  }
  return { s, a: port(0), b: port(1) }
}
function choose(s: State, site: Site, mode: Collection) {
  decree(s, { action: 'trade', site: site.id, collection: mode })
  expect(collection(site.fleet!)).toBe(mode)
}
function routes(s: State, port: Site) {
  return s.realm.ships
    .filter((v) => v.port === port.id && v.kind === fisher)
    .sort((a, b) => a.id - b.id)
    .map((v) => ((v.driftwood ?? port.fleet!.trade) ? 'wood' : 'fish'))
}
function until(s: State, predicate: () => boolean) {
  for (let t = 0; t < settings.tick * 90 && !predicate(); t++) step(s)
  expect(predicate()).toBe(true)
}

test('all courts assign boats while launching and keep each port independent across a reload', () => {
  for (const faction of factions) {
    const { s, a, b } = coast(faction)
    choose(s, a, 'balanced')
    choose(s, b, 'wood')
    for (let i = 0; i < 3; i++) orderShip(s, a, fisher)
    orderShip(s, b, fisher)
    for (let i = 0; i < 3; i++) {
      a.fleet!.build = 1
      if (!i) b.fleet!.build = 1
      step(s)
      expect(routes(s, a)).toEqual(['fish', 'wood', 'fish'].slice(0, i + 1))
      expect(routes(s, b)).toEqual(['wood'])
    }
    const restored = decode(snapshot(s, 'collection')).state
    expect(collection(restored.sites[0]!.fleet!)).toBe('balanced')
    expect(collection(restored.sites[1]!.fleet!)).toBe('wood')
    for (let i = 0; i < 5; i++) {
      step(s)
      step(restored)
    }
    expect(restored.realm.ships).toEqual(s.realm.ships)
    choose(restored, restored.sites[0]!, 'wood')
    expect(routes(restored, restored.sites[0]!)).toEqual(['wood', 'wood', 'wood'])
    choose(restored, restored.sites[0]!, 'fish')
    expect(routes(restored, restored.sites[0]!)).toEqual(['fish', 'fish', 'fish'])
    expect(routes(restored, restored.sites[1]!)).toEqual(['wood'])
  }
})

test('one boat in Balanced alternates deliveries and a route change keeps its catch, return path and freight', () => {
  const { s, a } = coast()
  a.level = 1
  const v = launch(s, a, fisher)!
  choose(s, a, 'balanced')
  until(s, () => s.realm.delivered.grain > 0)
  expect(routes(s, a)).toEqual(['wood'])
  until(s, () => s.realm.delivered.timber > 0)
  expect(routes(s, a)).toEqual(['fish'])
  until(s, () => !!v.catch && v.path.length > 0)
  const { path, freight } = structuredClone(v)
  expect(freight).toBe('grain')
  choose(s, a, 'wood')
  expect(v.path).toEqual(path)
  expect(v.freight).toBe('grain')
  expect(v.catch).toBe(boat.cargo)
  const reloaded = decode(snapshot(s, 'haul')).state
  // The income display resets its counters periodically. Inspect the
  // actual deposits to distinguish a changed route from a relabelled catch.
  const posted: [string, number][] = []
  watchAccount(reloaded.stock, (unit, amount, reason, cargo) => {
    if (reason === 'fish' && !cargo) posted.push([unit, amount])
  })
  until(reloaded, () => posted.length === 2)
  expect(posted).toEqual([
    ['grain', boat.cargo],
    ['timber', boat.cargo],
  ])
})

test('a loaded boat finds the remaining harbour, delivers its catch and joins the new split', () => {
  const { s, a, b } = coast()
  choose(s, b, 'balanced')
  const resident = launch(s, b, fisher)!
  const guest = launch(s, a, fisher)!
  until(s, () => !!guest.catch)
  const before = guest.freight
  demolish(s, a.id, true)
  until(s, () => guest.port === b.id)
  expect(guest.freight).toBe(before)
  expect(routes(s, b)).toEqual(['fish', 'wood'])
  expect(resident.port).toBe(b.id)
  until(s, () => !guest.catch)
  until(s, () => !!guest.catch)
  expect(guest.freight).toBe('timber')
})

test('the odd boat rotates, a manual order swaps its partner, a sinking restores the split', () => {
  const { s, a } = coast()
  const first = launch(s, a, fisher)!,
    second = launch(s, a, fisher)!,
    third = launch(s, a, fisher)!
  choose(s, a, 'balanced')
  expect(routes(s, a)).toEqual(['fish', 'wood', 'fish'])
  const logs = a.fleet!.waters![1]!
  direct(s, { type: 'realm', action: 'sail', index: first.id, p: logs })
  expect(routes(s, a)).toEqual(['wood', 'fish', 'fish'])
  Object.assign(third, mooring(a)!, { path: [], catch: boat.cargo, freight: 'grain' })
  step(s)
  expect(routes(s, a)).toEqual(['wood', 'fish', 'wood'])
  second.hp = 0
  until(s, () => !s.realm.ships.includes(second))
  expect(routes(s, a)).toEqual(['fish', 'wood'])
})

test('an order never moves passenger ships, combat ships, other ports or a boat carrying the previous catch', () => {
  const { s, a, b } = coast()
  const hulls = [launch(s, a, transport)!, launch(s, a, warship)!, launch(s, b, fisher)!]
  const copy = structuredClone(hulls)
  const active = launch(s, a, fisher)!
  active.catch = boat.cargo
  active.freight = 'grain'
  active.path = [mooring(a)!]
  choose(s, a, 'wood')
  choose(s, a, 'balanced')
  choose(s, a, 'wood')
  expect(active.path).toEqual([mooring(a)])
  expect(active.freight).toBe('grain')
  expect(hulls).toEqual(copy)
})

test('a legacy toggle and legacy trips keep their paid loads through a change and reload', () => {
  const { s, a } = coast()
  decree(s, { action: 'trade', site: a.id })
  expect(collection(a.fleet!)).toBe('wood')
  a.fleet!.trips = [boat.trip * settings.tick - 1, boat.trip * settings.tick - 1]
  choose(s, a, 'fish')
  choose(s, a, 'balanced')
  const restored = decode(snapshot(s, 'old-trips')).state
  const { timber, grain } = restored.stock
  step(restored)
  expect(restored.stock.timber).toBe(timber + 2 * boat.cargo)
  expect(restored.stock.grain).toBe(grain)
  expect(restored.sites[0]?.fleet?.tripLoads).toBeUndefined()
  restored.sites[0]!.fleet!.trips = [boat.trip * settings.tick - 1, boat.trip * settings.tick - 1]
  step(restored)
  expect(restored.stock.timber).toBe(timber + 3 * boat.cargo)
  expect(restored.stock.grain).toBe(grain + boat.cargo)
})
