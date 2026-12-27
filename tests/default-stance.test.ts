import { expect, test } from 'vitest'
import { troops, ranks } from '../src/data/battle'
import { houses, allows, factions } from '../src/data/dynasty'
import { campaignRules as c } from '../src/data/saga'
import { settings } from '../src/data/harbour'
import { fighter } from '../src/sim/battle'
import { step, start, type State } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { sq } from '../src/sim/terrain'
import { decode, snapshot } from '../src/match'

const origin = { x: 19, z: -6 }
function advance(s: State, seconds: number) {
  for (let tick = 0; tick < seconds * settings.tick; tick++) step(s)
}
for (const faction of factions) {
  const court = houses[faction]
  test(court.slug + ' starts every eligible rank at its post, including airborne units', () => {
    const s = start({ ...standard, faction })
    expect(s.realm.stance).toBe(c.standGround)
    const kinds = [...new Set([...troops.filter((k) => allows(court, k)), court.mount, court.champion])]
    for (const kind of kinds) {
      const unit = fighter(kind, s.war.next++, origin)
      s.war.army = [unit]
      step(s)
      expect(unit.station, kind).toEqual(origin)
      expect(unit.station).not.toBe(unit.position)
      expect(unit.action).toBe('hold')
      expect(unit.path).toEqual([])
    }
    expect(s.war.yrsa.station).toBeUndefined()
    expect(s.war.guards.some((u) => u.station)).toBe(false)
  })
}

test('direct and queued moves carry ground and air units through enemies to new posts', () => {
  for (const kind of ['guard', 'archer', 'airbow', 'bomber', 'airlift'] as const) {
    const s = start()
    const u = fighter(kind, s.war.next++, origin)
    const enemy = fighter('guard', s.war.next++, { x: 21, z: -5 })
    s.war.army = [u]
    step(s)
    expect(u.station).toEqual(origin)
    s.war.guards.push(enemy)
    const ids = [u.id]
    const end = { x: 26, z: -6 }
    step(s, [
      { type: 'march', ids, target: { x: 23, z: -6 } },
      { type: 'march', ids, target: end, append: true },
    ])
    expect(u.station).toBeUndefined()
    for (let i = 0; i < 5 * settings.tick; i++) {
      enemy.position = { x: 21, z: -5 }
      enemy.cool = 99
      step(s)
      if (u.station) break
      expect(enemy.hp, kind).toBe(ranks.guard.hp)
    }
    expect(u.station, kind).toBeDefined()
    expect(sq(u.station!, end), kind).toBeLessThan(1.5)
    expect(u.pending).toHaveLength(0)
    if (kind === 'archer' || kind === 'airbow') expect(enemy.hp, kind).toBeLessThan(ranks.guard.hp)
    else expect(enemy.hp, kind).toBe(ranks.guard.hp)
  }
})
test('new posts react, release their target and resume after a save or a different stance', () => {
  const s = start()
  const u = fighter('guard', s.war.next++, origin)
  const enemy = fighter('guard', s.war.next++, { x: 24, z: -6 })
  s.war.army = [u]
  s.war.guards.push(enemy)
  advance(s, 1)
  expect(u.position.x).toBeGreaterThan(origin.x)
  const copy = decode(snapshot(s, 'post')).state
  const same = copy.war.army[0]!
  expect(same.station).toEqual(origin)
  copy.war.guards = []
  advance(copy, 2)
  expect(sq(same.position, origin)).toBeLessThan(0.01)
  for (const index of [0, 1, 2, 3]) {
    step(copy, [{ type: 'realm', action: 'stance', index }])
    expect(same.station).toBeUndefined()
    const loaded = decode(snapshot(copy, 'switch')).state
    step(loaded)
    expect(loaded.realm.stance).toBe(index)
    expect(loaded.war.army[0]!.station).toBeUndefined()
    step(copy, [{ type: 'realm', action: 'stance', index: c.standGround }])
    expect(same.station).toEqual(origin)
  }
})

test('a waiting scout holds position beside a raid or independent army without losing its orders', () => {
  for (const mode of [0, 1]) {
    const s = start({ ...standard, mode })
    const scout = fighter('scout', s.war.next++, origin)
    const raider = fighter('guard', s.war.next++, { x: 23, z: -6 })
    s.war.army = [scout]
    if (mode === 0) {
      raider.raid = true
      s.war.guards.push(raider)
    } else s.realm.towns[0]!.army = [raider]
    step(s)
    expect(scout.position, String(mode)).toEqual(origin)
    expect(scout.station).toBeUndefined()
    step(s, [{ type: 'march', ids: [scout.id], target: { x: 27, z: -6 } }])
    expect(scout.moving).toBe(true)
  }
})

test('an independent army cannot interrupt a direct move in Stand Ground', () => {
  const s = start({ ...standard, mode: 1 })
  const archer = fighter('archer', s.war.next++, origin)
  const foe = fighter('guard', s.war.next++, { x: 23, z: -6 })
  s.war.army = [archer]
  s.realm.towns[0]!.army = [foe]
  step(s, [{ type: 'march', ids: [archer.id], target: { x: 28, z: -6 } }])
  expect(archer.moving).toBe(true)
  expect(foe.hp).toBe(ranks.guard.hp)
})
