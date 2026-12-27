import { test, expect } from 'vitest'
import { battleType, intelligence, UnsupportedBattle } from '../src/data/modes'
import { settings as cfg } from '../src/data/harbour'
import { rites } from '../src/data/expansion'
import { battle, ranks, warlord } from '../src/data/battle'
import { standard } from '../src/sim/realm'
import { start, step } from '../src/sim/harbour'
import { fighter } from '../src/sim/battle'
import { snapshot, decode } from '../src/match'
import { choose, observe, homeAlarm, review, send, opportunity } from '../src/sim/operations'
import { meadow } from '../src/data/settlement'

test('legacy games, explicit raids and pinned lessons preserve the raid decisions', () => {
  expect(battleType({})).toBe('raids')
  expect(start({ ...standard, tutorial: 1, battle: 'crown' }).realm.setup.battle).toBe('raids')
  expect(() => battleType({ battle: 'future' })).toThrow(UnsupportedBattle)
  for (const mode of [0, 2]) {
    const base = start({ ...standard, temper: 2, seed: 981, terrain: 6, mode })
    const w = base.war
    base.tick = cfg.tick * 120
    w.raidTimer = cfg.tick * 160
    w.guards = Array.from({ length: 10 }, (_, i) =>
      fighter('guard', w.next++, { ...battle.door, x: battle.door.x + i }),
    )
    const save = snapshot(base, 'pre-muster')
    const legacy = decode(save).state
    const copy = decode(save).state
    copy.realm.setup.battle = 'raids'
    const future = JSON.parse(save)
    future.state.realm.setup.battle = 'future'
    expect(() => decode(JSON.stringify(future))).toThrow(UnsupportedBattle)
    let pair = [legacy, copy]
    let dispatched = false
    for (let i = 0; i < cfg.tick * 45; i++) {
      for (const s of pair) step(s)
      if (pair[0]!.war.wave?.launched) dispatched = true
      if (i === cfg.tick * 22) pair = pair.map((s) => decode(snapshot(s, 'crossing')).state)
    }
    expect(dispatched).toBe(true)
    delete pair[1]!.realm.setup.battle
    expect(JSON.stringify(pair[0])).toBe(JSON.stringify(pair[1]))
  }
})
function observed() {
  const s = start({ ...standard, battle: 'strategic', temper: 2 })
  const w = s.war
  const p = { x: 26, z: -11 }
  s.sites = [
    { kind: 'outpost', progress: 999, id: 65, ...p },
    { kind: 'outpost', progress: 999, id: 83, x: 26, z: -2 },
  ]
  w.guards = Array.from({ length: 8 }, () => fighter('guard', w.next++, battle.door))
  w.guards.push(fighter('scout', w.next++, p))
  w.army.push(fighter('guard', w.next++, p))
  s.tick = cfg.tick * 100
  w.report = observe(s, w.guards, 6)
  return s
}
test('strategy ranks sighted outposts and never reads hidden reinforcements, stale or absent targets', () => {
  const s = observed(),
    w = s.war
  expect(w.report?.objective).toMatchObject({ kind: 'siege', site: 83 })
  const decision = () => choose(s, 'main', 0, w.reports, w.report)
  expect(decision()).toEqual(w.report!.objective)
  const first = structuredClone(w.report)
  for (let i = 0; i < 15; i++) w.army.push({ ...fighter('guard', w.next++, s.sites[1]!), hidden: true })
  w.report = observe(s, w.guards, 6, w.report)
  expect(w.report).toEqual(first)
  expect(decision()).toEqual(first!.objective)
  w.guards.pop()
  s.tick += cfg.tick * intelligence.fresh
  expect(decision()).toBeUndefined()
  expect(observe(s, w.guards, 9, w.report)).toBeUndefined()
  expect(choose(s, 'main', 0, {}, undefined)).toBeUndefined()
})
test('unescorted choke waits for siege, credible home alarm interrupts a staged army', () => {
  const s = observed(),
    w = s.war
  s.sites = s.sites.slice(0, 1)
  s.sites[0]!.kind = 'tower'
  w.report = observe(s, w.guards, 6)
  expect(w.report?.intel?.fortified).toBe(true)
  expect(choose(s, 'main', 0, {}, w.report)).toBeUndefined()
  w.guards[3]!.kind = 'ram'
  expect(choose(s, 'main', 0, {}, w.report)).toMatchObject({ kind: 'siege' })
  w.raidTimer = cfg.tick * 100
  step(s)
  expect(w.wave?.ids).toContain(w.guards[3]!.id)
  expect(w.guards.filter((g) => !g.post && g.kind !== 'scout').length).toBeGreaterThanOrEqual(warlord.keep)
  for (let i = 0; i < intelligence.homeGuard; i++) w.army.push(fighter('guard', w.next++, battle.door))
  expect(homeAlarm(s, 'main')).toBe(true)
  s.tick += cfg.tick - 1
  step(s)
  expect(w.wave).toBeUndefined()
  expect(w.guards.some((g) => g.raid)).toBe(false)
})
test('fresh strategic naval report can fund an approach, lost target or heavy loss recalls surviving soldiers', () => {
  const s = observed(),
    w = s.war
  const party = w.guards.slice(0, 5)
  expect(opportunity(s, w.report, party, true)).toBe(true)
  expect(opportunity(s, undefined, party, true)).toBe(false)
  send(s, party, w.report!.objective)
  expect(review(s, party.slice(0, 1))).toBe(true)
  s.sites = []
  for (const u of party) u.position = { ...w.report!.objective.at }
  expect(review(s, party)).toBe(true)
  expect(s.war.town.stock).toBeDefined()
})
test('hidden capital is scouted, never selected by default, two courts retain separate intelligence', () => {
  const s = start({ ...standard, battle: 'strategic', temper: 2, mode: 2, seed: 73 })
  const w = s.war
  w.guards = Array.from({ length: 9 }, () => fighter('guard', w.next++, battle.door))
  w.raidTimer = 10000
  step(s)
  expect(w.wave).toBeUndefined()
  const seen = observe(s, [fighter('scout', w.next++, meadow.drop)], 5)
  expect(seen).toBeDefined()
  expect(choose(s, 'main', 0, {}, seen)).toBeDefined()
  expect(choose(s, 0, 0, {})).toBeUndefined()
})

test('after a confirmed breach strong Medium and Hard parties can press once on a visible site, keeping the deadline', () => {
  const setup = () => {
    const s = observed(),
      w = s.war
    const party = w.guards.slice(0, 6)
    w.army = []
    for (const g of party) g.position = { x: 26, z: -2 }
    s.sites[0]!.z = -6
    send(s, party, { kind: 'siege', site: 83, at: { x: 26, z: -2 } })
    const then = s.tick
    s.tick += cfg.tick * 10
    s.sites.pop()
    return { s, w, party, then }
  }
  const hard = setup()
  hard.w.difficulty = 3
  expect(review(hard.s, hard.party)).toBe(false)
  expect(hard.party[0]!.operation?.pressed).toBe(true)
  const { s, party, then } = setup()
  expect(review(s, party)).toBe(false)
  for (const u of party)
    expect(u.operation).toMatchObject({
      pressed: true,
      started: then,
      size: 6,
      objective: { kind: 'siege', site: 65 },
    })
  const copy = decode(snapshot(s, 'Siege in progress')).state
  const returning = copy.war.guards.filter((u) => u.raid)
  expect(returning).toHaveLength(party.length)
  expect(returning.every((u) => u.operation?.pressed && u.operation.started === then)).toBe(true)
  const deadline = then + warlord.waveLife * cfg.tick
  copy.tick = deadline - 1
  expect(review(copy, returning)).toBe(false)
  copy.tick = deadline
  expect(review(copy, returning)).toBe(true)
  s.sites[0]!.x = 27
  s.sites[0]!.id = 66
  expect(review(s, party)).toBe(true)
  copy.tick = s.tick
  copy.sites[0]!.x = 27
  copy.sites[0]!.id = 66
  expect(review(copy, returning)).toBe(true)
  for (const condition of ['home', 'loss', 'distant', 'easy', 'legacy']) {
    const { s, w, party } = setup()
    if (condition === 'home')
      for (let i = 0; i < intelligence.homeGuard; i++) w.army.push(fighter('guard', w.next++, battle.door))
    if (condition === 'loss') party.splice(4)
    if (condition === 'distant') s.sites[0]!.x = 65
    if (condition === 'easy') w.difficulty = 1
    if (condition === 'legacy') s.realm.setup.battle = 'raids'
    expect(review(s, party), condition).toBe(true)
    expect(party[0]!.operation?.pressed).toBeUndefined()
  }
})

test('Hard keeps the Banner price after contact if the first strategic raid needs an age-locked unit', () => {
  function opening(
    grain: number,
    contact = true,
    temper = 3,
    rival: 0 | 1 = 1,
    battle: 'strategic' | 'crown' = 'strategic',
  ) {
    const s = start({ ...standard, faction: 0, rival, terrain: 6, seed: 981, temper, battle })
    const w = s.war,
      t = w.town
    w.contact = contact
    w.guards = w.guards.filter((g) => g.kind !== 'scout')
    t.sites.push({ kind: 'house', id: 72, progress: 999, x: 165, z: -25 })
    t.stock.grain = grain
    step(s)
    return t.scoutReady
  }
  const cost = ranks.scout.cost.grain,
    total = rites[0]!.cost.grain + cost
  expect(opening(total - 1)).toBe(0)
  expect(opening(total)).toBe(ranks.scout.seconds * cfg.tick)
  expect(opening(cost, false)).toBeGreaterThan(0)
  expect(opening(cost, true, 2)).toBeGreaterThan(0)
  expect(opening(cost, true, 3, 0)).toBeGreaterThan(0)
  expect(opening(cost, true, 3, 1, 'crown')).toBeGreaterThan(0)
})
