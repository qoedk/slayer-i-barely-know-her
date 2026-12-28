import { expect, test } from 'vitest'
import { battle, harvesters } from '../src/data/battle'
import { factions, house } from '../src/data/dynasty'
import { hallUpgrades, rites } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { economy, plans } from '../src/data/settlement'
import { auditEconomy } from '../src/economy-audit'
import { decode, snapshot } from '../src/match'
import { send } from '../src/sim/operations'
import { battleTick, fighter } from '../src/sim/battle'
import { start, step } from '../src/sim/harbour'
import { frontier, standard } from '../src/sim/realm'
import { buildingKey } from '../src/sim/courtCombat'
import { campaignRules } from '../src/data/saga'
import { grow, rivalSpace } from '../src/sim/rival'
import { complete } from '../src/sim/settlement'
import { sq } from '../src/sim/terrain'

const hz = settings.tick

function raid(temper: number) {
  const s = start({ ...standard, rival: 0, temper })
  const w = s.war,
    t = w.town
  // The second plot, a paid barracks, has just been lost with two workers.
  const [first, camp] = house(0).ai.opening
  expect(camp!.kind).toBe('barracks')
  t.sites = [{ ...first!, id: 1, progress: 9999 }]
  t.built = 2
  t.stock = { grain: economy.recruit * 2, timber: plans.barracks.cost.timber, ore: 0 }
  w.razed = 1
  t.capitalRaid = true
  s.tick = 180 * hz + 1
  t.quiet = 60 * hz
  t.hands[1]!.down = t.hands[t.builderIndex]!.down = s.tick
  for (let i = 0; i < 8; i++)
    w.guards.push(fighter('guard', w.next++, { ...battle.keep, x: battle.keep.x + 3 + i }))
  expect(rivalSpace(s)).toBeLessThan(1)
  return s
}

test.each([2, 3])(
  'a level %i rival frees a worker, pays for the same building and only then hires',
  (temper) => {
    const s = raid(temper),
      w = s.war,
      t = w.town
    const alive = t.hands.filter((h) => !h.down)
    const original = t.builderIndex
    const spare = t.hands[2]!,
      from = { ...spare.position }
    const available = rivalSpace(s)
    const read = auditEconomy(s)
    step(s)
    expect(t.builderIndex).toBe(2)
    expect(t.hands[t.builderIndex]).toBe(spare)
    expect(sq(spare.position, from)).toBeLessThanOrEqual((economy.speed / hz) ** 2 + 1e-8)
    expect(spare.path.length).toBeGreaterThan(0)
    expect(t.hands[original]!.down).toBeTruthy()
    expect(t.hands.filter((h) => !h.down)).toHaveLength(alive.length)
    expect(rivalSpace(s)).toBe(available)
    const barracks = t.sites.at(-1)!
    expect(barracks).toMatchObject({ kind: 'barracks', id: 2, progress: 0 })
    expect(read().rival!.stock.byReason['build:barracks']!.timber).toBe(-plans.barracks.cost.timber)
    const restored = decode(snapshot(s, 'Rebuilding')).state
    expect(restored.war.town.builderIndex).toBe(t.builderIndex)
    expect(restored.war.town.hands[2]!.path).toEqual(spare.path)
    let waited = 0
    while (!complete(barracks) && waited++ < 60 * hz) {
      expect(w.hireReady).toBe(0)
      step(s)
      step(restored)
    }
    expect(complete(barracks)).toBe(true)
    expect(waited).toBeGreaterThan(plans.barracks.seconds * hz)
    expect(restored.war.town.hands).toEqual(t.hands)
    expect(restored.war.town.stock).toEqual(t.stock)
    // Stop on the second replacement. By the next review the court can
    // afford an extra worker beyond the original six.
    for (let tick = 0; tick < (economy.training + 2) * 2 * hz; tick++) {
      if (!t.hands[original]!.down && !t.hands[1]!.down) break
      step(s)
    }
    expect(t.hands[original]!.down).toBeUndefined()
    expect(t.hands[1]!.down).toBeUndefined()
    expect(read().rival!.stock.byReason.worker!.grain).toBe(-2 * economy.recruit)
  },
)

test('construction waits while a raid is active, then honours the quiet period', () => {
  const s = raid(3),
    t = s.war.town
  const original = t.builderIndex
  s.war.army.push(fighter('guard', s.war.next++, battle.keep))
  grow(t, s)
  expect(t.quiet).toBe(0)
  s.war.army = []
  for (let i = 0; i < 60 * hz - 1; i++) {
    s.tick++
    grow(t, s)
  }
  expect(t.builderIndex).toBe(original)
  expect(t.sites.some((v) => v.kind === 'barracks')).toBe(false)
  for (let i = 0; i < 10 * hz && t.builderIndex === original; i++) {
    s.tick++
    grow(t, s)
  }
  expect(t.builderIndex).not.toBe(original)
})

test('a job switch cannot drop cargo, empty a protected route or wake sheltered hands', () => {
  const s = raid(2),
    t = s.war.town
  const original = t.builderIndex
  t.stock.grain = t.stock.timber = 0
  const carrier = t.hands[2]!
  carrier.cargo = harvesters[2]!.kind
  carrier.amount = 5
  carrier.path = [{ x: carrier.position.x + 5, z: carrier.position.z }]
  t.hands[0]!.down = 1
  t.hands[3]!.shelterUntil = s.tick + hz
  grow(t, s)
  expect(t.builderIndex).toBe(original)
  expect(carrier.cargo).toBe('ore')
  expect(carrier.amount).toBe(5)
  expect(t.hands[4]!.down).toBeUndefined()
})

test.each(['Easy', 'Peaceful', 'already hired', 'room available', 'occupation'])(
  'leave the original builder slot alone for %s',
  (scenario) => {
    const s = raid(scenario === 'Easy' ? 1 : scenario === 'Peaceful' ? 0 : 3),
      t = s.war.town
    if (scenario === 'already hired') s.war.hireReady = s.tick + hz
    if (scenario === 'room available') s.war.guards = []
    if (scenario === 'occupation') s.war.occupation = 1
    const original = t.builderIndex
    grow(t, s)
    expect(t.builderIndex).toBe(original)
  },
)

test('a rival rebuilds a barracks razed by an independent army without crediting the player', () => {
  const s = start({ ...standard, rival: 0, temper: 2, mode: 1 })
  const t = s.war.town
  const opening = house(0).ai.opening
  t.built = opening.length
  t.sites = opening.map((p, i) => ({ ...p, id: i + 1, progress: 9999 }))
  t.stock.timber = 300
  const camp = t.sites.find((v) => v.kind === 'barracks')!
  camp.loss = 9999
  const siege = fighter('catapult', s.war.next++, camp)
  s.realm.towns[0]!.army = [siege]
  send(s, [siege], { kind: 'siege', court: 'main', at: camp, site: camp.id })
  s.tick = hz - 1
  battleTick(s, [])
  expect(t.sites.some((v) => v.id === camp.id)).toBe(false)
  expect(s.war.razed).toBe(0)
  s.realm.towns[0]!.army = []
  const recovered = decode(snapshot(s, 'Independent')).state
  for (let i = 0; i < 100 * hz; i++) {
    recovered.tick++
    grow(recovered.war.town, recovered)
  }
  expect(recovered.war.razed).toBe(0)
  const rebuilt = recovered.war.town.sites.find((v) => v.kind === 'barracks')
  expect(rebuilt).toMatchObject({ id: camp.id, x: camp.x, z: camp.z })
  expect(complete(rebuilt!)).toBe(true)
})

test.each([2, 3])('a level %i court can reach Legend after losing a paid range', (temper) => {
  for (const rival of factions) {
    const s = start({ ...standard, temper, rival })
    const t = s.war.town
    const plan = [...house(rival).ai.opening, ...house(rival).ai.expansion]
    const range = plan.findIndex((v) => v.kind === 'range')
    expect(range, house(rival).slug).toBeGreaterThanOrEqual(0)
    t.built = plan.length
    t.sites = plan.map((p, i) => ({ ...p, id: i + 1, progress: 9999 })).filter((v) => v.kind !== 'range')
    t.stock = { grain: 3000, timber: 3000, ore: 3000 }
    t.era = 2
    t.level = 3
    s.tick = hz * 700 + 1
    s.war.razed = 1
    t.capitalRaid = true
    t.quiet = 60 * hz
    const read = auditEconomy(s)
    for (let i = 0; i < hz * 60 && !t.ceremony; i++) {
      grow(t, s)
      s.tick++
    }
    const restored = t.sites.filter((v) => v.kind === 'range')
    expect(restored, house(rival).slug).toHaveLength(1)
    expect(restored[0]!).toMatchObject({ ...plan[range]!, id: range + 1 })
    expect(complete(restored[0]!)).toBe(true)
    const payments = read().rival!.stock.byReason
    expect(payments['build:range']!.timber).toBe(-plans.range.cost.timber)
    expect(payments.advance!.grain).toBe(-rites[2]!.cost.grain)
    expect(t.ceremony).toBe(hz * rites[2]!.seconds)
    expect(t.built).toBe(plan.length)
  }
})

test('a survivor finishes a paid project before starting another and walks only once', () => {
  const s = raid(2),
    t = s.war.town
  const site = { ...house(0).ai.opening[1]!, id: 2, progress: 5 }
  t.sites.push(site)
  t.stock.timber = 0
  const read = auditEconomy(s)
  const spare = t.hands[2]!,
    from = { ...spare.position }
  step(s)
  expect(t.hands[t.builderIndex]).toBe(spare)
  expect(sq(spare.position, from)).toBeLessThanOrEqual((economy.speed / hz) ** 2 + 1e-8)
  expect(spare.path.length).toBeGreaterThan(0)
  expect(site.progress).toBe(5)
  for (let i = 0; i < 60 * hz && !complete(site); i++) step(s)
  expect(complete(site)).toBe(true)
  expect(read().rival!.stock.byReason['build:barracks']).toBeUndefined()
  expect(t.sites.filter((v) => v.kind === 'barracks')).toEqual([site])
})

function shortOfGrain(temper: number, rival: 0 | 16 = 0) {
  const s = start({ ...standard, temper, rival, mode: 1 })
  const t = s.war.town
  const opening = house(rival).ai.opening
  t.built = opening.length
  t.sites = opening.map((p, i) => ({ ...p, id: i + 1, progress: 9999 }))
  const cost = rites[0]!.cost
  t.stock = {
    grain: cost.grain - economy.market.buy,
    timber:
      battle.surplus.timber +
      economy.market.sell +
      rites.reduce((n, r) => n + r.cost.timber, 0) +
      hallUpgrades.reduce((n, r) => n + r.timber, 0),
    ore: cost.ore,
  }
  s.realm.towns[0]!.outpost = true
  s.tick = hz * 700
  return s
}

test.each([0, 16] as const)('Hard at court %i can pay for Banner with a surplus timber lot', (rival) => {
  const s = shortOfGrain(3, rival)
  const t = s.war.town,
    gold = t.gold
  const read = auditEconomy(s)
  grow(t, s)
  expect(t.ceremony).toBe(rites[0]!.seconds * hz)
  expect(t.gold - gold).toBe((house(rival).saleGold ?? economy.market.gold) - economy.market.gold)
  const book = read().rival!.stock.byReason
  expect(book['market:sell']!.timber).toBe(-economy.market.sell)
  expect(book['market:buy']!.grain).toBe(economy.market.buy)
  expect(book.advance!.grain).toBe(-rites[0]!.cost.grain)
  expect(t.stock.grain).toBe(0)
  s.tick += hz
  grow(t, s)
  expect(read().rival!.stock.byReason['market:buy']!.grain).toBe(economy.market.buy)
})

test.each([
  'Medium',
  'no outpost',
  'captured',
  'allied',
  'timber',
  'ore',
  'enough',
  'age',
  'prerequisite',
  'occupation',
  'builders',
  'timer',
])('late market trade waits with %s', (scenario) => {
  const s = shortOfGrain(scenario === 'Medium' ? 2 : 3),
    t = s.war.town
  const base = s.realm.towns[0]!
  if (scenario === 'no outpost') base.outpost = false
  if (scenario === 'captured') base.hp = 0
  if (scenario === 'allied') base.ally = true
  if (scenario === 'timber') t.stock.timber--
  if (scenario === 'ore') t.stock.ore--
  if (scenario === 'enough') t.stock.grain = rites[0]!.cost.grain
  if (scenario === 'age') t.era = 1
  if (scenario === 'prerequisite') t.sites = t.sites.filter((v) => v.kind !== 'yard')
  if (scenario === 'occupation') s.war.occupation = 1
  if (scenario === 'builders') t.built = 2
  if (scenario === 'timer') s.tick++
  const read = auditEconomy(s)
  grow(t, s)
  const book = read().rival!.stock.byReason
  expect(book['market:sell']).toBeUndefined()
  expect(book['market:buy']?.grain).toBeUndefined()
})

test.each([2, 3])('a lost outpost building cannot freeze a level %i capital', (temper) => {
  const s = shortOfGrain(temper),
    w = s.war,
    t = w.town
  const post = s.realm.towns[0]!
  post.buildings = 1
  t.stock.grain = rites[0]!.cost.grain
  // These two guards are visible near the keep but have never struck it.
  for (const dx of [13, 15])
    w.army.push(fighter('guard', w.next++, { ...battle.keep, x: battle.keep.x + dx }))
  frontier(s, new Map([[buildingKey(0), campaignRules.frontier.structureHP]]), () => {}, new Set())
  expect(post.buildings).toBe(0)
  expect(w.razed).toBe(1)
  expect(t.rebuildAfter).toBe(0)
  expect(t.capitalRaid).toBe(false)
  const restored = decode(snapshot(s, 'Outpost')).state
  grow(restored.war.town, restored)
  expect(restored.war.town.ceremony).toBe(rites[0]!.seconds * hz)
})

test('an older save keeps the quiet time still owed after a local demolition', () => {
  const s = raid(3)
  s.war.town.rebuildAfter = s.tick - 1
  s.war.town.quiet = 10 * hz
  const legacy = JSON.parse(snapshot(s, 'Older raid'))
  delete legacy.state.war.town.capitalRaid
  const restored = decode(JSON.stringify(legacy)).state
  const t = restored.war.town
  expect(t.capitalRaid).toBe(true)
  grow(t, restored)
  expect(t.quiet).toBe(10 * hz + 1)
  expect(t.sites.some((v) => v.kind === 'barracks')).toBe(false)
})

test('a returning raid can interrupt a repair but a later passer-by cannot stop normal growth', () => {
  const s = raid(2),
    w = s.war,
    t = w.town
  grow(t, s)
  const site = t.sites.at(-1)!
  expect(site.kind).toBe('barracks')
  expect(t.capitalRaid).toBe(true)
  const watcher = fighter('guard', w.next++, { ...battle.keep, x: battle.keep.x + 15 })
  w.army.push(watcher)
  grow(t, s)
  expect(t.quiet).toBe(0)
  expect(site.progress).toBe(0)
  w.army = []
  for (let i = 0; i < hz * 120 && t.capitalRaid; i++) {
    s.tick++
    grow(t, s)
  }
  expect(complete(site)).toBe(true)
  expect(t.capitalRaid).toBe(false)
  t.stock = { grain: 3000, timber: 3000, ore: 3000 }
  w.army.push(watcher)
  const quiet = t.quiet,
    count = t.sites.length
  for (let i = 0; i < hz * 60 && t.sites.length === count; i++) {
    s.tick++
    grow(t, s)
  }
  expect(t.sites.length).toBeGreaterThan(count)
  expect(t.quiet).toBe(quiet)
})
