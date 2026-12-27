import { homeX, homeZ } from '../src/data/realm'
import { player } from '../tools/competitive-player'
import { mooring } from '../src/sim/ports'
import { expect, test } from 'vitest'
import { start, step } from '../src/sim/harbour'
import { harvest } from '../src/sim/resources'
import { placement, plotKey, snapPlot, type Site } from '../src/sim/settlement'
import { direct } from '../src/sim/realm'
import { decree, refusal, courtTick } from '../src/sim/court'
import { decode, snapshot } from '../src/match'
import { settings } from '../src/data/harbour'
import { plans } from '../src/data/settlement'

const site = (kind: Site['kind'], id = 1): Site => ({ kind, id, x: 20, z: -4, progress: 9999 })
test('natural fields cap the last load and accept a replacement on exactly the spent plot', () => {
  const s = start()
  for (const w of s.workers) w.position = { x: 12, z: -8 }
  const field = s.nodes[0]!
  expect(field.amount).toBe(3000)
  expect(placement(s, field, 'farm')).toBe('blocked')
  expect(harvest(field, 2993, 1)).toBe(2993)
  expect(harvest(field, 20, 2)).toBe(7)
  const target = snapPlot({ x: field.x + 0.6, z: field.z }, 'farm', s)
  expect(target).toEqual({ x: field.x, z: field.z })
  expect(placement(s, target, 'farm')).toBeUndefined()
  step(s, [{ type: 'place', kind: 'farm', target, ids: [0] }])
  expect(s.sites[0]?.kind).toBe('farm')
  expect(placement(s, target, 'farm')).toBe('blocked')
  for (let i = 0; i < 600; i++) step(s)
  expect(s.plots[plotKey(target)]?.amount).toBeGreaterThan(0)
  expect(s.nodes[0]?.amount).toBe(0)
})
test('workers share the last crop and manual renewal charges once', () => {
  const s = start()
  const farm = site('farm')
  s.sites.push(farm)
  s.plots[plotKey(farm)] = { amount: 7 }
  s.stock = { grain: 0, timber: 35, ore: 0 }
  step(s, [{ type: 'gather', resource: 'grain', farm: 1, ids: [0, 1] }])
  for (let i = 0; i < 600 && !s.stock.grain; i++) step(s)
  expect(s.stock.grain).toBe(7)
  const plot = s.plots[plotKey(farm)]!
  expect(plot.amount).toBe(0)
  expect(plot.due).toBeUndefined()
  const renew = { type: 'replant', site: 1 } as const
  step(s, [renew, renew])
  expect(s.stock.timber).toBe(0)
  expect(plot.due).toBeGreaterThan(s.tick)
})

test('one automation fee, full price per refill, no double payment on reload', () => {
  let s = start()
  const farm = site('farm')
  s.sites.push(farm)
  const key = plotKey(farm)
  s.stock = { grain: 499, timber: 70, ore: 0 }
  const order = { type: 'replant', site: 1, automate: true } as const
  step(s, [order])
  expect(s.plots[key]?.automatic).toBeFalsy()
  s.stock.grain = 500
  step(s, [order])
  expect(s.stock.grain).toBe(0)
  for (const timber of [35, 0]) {
    s.plots[key]!.amount = 0
    step(s)
    expect(s.stock.timber).toBe(timber)
    const due = s.plots[key]!.due!
    expect(due - s.tick + 1).toBe(plans.farm.seconds * settings.tick)
    s = decode(snapshot(s, 'farm')).state
    while (s.tick <= due) step(s)
    expect(s.plots[key]!.amount).toBe(3000)
    expect(s.stock.timber).toBe(timber)
  }
  s.plots[key]!.amount = 0
  s.stock.timber = 34
  step(s)
  expect(s.plots[key]!.due).toBeUndefined()
  s.stock.timber++
  step(s)
  expect(s.stock.timber).toBe(0)
  expect(s.plots[key]!.due).toBeGreaterThan(s.tick)
})
test('workshop and forge have separate paid queues and reject duplicate jobs', () => {
  const s = start()
  s.court.era = 3
  s.stock = { grain: 1000, timber: 1000, ore: 1000 }
  s.sites.push(site('library'), site('workshop', 2), site('forge', 3))
  expect(refusal(s, { action: 'research', library: 1, study: 'ram' })).toBe('missing')
  for (const action of ['catapult', 'ram', 'engines'] as const) decree(s, { action, site: 2 })
  const before = { ...s.stock }
  decree(s, { action: 'melee', site: 3 })
  expect(s.stock).not.toEqual(before)
  decree(s, { action: 'cancelSpecialist', site: 3, task: 'melee' })
  expect(s.stock).toEqual(before)
  for (const action of ['armour', 'melee', 'archery'] as const) decree(s, { action, site: 3 })
  expect(refusal(s, { action: 'ram', site: 2 })).toBe('queued')
  expect(s.production[2]?.order).toEqual(['catapult', 'ram', 'engines'])
  expect(s.production[3]?.order).toEqual(['armour', 'melee', 'archery'])
  for (let i = 0; i < 90 * settings.tick; i++) courtTick(s)
  expect(s.court).toMatchObject({ studied: ['catapult', 'ram'], armour: 1, melee: 1, archery: 1 })
  expect(s.realm.path.siege).toBe(1)
})
test('tower choices are local, capped and removable', () => {
  const s = start()
  s.realm.stone = 300
  s.sites.push(site('tower'))
  const p = { x: 34, z: -12 }
  s.realm.works.push({ ...p, kind: 'wall', arrows: true, hp: 200 })
  for (const action of ['lookout', 'lookout', 'lookout', 'heavy', 'rapid'] as const)
    direct(s, { type: 'realm', action, index: 0, p })
  expect(s.realm.works[0]).toMatchObject({ lookout: 2, volley: 'heavy' })
  expect(s.realm.stone).toBe(245)
  direct(s, { type: 'realm', action: 'rapid', index: 1 })
  expect(s.sites[0]?.volley).toBe('rapid')
  direct(s, { type: 'realm', action: 'strip', index: 0, p })
  expect(s.realm.works[0]?.arrows).toBeUndefined()
  direct(s, { type: 'realm', action: 'dismantle', index: 0, p })
  expect(s.realm.works).toHaveLength(0)
})

import { fighter, strength } from '../src/sim/battle'
import { bankOre, closest } from '../src/sim/resources'
import { cell, centre, offshore, passable, voyage } from '../src/sim/terrain'
import { fortifyRival, landingParty, standard, warship, type Ship } from '../src/sim/realm'
import { battle, ranks } from '../src/data/battle'
import { campaignRules } from '../src/data/saga'
import { schoolTick } from '../src/sim/dynasty'

test('Hard cannot mint resources and a scout must actually be paid for', () => {
  const s = start({ ...standard, temper: 3 })
  const t = s.war.town
  t.stock = { grain: 0, timber: 0, ore: 0 }
  for (let i = 0; i < settings.tick * 2; i++) step(s)
  expect(t.stock).toEqual({ grain: 0, timber: 0, ore: 0 })
  const n = s.nodes[2]!
  expect(closest(s, n, 'ore', true, 1, [])).toBeUndefined()
  expect(closest(s, n, 'ore', true, 1, [cell(n)])).toBe(n)
  const money = { stone: 0, gold: 0 }
  bankOre(money, 12)
  expect(money).toEqual({ gold: 4, stone: 6 })
  t.era = 1
  t.sites.push(site('house'))
  t.stock.grain = ranks.scout.cost.grain
  s.tick = settings.tick * 2
  step(s)
  expect(t.scoutReady).toBeGreaterThan(s.tick)
  expect(t.stock.grain).toBe(0)
})

test('Hard owns its gate and player orders cannot remove it', () => {
  const s = start({ ...standard, temper: 3 })
  const t = s.war.town
  t.era = 1
  const stone = t.stone
  fortifyRival(s)
  const gate = s.realm.works.find((a) => a.rival && a.kind === 'gate')
  expect(gate).toBeDefined()
  expect(t.stone).toBe(stone - 2 * campaignRules.building.wall - campaignRules.building.gate)
  direct(s, { type: 'realm', action: 'dismantle', index: 0, p: gate })
  expect(s.realm.works).toContain(gate)
  const ram = fighter('ram', s.war.next++, { ...battle.gate, z: battle.gate.z + 2 })
  ram.action = 'attack'
  s.war.army.push(ram)
  step(s)
  expect(gate!.hp).toBeLessThan(campaignRules.workHP.gate)
})

test('forge and mounted counters work for either court and leave buildings alone', () => {
  const s = start()
  const a = fighter('guard', 1, battle.keep)
  const b = fighter('chariot', 2, battle.keep)
  b.role = 2
  const normal = strength(s, a, true, b)
  expect(normal).toBeGreaterThan(ranks.guard.damage)
  s.war.town.melee = s.court.melee = 3
  expect(strength(s, a, true, b)).toBeGreaterThan(normal)
  expect(strength(s, a, false, b)).toBe(strength(s, a, true, b))
  expect(strength(s, a, true, undefined, true)).toBe(ranks.guard.damage)
})

test('rival royal choices respect the hall, Aether and cooldown', () => {
  const s = start({ ...standard, temper: 2, rival: 1 })
  const t = s.war.town
  s.war.hilda.hp -= 50
  const initial = t.aether
  schoolTick(s)
  expect(t.skills).toEqual([0])
  expect(t.aether).toBeLessThan(initial)
  const left = t.aether
  s.war.hilda.hp -= 50
  schoolTick(s)
  expect(t.aether).toBe(left)
})

test('a naval landing boards and unloads the same troops once across a save', () => {
  const s = start({ ...standard, temper: 3, terrain: 6 })
  const coast = Array.from({ length: s.chart.length }, (_, i) => i)
    .filter(passable)
    .map(centre)
    .filter((p) => offshore(p))
  const port = coast.find((p) => mooring({ ...p, facing: 0 }))!
  const home = mooring(port)!
  const beach = coast.find(
    (p) => Math.hypot(p.x - port.x, p.z - port.z) > 20 && voyage(home, offshore(p)!).length,
  )!
  const ship: Ship = { ...home, id: 100, kind: warship, hp: 200, path: [], army: [], crew: [] }
  s.war.guards = [1, 2, 3, 4, 5].map((id) => fighter('guard', id, port))
  s.war.town.ships.push(ship)
  s.war.town.explored = [cell(beach)]
  s.war.report = { tick: s.tick, objective: { kind: 'raid', at: beach } }
  s.war.aggressive = true
  s.war.town.landingAfter = 0
  expect(landingParty(s, ship, port)).toBe(true)
  expect(ship.army).toHaveLength(0)
  expect(landingParty(s, ship, port)).toBe(true)
  expect(ship.army.map((g) => g.id)).toEqual([1, 2, 3])
  expect(s.war.guards.map((g) => g.id)).toEqual([4, 5])
  expect(ship.path.length).toBeGreaterThan(0)
  const copy = decode(snapshot(s, 'at sea')).state
  const boat = copy.war.town.ships[0]!
  Object.assign(boat, boat.landing!.sea)
  boat.path = []
  landingParty(copy, boat)
  expect(boat.army).toHaveLength(0)
  expect(copy.war.guards.map((g) => g.id)).toEqual([4, 5, 1, 2, 3])
  expect(copy.war.wave?.launched).toBe(true)
  expect(boat.landing).toBeUndefined()
})

import { economy } from '../src/data/settlement'
import { water } from '../src/sim/terrain'
import type { State } from '../src/sim/harbour'

function until(s: State, seconds: number, done: () => boolean) {
  const limit = s.tick + settings.tick * seconds
  while (!done() && s.tick < limit) step(s)
  expect(done(), 'condition at tick ' + s.tick).toBe(true)
}

test('large balances do not stop gathering and the full stock survives a save', () => {
  const s = start({ ...standard, temper: 3, mode: 1 })
  const stock = { grain: 10000, timber: 10000, ore: 10000 }
  s.stock = { ...stock }
  s.war.town.stock = { ...stock }
  const initial = s.nodes[4]!.amount
  step(s, [
    { type: 'gather', resource: 'grain', ids: [0] },
    { type: 'gather', resource: 'timber', ids: [1] },
    { type: 'gather', resource: 'ore', ids: [2] },
  ])
  until(s, 60, () =>
    s.nodes[4]!.amount < initial && s.stock.grain > stock.grain &&
    s.stock.timber > stock.timber && s.stock.ore > stock.ore,
  )
  const restored = decode(snapshot(s, 'surplus')).state
  expect(restored.stock).toEqual(s.stock)
  expect(purchase(restored.stock, stock, 'test')).toBe(true)
  expect(restored.stock.ore).toBe(s.stock.ore - stock.ore)
})

test('both rival halls pay before replacing casualties, one job at a time across saves', () => {
  const s = start({ ...standard, temper: 3, mode: 1 })
  const t = s.war.town,
    a = s.realm.towns[0]!
  for (const court of [t, a]) {
    court.stock = { grain: economy.recruit, timber: 0, ore: 0 }
    for (const h of court.hands) h.down = 1
  }
  s.tick = settings.tick
  step(s)
  for (const court of [t, a]) {
    expect(court.stock.grain).toBe(0)
    expect(court.hands.every((h) => h.down)).toBe(true)
  }
  const restored = decode(snapshot(s, 'replacements')).state
  for (let i = 0; i < settings.tick * economy.training - 1; i++) step(restored)
  for (const court of [restored.war.town, restored.realm.towns[0]!])
    expect(court.hands.every((h) => h.down)).toBe(true)
  step(restored)
  for (const court of [restored.war.town, restored.realm.towns[0]!])
    expect(court.hands.filter((h) => !h.down)).toHaveLength(1)
})

test.each(['shore', 'fleet'])('live invasion against %s survives reload, fights ashore, or loses passengers and funds a new hull', (defence) => {
  const s = start({ ...standard, seed: 981, starts: 2, temper: 3, rival: 1, faction: 1, terrain: 6 })
  // Keep the original attack-move scenario. With the new default, the same
  // unfortified inland force loses its hall before the rival builds a harbour.
  if (defence === 'shore') s.realm.stance = 1
  const defender = player(s, defence)
  const warshipOf = (state: State) => state.war.town.ships.find((v) => v.kind === warship)
  while (s.war.homeHP && s.tick < 900 * settings.tick && !warshipOf(s)?.landing)
    step(s, s.tick % settings.tick === 0 ? defender.order() : [])
  expect(warshipOf(s)?.landing).toBeDefined()
  const forming = warshipOf(s)!
  const ids = forming.landing!.party
  expect(ids).toHaveLength(3)
  // The boarding order follows distance to the quay, independently of roster order.
  const sorted = (party: number[]) => [...party].sort((a, b) => a - b)
  expect(sorted(s.war.guards.filter((g) => g.board === forming.id).map((g) => g.id))).toEqual(sorted(ids))
  const ruined = decode(snapshot(s, 'lost quay')).state
  ruined.war.town.sites = ruined.war.town.sites.filter((v) => v.kind !== 'harbour')
  until(ruined, 2, () => !warshipOf(ruined)?.landing)
  expect(ruined.war.guards.some((g) => g.board === forming.id)).toBe(false)
  until(s, 45, () => forming.army.length === ids.length)
  expect(s.war.guards.some((g) => ids.includes(g.id))).toBe(false)
  const before = { x: forming.x, z: forming.z }
  for (let i = 0; i < settings.tick * 9; i++) step(s)
  expect(water(forming)).toBe(true)
  expect(Math.hypot(before.x - forming.x, before.z - forming.z)).toBeGreaterThan(10)
  const save = snapshot(s, 'live crossing')
  const landed = decode(save).state
  const ship = warshipOf(landed)!
  expect(sorted(ship.army.map((g) => g.id))).toEqual(sorted(ids))
  const beach = ship.landing!.beach
  // Move the defenders inland for the open-beach branch. A large formation
  // at the hall can still intercept all three passengers along the shore.
  const inland = { x: homeX(), z: homeZ() - 32 }
  step(landed, [{ type: 'march', ids: landed.war.army.map((u) => u.id), target: inland }])
  until(landed, 75, () => !ship.landing)
  expect(ship.army).toHaveLength(0)
  expect(sorted(landed.war.wave!.ids)).toEqual(sorted(ids))
  for (const id of ids) {
    const group = landed.war.guards.filter((g) => g.id === id)
    expect(group).toHaveLength(1)
    expect(Math.hypot(group[0]!.position.x - beach.x, group[0]!.position.z - beach.z)).toBeLessThan(3)
  }
  let hit = false
  for (let i = 0; i < settings.tick * 90 && !hit; i++)
    step(landed, [], {
      difficulty() {},
      resolve() {},
      dismantle() {},
      hit(_, source, amount) {
        if (ids.includes(source.id) && amount > 0) hit = true
      },
    })
  expect(hit).toBe(true)

  const peace = decode(save).state
  peace.realm.truce = peace.tick + 120 * settings.tick
  until(peace, 60, () => !warshipOf(peace)?.landing)
  expect(peace.war.guards.filter((g) => ids.includes(g.id) && !g.raid)).toHaveLength(3)
  expect(peace.war.wave).toBeUndefined()
  const defended = decode(save).state
  const target = warshipOf(defended)!
  // Four defenders ambush the loaded ship along its actual path. No damage injection.
  const ambush = target.path.filter(water).slice(0, 4)
  expect(ambush).toHaveLength(4)
  for (const p of ambush)
    defended.realm.ships.push({
      x: p.x,
      z: p.z,
      id: defended.war.next++,
      kind: warship,
      hp: campaignRules.ships[warship]!.hp,
      path: [],
      army: [],
      crew: [],
    })
  until(defended, 12, () => !warshipOf(defended))
  expect(defended.war.guards.some((g) => ids.includes(g.id) || g.board === target.id)).toBe(false)
  expect(defended.realm.ships.some((v) => v.hp < campaignRules.ships[warship]!.hp)).toBe(true)
  const port = defended.war.town.sites.find((v) => v.fleet)!
  expect(defended.war.town.seaLoss).toMatchObject({ count: 1, beach })
  for (let i = 0; i < 20 * settings.tick; i++) step(defended)
  expect(port.fleet!.build).toBeFalsy()
  expect(warshipOf(defended)).toBeUndefined()
  until(defended, 60, () => port.fleet!.hull === warship && port.fleet!.build > 0)
  until(defended, 30, () => !!warshipOf(defended))
  expect(warshipOf(defended)!.id).not.toBe(target.id)
  expect(warshipOf(defended)!.army).toHaveLength(0)
}, 90000)

import { auditEconomy } from '../src/economy-audit'
import { deposit, purchase } from '../src/sim/resources'
import { courtLoad, demolish } from '../src/sim/settlement'
import { grow as growRival, rivalSpace, recoverFood } from '../src/sim/rival'
import { councilTick, fisher } from '../src/sim/realm'
import { berths, boat } from '../src/data/expansion'
import { crops } from '../src/data/settlement'
import { freight } from '../src/sim/accounts'

test('all difficulties open with matching wallets, workers, housing and no free perimeter', () => {
  for (const temper of [0, 1, 2, 3]) {
    const s = start({ ...standard, temper, mode: 2 })
    const t = s.war.town
    const books = auditEconomy(s)()
    for (const a of Object.values(books)) expect(a.stock.opening).toEqual(books.player!.stock.opening)
    expect(t.hands.length).toBe(s.workers.length)
    expect(t.perimeter).toEqual([])
    expect(rivalSpace(s)).toBe(0)
    expect(courtLoad(s, 'grain', s.position, s.position, false)).toBe(
      courtLoad(s, 'grain', s.war.hilda.position, s.war.hilda.position, true),
    )
  }
})

test('itemised audit catches unbooked changes and separates simultaneous spend and delivery', () => {
  const s = start()
  const read = auditEconomy(s)
  expect(purchase(s.stock, { ore: 1, timber: 1 }, 'unfunded')).toBe(false)
  expect(purchase(s.stock, { grain: -1 }, 'invalid')).toBe(false)
  expect(purchase(s.stock, { grain: 5 }, 'paid')).toBe(true)
  freight(s.stock, 'grain', 5, 'harvest')
  deposit(s.stock, s.realm, 'grain', 5)
  const { stock, cargo } = read().player!
  expect(stock.spent.grain).toBe(5)
  expect(stock.income.grain).toBe(5)
  expect(stock.difference.grain).toBe(0)
  expect(cargo.difference.grain).toBe(0)
  s.stock.ore++
  expect(read().player!.stock.difference.ore).toBe(1)
})

test('a fallen builder stops work until the paid replacement arrives', () => {
  const s = start({ ...standard, temper: 3 })
  const t = s.war.town
  t.sites.push({ ...site('house'), progress: 1 })
  t.hands[t.builderIndex]!.down = 1
  s.tick = settings.tick
  step(s)
  expect(t.sites[0]!.progress).toBe(1)
  expect(t.replacement).toBe(t.builderIndex)
  expect(t.stock.grain).toBe(economy.stock.grain - economy.recruit)
  until(s, 10, () => !t.hands[t.builderIndex]!.down)
  expect(t.sites[0]!.progress).toBe(1)
})

test('outposts share population and send actual loads to the parent wallet across saves', () => {
  const s = start({ ...standard, mode: 1 })
  const t = s.realm.towns[0]!
  t.outpost = true
  t.stock = { grain: 0, timber: 0, ore: 0 }
  t.gold = t.stone = 0
  const h = t.hands[0]!
  h.load = 5
  h.kind = 'ore'
  s.tick = 1
  const read = auditEconomy(s)
  const room = rivalSpace(s)
  councilTick(s)
  expect(t.stock.ore).toBe(0)
  expect(s.war.town.stock.ore).toBe(5)
  expect(s.war.town.gold).toBe(economy.startingGold + 2)
  expect(read().rival!.cargo.difference.ore).toBe(0)
  t.hands[1]!.down = 1
  expect(rivalSpace(s)).toBe(room + 1)
  t.stock.timber = 9
  const restored = decode(snapshot(s, 'legacy outpost')).state
  expect(restored.war.town.stock.timber).toBe(economy.stock.timber + 9)
  expect(decode(snapshot(restored, 'again')).state.war.town.stock.timber).toBe(economy.stock.timber + 9)
})

test('rival crop automation needs a paid unlock and a full farm payment every cycle', () => {
  const s = start()
  const t = s.war.town
  s.nodes[4]!.amount = 0
  t.sites.push(site('farm'))
  t.farmGrain = 0
  t.stock = { grain: crops.automation - 1, timber: plans.farm.cost.timber, ore: 0 }
  for (const h of t.hands) h.path = []
  t.hands[t.builderIndex]!.down = 1
  growRival(t, s)
  expect(t.replantAt).toBe(0)
  t.stock.grain++
  growRival(t, s)
  expect(t.stock).toEqual({ grain: 0, timber: 0, ore: 0 })
  expect(t.automatic).toBe(true)
  s.tick = t.replantAt
  growRival(t, s)
  expect(t.farmGrain).toBe(3000)
  t.farmGrain = 0
  t.stock.timber = plans.farm.cost.timber
  for (const h of t.hands) h.path = []
  growRival(t, s)
  expect(t.stock.timber).toBe(0)
  expect(t.replantAt).toBeGreaterThan(s.tick)
})

test('destruction loses paid projects while a voluntary cancellation refunds them', () => {
  for (const destroyed of [false, true]) {
    const s = start()
    s.sites.push(site('forge'))
    s.court.era = 1
    s.stock = { grain: 500, timber: 500, ore: 500 }
    const before = { ...s.stock }
    decree(s, { action: 'melee', site: 1 })
    const paid = { ...s.stock }
    expect(paid).not.toEqual(before)
    if (destroyed) demolish(s, 1, true)
    else decree(s, { action: 'cancelSpecialist', site: 1, task: 'melee' })
    courtTick(s)
    expect(s.stock).toEqual(destroyed ? paid : before)
  }
})

test('both fishing orders respect the same berth and a catch keeps its original cargo', () => {
  const s = start()
  const port = { ...site('harbour'), ...berths[0]!, fleet: { trips: [], build: 0, trade: false } }
  s.sites.push(port)
  const home = mooring(port)!
  s.realm.ships.push({
    ...home,
    id: 99,
    kind: fisher,
    hp: 60,
    army: [],
    crew: [],
    path: [],
    port: 1,
    catch: 14,
    freight: 'grain',
  })
  const read = auditEconomy(s)
  direct(s, { type: 'realm', action: 'ship', crew: [1], index: fisher })
  decree(s, { action: 'launch', site: 1 })
  expect(port.fleet.build).toBe(0)
  port.fleet.trade = true
  s.court.studied.push('boat')
  councilTick(s)
  expect(s.stock.timber).toBe(economy.stock.timber)
  expect(s.stock.grain).toBe(economy.stock.grain + 14)
  expect(read().player!.cargo.difference.grain).toBe(0)
})

test('Hard recovery trades whole lots, pays for a grain worker and cannot spend twice', () => {
  const s = start({ ...standard, temper: 3 })
  const t = s.war.town
  t.gold = 0
  t.stock = { grain: 1, timber: 19, ore: 0 }
  for (const h of t.hands) h.down = 1
  expect(recoverFood(t, s)).toBe(false)
  expect(t.stock.grain).toBe(1)
  t.stock.timber = 40
  expect(recoverFood(t, s)).toBe(true)
  expect(t.stock).toEqual({ grain: 13, timber: 20, ore: 0 })
  expect(recoverFood(t, s)).toBe(true)
  expect(t.gold).toBe(0)
  expect(t.stock).toEqual({ grain: 25, timber: 0, ore: 0 })
  s.tick = settings.tick
  step(s)
  expect(t.replacement).toBe(1)
  expect(t.stock.grain).toBe(0)
  expect(recoverFood(t, s)).toBe(false)
  expect(s.war.hireReady).toBeGreaterThan(s.tick)
})

test('Ore deliveries continue through the 981 gate after the inner line covers a work spot', () => {
  const s = start({ ...standard, seed: 981, starts: 2, terrain: 6, temper: 3, faction: 0, rival: 1 })
  const orders = player(s, 'walls')
  const audit = auditEconomy(s)
  const ore = () => audit().player!.stock.byReason.delivery?.ore ?? 0
  for (let i = 0; i < 240 * settings.tick; i++) step(s, i % settings.tick ? [] : orders.order())
  expect(s.realm.works.some((w) => !w.rival && w.kind === 'gate')).toBe(true)
  const before = ore()
  for (let i = 0; i < 60 * settings.tick; i++) step(s, i % settings.tick ? [] : orders.order())
  expect(ore()).toBeGreaterThan(before)
  expect(ore()).toBeGreaterThan(40)
  expect(audit().player!.cargo.difference.ore).toBe(0)
}, 90000)

test('a focused catapult fires from range despite provocation and obeys its cooldown', () => {
  const s = start()
  const t = s.war.town
  const building = { ...site('house', 92), x: battle.gate.x, z: battle.gate.z - 1 }
  t.sites.push(building)
  const position = { x: building.x, z: building.z + ranks.catapult.range }
  const u = fighter('catapult', s.war.next++, position)
  s.war.army.push(u)
  const enemy = fighter('guard', s.war.next++, { x: position.x + 2, z: position.z })
  s.war.guards.push(enemy)
  u.foe = enemy.id
  u.alert = 100
  s.chart[cell(building)] = 255
  s.tick = 1
  step(s, [{ type: 'assault', ids: [u.id], focus: -1000 - building.id }])
  expect(u.aim).toMatchObject({ x: building.x, z: building.z })
  expect(u.position).toEqual(position)
  const cooldown = u.cool
  expect(cooldown).toBeGreaterThan(1)
  step(s)
  expect(u.cool).toBe(cooldown - 1)
})

test('the pursuit remembers a sighting after fog returns and ignores undiscovered towns', () => {
  const s = start({ ...standard, mode: 1 })
  const t = s.realm.towns[0]!
  const bot = player(s, 'siege')
  s.war.army.push(fighter('guard', s.war.next++, battle.door))
  s.captured = true
  s.chart[cell(t)] = 0
  const sent = () => bot.order().some((c) => c.type === 'march' && c.target.x === t.x && c.target.z === t.z)
  expect(sent()).toBe(false)
  s.chart[cell(t)] = 255
  s.tick = 50 * settings.tick
  expect(sent()).toBe(true)
  s.chart[cell(t)] = 100
  s.tick += 20 * settings.tick
  expect(sent()).toBe(true)
  t.hp = 0
  s.chart[cell(t)] = 255
  s.tick += 20 * settings.tick
  expect(sent()).toBe(false)
})

test('a paid raid leaves the village through the offset gate on Blossom Sound', () => {
  const s = start({ ...standard, seed: 981, starts: 2, terrain: 6, temper: 3, faction: 0, rival: 1 })
  const bot = player(s, 'combined')
  const seen = new Set<number>()
  for (let i = 0; i < 120 * settings.tick; i++) {
    step(s, i % settings.tick ? [] : bot.order())
    const gate = s.realm.works.find((w) => !w.rival && w.kind === 'gate')
    if (!gate) continue
    for (const u of s.war.army) {
      if (bot.away.has(u.id) && Math.abs(u.position.x - gate.x) < 0.1 && Math.abs(u.position.z - gate.z) < 1)
        seen.add(u.id)
    }
  }
  expect(bot.launches).toHaveLength(1)
  expect(seen.size).toBe(6)
}, 90000)

import { guardMovement } from '../src/sim/barriers'
import { walk } from '../src/sim/paths'

test('builders leave and re-enter through the breach after a gate falls', () => {
  const s = start({ ...standard, seed: 2027, starts: 2, terrain: 6, temper: 3, faction: 0, rival: 1 })
  for (let z = -58; z <= -42; z += 2)
    if (z !== -50) s.realm.works.push({ kind: 'wall', x: 87, z, hp: 260 })
  const worker = s.workers[0]!
  const inside = { x: 85, z: -48 }
  const outside = { x: 97, z: -58 }
  for (const [from, to] of [[inside, outside], [outside, inside]] as const) {
    worker.position = { ...from }
    worker.path = [{ x: 87, z: -48 }, to]
    let crossed = false
    for (let i = 0; i < 500 && worker.path.length; i++) {
      const enforce = guardMovement(s)!
      walk(worker.position, worker.path, 0.1)
      enforce()
      if (Math.abs(worker.position.x - 87) < 1) {
        expect(Math.abs(worker.position.z + 50)).toBeLessThan(1)
        crossed = true
      }
    }
    expect(crossed).toBe(true)
    expect(worker.position).toEqual(to)
  }
})

test('rival fishers and harbour income follow their own court in both directions', () => {
  for (const rival of [0, 7] as const) {
    const s = start({ ...standard, faction: rival === 7 ? 0 : 7, rival })
    const t = s.war.town
    const port = { ...site('harbour', 99), ...berths[0]!, fleet: { trips: [], build: 0, trade: false } }
    t.sites.push(port)
    t.stock.grain = 0
    const ship: Ship = { ...mooring(port)!, port: 99, id: 98, kind: fisher, hp: 60, army: [], crew: [],
      path: [], timer: Math.ceil(boat.haul * settings.tick * 0.75) - 1 }
    t.ships.push(ship)
    const gold = t.gold
    s.tick = 12 * settings.tick
    councilTick(s)
    expect(t.gold - gold).toBe(rival === 7 ? 1 : 0)
    expect(ship.catch ?? 0).toBe(rival === 7 ? boat.cargo : 0)
  }
})
