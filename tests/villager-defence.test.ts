import { expect, test } from 'vitest'
import { houses, type Faction } from '../src/data/dynasty'
import { campaign } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { melee, ranks } from '../src/data/battle'
import { campaignRules } from '../src/data/saga'
import { standard } from '../src/sim/realm'
import { start, step, type State } from '../src/sim/harbour'
import { fighter, battleTick, militaryCommand } from '../src/sim/battle'
import { handKey } from '../src/sim/courtCombat'
import { snapshot, decode } from '../src/match'
import { cell } from '../src/sim/terrain'

const player = { x: 30, z: -13 }
const enemy = { x: 60, z: -22 }
const beside = (p: typeof player, gap = 3) => ({ x: p.x + gap, z: p.z })
function setup(faction: Faction = 0, mode = 0) {
  const rival = ((faction + 1) % houses.length) as Faction
  const s = start({ ...standard, faction, rival, mode })
  s.tick = settings.tick
  s.chart.fill(255)
  const hand = s.war.town.hands[0]!
  const worker = s.workers[4]!
  Object.assign(hand, { position: beside(player), wait: 9999, path: [] })
  Object.assign(worker, { position: beside(enemy), job: { type: 'idle' }, pending: [], path: [] })
  return { s, hand, worker }
}
function towers(s: State, progress = 9999) {
  const tower = { kind: 'tower' as const, id: 8, ...player, progress }
  s.sites.push(tower)
  s.war.town.sites.push({ ...tower, ...enemy })
  s.nextSite = 9
}
function walls(s: State) {
  s.realm.works.push(
    { kind: 'wall', ...player, hp: 100, arrows: true },
    { kind: 'wall', ...enemy, hp: 100, arrows: true, rival: true },
  )
}
for (const [i, nation] of houses.entries()) {
  test(nation.slug + ' towers, wall turrets and troops can defeat exposed workers in both directions', () => {
    for (const defence of [towers, walls]) {
      const { s, hand, worker } = setup(i as Faction)
      defence(s)
      worker.hp = hand.hp = campaign.arrow
      const { defeated, losses } = s.war
      step(s)
      expect(s.war.shots.filter((v) => v.from.x === player.x || v.from.x === enemy.x)).toHaveLength(2)
      expect(hand.down).toBeGreaterThan(s.tick)
      expect(worker.aboard).toBe(-1)
      expect(s.war.defeated).toBe(defeated + 1)
      expect(s.war.losses).toBe(losses + 1)
      expect(s.war.events).toContain('villager')
      expect(s.war.events).toContain('hand')
    }
    const { s, hand, worker } = setup(i as Faction)
    s.war.army.push(fighter('guard', s.war.next++, beside(player, 2)))
    const guard = fighter('guard', s.war.next++, beside(enemy, 2))
    s.war.aggressive = true
    s.war.difficulty = 1
    guard.raid = true
    s.war.guards.push(guard)
    hand.hp = worker.hp = 1
    step(s)
    expect(hand.down).toBeGreaterThan(s.tick)
    expect(worker.aboard).toBe(-1)
  })
}

test('outside range, incomplete or unarmed defences cannot harm workers', () => {
  for (const kind of ['distance', 'incomplete', 'unarmed']) {
    const { s, worker, hand } = setup()
    if (kind === 'unarmed') {
      walls(s)
      for (const work of s.realm.works) work.arrows = false
    } else towers(s, kind === 'incomplete' ? 1 : 9999)
    if (kind === 'distance') {
      hand.position = beside(player, campaign.range + 2)
      worker.position = beside(enemy, campaign.range + 2)
    }
    step(s)
    expect(hand.hp).toBeUndefined()
    expect(worker.hp).toBeUndefined()
  }
})
test('unavailable villagers and same-side workers are never targets', () => {
  const { s, worker, hand } = setup()
  towers(s)
  hand.down = s.tick + 100
  worker.aboard = 55
  s.war.town.hands[1]!.position = beside(enemy)
  s.workers[5]!.position = beside(player)
  step(s)
  expect(s.war.shots).toEqual([])
})
test('armed defenders take priority over a much closer villager', () => {
  const { s, hand, worker } = setup()
  towers(s)
  s.war.guards.push(fighter('guard', s.war.next++, beside(player, 7)))
  s.war.army.push(fighter('guard', s.war.next++, beside(enemy, 7)))
  step(s)
  expect(hand.hp).toBeUndefined()
  expect(worker.hp).toBeUndefined()
  expect(s.war.shots).toHaveLength(2)
})
test('volley rules, garrison arrows, range and frost apply to workers', () => {
  const { s, worker, hand } = setup()
  towers(s)
  const tower = s.sites.find((v) => v.kind === 'tower')!
  tower.volley = 'heavy'
  s.court.active.frost = s.tick + 200
  step(s)
  expect(hand.hp).toBeUndefined()
  expect(worker.hp).toBeUndefined()
  tower.garrison = [fighter('archer', s.war.next++, player)]
  s.tick = 2 * settings.tick
  step(s)
  expect(hand.hp).toBe(
    melee.villagerHP - Math.round(campaign.arrow * campaignRules.volleys.heavy) - ranks.archer.damage,
  )
  expect(s.war.shots).toHaveLength(2)
  expect(worker.hp).toBeUndefined()
  tower.volley = 'rapid'
  tower.garrison = []
  s.tick = 4 * settings.tick
  step(s)
  expect(s.war.shots).toHaveLength(2)
})
test('a focused order stops after a visible worker falls and resumes a queued move', () => {
  const { s, hand } = setup()
  const archer = fighter('archer', s.war.next++, player)
  s.war.army.push(archer)
  s.chart[cell(hand.position)] = 255
  hand.hp = 1
  step(s, [
    { type: 'assault', ids: [archer.id], focus: -6000 },
    { type: 'march', ids: [archer.id], target: { x: 23, z: -9 }, append: true },
  ])
  expect(hand.down).toBeGreaterThan(s.tick)
  step(s)
  expect(archer.action).toBe('move')
  expect(archer.focus).toBeUndefined()
})

test('full-health builder and villager take the same number of volleys and free their beds once', () => {
  const { s, worker, hand } = setup()
  towers(s)
  const t = s.war.town
  hand.position = { x: 118, z: -51 }
  t.stock = { grain: 0, timber: 0, ore: 0 }
  const builder = t.hands[t.builderIndex]!
  builder.position = beside(player)
  const shots = Math.ceil(melee.villagerHP / campaign.arrow)
  for (let n = 1; n < shots; n++) {
    step(s)
    expect(worker.hp).toBe(melee.villagerHP - n * campaign.arrow)
    expect(builder.hp).toBe(worker.hp)
    for (let j = 1; j < settings.tick; j++) step(s)
  }
  step(s)
  expect(builder.down).toBeGreaterThan(s.tick)
  expect(worker.aboard).toBe(-1)
  for (let n = 0; n < settings.tick * 2; n++) step(s)
  expect([s.war.losses, s.war.defeated]).toEqual([1, 1])
})

test('in teams each tower ignores allied workers even if they are the closest', () => {
  const { s, hand, worker } = setup(1, 2)
  towers(s)
  const [opponent, friend] = s.realm.towns
  const hostile = opponent!.hands[0]!,
    ally = friend!.hands[0]!
  hostile.position = beside(enemy, 1)
  ally.position = beside(player, 1)
  step(s)
  expect(hostile.hp).toBeUndefined()
  expect(ally.hp).toBeUndefined()
  expect(hand.hp).toBe(melee.villagerHP - campaign.arrow)
  expect(worker.hp).toBe(hand.hp)
  hostile.position = beside(player, 1)
  ally.position = beside(enemy, 1)
  hostile.hp = ally.hp = 1
  s.tick = 2 * settings.tick
  step(s)
  expect(hostile.down).toBeGreaterThan(s.tick)
  expect(ally.down).toBeGreaterThan(s.tick)
  expect(s.war.defeated).toBe(1)
  expect(s.war.losses).toBe(0)
})

test('independent towers and outposts use the owner, and an independent kill earns no player credit', () => {
  const { s, hand, worker } = setup(0, 1)
  const independent = s.realm.towns[0]!
  independent.buildings = campaignRules.frontier.buildings
  const from = { x: independent.x + 5, z: independent.z - 4 }
  hand.position = beside(from, 2)
  hand.hp = 1
  worker.position = beside(from, 5)
  step(s)
  expect(hand.down).toBeGreaterThan(s.tick)
  expect(worker.hp).toBeUndefined()
  expect(s.war.defeated).toBe(0)
  expect(s.war.events).not.toContain('hand')
  const outpost = s.realm.towns[0]!
  outpost.outpost = true
  const helper = outpost.hands[1]!
  const wall = { kind: 'wall' as const, hp: 150, arrows: true, ...player }
  helper.position = beside(player, 4)
  helper.hp = 1
  s.realm.works.push(wall)
  s.tick = 2 * settings.tick
  step(s)
  expect(helper.down).toBeGreaterThan(s.tick)
  expect(s.war.defeated).toBe(1)
})

test('an occupied settlement has no villagers to pick off, even with no defenders left', () => {
  const { s, hand } = setup()
  s.captured = true
  s.war.town.hall = 0
  s.war.guards = []
  s.war.hilda.hp = 0
  s.sites.push({ kind: 'tower', id: 10, progress: 9999, ...player })
  const u = fighter('guard', s.war.next++, beside(player, 2))
  s.war.army.push(u)
  step(s, [{ type: 'assault', ids: [u.id], focus: -6000 }])
  expect(hand.hp).toBeUndefined()
  expect(s.war.shots).toEqual([])
  expect(u.focus).toBeUndefined()
})

test('a focused order stops at loss of sight and never redirects to a hall or a replacement', () => {
  const { s, hand } = setup()
  const u = fighter('guard', s.war.next++, player)
  s.war.army.push(u)
  s.chart[cell(hand.position)] = 255
  const order = { type: 'assault' as const, ids: [u.id], focus: handKey('main', 0) }
  militaryCommand(s, order)
  expect(u.focus).toBe(order.focus)
  s.chart.fill(0)
  battleTick(s, [])
  expect(u.target).toBeUndefined()
  expect(u.position).toEqual(player)
  expect(u.focus).toBeUndefined()
  militaryCommand(s, order)
  expect(u.focus).toBeUndefined()
  expect(u.path).toEqual([])
  expect(u.action).toBe('hold')
  expect(hand.hp).toBeUndefined()
})

test('queued worker orders survive save and restore, and a spent target clears cleanly', () => {
  const { s, hand } = setup()
  const u = fighter('archer', s.war.next++, player)
  s.war.army.push(u)
  hand.hp = 1
  s.chart.fill(255)
  militaryCommand(s, { type: 'assault', ids: [u.id], focus: handKey('main', 0) })
  militaryCommand(s, { type: 'march', ids: [u.id], target: { x: 23, z: -9 }, append: true })
  const restored = decode(snapshot(s, 'Worker order')).state
  expect(restored.war.army[0]?.focus).toBe(handKey('main', 0))
  for (let n = 0; n < 40; n++) {
    step(s)
    step(restored)
  }
  expect(restored.war.town.hands[0]!.down).toBeGreaterThan(restored.tick)
  expect(restored.war.army).toEqual(s.war.army)
})

test('frost stops both patrol strikes and the tower of a secondary court', () => {
  const { s, worker } = setup(2, 2)
  const town = s.realm.towns[0]!
  town.buildings = campaignRules.frontier.buildings
  worker.position = { x: town.x + 6, z: town.z - 4 }
  s.war.guards.push(fighter('guard', s.war.next++, worker.position))
  s.court.active.frost = s.tick + settings.tick
  battleTick(s, [])
  expect(worker.hp).toBeUndefined()
  expect(s.war.shots).toEqual([])
})

test('scouts, bombers and transports keep their roles when a group focuses on a worker', () => {
  const { s, hand } = setup()
  const units = (['scout', 'bomber', 'airlift', 'airbow'] as const).map((kind, i) =>
    fighter(kind, s.war.next++, beside(player, i - 5)),
  )
  s.war.army.push(...units)
  s.chart[cell(hand.position)] = 255
  militaryCommand(s, { type: 'assault', ids: units.map((v) => v.id), focus: handKey('main', 0) })
  expect(units.map((u) => u.action)).toEqual(['move', 'move', 'move', 'attack'])
  expect(units.slice(0, 3).every((u) => !u.focus)).toBe(true)
  battleTick(s, [])
  expect(hand.hp).toBe(melee.villagerHP - ranks.airbow.damage)
})

test('a garrison strikes within reach without chasing a worker away from the capture point', () => {
  const { s } = setup(0, 2)
  const town = s.realm.towns[0]!
  town.buildings = 0
  // No builder should leave the test route to replace the first house.
  town.rebuild = s.tick + campaignRules.frontier.holdSeconds * settings.tick
  town.army = []
  const guard = fighter('guard', s.war.next++, town)
  s.war.army = [guard]
  for (const [i, hand] of town.hands.entries())
    Object.assign(hand, {
      position: beside(town, i === 0 ? 1 : campaignRules.frontier.arrival + 1),
      path: [beside(town, 40)],
      hp: 1,
    })
  const at = { ...guard.position }
  for (let i = 0; i < campaignRules.frontier.holdSeconds * settings.tick; i++) {
    s.chart.fill(255)
    step(s)
    expect(guard.position).toEqual(at)
  }
  expect(town.hands[0]!.down).toBeGreaterThan(s.tick)
  expect(town.hands[1]!.down ?? 0).toBe(0)
  expect(town.hp).toBe(0)
})
