import { afterEach, expect, test } from 'vitest'
import { battle, warlord } from '../src/data/battle'
import { factions } from '../src/data/dynasty'
import { campaign, rules } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { campaignRules } from '../src/data/saga'
import { meadow } from '../src/data/settlement'
import { raidHint, text } from '../src/i18n/court'
import { courtFor } from '../src/i18n/registry'
import { skirmishText } from '../src/i18n/skirmish'
import { decode, snapshot } from '../src/match'
import { battleTick, fighter } from '../src/sim/battle'
import { start, step, type State } from '../src/sim/harbour'
import { invasion, pressingHall, review, send } from '../src/sim/operations'
import { standard } from '../src/sim/realm'
import { durability } from '../src/sim/settlement'

const hz = settings.tick
const frontier = campaignRules.frontier
const hold = campaign.hold * hz

// Generating a seeded harbour also moves the shared map landmarks.
afterEach(() => {
  start()
})

function attack(s: State) {
  const w = s.war
  s.position = { x: meadow.drop.x - 16, z: meadow.drop.z }
  w.guards = Array.from({ length: 14 }, (_, i) => {
    const u = fighter(i < 2 ? 'catapult' : 'archer', w.next++, meadow.drop)
    u.raid = true
    return u
  })
}

test('each Hall warning names its own troop order after switching courts', () => {
  try {
    for (const faction of factions) {
      skirmishText({ ...standard, faction, rival: faction === 19 ? 14 : 19 })
      const order = courtFor(faction).copy.textDefend
      expect(text.defend).toBe(order)
      expect(raidHint(true)).toContain('“' + order + '”')
      expect(raidHint(false)).not.toContain(order)
    }
  } finally {
    skirmishText(standard)
  }
})

test('every home court shares the tier budget across siege and ranged hits, even across a reload', () => {
  expect(rules.hallDamagePerSecond).toEqual([48, 40, 32])
  for (const faction of factions) {
    for (const [i, cap] of rules.hallDamagePerSecond.entries()) {
      const s = start({
        ...standard,
        faction,
        rival: faction === 19 ? 14 : 19,
        temper: 2,
        seed: 2027,
        terrain: 4,
      })
      s.tick = 11
      s.hallLevel = i + 1
      attack(s)
      step(s)
      expect(s.war.homeHP).toBe(rules.homeHP - cap)
      const next = decode(snapshot(s, 'Defence')).state
      expect(next.war.homeHit).toBe(s.tick - 1)
      for (const g of next.war.guards) g.cool = 0
      step(next)
      expect(next.war.homeHP).toBe(rules.homeHP - cap)
      expect(next.war.homeHit).toBe(s.tick - 1)
      next.tick = hz
      for (const g of next.war.guards) g.cool = 0
      step(next)
      expect(next.war.homeHP).toBe(rules.homeHP - 2 * cap)
    }
  }
  expect(durability({ kind: 'hall', id: 1, x: 0, z: 0, progress: 999 })).toBe(960)
})

test('old saves keep damage already spent and the fraction held at each type of door', () => {
  const s = start({ ...standard, mode: 2, temper: 2 })
  s.tick = 42
  s.war.waveCount = 4
  s.war.homeHP = 1001
  s.war.hallDamage = 47
  s.war.occupation = 6 * hz
  s.war.occupier = 'player'
  s.war.town.hall = Math.ceil(battle.hallHP / 2)
  const capital = s.realm.towns[0]!
  capital.occupation = 2.5 * hz
  capital.occupier = 'rival'
  capital.hp = frontier.hallHP / 2
  s.realm.towns.push({ ...structuredClone(capital), outpost: true })
  const raw = JSON.parse(snapshot(s, 'Old'))
  delete raw.capitalHold
  delete raw.homeLimit
  delete raw.state.war.largestRaid
  const next = decode(JSON.stringify(raw)).state
  expect(next.war).toMatchObject({
    occupation: hold / 2,
    occupier: 'player',
    homeHP: 1001,
    hallDamage: 24,
    largestRaid: 8,
  })
  expect(next.realm.towns[0]).toMatchObject({ occupation: hold / 2, occupier: 'rival' })
  expect(next.realm.towns.at(-1)?.occupation).toBe(2.5 * hz)
  const again = decode(snapshot(next, 'Current')).state
  expect(again.war.occupation).toBe(hold / 2)
  expect(again.war.hallDamage).toBe(24)
  expect(again.realm.towns[0]!.occupation).toBe(hold / 2)
  raw.state.war.occupation = 12 * hz - 1
  raw.state.war.hallDamage = 96
  const late = decode(JSON.stringify(raw)).state
  expect(late.war.occupation).toBeLessThan(hold)
  expect(late.war.hallDamage).toBe(48)
  expect(late.captured).toBe(false)
})

test('independent and allied capitals require twenty seconds, a founded outpost still needs five', () => {
  for (const role of ['independent', 'allied', 'outpost']) {
    const s = start({ ...standard, mode: role === 'independent' ? 1 : 2, temper: 2 })
    const i = s.realm.towns.findIndex((a) => a.ally === (role === 'allied'))
    const town = s.realm.towns[i]!
    town.outpost = role === 'outpost'
    town.buildings = 0
    town.army = []
    const g = fighter('guard', s.war.next++, town)
    if (town.ally) {
      s.war.guards = [g]
      send(s, [g], { kind: 'invasion', court: i, at: { x: town.x, z: town.z } })
    } else s.war.army = [g]
    s.tick = 1
    const ticks = (role === 'outpost' ? 5 : 20) * hz
    for (let k = 1; k < ticks; k++) battleTick(s, [])
    expect(town.hp).toBeGreaterThan(0)
    expect(town.occupation).toBe(ticks - 1)
    const saved = decode(snapshot(s, role)).state
    battleTick(saved, [])
    expect(saved.realm.towns[i]!.hp).toBe(0)
    expect(saved.war.events).not.toContain('victory')
    expect(saved.captured).toBe(false)
  }
})

test('a rebuilt annex clears occupation immediately and the old holder cannot inherit the clock', () => {
  const s = start({ ...standard, mode: 1 })
  const town = s.realm.towns[0]!
  const g = fighter('guard', s.war.next++, town)
  s.war.army = [g]
  s.tick = 1
  town.buildings = 1
  town.hp = 5
  town.occupation = hold - 1
  town.occupier = 'player'
  battleTick(s, [])
  expect(town).toMatchObject({ occupation: 0, hp: frontier.hallHP })
  expect(town.occupier).toBeUndefined()
  town.buildings = 0
  battleTick(s, [])
  expect(town.occupation).toBe(1)
})

test('Medium limits a new record by the last force launched, ignoring failed musters', () => {
  for (const [largest, expected] of [
    [0, 5],
    [5, 7],
    [9, 11],
    [11, 13],
  ] as const) {
    const s = start({ ...standard, temper: 2, battle: 'raids' })
    const w = s.war
    s.tick = 600 * hz + 1
    w.raidTimer = s.tick
    w.waveCount = 17
    w.largestRaid = largest
    w.guards = Array.from({ length: 22 }, () => fighter('guard', w.next++, battle.gate))
    battleTick(s, [])
    expect(w.wave?.size).toBe(expected)
    expect(w.largestRaid).toBe(largest)
    s.tick = w.wave!.launch
    if (!largest) w.guards = []
    battleTick(s, [])
    expect(w.largestRaid).toBe(largest ? expected : 0)
    expect(decode(snapshot(s, 'March')).state.war.largestRaid).toBe(w.largestRaid)
    if (largest) expect(w.guards.filter((g) => !g.raid).length).toBeGreaterThanOrEqual(warlord.keep)
  }
})

test('only a surviving party actually hitting the Hall gets a bounded finish', () => {
  const s = start({ ...standard, temper: 3, battle: 'strategic' })
  const g = fighter('archer', s.war.next++, meadow.drop)
  s.war.guards = [g]
  send(s, [g], invasion())
  s.tick = warlord.waveLife * hz
  expect(review(s, [g])).toBe(true)
  s.war.homeHit = s.tick
  expect(review(s, [g])).toBe(true)
  g.attack = s.tick
  g.aim = { ...meadow.drop }
  expect(review(s, [g])).toBe(false)
  g.aim = { ...meadow.centre }
  expect(pressingHall(s, [g], 0)).toBe(false)
  g.aim = { ...meadow.drop }
  s.tick += warlord.breachContact * hz + 1
  expect(review(s, [g])).toBe(true)
  s.tick = (warlord.waveLife + warlord.breachExtension) * hz
  g.attack = s.war.homeHit = s.tick
  expect(review(s, [g])).toBe(true)
})

test('all twenty rival courts double the injured volley and transfer the right tier only after a full hold', () => {
  for (const rival of factions) {
    for (const level of [1, 2, 3]) {
      const faction = rival === 14 ? 19 : 14
      const s = start({ ...standard, faction, rival, seed: 2027, terrain: 4, temper: 2 })
      const w = s.war
      s.tick = hz
      w.town.sites = []
      w.town.perimeter = []
      w.town.stock = { grain: 0, timber: 0, ore: 0 }
      w.town.level = level
      w.hilda.hp = 0
      w.hildaReturn = 60 * hz
      w.guards = []
      w.town.hall = Math.floor(battle.hallHP * rules.lastStand)
      w.occupation = hold / 2 + 1
      w.occupier = 'player'
      const g = fighter('guard', w.next++, battle.door)
      g.action = 'attack'
      g.hp = 1000
      w.army = [g]
      step(s)
      expect(
        w.shots.filter((v) => v.enemy && v.from.x === battle.keep.x && v.from.z === battle.keep.z),
      ).toHaveLength(2)
      expect(w.occupation).toBe(hold / 2 + 2)
      w.occupation = hold - 2
      step(s)
      expect(s.captured).toBe(false)
      expect(w.town.hall).toBeGreaterThan(0)
      const loaded = decode(snapshot(s, 'At the door')).state
      step(loaded)
      expect(loaded.captured).toBe(true)
      expect(loaded.northLevel).toBe(level)
      expect(loaded.war.town.hall).toBe(0)
      expect(loaded.realm.setup).toMatchObject({ faction, rival })
    }
  }
})

test('an independent flyer cannot finish an occupation after the last ground soldier leaves', () => {
  const s = start({ ...standard, mode: 1, temper: 2 })
  const w = s.war
  s.tick = 1
  w.town.sites = []
  w.town.perimeter = []
  w.occupation = hold - 1
  w.occupier = 'independent'
  const unit = fighter('airbow', w.next++, battle.door)
  s.realm.towns[0]!.army = [unit]
  send(s, [unit], { kind: 'invasion', court: 'main', at: { ...battle.door } })
  battleTick(s, [])
  expect(w.occupation).toBe(0)
  expect(w.town.hall).toBe(battle.hallHP)
  expect(w.occupier).toBeUndefined()
  expect(s.captured).toBe(false)
})
