import { expect, test } from 'vitest'
import { ranks } from '../src/data/battle'
import { settings } from '../src/data/harbour'
import { snapshot, decode } from '../src/match'
import { fighter, provoke, strength } from '../src/sim/battle'
import { start, step } from '../src/sim/harbour'
import { demolish, population, type Site } from '../src/sim/settlement'
import { sq } from '../src/sim/terrain'

test('posted soldiers respond to an attacker, return to their own posts and obey a new order', () => {
  const s = start()
  const w = s.war
  const post = { x: 19, z: -6 }
  const u = fighter('guard', w.next++, post)
  w.army.push(u)
  step(s, [{ type: 'realm', action: 'stand', index: 0, army: [u.id] }])
  const foe = fighter('archer', w.next++, { x: 25, z: -6 })
  foe.raid = true
  w.guards.push(foe)
  provoke(
    s,
    new Map([
      [u.id, u],
      [foe.id, foe],
    ]),
    u.id,
    foe,
    false,
  )
  for (let i = 0; i < settings.tick; i++) step(s)
  expect(u.position.x).toBeGreaterThan(21)
  w.guards = w.guards.filter((v) => v !== foe)
  for (let i = 0; i < settings.tick * 3; i++) step(s)
  expect(sq(u.position, post)).toBeLessThan(0.01)
  step(s, [{ type: 'march', ids: [u.id], target: { x: 24, z: -4 } }])
  expect(u.station).toBeUndefined()
})

test('posted guards initiate combat and break pursuit when the enemy leaves the post', () => {
  const s = start()
  const w = s.war
  const post = { x: 19, z: -6 }
  const u = fighter('guard', w.next++, post)
  const foe = fighter('guard', w.next++, { x: 24, z: -6 })
  w.army.push(u)
  w.guards.push(foe)
  step(s, [{ type: 'realm', action: 'stand', index: 0, army: [u.id] }])
  expect(u.foe).toBe(foe.id)
  for (let i = 0; i < settings.tick; i++) step(s)
  expect(u.position.x).toBeGreaterThan(post.x)
  for (let i = 0; i < settings.tick * 2; i++) {
    foe.position = { x: 29, z: -6 }
    step(s)
  }
  expect(sq(u.position, post)).toBeLessThan(0.01)
})

test('four archers walk into a tower, survive a save, add arrows and escape at half health', () => {
  const s = start()
  const w = s.war
  const tower: Site = { id: 1, kind: 'tower', x: 19, z: -6, progress: 999, level: 2 }
  s.sites.push(tower)
  const squad = Array.from({ length: 6 }, (_, i) =>
    fighter(i === 0 ? 'guard' : 'archer', w.next++, { x: 25, z: -8 + i }),
  )
  w.army.push(...squad)
  const pop = population(s)
  step(s, [{ type: 'realm', action: 'garrison', index: tower.id, army: squad.map((u) => u.id) }])
  expect(tower.garrison).toBeUndefined()
  for (let i = 0; i < settings.tick * 6; i++) step(s)
  expect(tower.garrison).toHaveLength(4)
  expect(w.army.map((u) => u.kind)).toEqual(['guard', 'archer'])
  expect(population(s)).toBe(pop)
  const copy = decode(snapshot(s, 'tower')).state
  expect(copy.sites[0]!.garrison).toHaveLength(4)
  step(copy, [{ type: 'realm', action: 'release', index: tower.id }])
  expect(copy.war.army).toHaveLength(6)
  expect(population(copy)).toBe(pop)
  const enemy = fighter('berserker', w.next++, { x: 12, z: -6 })
  w.guards.push(enemy)
  const hp = enemy.hp
  s.tick = 10 * settings.tick
  step(s)
  expect(w.shots.filter((v) => !v.enemy && v.tick === 10 * settings.tick)).toHaveLength(5)
  expect(w.shots.filter((v) => !v.enemy && v.tier === 1)).toHaveLength(4)
  expect(hp - enemy.hp).toBeGreaterThanOrEqual(4 * strength(s, squad[1]!, true, enemy))
  squad[1]!.hp = 10
  demolish(s, 1, true)
  expect(w.army).toHaveLength(6)
  expect(population(s)).toBe(pop)
  expect(squad[1]!.hp).toBe(10)
  expect(squad[2]!.hp).toBe(ranks.archer.hp / 2)
})
