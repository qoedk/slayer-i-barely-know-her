import { expect, test } from 'vitest'
import { historyLimits } from '../src/data/diagnostics'
import { settings } from '../src/data/harbour'
import { economy, plans } from '../src/data/settlement'
import { hallUpgrades, rites } from '../src/data/expansion'
import { battle, ranks, warlord } from '../src/data/battle'
import { decode, snapshot } from '../src/match'
import { rivalActivity } from '../src/rivalActivity'
import { house } from '../src/data/dynasty'
import { campaignRules } from '../src/data/saga'
import { change } from '../src/sim/accounts'
import { fighter } from '../src/sim/battle'
import { start, step } from '../src/sim/harbour'
import { settle, standard, warship } from '../src/sim/realm'
import { buyGoods, purchase } from '../src/sim/resources'
import { recorder, insights } from '../src/telemetry'

const setup = {
  ...standard,
  seed: 141162,
  faction: 19,
  rival: 16,
  terrain: 8,
  temper: 3,
  battle: 'strategic',
} as const

test('a live rival opening records its actions without changing the simulation', () => {
  const s = start(setup),
    r = recorder(s)
  const ticks = 150 * settings.tick
  for (let i = 0; i < ticks; i++) {
    step(s, [], r.trace)
    r.observe('')
  }
  r.save()
  const a = r.log.rivalActivity!
  expect(a.counts.transaction).toBeGreaterThan(0)
  expect(a.counts.foundation).toBeGreaterThan(0)
  expect(a.counts.built).toBeGreaterThan(0)
  expect(a.counts.decision).toBeGreaterThan(0)
  expect(a.counts.outpostDecision).toBeGreaterThan(0)
  expect(a.events.some((e) => e.type === 'trained' && e.kind === 'scout')).toBe(true)
  expect(a.latest.tick).toBe(s.tick)
  expect(r.log.samples.at(-1)?.rivalActivity).toEqual(a.latest)
  const first = structuredClone(r.log.samples[0]?.rivalActivity)
  expect(first?.tick).toBe(30 * settings.tick)
  const count = a.events.length
  r.save()
  expect(a.events).toHaveLength(count)
  const other = start(setup)
  for (let i = 0; i < ticks; i++) step(other)
  expect(JSON.stringify(s)).toEqual(JSON.stringify(other))
  expect(snapshot(s, 'logged')).not.toContain('rivalActivity')
})

test('food starvation and the precise Scout share survive even a short export', () => {
  const s = start(setup),
    t = s.war.town
  t.stock = { grain: 23 + ranks.scout.cost.grain, timber: 11340, ore: 7064 }
  t.gold = 2957
  const r = recorder(s)
  purchase(t.stock, ranks.scout.cost, 'train:scout')
  r.observe('')
  r.save()
  const a = r.log.rivalActivity!
  expect(a.latest.nextAge).toEqual({
    era: 1,
    missing: rites[0]!.needs,
    shortage: { grain: rites[0]!.cost.grain - 23, timber: 0, ore: 0 },
  })
  expect(insights(r.log)).toMatchObject({
    rivalScoutGrain: ranks.scout.cost.grain,
    rivalScoutSharePercent: 100,
  })
  s.tick++
  buyGoods(t.stock, t, 'grain')
  r.observe('')
  r.save()
  expect(a.events.filter((e) => e.type === 'transaction')).toHaveLength(2)
  expect(a.events.at(-1)).toMatchObject({
    owner: 'rival',
    reason: 'market:buy',
    delta: { gold: -economy.market.gold, grain: economy.market.buy },
  })
  expect(a.latest.stock.grain).toBe(23 + economy.market.buy)
  expect(Object.values(r.log.economy!.rival!.stock.difference).every((v) => v === 0)).toBe(true)
})

test('a recorded boarding and reload cannot manufacture casualties or a new training event', () => {
  const s = start(setup),
    w = s.war,
    t = w.town
  const u = fighter('guard', w.next++, { x: 12, z: 12 })
  w.guards.push(u)
  const r = recorder(s)
  const at = { x: 20, z: 20 }
  const v = {
    id: 1234,
    ...at,
    kind: warship,
    hp: 200,
    path: [],
    army: [u],
    crew: [],
    landing: { party: [u.id], objective: { kind: 'raid' as const, at }, beach: at, sea: at, deadline: 500 },
  }
  t.ships.push(v)
  w.guards = []
  r.observe('')
  expect(r.log.rivalActivity!.counts.embarked).toBe(1)
  expect(r.log.events.filter((e) => e.type === 'fallen')).toHaveLength(0)
  const reloaded = decode(snapshot(s, 'crossing')).state
  const second = recorder(reloaded)
  second.observe('')
  expect(second.log.rivalActivity!.events).toEqual([])
  reloaded.war.town.ships = []
  second.observe('')
  expect(second.log.rivalActivity!.counts).toMatchObject({ sunk: 1, fallen: 1 })
  expect(insights(second.log).enemiesDefeated).toBe(1)
})

test('observations copy payments, project identities and attack targets, including a lost producer', () => {
  const s = start(setup),
    t = s.war.town
  const r = recorder(s)
  const a = r.log.rivalActivity!
  t.project = { study: 'worker', left: 100, producer: 2 }
  const objective = { kind: 'siege' as const, site: 6, at: { x: 82, z: -28 } }
  const wave = { ids: [1, 2], size: 2, launch: 10, at: { x: 0, z: 0 }, launched: false, objective }
  s.war.wave = wave
  r.trace.decision!('muster')
  r.observe('')
  t.project.left--
  t.project = undefined
  wave.launched = true
  r.trace.decision!('march')
  r.observe('')
  objective.at.x++
  wave.ids.pop()
  r.observe('')
  expect(a.events.find((e) => e.type === 'attack')).toMatchObject({
    ids: [1, 2],
    target: { kind: 'siege', site: 6, x: 82 },
  })
  expect(a.events.find((e) => e.type === 'researchStarted')).toMatchObject({
    study: 'worker',
    producer: 2,
    ticksLeft: 100,
  })
  expect(a.counts.researchCancelled).toBe(1)
  expect(a.counts.attack).toBe(1)
  expect(a.counts.decision).toBe(2)
})

test('the opening and most recent decisions survive a long game and identical waits collapse', () => {
  const s = start(setup)
  const a = rivalActivity(s)
  for (let i = 0; i < historyLimits.rivalActivity + 30; i++) {
    s.tick = i
    a.decision(i % 2 ? 'regroup' : 'noFreshTarget')
    a.decision(i % 2 ? 'regroup' : 'noFreshTarget')
  }
  expect(a.log.omitted).toBe(30)
  expect(a.log.counts.decision).toBe(historyLimits.rivalActivity + 30)
  expect(a.log.events).toHaveLength(historyLimits.rivalActivity)
  expect(a.log.events[historyLimits.rivalOpening - 1]?.tick).toBe(historyLimits.rivalOpening - 1)
  expect(a.log.events.at(-1)?.tick).toBe(s.tick)
})

test('disbanding a group counts accepted orders and does not invent combat deaths', () => {
  const s = start(setup),
    w = s.war
  const group = ['guard', 'archer'] as const
  const army = group.map((kind) => fighter(kind, w.next++, { ...s.position }))
  w.army.push(...army)
  const r = recorder(s)
  const cmd = {
    type: 'disband' as const,
    army: [...army.map((u) => u.id), army[0]!.id, -1],
    crew: [0],
    boats: [],
  }
  step(s, [cmd], r.trace)
  r.observe('', [cmd])
  expect(r.log.events.filter((e) => e.type === 'disbanded')).toMatchObject([{ army: 2, crew: 1, boats: 0 }])
  expect(r.log.events.some((e) => e.type === 'fallen')).toBe(false)
  expect(w.losses).toBe(0)
})

test('economic reassignment and time spent waiting survive a short match without duplicate ticks', () => {
  const s = start(setup),
    t = s.war.town
  const a = rivalActivity(s)
  a.decision('noFreshTarget')
  t.hands[3]!.round = 1
  s.tick += settings.tick
  a.observe()
  a.observe()
  a.refresh()
  expect(a.log.events.filter((e) => e.type === 'reassigned')).toMatchObject([
    { index: 3, from: 'timber', to: 'grain' },
  ])
  a.decision('march')
  s.tick += 3
  a.observe()
  t.hall = 0
  s.tick++
  a.observe()
  const latest = a.refresh()
  expect(a.log.decisionTicks).toEqual({ noFreshTarget: settings.tick, march: 3, capitalLost: 1 })
  expect(latest.decision).toBe('capitalLost')
  expect(latest.nextAge).toBeUndefined()
  expect(latest.crews.grain).toBe(0)
})

test('hall diagnostics separate the age, price, library and paid research clock', () => {
  const s = start(setup)
  const t = s.war.town
  t.stock = { ...hallUpgrades[0]! }
  t.stock.grain -= 1
  const a = rivalActivity(s)
  const first = a.log.latest
  expect(first.nextHall).toEqual({
    level: 2,
    missingAge: 1,
    libraries: 0,
    freeLibraries: 0,
    shortage: { grain: 1, timber: 0, ore: 0 },
  })
  t.era = 1
  t.stock.grain++
  t.sites.push({ kind: 'library', x: 0, z: 0, progress: 9999, id: 8 })
  t.project = { producer: 8, study: 'worker', left: 15 }
  expect(a.refresh().nextHall).toMatchObject({ libraries: 1, freeLibraries: 0, shortage: { grain: 0 } })
  t.project = undefined
  expect(a.refresh().nextHall).toMatchObject({ freeLibraries: 1 })
  t.project = { producer: 8, hall: true, level: 2, left: 600 }
  expect(a.refresh().nextHall).toEqual({ level: 2, ticksLeft: 600 })
  t.project = undefined
  t.level = 3
  expect(a.refresh().nextHall).toBeUndefined()
  expect(first.nextHall?.shortage?.grain).toBe(1)
})

test('two consecutive gate sightings retain their distinct coordinates', () => {
  const s = start(setup)
  const a = rivalActivity(s)
  for (const x of [70, 70, 73]) {
    s.war.report = { tick: s.tick, objective: { kind: 'siege', at: { x, z: -52 } } }
    s.tick++
    a.observe()
    s.tick += settings.tick - 1
  }
  expect(a.log.events.filter((e) => e.type === 'sighting')).toMatchObject([
    { report: { target: { x: 70, z: -52 } } },
    { report: { target: { x: 73, z: -52 } } },
  ])
})

test('the outpost log distinguishes time, a shortage, a failed search and a refunded route', () => {
  const s = start(setup),
    t = s.war.town
  t.stock = { ...plans.outpost.cost, timber: 0 }
  const r = recorder(s)
  const review = () => {
    settle(s, r.trace)
    r.save()
    return r.log.rivalActivity!.latest.nextOutpost
  }
  expect(review().decision).toBe('tooEarly')
  s.tick = warlord.outpost[setup.temper] * settings.tick
  const short = review()
  expect(short).toMatchObject({
    limit: warlord.outpostLimit[setup.temper],
    decision: 'shortage',
    shortage: { grain: 0, timber: plans.outpost.cost.timber, ore: 0 },
  })
  review()
  change(t.stock, 'timber', plans.outpost.cost.timber, 'delivery')
  expect(review().decision).toBe('noClearSite')
  expect(short.shortage?.timber).toBe(plans.outpost.cost.timber)
  s.tick = t.reconsider
  const builder = t.hands[t.builderIndex]!
  const spot = { ...builder.position }
  builder.path = []
  expect(purchase(t.stock, plans.outpost.cost, 'build:outpost')).toBe(true)
  t.founding = { spot, due: 0, left: 20 }
  s.sites.push({ ...spot, id: s.nextSite++, kind: 'house', progress: 999 })
  expect(review().decision).toBe('blocked')
  s.tick += settings.tick * warlord.development.expansion.retry
  const refunded = review()
  expect(refunded.decision).toBe('refunded')
  expect(refunded.retryTick).toBeGreaterThan(s.tick)
  expect(t.stock).toEqual(plans.outpost.cost)
  const stock = r.log.economy!.rival!.stock
  expect(stock.byReason['refund:construction']).toEqual(plans.outpost.cost)
  expect(Object.values(stock.difference).every((v) => v === 0)).toBe(true)
  const events = r.log.rivalActivity!.events.filter((e) => e.type === 'outpostDecision')
  expect(events.map((e) => e.reason)).toEqual(['tooEarly', 'shortage', 'noClearSite', 'blocked', 'refunded'])
})

test('builder handover follows the active route and appears in the log after a siege', () => {
  const s = start({ ...standard, rival: 0, temper: 2 })
  const w = s.war,
    t = w.town
  s.tick = 180 * settings.tick + 1
  t.built = 2
  t.sites = [{ ...house(0).ai.opening[0]!, id: 1, progress: 9999 }]
  t.capitalRaid = true
  t.quiet = campaignRules.frontier.capitalQuiet * settings.tick - 1
  w.razed = 1
  t.stock = { grain: 2 * economy.recruit, timber: plans.barracks.cost.timber, ore: 0 }
  t.hands[1]!.down = t.hands[t.builderIndex]!.down = s.tick
  t.hands[2]!.round = 1
  t.hands[3]!.round = 2
  for (let i = 0; i < 8; i++)
    w.guards.push(fighter('guard', w.next++, { ...battle.keep, x: battle.keep.x + 3 + i }))
  const r = recorder(s)
  expect(r.log.rivalActivity!.latest.recovery?.quietTicksLeft).toBe(1)
  step(s, [], r.trace)
  r.observe('')
  r.save()
  const activity = r.log.rivalActivity!
  expect(t.builderIndex).toBe(3)
  expect(activity.latest.builder).toBe(t.builderIndex)
  expect(activity.latest.crews.builder).toBe(1)
  expect(activity.events.filter((e) => e.type === 'reassigned')).toMatchObject([
    { index: 3, from: 'ore', to: 'builder' },
  ])
  expect(r.log.economy!.rival!.stock.byReason['build:barracks']!.timber).toBe(-plans.barracks.cost.timber)
})
