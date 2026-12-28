import { expect, test } from 'vitest'
import { factions, type Faction } from '../src/data/dynasty'
import { berths } from '../src/data/expansion'
import { decode, snapshot } from '../src/match'
import { watchAccount } from '../src/sim/accounts'
import { fighter } from '../src/sim/battle'
import { disband, disbandPlan, type DisbandOrder } from '../src/sim/disband'
import { start, step } from '../src/sim/harbour'
import { fisher, launch, setCollection, standard, transport, warship } from '../src/sim/realm'
import { population, villagers, type Site } from '../src/sim/settlement'

function dock(faction: Faction = 0) {
  const s = start({ ...standard, faction })
  const port: Site = {
    kind: 'harbour',
    id: s.nextSite++,
    ...berths[0]!,
    progress: 999,
    level: 3,
    fleet: { trips: [], build: 0, trade: false },
  }
  s.sites.push(port)
  return { s, port }
}
function choose(crew: number[] = [], army: number[] = [], boats: number[] = []): DisbandOrder {
  return { type: 'disband', crew, army, boats }
}

test('every court can disband a mixed group once, free housing and reload without recording a death', () => {
  for (const faction of factions) {
    const { s, port } = dock(faction)
    const guard = fighter('guard', s.war.next++, s.position)
    const plane = fighter('airlift', s.war.next++, s.position)
    s.war.army.push(guard, plane)
    const ship = launch(s, port, transport)!
    const keep = launch(s, port, warship)!
    const old = population(s)
    const losses = s.war.losses
    const order = choose([1, 1, -3], [guard.id, plane.id, plane.id, -4], [ship.id, ship.id])
    expect(disbandPlan(s, order).count).toBe(4)
    step(s, [order, order])
    expect(population(s)).toBe(old - 5)
    expect(s.war.losses).toBe(losses)
    expect(s.realm.ships.map((v) => v.id)).toEqual([keep.id])
    expect(s.war.army).not.toContain(guard)
    expect(s.workers[1]!.aboard).toBe(-1)
    const loaded = decode(snapshot(s, 'disband')).state
    step(s)
    step(loaded)
    expect(JSON.stringify(loaded)).toBe(JSON.stringify(s))
  }
})

test('an occupied boat or plane is protected even when a passenger boards after confirmation', () => {
  for (const passenger of ['queen', 'villager', 'guard', 'boarding', 'airlift']) {
    const { s, port } = dock()
    const ship = launch(s, port, passenger === 'guard' ? warship : transport)!
    const plane = fighter('airlift', s.war.next++, s.position)
    const guard = fighter('guard', s.war.next++, s.position)
    s.war.army.push(plane)
    const requested = choose([], [plane.id], [ship.id])
    const plan = disbandPlan(s, requested)
    expect(plan.count).toBe(2)
    if (passenger === 'queen') {
      ship.queen = true
      s.aboard = ship.id
    }
    if (passenger === 'villager') {
      s.workers[2]!.aboard = ship.id
      ship.crew.push(2)
      plan.order.crew.push(2)
    }
    if (passenger === 'guard') ship.army.push(guard)
    if (passenger === 'boarding') {
      guard.board = ship.id
      s.war.army.push(guard)
      plan.order.army.push(guard.id)
    }
    if (passenger === 'airlift') plane.passengers = [guard]
    const before = villagers(s)
    expect(disbandPlan(s, plan.order).count).toBe(1)
    disband(s, plan.order)
    expect(villagers(s)).toBe(before)
    if (passenger === 'airlift') {
      expect(s.war.army).toContain(plane)
      expect(plane.passengers).toEqual([guard])
      expect(s.realm.ships).not.toContain(ship)
    } else {
      expect(s.realm.ships).toContain(ship)
      expect(s.war.army).not.toContain(plane)
      if (passenger === 'boarding') expect(s.war.army).toContain(guard)
      if (passenger === 'villager') expect(s.workers[2]!.aboard).toBe(ship.id)
    }
  }
})

test('removing fishing boats and a working villager balances the survivors and accounts for freight once', () => {
  const { s, port } = dock()
  setCollection(s, port, 'balanced')
  launch(s, port, fisher)
  const boat = launch(s, port, fisher)!
  launch(s, port, fisher)
  const w = s.workers[1]!
  w.struck = s.tick
  w.held = { ore: 3 }
  w.cargo = { kind: 'grain', amount: 4 }
  s.escort = [0, 1]
  boat.catch = 14
  boat.freight = 'timber'
  const stock = { ...s.stock }
  const booked: string[] = []
  watchAccount(s.stock, (unit, amount, reason, cargo) => booked.push([unit, amount, reason, cargo].join(' ')))
  const selection = choose([1], [], [boat.id])
  expect(disbandPlan(s, selection).goods).toBe(21)
  disband(s, selection)
  disband(s, selection)
  expect(w.struck).toBeUndefined()
  expect(s.escort).toEqual([0])
  expect(s.realm.ships.map((v) => v.driftwood)).toEqual([false, true])
  expect(s.stock).toEqual(stock)
  expect(booked).toEqual(['grain -4 disband true', 'ore -3 disband true', 'timber -14 disband true'])
})

test('a crown carrier, queen and enemy are never eligible', () => {
  const s = start({ ...standard, battle: 'crown', seed: 981 })
  const rider = s.war.army.find((u) => u.kind === 'scout')!
  const crown = s.contest!.crowns.find((v) => v.owner !== 'player')!
  crown.state = { status: 'carried', unit: rider.id, by: 'player', last: { ...rider.position } }
  const foe = fighter('guard', s.war.next++, rider.position)
  s.war.guards.push(foe)
  const order = choose([], [s.war.yrsa.id, rider.id, foe.id])
  expect(disbandPlan(s, order)).toMatchObject({ count: 0, protectedCount: 1 })
  disband(s, order)
  expect(s.war.guards).toContain(foe)
  expect(s.war.army).toContain(rider)
  expect(crown.state.status).toBe('carried')
})

test('campaign casts cannot disband mission troops, workers or ships through stale orders', () => {
  const { s, port } = dock()
  const guard = fighter('guard', s.war.next++, s.position)
  s.war.army.push(guard)
  const ship = launch(s, port, transport)!
  const cmd = choose([1], [guard.id], [ship.id])
  expect(disbandPlan(s, cmd).count).toBe(3)
  s.realm.setup.theatre = 'banquet'
  expect(disbandPlan(s, cmd)).toMatchObject({ count: 0, protectedCount: 3 })
  disband(s, cmd)
  expect(s.workers[1]!.aboard).toBeUndefined()
  expect(s.war.army).toContain(guard)
  expect(s.realm.ships).toContain(ship)
})
