import { expect, test } from 'vitest'
import { idleBarracks } from '../tools/trial-production'
import { auditEconomy } from '../src/economy-audit'
import { battle, harvesters, ranks, warlord } from '../src/data/battle'
import { factions, house } from '../src/data/dynasty'
import { campaign, hallUpgrades, rites } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { economy, meadow, plans, resources, type Plan } from '../src/data/settlement'
import { decode, snapshot } from '../src/match'
import { fighter, strength } from '../src/sim/battle'
import { courtTick, decree } from '../src/sim/court'
import { start, step } from '../src/sim/harbour'
import { marchSpeed } from '../src/sim/march'
import { observe, opportunity } from '../src/sim/operations'
import { walk } from '../src/sim/paths'
import { purchase } from '../src/sim/resources'
import { frontier, settle, standard } from '../src/sim/realm'
import { grow, rivalSpace } from '../src/sim/rival'
import { defend } from '../src/sim/rivalArmy'
import { assignRound, balanceMarket, canSpare, roundFor } from '../src/sim/rivalEconomy'
import { completeResearch, loseProducer, researchRival } from '../src/sim/rivalResearch'
import { rideFrontier } from '../src/sim/scouting'
import { beds, complete, courtLoad, gatherTicks, population, weight } from '../src/sim/settlement'

const hz = settings.tick
function game(temper = 3) {
  return start({
    ...standard,
    seed: 141162,
    starts: 2,
    waterfront: 1,
    faction: 19,
    rival: 16,
    terrain: 8,
    battle: 'strategic',
    temper,
  })
}
function completePlots(kinds: Plan[]) {
  return kinds.map((kind, i) => ({
    kind,
    id: i + 1,
    x: battle.keep.x + 8,
    z: battle.keep.z + i * 4,
    progress: 10000,
  }))
}

// This recreates the sampled economy, not unrecorded orders or combat.
test.each([2, 3])(
  'the 23-grain court funds Banner while recovering from damage at difficulty %i',
  (temper) => {
    const s = game(temper),
      w = s.war,
      t = w.town
    const { opening } = house(16).ai
    t.sites = [...opening.slice(0, 1), opening[0]!, ...opening.slice(1)].map((v, i) => ({
      ...v,
      id: i ? i : 50,
      progress: 9999,
    }))
    t.sites[0]!.x += 6
    t.built = opening.length
    t.stock = { grain: 23, timber: 11340, ore: 7064 }
    t.gold = 2957
    s.tick = 3150 * hz
    const startTick = s.tick
    s.realm.truce = s.tick + 240 * hz
    t.scoutAfter = s.tick
    w.razed = 3
    t.rebuildAfter = s.tick + 25 * hz
    w.contact = true
    w.guards = Array.from({ length: 10 }, () => fighter('guard', w.next++, battle.door))
    while (t.hands.length < 10) t.hands.push({ position: { ...battle.door }, path: [], wait: 0 })
    const read = auditEconomy(s)
    expect(canSpare(s, ranks.scout.cost)).toBe(false)
    while (!t.ceremony && w.homeHP && s.tick < startTick + 100 * hz) step(s)
    expect(t.ceremony).toBe(rites[0]!.seconds * hz)
    const { stock, cargo } = read().rival!
    expect(stock.byReason.advance).toEqual(Object.fromEntries(resources.map((k) => [k, -rites[0]!.cost[k]])))
    expect(stock.byReason['market:buy']?.grain).toBeGreaterThan(0)
    expect(stock.byReason['market:buy']?.gold).toBeLessThan(0)
    expect(stock.byReason.delivery?.grain).toBeGreaterThan(0)
    for (const ledger of [stock, cargo])
      expect(Object.values(ledger.difference).every((v) => v === 0)).toBe(true)
    while (!t.era && w.homeHP && s.tick < startTick + 166 * hz) step(s)
    expect(t.era).toBe(1)
    const range = () => t.sites.some((v) => v.kind === 'range' && complete(v))
    while (!range() && w.homeHP && s.tick < startTick + 240 * hz) step(s)
    expect(range()).toBe(true)
    expect(read().rival!.stock.byReason['build:range']?.timber).toBe(-plans.range.cost.timber)
  },
)

test('real market lots rebalance an empty treasury and a single missing resource', () => {
  const s = game(),
    t = s.war.town
  t.built = house(16).ai.opening.length
  t.sites = completePlots(['house', 'yard'])
  t.gold = 0
  t.stock = { grain: 23, timber: 11340, ore: 7064 }
  expect(balanceMarket(s)).toBe(true)
  expect(t.stock).toEqual({ grain: 23 + economy.market.buy, timber: 11340, ore: 7064 - economy.market.sell })
  expect(t.gold).toBe((house(16).saleGold ?? economy.market.gold) - economy.market.gold)
  t.era = 2
  t.sites = completePlots(['store', 'range'])
  t.stock = { ...rites[2]!.cost, grain: rites[2]!.cost.grain - 1 }
  t.gold = 300
  s.tick += warlord.development.tradeEvery * hz
  expect(balanceMarket(s)).toBe(true)
  researchRival(s)
  expect(t.ceremony).toBe(rites[2]!.seconds * hz)
  expect(t.stock.grain).toBe(economy.market.buy - 1)
})

test('an unfinished job and a paid study proceed after a raid without creating a free replacement', () => {
  const s = game(),
    t = s.war.town
  const { opening } = house(16).ai
  t.sites = opening.map((v, i) => ({ ...v, id: i + 1, progress: 9999 }))
  const site = t.sites.at(-1)!
  site.progress = 1
  t.built = opening.length
  t.stock = { ...rites[0]!.cost }
  s.war.razed = 3
  t.rebuildAfter = s.tick + 40 * hz
  s.war.army = [fighter('guard', s.war.next++, battle.keep)]
  const builder = t.hands[t.builderIndex]!
  builder.position = { x: site.x, z: site.z + 2 }
  builder.path = []
  grow(t, s)
  expect(site.progress).toBeGreaterThan(1)
  expect(t.ceremony).toBe(rites[0]!.seconds * hz)
  expect(t.sites).toHaveLength(opening.length)
})

test('economic reassignment cannot transmute a load, move the builder or abandon a job', () => {
  const s = game(),
    t = s.war.town
  t.stock = { grain: 23, timber: 11340, ore: 7064 }
  const hand = t.hands[3]!
  hand.path = []
  hand.cargo = 'timber'
  hand.amount = 10
  assignRound(s, 3)
  expect(hand.round).toBeUndefined()
  hand.cargo = undefined
  hand.wait = 1
  assignRound(s, 3)
  expect(hand.round).toBeUndefined()
  hand.wait = 0
  assignRound(s, 3)
  expect(harvesters[roundFor(t, 3)]!.kind).toBe('grain')
  assignRound(s, t.builderIndex)
  expect(t.hands[t.builderIndex]!.round).toBeUndefined()
})

test.each(factions)('court %i has the same wallet, labour, beds and yields on all difficulties', (faction) => {
  for (const temper of [0, 1, 2, 3]) {
    const s = start({ ...standard, faction, rival: faction, temper }),
      t = s.war.town
    expect(s.stock).toEqual(t.stock)
    expect(s.realm.gold).toBe(t.gold)
    expect(s.realm.stone).toBe(t.stone)
    expect(s.realm.path.aether).toBe(t.aether)
    expect(t.hands).toHaveLength(s.workers.length)
    expect(rivalSpace(s)).toBe(beds(s) - population(s))
    s.war.hilda.position = { ...s.position }
    // Same queen distance and default gathering style, with and without
    // worker research and a nearby tier-three workplace of the same kind.
    const check = () => {
      for (const kind of resources) {
        expect(courtLoad(s, kind, s.position, s.position, true)).toBe(
          courtLoad(s, kind, s.position, s.position, false),
        )
      }
    }
    check()
    const workplaces = () =>
      completePlots(['yard', 'farm', 'mine']).map((v) => ({ ...v, ...s.position, level: 3 }))
    s.sites = workplaces()
    t.sites = workplaces()
    s.court.studied.push('worker')
    t.studied.push('worker')
    check()
  }
})

test('old and current shores keep their respective harvest clocks', () => {
  const current = game()
  expect([0, 1, 2, 3].map((era) => gatherTicks(era, current))).toEqual([82, 100, 130, 160])
  const original = game()
  delete original.realm.setup.waterfront
  expect([0, 1, 2, 3].map((era) => gatherTicks(era, original))).toEqual([72, 84, 108, 132])
})

test('parallel work needs distinct producers, reserves beds and completes paid units after a switch', () => {
  const s = game(),
    w = s.war,
    t = w.town
  t.era = 2
  t.built = 10
  t.sites = completePlots(['house', 'barracks', 'barracks', 'range', 'library', 'forge', 'workshop'])
  t.stock = { grain: 4000, timber: 4000, ore: 4000 }
  w.guards = [fighter('ram', w.next++, battle.door)]
  const free = rivalSpace(s)
  const read = auditEconomy(s)
  researchRival(s)
  defend(s)
  expect(t.project?.producer).toBe(5)
  expect(t.parallel.map((j) => j.producer)).toEqual([6, 7])
  expect(w.recruit).toBeDefined()
  expect(t.support).toHaveLength(1)
  const support = t.support[0]!
  expect(new Set([t.trainingSite, support.site, 5, 6, 7]).size).toBe(5)
  expect(rivalSpace(s)).toBe(free - weight(w.recruit!) - weight(support.kind))
  const save = snapshot(s, 'parallel')
  const loaded = decode(save).state
  expect(loaded.war.town.support).toEqual(t.support)
  expect(loaded.war.town.parallel).toEqual(t.parallel)
  const cost = structuredClone(read().rival!.stock.spent)
  loseProducer(t, 6)
  expect(t.parallel.map((j) => j.producer)).toEqual([7])
  expect(read().rival!.stock.spent).toEqual(cost)
  w.difficulty = 0
  w.aggressive = false
  const due = ranks[support.kind].seconds * hz
  for (let i = 1; i < due; i++) {
    s.tick++
    defend(s)
  }
  expect(t.support).toHaveLength(0)
  expect(w.guards.some((g) => g.kind === support.kind)).toBe(true)
})

test('trial reports distinguish idle barracks from other active queues', () => {
  const town = game().war.town
  town.sites = completePlots(['barracks', 'barracks', 'range'])
  town.trainingSite = 3
  town.support = [{ kind: 'guard', site: 2, training: 1 }]
  expect(idleBarracks(town)).toBe(true)
  town.trainingSite = 1
  expect(idleBarracks(town)).toBe(false)
  town.trainingSite = undefined
  town.sites[0]!.progress = 0
  expect(idleBarracks(town)).toBe(false)
  town.support = []
  expect(idleBarracks(town)).toBe(true)
})

test('the two halls need the same library, price and study clock at both tiers', () => {
  for (const era of [1, 2] as const) {
    const s = start({ ...standard, temper: 3, rival: 0, faction: 0 }),
      t = s.war.town
    t.level = s.hallLevel = t.era = s.court.era = era
    t.studied = ['worker']
    t.tech = [0, 2].slice(0, era)
    s.stock = { ...hallUpgrades[era - 1]! }
    t.stock = { ...s.stock }
    researchRival(s)
    expect(t.project).toBeUndefined()
    s.sites = completePlots(['library'])
    t.sites = completePlots(['library'])
    decree(s, { action: 'improve', kind: 'hall', level: era + 1, library: 1 })
    researchRival(s)
    expect(t.project?.hall).toBe(true)
    expect(t.stock).toEqual({ grain: 0, timber: 0, ore: 0 })
    expect(s.stock).toEqual(t.stock)
    expect(t.project?.left).toBe(s.court.projects[0]!.left)
    for (let i = 1; i <= rites[era - 1]!.seconds * hz; i++) {
      s.tick++
      courtTick(s)
      completeResearch(t, s.tick)
      expect(s.hallLevel).toBe(t.level)
    }
    expect(t.level).toBe(era + 1)
  }
})

test('pre-update saves keep paid work and upgrade future buildings without a second purchase', () => {
  const s = game(),
    t = s.war.town
  t.sites = completePlots(['house', 'house'])
  t.project = { site: 1, left: 1 }
  const data = JSON.parse(snapshot(s, 'pre-update'))
  for (const field of ['perimeter', 'levels', 'support', 'parallel', 'reconsider', 'supportAfter', 'siege'])
    delete data.state.war.town[field]
  const old = decode(JSON.stringify(data)).state.war.town
  expect(old.perimeter).toEqual([])
  completeResearch(old, 1)
  expect(old.levels.house).toBe(2)
  expect(old.sites.map((v) => v.level)).toEqual([2, 2])
  expect(old.stock).toEqual(t.stock)
})

test('a strategic rider reacts to visible defenders without knowing hidden ones', () => {
  const s = game(),
    w = s.war
  const u = fighter('scout', w.next++, battle.door)
  w.guards = [u]
  const hidden = fighter('guard', w.next++, { x: u.position.x, z: u.position.z + 4 })
  hidden.hidden = true
  w.army = [hidden]
  rideFrontier(s, u, w.town)
  expect(u.detourUntil).toBeUndefined()
  hidden.hidden = false
  u.path = [{ ...hidden.position }]
  rideFrontier(s, u, w.town)
  expect(u.detourUntil).toBeGreaterThan(s.tick)
})

test('every court can pay to expand, with no free or foreign monuments', () => {
  for (const rival of factions) {
    const s = start({ ...standard, temper: 3, rival, seed: 73, terrain: 0 })
    const t = s.war.town
    const ai = house(rival).ai
    t.built = ai.opening.length + ai.expansion.length
    t.era = 3
    t.sites = [...ai.opening, ...ai.expansion].map((v, i) => ({ ...v, id: i + 1, progress: 9999 }))
    t.stock = { grain: 6000, timber: 6000, ore: 6000 }
    const read = auditEconomy(s)
    for (let i = 0; i < 20; i++) {
      s.tick += hz * warlord.development.review
      const n = t.sites.length
      grow(t, s)
      if (t.sites.length === n) break
      const site = t.sites.at(-1)!
      expect(complete(site)).toBe(false)
      expect(read().rival!.stock.byReason['build:' + site.kind]).toBeDefined()
      site.progress = plans[site.kind].seconds * hz
      t.hands[t.builderIndex]!.path = []
    }
    expect(t.sites.length).toBeGreaterThan(t.built)
    expect(new Set(t.sites.map((v) => v.id)).size).toBe(t.sites.length)
    if (!house(rival).monuments) expect(t.sites.some((v) => v.kind === 'obelisk')).toBe(false)
  }
})

test('surviving outposts patrol with their own guards, respect truces and share a live sighting', () => {
  const s = start({ ...standard, seed: 2027, mode: 2, battle: 'strategic', temper: 2 })
  const watch = (state: typeof s) => frontier(state, new Map(), () => {}, new Set())
  const w = s.war
  w.town.hall = 0
  w.hilda.hp = 0
  w.aggressive = false
  w.guards = []
  s.captured = true
  s.tick = 1000 * hz
  for (const t of s.realm.towns) {
    t.ally = false
    t.outpost = true
    t.stock = { grain: 0, timber: 0, ore: 0 }
    t.gold = t.stone = t.aether = 0
    t.buildings = 4
    t.army = Array.from({ length: 8 }, () => fighter('guard', w.next++, { x: t.x, z: t.z + 3 }))
  }
  s.realm.truce = s.tick + hz
  watch(s)
  const patrol = (state: typeof s) => state.realm.towns.flatMap((q) => q.army.filter((u) => u.explore))
  expect(patrol(s)).toHaveLength(0)
  s.tick += hz
  watch(s)
  expect(patrol(s)).toHaveLength(3)
  expect(s.realm.towns.every((t) => !t.report && !t.hold)).toBe(true)
  const save = snapshot(s, 'patrol')
  const paused = decode(save).state
  paused.realm.truce = paused.tick + hz
  watch(paused)
  expect(patrol(paused)).toHaveLength(0)
  const resumed = decode(save).state
  expect(patrol(resumed)).toHaveLength(3)
  patrol(resumed)[0]!.position = { ...meadow.drop }
  resumed.tick += hz
  watch(resumed)
  expect(resumed.realm.towns.map((t) => t.report?.objective.kind)).toEqual(['invasion', 'invasion'])
  for (const t of resumed.realm.towns) {
    expect(t.army.filter((u) => u.operation)).toHaveLength(4)
    expect(t.army.filter((u) => !u.raid)).toHaveLength(4)
  }
  expect(resumed.war.town.stock).toEqual(w.town.stock)
})

test('an interrupted construction path cannot turn into remote work', () => {
  const s = game(),
    t = s.war.town
  const site = { ...house(16).ai.opening[0]!, id: 1, progress: 1 }
  t.sites.push(site)
  t.built = 1
  const builder = t.hands[t.builderIndex]!
  builder.position = { ...battle.door }
  builder.path = []
  grow(t, s)
  expect(site.progress).toBe(1)
  expect(builder.path.length).toBeGreaterThan(0)
  for (let tick = 0; tick < 45 * hz && !complete(site); tick++) {
    s.tick++
    grow(t, s)
  }
  expect(complete(site)).toBe(true)
})

test('a blocked outpost freezes with its builder and refunds its real price exactly once after a save', () => {
  const s = game(),
    t = s.war.town
  const spot = { ...battle.door }
  const initial = { grain: 230, timber: 150, ore: 95 }
  t.stock = { ...initial }
  const price = plans.outpost.cost
  expect(purchase(t.stock, price, 'build:outpost')).toBe(true)
  const builder = t.hands[t.builderIndex]!
  builder.position = { ...spot }
  builder.path = []
  builder.down = 1
  t.founding = { spot, due: 0, left: 100 }
  settle(s)
  expect(t.founding.left).toBe(100)
  builder.down = undefined
  s.sites.push({ ...spot, id: s.nextSite++, kind: 'house', progress: 999 })
  s.tick = hz
  settle(s)
  expect(t.founding.blocked).toBe(s.tick)
  const saved = decode(snapshot(s, 'blocked')).state
  const read = auditEconomy(saved)
  saved.tick += hz * warlord.development.expansion.retry
  settle(saved)
  settle(saved)
  expect(saved.war.town.founding).toBeUndefined()
  expect(saved.realm.towns).toHaveLength(0)
  expect(saved.war.town.stock).toEqual(initial)
  expect(read().rival!.stock.byReason['refund:construction']).toEqual(price)
})

test('a rival repair consumes timber once and a surviving crew finishes it at the normal rate', () => {
  const s = game(),
    t = s.war.town
  const a = { ...house(16).ai.opening[0]!, id: 1, progress: 9999, loss: 8 }
  t.sites.push(a)
  t.built = 1
  const h = t.hands[t.builderIndex]!
  h.position = { x: a.x, z: a.z + 2 }
  h.path = []
  t.repairing = a.id
  const read = auditEconomy(s)
  for (let tick = 0; tick < hz / 2; tick++) {
    s.tick++
    grow(t, s)
  }
  expect(a.loss).toBe(4)
  const saved = decode(snapshot(s, 'repair')).state,
    balance = saved.war.town.stock.timber
  for (let tick = 0; tick < hz / 2; tick++) {
    saved.tick++
    grow(saved.war.town, saved)
  }
  expect(saved.war.town.sites[0]!.loss).toBe(0)
  expect(saved.war.town.stock.timber).toBe(balance)
  expect(read().rival!.stock.byReason.repair?.timber).toBe(-campaign.repair.timber)
})

test('a late ram is part of the actual six-person assault on a tower-covered hall', () => {
  const s = start({ ...standard, temper: 3, rival: 0, battle: 'strategic' }),
    w = s.war
  s.tick = 200 * hz
  w.town.era = 2
  w.raidTimer = 100 * hz
  w.guards = Array.from({ length: 7 }, () => fighter('guard', w.next++, battle.door))
  const ram = fighter('ram', w.next++, battle.door)
  w.guards.push(ram, fighter('scout', w.next++, { ...meadow.drop }))
  s.sites.push({ x: meadow.drop.x + 4, z: meadow.drop.z, kind: 'tower', progress: 999, id: s.nextSite++ })
  step(s)
  expect(w.report?.intel?.fortified).toBe(true)
  expect(w.wave?.objective?.kind).toBe('invasion')
  expect(w.wave?.ids).toHaveLength(6)
  expect(w.wave?.ids).toContain(ram.id)
})

test('a patrol can breach a bare gate, but respects visible guards and covering fire', () => {
  const s = game(2)
  const w = s.war
  const at = { x: 73, z: -52 }
  const patrol = Array.from({ length: 4 }, () => fighter('guard', w.next++, at))
  s.realm.works = [{ ...at, kind: 'gate', hp: 260 }]
  const survey = () => observe(s, patrol, patrol.length)
  const gate = survey()
  expect(gate?.objective).toEqual({ kind: 'siege', at })
  expect(opportunity(s, gate, patrol)).toBe(true)
  expect(opportunity(s, gate, patrol.slice(0, 2))).toBe(false)
  const guard = fighter('guard', w.next++, at)
  w.army.push(guard)
  expect(opportunity(s, survey(), patrol)).toBe(false)
  guard.hidden = true
  expect(survey()).toEqual(gate)
  s.realm.works.push({ ...at, x: at.x + 3, kind: 'wall', hp: 320, arrows: true })
  expect(survey()?.intel?.fortified).toBe(true)
  expect(opportunity(s, survey(), patrol)).toBe(false)
  // Decisions made from an existing report never consult current hidden changes.
  expect(opportunity(s, gate, patrol)).toBe(true)
})

test('identical equipment, research and roles give both armies the same damage and riding speed', () => {
  for (const temper of [2, 3]) {
    const s = start({ ...standard, temper, faction: 1, rival: 1, patron: 0 })
    const t = s.war.town
    const enemy = fighter('guard', 100, battle.gate)
    s.court.archery = t.archery = 2
    s.court.melee = t.melee = 1
    s.realm.path.siege = t.siege = 2
    s.realm.path.tech = t.tech = [0, 3, 4]
    s.court.studied = t.studied = ['guard', 'archer', 'ram', 'catapult']
    for (const kind of ['ram', 'catapult', 'bomber', 'archer', 'guard', 'seer', 'chariot'] as const) {
      const u = fighter(kind, 101, battle.gate)
      if (kind === 'chariot') u.role = 2
      expect(strength(s, u, false, undefined, true)).toBe(strength(s, u, true, undefined, true))
      expect(strength(s, u, false, enemy)).toBe(strength(s, u, true, enemy))
      expect(marchSpeed(s, u, false)).toBe(marchSpeed(s, u, true))
      if (kind === 'chariot') expect(marchSpeed(s, u, true)).toBeGreaterThan(ranks.chariot.speed)
    }
  }
})

test('a scout crosses the inlet by the coastal road before reporting an unseen workshop', () => {
  const s = start({
    ...standard,
    seed: 1889,
    starts: 2,
    waterfront: 1,
    terrain: 1,
    faction: 17,
    rival: 16,
    temper: 3,
    battle: 'strategic',
  })
  const w = s.war
  const rider = fighter('scout', 3, { x: 19.84, z: -54 })
  w.guards = [rider]
  s.tick = 1950 * hz
  s.position = { x: 11.5, z: -71.6 }
  s.sites = [
    { x: 29, z: -79, id: 65, kind: 'barracks', progress: 9999 },
    { x: 34, z: -79, id: 66, kind: 'workshop', progress: 9999 },
  ]
  expect(observe(s, [rider], 4)).toBeUndefined()
  for (let second = 0; second < 3; second++) {
    rideFrontier(s, rider, w.town)
    walk(rider.position, rider.path, ranks.scout.speed)
    s.tick += hz
  }
  expect(observe(s, [rider], 4)?.objective).toMatchObject({ kind: 'siege', site: 66 })
})

test('a newly occupied scouting waypoint can be left after a save without crossing the tower', () => {
  const s = start({
    ...standard,
    seed: 4761,
    starts: 2,
    waterfront: 1,
    terrain: 8,
    faction: 19,
    rival: 18,
    temper: 2,
    battle: 'strategic',
  })
  const w = s.war
  const rider = fighter('scout', 77, { x: 147, z: -40 })
  const tower = { x: 149, z: -40 }
  rider.path = [tower]
  w.guards = [rider]
  s.tick = 1200 * hz
  w.town.sites = [
    { ...tower, id: 110, kind: 'tower', progress: 9999 },
    { x: 149, z: -44, id: 111, kind: 'barracks', progress: 9999 },
  ]
  const loaded = decode(snapshot(s, 'obstructed patrol')).state
  const u = loaded.war.guards[0]!
  rideFrontier(loaded, u, loaded.war.town)
  expect(u.path.at(-1)).not.toEqual(tower)
  for (let i = 0; i < hz; i++) {
    walk(u.position, u.path, ranks.scout.speed / hz)
    expect(
      Math.abs(u.position.x - tower.x) >= meadow.clearance ||
        Math.abs(u.position.z - tower.z) >= meadow.clearance,
    ).toBe(true)
  }
  expect(u.position).not.toEqual(rider.position)
  expect(loaded.war.report).toBeUndefined()
})
