import { expect, test } from 'vitest'
import { battle, ranks } from '../src/data/battle'
import { armourCosts, elite } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { house } from '../src/data/dynasty'
import { decode, snapshot } from '../src/match'
import { armyCap, fighter } from '../src/sim/battle'
import { courtTick, decree, refusal } from '../src/sim/court'
import { start, step } from '../src/sim/harbour'
import { standard, warship } from '../src/sim/realm'
import { grow } from '../src/sim/rival'
import { technologies } from '../src/technology'

function legend() {
  const s = start({ ...standard, temper: 2 })
  s.court.era = 3
  s.sites.push({ kind: 'forge', id: 10, x: 19, z: -6, progress: 999, level: 3 })
  s.stock = { grain: 8000, timber: 6000, ore: 3000 }
  s.realm.gold = 500
  s.court.archery = 3
  return s
}

test('Legend uses Forge III, pays gold once and refunds all currencies after reload or demolition', () => {
  const s = legend()
  const order = { action: 'archery', site: 10 } as const
  s.realm.gold = 149
  expect(refusal(s, order)).toBe('cost')
  s.realm.gold = 500
  s.sites[0]!.level = 2
  expect(refusal(s, order)).toBe('missing')
  s.sites[0]!.level = 3
  const entries = technologies(s)
  expect(entries.find((e) => e.id === 'archery4')).toMatchObject({ age: 3, status: 'available' })
  expect(entries.find((e) => e.id === 'archery4')!.cost).toContain('150 Gold')
  expect(entries.find((e) => e.id === 'engines4')).toBeUndefined()
  const opening = { ...s.stock }
  decree(s, order)
  expect(refusal(s, order)).toBe('queued')
  expect(s.realm.gold).toBe(350)
  const loaded = decode(snapshot(s, 'Forge')).state
  decree(loaded, { action: 'cancelSpecialist', task: 'archery', site: 10 })
  expect(loaded.realm.gold).toBe(500)
  expect(loaded.stock).toEqual(opening)
  s.sites = []
  courtTick(s)
  expect(s.realm.gold).toBe(500)
  expect(s.stock).toEqual(opening)
})
test('consecutive elite tiers use normal training time and end at V', () => {
  const s = legend()
  for (const tier of [4, 5]) {
    const order = { action: 'archery', site: 10 } as const
    decree(s, order)
    for (let i = 1; i < 30 * settings.tick; i++) courtTick(s)
    expect(s.court.archery).toBe(tier - 1)
    courtTick(s)
    expect(s.court.archery).toBe(tier)
    expect(refusal(s, order)).toBe(tier === 5 ? 'max' : undefined)
  }
  expect(s.realm.gold).toBe(50)
  const loaded = decode(snapshot(s, 'Active orders')).state
  loaded.tick = elite.seconds * settings.tick - 1
  courtTick(loaded)
  expect(loaded.court.archery).toBe(5)
  loaded.tick++
  courtTick(loaded)
  expect(loaded.court.archery).toBe(4)
  loaded.realm.gold = 300
  decree(loaded, { action: 'archery', site: 10 })
  expect(loaded.realm.gold).toBe(0)
  expect(loaded.court.projects).toHaveLength(1)
})
test('tower and warship volleys benefit from elite tiers on the field', () => {
  function volley(level: number) {
    const s = start()
    s.court.armour = s.court.archery = level
    s.sites.push({ kind: 'tower', id: 1, x: 19, z: -5, level: 1, progress: 999 })
    const enemy = fighter('guard', s.war.next++, { x: 24, z: -5 })
    s.war.guards.push(enemy)
    const ship = { x: 0, z: 8, id: 100, kind: warship, hp: 200, path: [], army: [], crew: [] }
    s.realm.ships.push(ship)
    const target = { ...ship, id: 101, x: 2 }
    s.war.town.ships.push(target)
    step(s)
    return [enemy.hp, target.hp]
  }
  const [guard, ship] = volley(3)
  expect(volley(5)).toEqual([guard! - 2 * elite.towerDamage, ship! - 2 * elite.navalDamage])
})
test('a wealthy rival buys elite research only if a reserve will remain', () => {
  for (const spare of [0, 500]) {
    const s = legend(),
      t = s.war.town
    t.sites.push({ kind: 'forge', id: 37, level: 3, progress: 999, x: 45, z: -56 })
    t.built = house(s.realm.setup.rival).ai.opening.length
    t.era = t.level = t.melee = t.archery = t.armour = 3
    t.gold = 500
    const cost = armourCosts[3]!
    t.stock = { grain: cost.grain + spare, ore: cost.ore + spare, timber: cost.timber + spare }
    grow(t, s)
    expect(t.project?.track).toBe(spare ? 'armour' : undefined)
    expect(t.gold).toBe(spare ? 350 : 500)
  }
})
test('a Medium surplus increases the late target and shortens only the post-training pause', () => {
  const s = legend(),
    w = s.war,
    t = w.town
  w.contact = true
  s.tick = 40 * 60 * settings.tick + 1
  t.era = 3
  expect(armyCap(s)).toBe(26)
  t.stock = { grain: 2000, timber: 1800, ore: 900 }
  expect(armyCap(s)).toBe(battle.surplusArmy)
  t.sites.push({ kind: 'barracks', id: 12, x: 45, z: -56, progress: 999 })
  w.recruit = 'guard'
  t.training = ranks.guard.seconds * settings.tick - 2
  step(s)
  expect(w.recruit).toBe('guard')
  step(s)
  expect(t.rest).toBe(battle.surplusDelay * settings.tick)
})
test('a visible invasion recalls watchpost guards even without an active wave', () => {
  const s = legend(),
    w = s.war
  const sentry = fighter('guard', w.next++, { x: 38, z: -45 })
  sentry.mission = 0
  w.guards.push(sentry)
  for (const x of [3, 4]) w.army.push(fighter('guard', w.next++, { x: battle.keep.x + x, z: battle.keep.z }))
  step(s)
  expect(sentry.mission).toBeUndefined()
})
