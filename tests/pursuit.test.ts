import { expect, test } from 'vitest'
import { militaryCommand, battleTick, fighter } from '../src/sim/battle'
import { start, type State } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { cell, sq } from '../src/sim/terrain'
import { decode, snapshot } from '../src/match'
import { troops, ranks } from '../src/data/battle'
import { houses, allows, factions } from '../src/data/dynasty'

const origin = { x: 19, z: -6 }
function encounter(mode = 0) {
  const s = start({ ...standard, temper: 2, mode })
  s.tick = 20
  s.chart.fill(255)
  const guard = fighter('guard', s.war.next++, origin)
  const raider = fighter('guard', s.war.next++, { x: 24, z: -6 })
  s.war.army = [guard]
  if (mode === 0) {
    raider.raid = true
    s.war.guards = [raider]
  } else s.realm.towns.find((t) => !t.ally)!.army = [raider]
  const order = { type: 'assault' as const, ids: [guard.id], focus: raider.id }
  return { s, guard, raider, order }
}
function tick(s: State) {
  s.tick++
  battleTick(s, [])
}
for (const mode of [0, 1, 2]) {
  test('a direct order tracks the chosen moving fighter and stops after the fight in mode ' + mode, () => {
    const { s, guard, raider, order } = encounter(mode)
    militaryCommand(s, order)
    raider.position = { x: 24, z: -3 }
    tick(s)
    expect(guard.focus).toBe(raider.id)
    expect(guard.target).toEqual({ x: 24, z: -3 })
    expect(guard.moving).toBe(true)
    raider.position = { x: guard.position.x + 1, z: guard.position.z }
    tick(s)
    expect(raider.hp).toBeLessThan(ranks.guard.hp)
    raider.hp = 0
    tick(s)
    expect(guard.focus).toBeUndefined()
    expect(guard.action).toBe('hold')
    expect(guard.path).toEqual([])
  })
}

for (const reason of ['fog', 'hidden', 'passenger', 'dead', 'ally', 'captured']) {
  test('queued orders survive losing a target to ' + reason, () => {
    const { s, guard, raider, order } = encounter(2)
    const town = s.realm.towns.find((t) => !t.ally)!
    militaryCommand(s, order)
    militaryCommand(s, { type: 'march', ids: [guard.id], target: { x: 15, z: -6 }, append: true })
    expect(guard.pending).toHaveLength(1)
    if (reason === 'fog') s.chart.fill(127)
    if (reason === 'hidden') raider.hidden = true
    if (reason === 'passenger') {
      const ship = fighter('airlift', s.war.next++, { x: 21, z: -8 })
      ship.passengers = [raider]
      town.army = [ship]
    }
    if (reason === 'dead') raider.hp = 0
    if (reason === 'ally') town.ally = true
    if (reason === 'captured') town.hp = 0
    tick(s)
    expect(guard.focus).toBeUndefined()
    expect(guard.target).toBeUndefined()
    expect(guard.action).toBe('move')
    expect(guard.pending).toEqual([])
    expect(guard.path.at(-1)?.x).toBeLessThan(origin.x)
    const path = structuredClone(guard.path)
    militaryCommand(s, order)
    expect(guard.path).toEqual(path)
    if (reason === 'fog') {
      s.chart[cell(raider.position)] = 255
      militaryCommand(s, order)
      expect(guard.focus).toBe(raider.id)
    }
  })
}

test('invalid queued opponents are skipped and a guard returns to Stand Ground', () => {
  const { s, guard, raider, order } = encounter()
  militaryCommand(s, { type: 'march', ids: [guard.id], target: { x: 17, z: -6 } })
  militaryCommand(s, { ...order, append: true })
  expect(guard.pending[0]?.focus).toBe(raider.id)
  s.war.guards = []
  for (let n = 0; n < 60; n++) tick(s)
  expect(guard.pending).toEqual([])
  expect(guard.focus).toBeUndefined()
  expect(guard.action).toBe('hold')
  expect(guard.station).toEqual(guard.position)
})

test('a specific order to attack a town guard still works after the main hall falls', () => {
  const { s, guard, raider, order } = encounter(1)
  s.war.town.hall = 0
  s.captured = true
  militaryCommand(s, order)
  tick(s)
  expect(guard.focus).toBe(raider.id)
  expect(guard.moving).toBe(true)
  expect(sq(guard.position, origin)).toBeGreaterThan(0)
})

test('mixed ranks can follow a flyer without letting melee or transports strike it', () => {
  const { s, raider, order } = encounter()
  raider.kind = 'airbow'
  const units = (['guard', 'airlift', 'bomber', 'archer', 'airbow'] as const)
    .map((kind) => fighter(kind, s.war.next++, origin))
  s.war.army = units
  militaryCommand(s, { ...order, ids: units.map((u) => u.id) })
  expect(units.map((u) => u.action)).toEqual(['move', 'move', 'move', 'attack', 'attack'])
  expect(units.map((u) => u.focus)).toEqual([undefined, undefined, undefined, raider.id, raider.id])
  tick(s)
  expect(units.slice(0, 3).every((u) => u.attack < 0)).toBe(true)
  expect(units.slice(3).every((u) => u.attack === s.tick)).toBe(true)
})

test('pursuit and a queued destination survive a mid-chase save and reload', () => {
  const { s, order, guard, raider } = encounter(1)
  militaryCommand(s, order)
  militaryCommand(s, { type: 'march', ids: [guard.id], target: { x: 15, z: -6 }, append: true })
  tick(s)
  const copy = decode(snapshot(s, 'Moving target')).state
  expect(copy.war.army[0]?.focus).toBe(raider.id)
  expect(copy.war.army[0]?.pending).toEqual(guard.pending)
  for (let k = 0; k < 100; k++) {
    tick(s)
    tick(copy)
  }
  expect(copy.war.army).toEqual(s.war.army)
})

test('an order on the queen does not spill over to her hall', () => {
  const { s, guard, order } = encounter()
  const queen = s.war.hilda
  queen.position = { x: 19.8, z: -6 }
  const hall = s.war.town.hall
  militaryCommand(s, { ...order, focus: queen.id })
  tick(s)
  expect(guard.focus).toBe(queen.id)
  expect(queen.hp).toBeLessThan(ranks.queen.hp)
  queen.hp = 0
  tick(s)
  expect(guard.action).toBe('hold')
  expect(s.war.town.hall).toBe(hall)
})

for (const faction of factions) {
  const court = houses[faction]
  test(court.slug + ' directs each eligible rank against a raider at its post', () => {
    const s = start({ ...standard, faction, temper: 2 })
    s.court.active.frost = 1000
    const kinds = new Set([...troops.filter((k) => allows(court, k)), court.mount, court.champion, 'scout'] as const)
    for (const kind of kinds) {
      s.chart.fill(255)
      const unit = fighter(kind, s.war.next++, origin)
      const foe = fighter('guard', s.war.next++, { x: 20, z: -6 })
      foe.raid = true
      s.war.army = [unit]
      s.war.guards = [foe]
      militaryCommand(s, { type: 'assault', ids: [unit.id], focus: foe.id })
      tick(s)
      if (kind === 'airlift' || kind === 'bomber') {
        expect(unit.focus, kind).toBeUndefined()
        expect(foe.hp, kind).toBe(ranks.guard.hp)
      } else {
        expect(unit.focus, kind).toBe(foe.id)
        expect(unit.attack, kind).toBe(s.tick)
        expect(foe.hp, kind).toBeLessThan(ranks.guard.hp)
      }
    }
  })
}

test('a spell on a chosen guard chains to another visible enemy, never an ally or a concealed fighter', () => {
  const { s, guard, raider, order } = encounter(1)
  guard.kind = 'wizard'
  const extra = () => fighter('guard', s.war.next++, { x: 24, z: -5 })
  const hidden = extra()
  hidden.hidden = true
  const friend = extra()
  friend.cool = 99
  const exposed = extra()
  s.war.army.push(friend)
  s.war.guards = [hidden, exposed]
  s.court.active.frost = 1000
  militaryCommand(s, order)
  tick(s)
  expect(guard.focus).toBe(raider.id)
  expect(raider.hp).toBeLessThan(exposed.hp)
  expect(exposed.hp).toBeLessThan(ranks.guard.hp)
  expect(hidden.hp).toBe(ranks.guard.hp)
  expect(friend.hp).toBe(ranks.guard.hp)
})
