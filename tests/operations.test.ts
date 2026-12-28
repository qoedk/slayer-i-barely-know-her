import { expect, test } from 'vitest'
import { battle, operations, warlord } from '../src/data/battle'
import { settings } from '../src/data/harbour'
import { meadow, plans } from '../src/data/settlement'
import { posts } from '../src/data/realm'
import { decode, snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import { fighter, battleTick } from '../src/sim/battle'
import { standard } from '../src/sim/realm'
import { invasion, observe, plan, review, selectParty, send, type Objective } from '../src/sim/operations'

const field = { x: 20, z: -7 }
function scenario(at = field) {
  const s = start({ ...standard, temper: 2 })
  const w = s.war
  w.guards = (['guard', 'archer', 'catapult', 'berserker', 'seer', 'guard'] as const).map((kind, i) =>
    fighter(kind, w.next++, { ...at, x: at.x + i / 10 }),
  )
  s.tick = settings.tick
  return s
}

test('reconnaissance remembers a field, ignores hidden defenders and forgets stale reports', () => {
  const s = scenario()
  const group = s.war.guards
  const worker = s.workers[0]!
  worker.job = { type: 'gather', resource: 'grain', target: field }
  worker.position = { ...field }
  const guard = fighter('guard', s.war.next++, field)
  s.war.army.push(guard)
  expect(observe(s, group, 4)?.objective.kind).toBe('skirmish')
  guard.hidden = true
  const report = observe(s, group, 4)!
  expect(report.objective.kind).toBe('raid')
  for (const u of group) u.position = { ...battle.keep }
  worker.position.x++
  expect(observe(s, group, 4, report)?.objective.at).toEqual(field)
  s.tick += operations.memory * settings.tick
  expect(observe(s, group, 4, report)).toBeUndefined()
})

test('a raid picks fast troops, hits workers and returns to sentry posts after contact', () => {
  const s = scenario()
  const w = s.war
  const worker = s.workers[0]!
  worker.position = { ...field }
  worker.job = { type: 'gather', resource: 'grain', target: field }
  const goal = observe(s, w.guards, 4)!.objective
  const group = selectParty(w.guards, 6, goal)
  expect(group).toHaveLength(operations.raidSize)
  expect(group.some((u) => u.kind === 'catapult')).toBe(false)
  for (const u of group) u.post = { ...battle.keep }
  send(s, group, goal)
  w.wave = {
    objective: goal,
    ids: group.map((u) => u.id),
    size: group.length,
    launched: true,
    launch: s.tick,
    at: field,
  }
  battleTick(s, [])
  expect(worker.struck).toBe(s.tick)
  s.tick += operations.raidSeconds * settings.tick
  const bystander = s.workers[1]!
  bystander.position = { ...field }
  bystander.job = { type: 'idle' }
  for (const u of group) u.cool = 0
  battleTick(s, [])
  expect(bystander.struck).not.toBe(s.tick)
  expect(w.wave).toBeUndefined()
  expect(group.every((u) => !u.operation && !u.raid && u.home.x === battle.keep.x)).toBe(true)
})

test('an opportunist sends a skirmish to take a contested post and leaves after capture', () => {
  const s = scenario({ ...posts[0] })
  s.forts[0]!.banner = true
  const report = { objective: { kind: 'raid', at: field } as Objective, tick: s.tick }
  expect(plan(s, report, 0, true).kind).toBe('raid')
  const goal = plan(s, report, 3, true)
  expect(goal).toMatchObject({ kind: 'skirmish', post: 0 })
  const group = selectParty(s.war.guards, 6, goal)
  send(s, group, goal)
  s.war.wave = {
    objective: goal,
    ids: group.map((u) => u.id),
    size: group.length,
    launched: true,
    launch: s.tick,
    at: field,
  }
  for (let i = 0; i < 15 * settings.tick; i++) step(s)
  expect(s.forts[0]!.rival).toBe(true)
  expect(group.every((u) => !u.operation)).toBe(true)
})

test('a siege targets production over houses, persists across saves and ends on demolition', () => {
  const s = scenario()
  const w = s.war
  s.sites.push(
    { kind: 'house', id: 10, progress: 999, ...field },
    // The same siege multiplier now applies to both sides. A tier-three
    // barracks survives this volley so we can also test manual demolition.
    { kind: 'barracks', id: 12, progress: 999, level: 3, ...field, x: 22 },
  )
  const goal = observe(s, w.guards, 4)!.objective
  expect(goal).toMatchObject({ kind: 'siege', site: 12 })
  const group = selectParty(w.guards, 4, goal)
  expect(group[0]!.kind).toBe('catapult')
  send(s, group, goal)
  const restored = decode(snapshot(s, 'siege')).state
  expect(restored.war.guards.map((u) => u.operation)).toEqual(w.guards.map((u) => u.operation))
  battleTick(s, [])
  expect(s.sites[0]!.loss).toBeUndefined()
  expect(s.sites[1]!.loss).toBeGreaterThan(0)
  s.sites.pop()
  expect(review(s, group)).toBe(true)
})

test('an invasion redirects to a visible gate, but presses on against a failing capital', () => {
  const s = scenario({ ...meadow.drop })
  const group = s.war.guards
  s.realm.works.push({ kind: 'gate', hp: 100, x: 8, z: -1.5 })
  send(s, group, invasion())
  review(s, group, observe(s, group, group.length))
  expect(group[0]!.operation?.objective.kind).toBe('siege')
  battleTick(s, [])
  // A full siege volley now breaches this weakened gate.
  expect(s.realm.works).toHaveLength(0)
  s.war.homeHP = 500
  const goal = observe(s, group, 6)!.objective
  expect(goal.kind).toBe('invasion')
  send(s, group, goal)
  for (const u of group) {
    u.cool = 0
    u.path = []
  }
  battleTick(s, [])
  expect(s.war.homeHP).toBeLessThan(500)
})

test('a frontier rival uses local reports and honours a truce', () => {
  const s = start({ ...standard, temper: 2, mode: 1 })
  const town = s.realm.towns[0]!
  town.next = 0
  town.army = Array.from({ length: 7 }, () => fighter('guard', s.war.next++, field))
  s.tick = settings.tick
  s.sites.push({ kind: 'workshop', id: 10, progress: 999, ...field, x: 22 })
  battleTick(s, [])
  expect(town.army.some((u) => u.operation?.objective.kind === 'siege')).toBe(true)
  s.realm.truce = 3 * settings.tick
  s.tick += settings.tick
  battleTick(s, [])
  expect(town.army.every((u) => !u.raid && !u.operation)).toBe(true)
})

test('the war council musters a small raid from a sighting and cancels it to defend home', () => {
  const s = scenario()
  const w = s.war
  const worker = s.workers[0]!
  worker.position = { ...field }
  worker.job = { type: 'gather', resource: 'ore', target: field }
  w.raidTimer = Number.MAX_SAFE_INTEGER
  battleTick(s, [])
  expect(w.wave?.objective?.kind).toBe('raid')
  expect(w.wave?.size).toBe(operations.raidSize)
  expect(w.guards.filter((u) => !u.post)).toHaveLength(2)
  w.army.push(fighter('guard', w.next++, battle.keep), fighter('guard', w.next++, battle.keep))
  s.tick += settings.tick
  battleTick(s, [])
  expect(w.wave).toBeUndefined()
  expect(w.guards.every((u) => !u.post && !u.raid && !u.operation)).toBe(true)
})

test('a large advantage favours invasion and light parties retreat sooner after losses', () => {
  const s = scenario()
  const worker = s.workers[0]!
  worker.position = { ...field }
  worker.job = { type: 'gather', resource: 'grain', target: field }
  const group = s.war.guards.slice(0, 4)
  expect(observe(s, group, operations.overwhelming)?.objective.kind).toBe('invasion')
  send(s, group, { kind: 'raid', at: field })
  expect(review(s, group.slice(0, 2))).toBe(true)
  send(s, group, invasion())
  expect(review(s, group.slice(0, 2))).toBe(false)
})

import { choose, opponents, sitesAt, surveyCourts } from '../src/sim/operations'
import { campaignRules } from '../src/data/saga'
import { campaign } from '../src/data/expansion'

test('free-for-all rivals rotate targets and a founded outpost stays on its queen’s side', () => {
  const s = start({ ...standard, temper: 2, mode: 1 })
  expect(choose(s, 'main', 1, {})).toMatchObject({ kind: 'invasion', court: 0 })
  expect(choose(s, 0, 0, {})).toMatchObject({ kind: 'invasion', court: 'main' })
  expect(choose(s, 0, 1, {})?.court).toBeUndefined()
  const outpost = structuredClone(s.realm.towns[0]!)
  outpost.outpost = true
  s.realm.towns.push(outpost)
  expect(opponents(s, 1)).toEqual([0])
  expect(opponents(s, 'main')).toEqual([0])
  expect(opponents(s, 0)).toEqual(['main', 1])
  const teams = start({ ...standard, temper: 2, mode: 2 })
  expect(opponents(teams, 1)).toEqual(['main', 0])
  expect(opponents(teams, 0)).toEqual([1])
  expect(opponents(teams, 'main')).toEqual([1])
})

test('AI reconnaissance selects all four operations against another queen without seeing hidden units', () => {
  const s = start({ ...standard, temper: 2, mode: 2 })
  const t = s.realm.towns[0]!
  const scout = fighter('guard', s.war.next++, field)
  const report = () => surveyCourts(s, 1, [scout], 4)[0]?.objective
  const hand = t.hands[0]!
  hand.position = { ...field }
  expect(report()).toMatchObject({ court: 0, kind: 'raid' })
  const defender = fighter('guard', s.war.next++, field)
  t.army.push(defender)
  expect(report()?.kind).toBe('skirmish')
  defender.hidden = true
  expect(report()?.kind).toBe('raid')
  scout.position = { x: t.x, z: t.z }
  t.buildings = 4
  t.army = Array.from({ length: 4 }, () => fighter('guard', s.war.next++, t))
  expect(report()).toMatchObject({ court: 0, kind: 'siege', site: 3 })
  t.buildings = 0
  expect(report()).toMatchObject({ court: 0, kind: 'invasion' })
})

test('a main rival raid takes frontier workers off duty without touching the player or occupying the town', () => {
  const s = start({ ...standard, temper: 2, mode: 1 })
  const t = s.realm.towns[0]!
  const hand = t.hands[0]!
  hand.hp = 1
  hand.position = { x: t.x + 1, z: t.z }
  for (const h of t.hands.slice(1)) h.position = { ...field }
  const u = fighter('guard', s.war.next++, hand.position)
  s.war.guards = [u]
  s.workers[0]!.position = { ...hand.position }
  s.workers[0]!.job = { type: 'gather', resource: 'grain', target: field }
  send(s, [u], { kind: 'raid', court: 0, at: hand.position })
  battleTick(s, [])
  expect(hand.down).toBeGreaterThan(s.tick)
  expect(s.workers[0]!.hp).toBeUndefined()
  expect(t.occupation).toBe(0)
  expect(t.hp).toBe(campaignRules.frontier.hallHP)
  expect(review(s, [u])).toBe(true)
})

test('a team skirmish fights isolated soldiers and never damages a nearby hall or buildings', () => {
  const s = start({ ...standard, temper: 2, mode: 2 })
  const [enemy, friend] = s.realm.towns
  const u = fighter('guard', s.war.next++, enemy!)
  const v = fighter('guard', s.war.next++, enemy!)
  friend!.army = [u]
  enemy!.army = [v]
  enemy!.buildings = 2
  send(s, [u], { kind: 'skirmish', court: 0, at: { x: enemy!.x, z: enemy!.z } })
  const before = v.hp
  s.tick = 1
  battleTick(s, [])
  expect(v.hp).toBeLessThan(before)
  expect(enemy!.damage).toBe(0)
  expect(enemy!.occupation).toBe(0)
})

test('a siege destroys the assigned frontier structure then recalls without taking the hall', () => {
  const s = start({ ...standard, temper: 2, mode: 2 })
  const [enemy, friend] = s.realm.towns
  enemy!.buildings = 1
  enemy!.damage = campaignRules.frontier.structureHP - 1
  const site = sitesAt(s, 0)[0]!
  const u = fighter('catapult', s.war.next++, site)
  friend!.army = [u]
  send(s, [u], { kind: 'siege', court: 0, site: site.id, at: { x: site.x, z: site.z } })
  const restored = decode(snapshot(s, 'frontier')).state
  expect(restored.realm.towns[1]!.army[0]!.operation).toEqual(u.operation)
  s.tick = 1
  battleTick(s, [])
  expect(enemy!.buildings).toBe(0)
  expect(enemy!.occupation).toBe(0)
  s.tick = settings.tick
  battleTick(s, [])
  expect(u.operation).toBeUndefined()
})

test('an independent invasion eliminates the main queen without granting northern ownership or victory', () => {
  const s = start({ ...standard, temper: 2, mode: 1 })
  const t = s.realm.towns[0]!
  const w = s.war
  w.town.sites = []
  w.town.perimeter = []
  w.occupation = campaign.hold * settings.tick - 1
  w.occupier = 'independent'
  const u = fighter('guard', w.next++, battle.door)
  t.army = [u]
  send(s, [u], { kind: 'invasion', court: 'main', at: { ...battle.door } })
  const renown = s.court.profile.renown
  s.tick = 1
  battleTick(s, [])
  expect(w.town.hall).toBe(0)
  expect(s.captured).toBe(false)
  expect(s.court.profile.renown).toBe(renown)
  expect(w.events).not.toContain('victory')
  s.tick = settings.tick
  battleTick(s, [])
  expect(u.operation).toBeUndefined()
  expect(w.town.hall).toBe(0)
})

test('the main queen musters and launches against a frontier rival without a false player warning', () => {
  const s = start({ ...standard, mode: 1, temper: 1 })
  const w = s.war
  w.guards = Array.from({ length: 6 }, () => fighter('guard', w.next++, battle.gate))
  w.waveCount = 1
  w.raidTimer = Number.MAX_SAFE_INTEGER
  s.tick = settings.tick
  battleTick(s, [])
  expect(w.wave?.objective).toMatchObject({ kind: 'invasion', court: 0 })
  s.tick = w.wave!.launch
  battleTick(s, [])
  expect(w.guards.some((u) => u.operation?.objective.court === 0)).toBe(true)
  expect(w.events).not.toContain('raid')
  s.realm.towns[0]!.hp = 0
  battleTick(s, [])
  expect(w.wave).toBeUndefined()
  expect(w.guards.every((u) => !u.operation && !u.post)).toBe(true)
})

test('AI losses in a free-for-all give the player no renown, gold or reported kills', () => {
  const s = start({ ...standard, mode: 1, temper: 2 })
  const w = s.war
  const town = s.realm.towns[0]!
  const fighterA = fighter('guard', w.next++, field)
  const fighterB = fighter('guard', w.next++, field)
  fighterA.hp = fighterB.hp = 1
  w.guards = [fighterA]
  town.army = [fighterB]
  send(s, [fighterA], { kind: 'skirmish', court: 0, at: field })
  send(s, [fighterB], { kind: 'skirmish', court: 'main', at: field })
  const renown = s.court.profile.renown
  const gold = s.realm.gold
  s.tick = 1
  battleTick(s, [])
  expect(fighterA.hp + fighterB.hp).toBe(0)
  expect(w.defeated).toBe(0)
  expect(s.court.profile.renown).toBe(renown)
  expect(s.realm.gold).toBe(gold)
})

test('a rival cannot inherit the player’s frontier occupation or capture a contested hall', () => {
  const s = start({ ...standard, mode: 1, temper: 2 })
  const town = s.realm.towns[0]!
  const w = s.war
  const ours = fighter('guard', w.next++, town)
  const theirs = fighter('guard', w.next++, town)
  w.guards = [theirs]
  w.army = [ours]
  town.occupation = campaignRules.frontier.holdSeconds * settings.tick - 1
  town.occupier = 'player'
  send(s, [theirs], { kind: 'invasion', court: 0, at: { x: town.x, z: town.z } })
  s.tick = 1
  battleTick(s, [])
  expect(town.occupation).toBe(0)
  w.army = []
  battleTick(s, [])
  expect(town.occupation).toBe(1)
  expect(town.occupier).toBe('rival')
  const gold = s.realm.gold
  for (let i = 1; i < campaignRules.frontier.holdSeconds * settings.tick; i++) battleTick(s, [])
  expect(town.hp).toBe(0)
  expect(s.realm.gold).toBe(gold)
  expect(w.events).not.toContain('victory')
})

test('independent queens wait for an invasion force and leave guards at home', () => {
  const s = start({ ...standard, temper: 3, mode: 1 })
  const t = s.realm.towns[0]!
  t.next = 0
  const recruit = () => fighter('guard', s.war.next++, t)
  t.army = Array.from({ length: 14 }, recruit)
  s.tick = settings.tick
  battleTick(s, [])
  expect(t.hold).toBe(0)
  t.army.push(recruit())
  s.tick += settings.tick
  battleTick(s, [])
  expect(t.army.filter((u) => u.operation?.objective.kind === 'invasion')).toHaveLength(12)
  expect(t.army.filter((u) => !u.raid)).toHaveLength(3)
})

test('outposts wait for three available fighters without spending their turn', () => {
  const s = start({ ...standard, temper: 3, mode: 1 })
  const t = s.realm.towns[0]!
  t.outpost = true
  t.next = 0
  const recruit = () => fighter('guard', s.war.next++, t)
  t.army = Array.from({ length: 4 }, recruit)
  s.tick = settings.tick
  battleTick(s, [])
  expect(t.hold).toBe(0)
  expect(t.next).toBe(0)
  t.army.push(recruit(), recruit())
  s.tick += settings.tick
  battleTick(s, [])
  expect(t.army.filter((u) => u.raid)).toHaveLength(3)
})

test('a siege leaves a destroyed estate empty until the court has had time to rebuild', () => {
  const s = start({ ...standard, temper: 3, mode: 1 })
  const t = s.war.town
  const plot = warlord.estates[0]!
  t.built = 100
  t.stock.timber = 1000
  t.sites = [{ ...plot, kind: 'house', id: 50, progress: 9999, loss: 9999 }]
  const u = fighter('catapult', s.war.next++, plot)
  s.realm.towns[0]!.army = [u]
  send(s, [u], { kind: 'siege', court: 'main', at: { ...plot }, site: 50 })
  s.tick = settings.tick - 1
  battleTick(s, [])
  expect(t.sites).toHaveLength(0)
  expect(t.rebuildAfter).toBe(s.tick + campaignRules.frontier.rebuildDelay * settings.tick)
  s.tick++
  battleTick(s, [])
  expect(t.sites).toHaveLength(0)
  expect(u.operation).toBeUndefined()
  s.tick += campaignRules.frontier.rebuildDelay * settings.tick
  const timber = t.stock.timber
  battleTick(s, [])
  expect(t.sites.some((v) => v.id === 50)).toBe(true)
  expect(t.stock.timber).toBe(timber - plans.house.cost.timber)
})

test('a skirmish follows visible movement without preserving stale soldier sightings', () => {
  const s = scenario()
  const enemy = fighter('guard', s.war.next++, field)
  s.war.army.push(enemy)
  const group = s.war.guards
  const report = observe(s, group, group.length)!
  expect(report.objective.kind).toBe('skirmish')
  send(s, group, report.objective)
  enemy.position = { ...field, x: field.x + 4 }
  expect(review(s, group)).toBe(false)
  expect(group[0]!.operation!.objective.at).toEqual(enemy.position)
  expect(report.objective.at).toEqual(field)
  for (const u of group) u.position = { ...battle.keep }
  s.tick += settings.tick * operations.soldierMemory
  expect(observe(s, group, group.length, report)).toBeUndefined()
})

test('the invasion deadline allows an existing hold to finish but not restart', () => {
  const s = start({ ...standard, temper: 3, mode: 1 })
  const u = fighter('guard', s.war.next++, battle.door)
  send(s, [u], { kind: 'invasion', court: 'main', at: { ...battle.door } })
  s.tick += warlord.waveLife * settings.tick
  s.war.occupation = 1
  expect(review(s, [u])).toBe(false)
  s.war.occupation = 0
  expect(review(s, [u])).toBe(true)
})

test('the main queen cancels a stale skirmish after muster instead of marching to an empty field', () => {
  const s = scenario(battle.gate)
  const w = s.war
  const group = w.guards.slice(0, 3)
  for (const u of group) u.post = { ...battle.keep }
  w.wave = {
    objective: { kind: 'skirmish', at: field },
    ids: group.map((u) => u.id),
    size: group.length,
    launched: false,
    launch: s.tick,
    at: battle.gate,
  }
  battleTick(s, [])
  expect(w.wave).toBeUndefined()
  expect(group.every((u) => !u.post && !u.operation && !u.raid)).toBe(true)
  expect(w.events).not.toContain('raid')
})

test('frontier survivors respect raid and skirmish limits when changing course', () => {
  for (const kind of ['raid', 'skirmish'] as const) {
    const s = start({ ...standard, temper: 3, mode: 1 })
    const group = Array.from({ length: 8 }, () => fighter('guard', s.war.next++, field))
    s.realm.towns[0]!.army = group
    send(s, group, { kind: 'invasion', court: 'main', at: { ...battle.door } })
    review(s, group, { objective: { kind, court: 'main', at: field }, tick: s.tick })
    const limit = kind === 'raid' ? operations.raidSize : operations.skirmishSize
    expect(group.filter((u) => u.operation?.objective.kind === kind)).toHaveLength(limit)
    expect(group.filter((u) => !u.raid && !u.operation)).toHaveLength(group.length - limit)
  }
})

test('Hard armies stay together when they spot a worker and withdraw after severe losses', () => {
  const s = scenario()
  s.war.difficulty = 3
  const group = s.war.guards
  while (group.length < warlord.campaignPush.min) group.push(fighter('guard', s.war.next++, field))
  const worker = s.workers[0]!
  worker.job = { type: 'gather', resource: 'grain', target: field }
  worker.position = { ...field }
  const report = observe(s, group, 4)!
  expect(report.objective.kind).toBe('raid')
  send(s, group, invasion())
  expect(review(s, group, report)).toBe(false)
  expect(group.every(g => g.operation?.objective.kind === 'invasion')).toBe(true)
  expect(review(s, group.slice(0, 1), report)).toBe(true)
})

import { scout } from '../src/sim/scouting'
import { cell } from '../src/sim/terrain'
import { filePosition, regroup, sailingLanes, travelSpeed } from '../src/sim/march'

test('walls, turrets and lookout levels extend live vision and leave only memory after removal', () => {
  const s = start()
  const wall = { x: 101, z: -64, kind: 'wall' as const, hp: 100, arrows: false, lookout: 0 }
  s.realm.works.push(wall)
  const visible = (distance: number) => s.chart[cell({ x: wall.x + distance, z: wall.z })] === 255
  scout(s)
  expect(visible(12)).toBe(true)
  expect(visible(16)).toBe(false)
  wall.arrows = true
  scout(s)
  expect(visible(16)).toBe(true)
  expect(visible(20)).toBe(false)
  wall.lookout = 2
  scout(s)
  expect(visible(20)).toBe(true)
  s.realm.works.length = 0
  scout(s)
  expect(visible(12)).toBe(false)
})

test('mixed ranks share pace on both sides and separate orders do not throttle each other', () => {
  const s = start()
  for (const friendly of [true, false]) {
    const group = [fighter('guard', 1, field), fighter('catapult', 2, field)]
    for (const [i, unit] of group.entries()) {
      unit.file = filePosition(s, group, i, 2)
      unit.path = [{ x: 60, z: field.z }]
    }
    const [guard, engine] = group as [typeof group[number], typeof group[number]]
    regroup(s, group, friendly)
    expect(travelSpeed(s, guard, friendly)).toBe(travelSpeed(s, engine, friendly))
    guard.file = undefined
    regroup(s, group, friendly)
    expect(travelSpeed(s, guard, friendly)).toBeGreaterThan(travelSpeed(s, engine, friendly))
  }
})

test('fleet routes widen over open water and keep the original destination', () => {
  start()
  const path = Array.from({ length: 10 }, (_, i) => ({ x: 21 + i * 2, z: 10 }))
  const lane = sailingLanes({ x: 19, z: 10 }, path, 1)
  expect(lane.some((p) => p.z === 11)).toBe(true)
  expect(lane.at(-1)).toEqual(path.at(-1))
})

test('a late Hard court can commit its available army even below the growing cap', () => {
  const s = start({ ...standard, temper: 3 })
  const w = s.war
  w.town.era = 3
  w.waveCount = 20
  w.guards = Array.from({ length: 25 }, () => fighter('guard', w.next++, battle.gate))
  s.tick = 5000 * settings.tick
  w.raidTimer = s.tick
  battleTick(s, [])
  expect(w.wave?.size).toBeGreaterThanOrEqual(22)
  expect(w.wave?.objective?.kind).toBe('invasion')
})

test('a siege can identify a rebuilt target only on sight of its original plot', () => {
  const s = scenario({x:52,z:-7})
  const party = s.war.guards
  const at = {...field}
  send(s,party,{kind:'siege',site:1,at})
  s.sites.push({kind:'range',id:8,...field,progress:999})
  expect(review(s,party)).toBe(false)
  expect(party[0]!.operation?.objective).toMatchObject({site:1})
  party[0]!.position = {...field}
  expect(review(s,party)).toBe(false)
  for(const u of party) expect(u.operation?.objective).toMatchObject({site:8})
  s.sites[0]!.x += 5
  expect(review(s,party)).toBe(true)
})
