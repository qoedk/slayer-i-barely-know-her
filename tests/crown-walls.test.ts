import { test, expect } from 'vitest'
import { start, step } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { settings } from '../src/data/harbour'
import { ranks } from '../src/data/battle'
import { fighter } from '../src/sim/battle'
import { snapshot, decode } from '../src/match'
import { planCrowns, escortTarget } from '../src/sim/crowns'
import { sq } from '../src/sim/terrain'

function defence(mode = 0) {
  const s = start({
    ...standard,
    terrain: 6,
    seed: 981,
    starts: 2,
    temper: 2,
    mode,
    faction: 2,
    rival: 1,
    battle: 'crown',
  })
  for (let z = -52; z <= -36; z += 2)
    s.realm.works.push({ x: 81, z, kind: z === -44 ? 'gate' : 'wall', access: 0, hp: 260 })
  const w = s.war
  const rider = w.guards.find((u) => u.kind === 'scout')!
  rider.position = { x: 83, z: -42 }
  const escort = fighter('guard', w.next++, { x: 85, z: -42 })
  w.guards = [rider, escort]
  s.tick = 120 * settings.tick
  return { s, rider, escort }
}
const target = { x: 81, z: -42 }
test('a rival escort clears a blocking palisade with paid troops at their ordinary damage and cooldown', () => {
  const { s, rider, escort } = defence()
  const wall = s.realm.works.find((a) => !sq(a, target))!
  const startHP = wall.hp
  for (let i = 0; i < 5 * settings.tick && wall.hp === startHP; i++) step(s)
  expect(wall.hp).toBe(startHP - ranks.guard.damage)
  expect(escort.aim).toMatchObject(target)
  expect(rider.position.x).toBeGreaterThanOrEqual(82)
  const copy = decode(snapshot(s, 'breach')).state
  for (let i = 0; i < ranks.guard.cooldown - 1; i++) {
    step(s)
    step(copy)
  }
  expect(wall.hp).toBe(startHP - ranks.guard.damage)
  let through = false
  for (let i = 0; i < 45 * settings.tick; i++) {
    step(s)
    step(copy)
    if (rider.position.x < 80) {
      through = true
      break
    }
    if (wall.hp > 0) expect(rider.position.x).toBeGreaterThanOrEqual(82)
  }
  expect(through).toBe(true)
  expect(s.realm.works).toHaveLength(8)
  expect(s.realm.works.every((a) => a.hp === 260)).toBe(true)
  expect(copy.realm.works).toEqual(s.realm.works)
  expect(copy.war.guards.find((u) => u.id === rider.id)?.position).toEqual(rider.position)
})

test('an unescorted scout cannot tunnel through the wall', () => {
  const { s, rider } = defence()
  s.war.guards = [rider]
  for (let i = 0; i < settings.tick * 4; i++) step(s)
  expect(s.realm.works.every((a) => a.hp === 260)).toBe(true)
  expect(rider.position.x).toBeGreaterThanOrEqual(82)
})

test('a truce and a friendly gate both prevent an escort from starting a breach', () => {
  for (const kind of ['truce', 'gate', 'quiet']) {
    const { s, rider } = defence()
    rider.path = [target]
    if (kind === 'truce') s.realm.truce = s.tick + 10 * settings.tick
    if (kind === 'quiet') s.war.difficulty = 0
    if (kind === 'gate')
      for (const v of s.realm.works) {
        v.rival = true
        if (!sq(v, target)) v.kind = 'gate'
      }
    planCrowns(s)
    for (let i = 0; i < settings.tick * 4; i++) step(s)
    expect(
      s.realm.works.every((a) => a.hp === 260),
      kind,
    ).toBe(true)
  }
})

for (const [mode, index, faction] of [
  [1, 0, 'independent'],
  [2, 0, 'second rival'],
  [2, 1, 'ally'],
] as const) {
  test(faction + ' can escort its rider through a hostile gate', () => {
    const { s } = defence(mode)
    s.war.guards = []
    const t = s.realm.towns[index]!
    const scout = t.army.find((v) => v.kind === 'scout')!
    scout.position = { x: 83, z: -42 }
    const guard = fighter('guard', s.war.next++, { x: 85, z: -42 })
    t.army.push(guard)
    const door = s.realm.works.find((a) => !sq(a, target))!
    door.kind = 'gate'
    door.access = 2
    if (t.ally) {
      // A returning carrier has to cross a rival gate on the way home.
      for (const w of s.realm.works) w.rival = true
      s.contest!.crowns.find((c) => c.owner === index)!.stand = { ...s.contest!.crowns[0]!.stand }
      s.contest!.crowns[1]!.state = {
        status: 'carried',
        unit: scout.id,
        by: index,
        last: { ...scout.position },
      }
    }
    for (let i = 0; i < 5 * settings.tick && door.hp === 260; i++) step(s)
    expect(guard.aim).toMatchObject(target)
    expect(door.hp).toBe(260 - ranks.guard.damage)
    expect(s.realm.works.filter((w) => w !== door).every((w) => w.hp === 260)).toBe(true)
  })
}

test('a breach requires a living, blocked friendly scout even after the escort arrives', () => {
  const { s, rider, escort } = defence()
  rider.path = [target]
  escort.position = { x: 82.25, z: -42 }
  escort.path = [target]
  expect(escortTarget(s, escort, 'rival')).toMatchObject(target)
  expect(escortTarget(s, rider, 'rival')).toBeUndefined()
  rider.path = [{ x: 100, z: -42 }]
  expect(escortTarget(s, escort, 'rival')).toBeUndefined()
  rider.path = [target]
  rider.hp = 0
  expect(escortTarget(s, escort, 'rival')).toBeUndefined()
  rider.hp = 10
  s.realm.truce = s.tick + 1
  expect(escortTarget(s, escort, 'rival')).toBeUndefined()
  s.realm.truce = 0
  s.realm.works.find((w) => sq(w, target) === 0)!.rival = true
  expect(escortTarget(s, escort, 'rival')).toBeUndefined()
})
