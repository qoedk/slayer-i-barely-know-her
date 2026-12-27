import { expect, test } from 'vitest'
import { decode, snapshot } from '../src/match'
import { berths } from '../src/data/expansion'
import { campaignRules } from '../src/data/saga'
import { planCrowns } from '../src/sim/crowns'
import { ranks } from '../src/data/battle'
import { factions } from '../src/data/dynasty'
import { snatch } from '../src/data/modes'
import { settings as cfg, type Point } from '../src/data/harbour'
import { mapSlugs } from '../src/data/landscapes'
import { start, step, type State } from '../src/sim/harbour'
import { fighter, militaryCommand, scoutError } from '../src/sim/battle'
import { contenders, resolveCrowns, crownView, carrying, orderCrown, type Owner } from '../src/sim/crowns'
import { standard } from '../src/sim/realm'
import { cell, water, sq, centre, length } from '../src/sim/terrain'
import { route } from '../src/sim/paths'
import { placement } from '../src/sim/settlement'
const game = (mode = 0, seed = 73) => start({ ...standard, mode, seed, temper: 2, battle: 'crown' })
function crown(s: State, owner: Owner) {
  return s.contest!.crowns.find((c) => c.owner === owner)!
}
function scout(s: State, owner: Owner = 'player') {
  return contenders(s).find((v) => v.owner === owner && v.u.kind === 'scout')!.u
}
const where = (p: Point) => ({ x: p.x, z: p.z })
function steal(s: State, owner: Owner = 'main', by: Owner = 'player') {
  const c = crown(s, owner),
    u = scout(s, by)
  u.position = where(c.stand)
  u.snatch = owner
  resolveCrowns(s)
  expect(c.state).toMatchObject({ status: 'carried', by, unit: u.id })
  return u
}
function reload(s: State) {
  const copy = decode(snapshot(s, 'trial')).state
  expect(copy.contest).toEqual(s.contest)
  return copy
}
test('visible order, ordinary riding range and disembarked victory exactly once', () => {
  let s = game()
  const u = scout(s)
  const c = crown(s, 'main')
  const cmd = { type: 'snatch' as const, id: u.id, owner: c.owner }
  s.chart[cell(c.stand)] = 0
  orderCrown(s, cmd)
  expect(u.snatch).toBeUndefined()
  s.chart[cell(c.stand)] = 255
  orderCrown(s, cmd)
  resolveCrowns(s)
  expect(c.state.status).toBe('home')
  expect(u.path.length).toBeGreaterThan(1)
  s = reload(s)
  const rider = scout(s)
  expect(rider.snatch).toBe('main')
  rider.position = where(c.stand)
  resolveCrowns(s)
  expect(carrying(s, rider.id)?.owner).toBe('main')
  militaryCommand(s, { type: 'explore', ids: [rider.id] })
  expect(rider.explore).toBe(false)
  const restored = reload(s)
  for (const copy of [s, restored]) {
    scout(copy).position = where(crown(copy, 'player').stand)
    step(copy)
    expect(copy.contest!.result).toEqual({ outcome: 'victory', reason: 'score', tick: copy.tick })
    const t = copy.tick
    step(copy)
    expect(copy.tick).toBe(t)
    expect(copy.war.events.filter((k) => k === 'victory')).toHaveLength(1)
  }
  expect(restored.contest).toEqual(s.contest)
  reload(restored)
})
test('the last movement or crown order in one tick wins even on a slow frame', () => {
  const s = game()
  const u = scout(s)
  const c = crown(s, 'main')
  s.chart[cell(c.stand)] = 255
  const steal = { type: 'snatch' as const, id: u.id, owner: c.owner }
  const march = { type: 'march' as const, ids: [u.id], target: where(c.stand) }
  step(s, [march, steal])
  expect(u.snatch).toBe('main')
  expect(u.path.length).toBeGreaterThan(0)
  s.chart[cell(c.stand)] = 255
  step(s, [steal, march])
  expect(u.snatch).toBeUndefined()
  s.chart[cell(c.stand)] = 255
  step(s, [steal, { type: 'halt', ids: [u.id] }])
  expect(u.snatch).toBeUndefined()
  expect(u.path).toHaveLength(0)
})

test('competing theft, carrier loss, allied recovery priority and no immediate re-steal', () => {
  const s = game(2)
  const ally = s.realm.towns.findIndex((t) => t.ally)
  const other = s.realm.towns.findIndex((t) => !t.ally)
  const a = scout(s, 'player'),
    b = scout(s, ally)
  const c = crown(s, 'main')
  for (const u of [b, a]) {
    u.position = where(c.stand)
    u.snatch = c.owner
  }
  resolveCrowns(s)
  expect(c.state).toMatchObject({ status: 'carried', unit: Math.min(a.id, b.id) })
  const p = { x: 22, z: -10 }
  const victim = a.id < b.id ? a : b
  victim.position = p
  resolveCrowns(s)
  victim.hp = 0
  resolveCrowns(s)
  expect(c.state.status).toBe('dropped')
  reload(s)
  const rival = scout(s, other)
  const loose = (c.state as { at: Point }).at
  rival.position = where(loose)
  const challenger = a === victim ? b : a
  challenger.snatch = c.owner
  challenger.position = where(loose)
  resolveCrowns(s)
  expect(c.state.status).toBe('home')
  expect(challenger.snatch).toBeUndefined()
})
test('double theft needs recovery and a waiting rider scores that tick', () => {
  const s = game()
  const us = steal(s)
  const enemy = steal(s, 'player', 'main')
  us.position = where(crown(s, 'player').stand)
  resolveCrowns(s)
  expect(s.contest!.result).toBeUndefined()
  const home = crown(s, 'player')
  enemy.position = where(home.stand)
  resolveCrowns(s)
  enemy.hp = 0
  resolveCrowns(s)
  expect(home.state.status).toBe('home')
  expect(s.contest!.result?.outcome).toBe('victory')
})
test('two teams scoring different crowns simultaneously draw, two allied riders win together', () => {
  for (const draw of [true, false]) {
    const s = game(2)
    const ally = s.realm.towns.findIndex((t) => t.ally)
    const rival = s.realm.towns.findIndex((t) => !t.ally)
    const a = steal(s, rival)
    const b = steal(s, draw ? ally : 'main', draw ? 'main' : ally)
    a.position = where(crown(s, 'player').stand)
    b.position = where(crown(s, draw ? 'main' : ally).stand)
    resolveCrowns(s)
    expect(s.contest!.result?.outcome).toBe(draw ? 'draw' : 'victory')
    const events = s.contest!.notices.length
    resolveCrowns(s)
    expect(s.contest!.notices).toHaveLength(events)
  }
})
test('surviving hall trains a paid replacement, last base retires a crown and returns loot first', () => {
  const s = game(1)
  const us = steal(s)
  s.sites.push({ kind: 'hall', x: 30, z: -10, progress: 999, id: 77 })
  s.war.homeHP = 0
  resolveCrowns(s)
  expect(crown(s, 'player').state.status).toBe('home')
  expect(carrying(s, us.id)).toBeDefined()
  s.sites = []
  resolveCrowns(s)
  expect(crown(s, 'player').state.status).toBe('retired')
  expect(crown(s, 'main').state.status).toBe('home')
  expect(s.contest!.result).toBeUndefined()
  s.realm.towns[0]!.hp = 0
  resolveCrowns(s)
  expect(s.contest!.result).toMatchObject({ outcome: 'defeat', reason: 'elimination' })

  const v = game()
  v.war.army = []
  v.sites.push({ kind: 'hall', x: 30, z: -10, progress: 999, id: 77 })
  v.war.homeHP = 0
  v.stock.grain = 500
  militaryCommand(v, { type: 'scout' })
  militaryCommand(v, { type: 'scout' })
  expect(v.war.scoutHall).toBe(77)
  expect(v.stock.grain).toBe(500 - ranks.scout.cost.grain)
  for (let i = 0; i < ranks.scout.seconds * cfg.tick; i++) step(v)
  expect(sq(scout(v).position, v.sites[0]!)).toBeLessThan(30)
})
test('boarding, sinking, nested passenger cap and no score in air or at sea', () => {
  for (const air of [true, false]) {
    let s = game()
    const u = steal(s)
    s.war.army = []
    const home = crown(s, 'player').stand
    if (air) {
      const plane = fighter('airlift', s.war.next++, home)
      plane.passengers = [u]
      s.war.army.push(plane)
    } else s.realm.ships.push({ ...home, kind: 0, id: s.war.next++, hp: 80, crew: [], army: [u], path: [] })
    resolveCrowns(s)
    s = reload(s)
    expect(scoutError(s)).toBe('busy')
    expect(s.contest!.result).toBeUndefined()
    expect(carrying(s, u.id)?.owner).toBe('main')
    const ocean = Array.from({ length }, (_, i) => centre(i)).find(water)!
    const vessel = air ? s.war.army[0]!.position : s.realm.ships[0]!
    Object.assign(vessel, ocean)
    const refs = contenders(s)
    s.war.army = []
    s.realm.ships = []
    resolveCrowns(s, refs)
    const st = crown(s, 'main').state
    expect(st.status).toBe('dropped')
    if (st.status !== 'dropped') throw Error()
    expect(water(st.at)).toBe(false)
    expect(s.contest!.crowns.some((c) => route(c.stand, st.at, s.sites).length)).toBe(true)
    reload(s)
  }
})
test('last seen is frozen under fog through reload and updates only on ordinary sight', () => {
  const s = game()
  const thief = steal(s, 'player', 'main')
  const c = crown(s, 'player')
  s.chart.fill(0)
  const last = crownView(s, c)
  thief.position = where(crown(s, 'main').stand)
  thief.position.x += 10
  resolveCrowns(s)
  expect(crownView(s, c)).toEqual(last)
  expect(last.live).toBe(false)
  const copy = reload(s)
  expect(crownView(copy, crown(copy, 'player'))).toEqual(last)
  copy.chart[cell(thief.position)] = 255
  expect(crownView(copy, crown(copy, 'player'))).toEqual({ live: true, at: thief.position })
})
test('permanent stands across every map and format, and the mounted scout in every court', () => {
  for (const mode of [0, 1, 2])
    for (const [terrain] of mapSlugs.entries()) {
      const s = start({ ...standard, mode, seed: 981, terrain, battle: 'crown' })
      const crowns = s.contest!.crowns
      expect(crowns.length).toBe(mode + 2)
      for (const a of crowns) {
        expect(placement(s, a.stand, 'house')).toBeTruthy()
        for (const b of crowns)
          if (a !== b) {
            const path = route(a.stand, b.stand, s.sites)
            expect(sq(path.at(-1) ?? a.stand, b.stand)).toBeLessThanOrEqual(snatch.radius ** 2)
          }
      }
    }
  for (const faction of factions) {
    const s = start({ ...standard, faction, battle: 'crown' })
    expect(scout(s).hp).toBe(ranks.scout.hp)
    expect(scoutError(s)).toBe('busy')
  }
})

function advance(s: State, seconds: number) {
  for (let i = 0; i < cfg.tick * seconds; i++) step(s)
}
test('a crown carrier walks aboard a paid ship, sails, reloads and lands on the far shore', () => {
  let s = game(0, 0)
  s.sites.push({
    kind: 'harbour',
    id: 1,
    ...berths[0]!,
    progress: 999,
    fleet: { trips: [], build: 0, trade: false },
  })
  s.stock.timber = 200
  s.stock.ore = 100
  step(s, [{ type: 'realm', action: 'ship', index: 0, crew: [1] }])
  advance(s, campaignRules.shipSeconds[0]!)
  const v = s.realm.ships[0]!
  const rider = steal(s)
  rider.position = { x: 22, z: -3 }
  step(s, [{ type: 'realm', action: 'board', index: v.id, army: [rider.id] }])
  advance(s, 12)
  expect(v.army.map((a) => a.id)).toEqual([rider.id])
  expect(carrying(s, rider.id)?.owner).toBe('main')
  expect(scoutError(s)).toBe('busy')
  const beach = { x: 39, z: 2 }
  step(s, [{ type: 'realm', action: 'beach', index: v.id, p: beach }])
  s = reload(s)
  advance(s, 12)
  expect(s.realm.ships[0]!.army.length).toBe(0)
  expect(sq(scout(s).position, beach)).toBeLessThan(25)
  expect(carrying(s, rider.id)?.owner).toBe('main')
  expect(scoutError(s)).toBe('busy')
})
test('Snatchers can board and unload from an actual airlift, keep the same crown and cannot land at sea', () => {
  let s = game(0, 0)
  const rider = steal(s)
  const origin = { x: 19, z: -6 }
  rider.position = where(origin)
  const plane = fighter('airlift', s.war.next++, origin)
  const ids = [plane.id]
  s.war.army.push(plane)
  step(s, [{ type: 'embarkAir', ids: [...ids, rider.id] }])
  expect(plane.passengers?.[0]?.id).toBe(rider.id)
  expect(carrying(s, rider.id)?.owner).toBe('main')
  step(s, [{ type: 'march', ids, target: { x: 27, z: 11 } }])
  s = reload(s)
  advance(s, 5)
  step(s, [{ type: 'landAir', ids }])
  expect(s.war.army[0]!.passengers?.[0]?.id).toBe(rider.id)
  expect(scoutError(s)).toBe('busy')
  expect(crown(s, 'main').state).toMatchObject({ status: 'carried', last: { x: 27, z: 11 } })
  step(s, [{ type: 'march', ids, target: origin }])
  advance(s, 5)
  step(s, [{ type: 'landAir', ids }])
  expect(s.war.army[0]!.passengers).toBeUndefined()
  expect(scout(s).position).toEqual(origin)
  expect(carrying(s, rider.id)?.owner).toBe('main')
  reload(s)
})
test('primary, independent and allied courts replace their lost rider once through paid training', () => {
  for (const mode of [1, 2]) {
    const s = game(mode)
    const w = s.war,
      stock = w.town.stock
    w.guards = []
    stock.grain = 500
    for (const town of s.realm.towns) {
      town.army = []
      town.stock.grain = 500
    }
    step(s)
    expect(w.town.scoutReady).toBe(ranks.scout.seconds * cfg.tick)
    expect(stock.grain).toBe(500 - ranks.scout.cost.grain)
    advance(s, 1) // frontier economies place their first orders one second in
    for (const town of s.realm.towns) {
      expect(town.recruit).toBe('scout')
      expect(town.stock.grain).toBeLessThanOrEqual(500 - ranks.scout.cost.grain)
    }
    const copy = reload(s)
    advance(copy, ranks.scout.seconds * 2 + 1)
    for (const c of copy.contest!.crowns)
      expect(contenders(copy).filter((a) => a.u.kind === 'scout' && a.owner === c.owner)).toHaveLength(1)
  }
})
test('a home defender can intercept a moving carrier in the field without an active raid', () => {
  const s = game(0, 0)
  const thief = steal(s, 'player', 'main')
  thief.position = { x: 22, z: -10 }
  thief.hp = 1
  const defender = fighter('guard', s.war.next++, where(thief.position))
  s.war.army.push(defender)
  step(s)
  expect(defender.station).toBeDefined()
  expect(thief.hp).toBeLessThanOrEqual(0)
  expect(crown(s, 'player').state.status).toBe('home')
  expect(s.contest!.notices.map((n) => n.event)).toEqual(['stolen', 'drop', 'home'])
})
test('AI sees a theft, sends an intercept, then searches a scoring stand without tracking fogged units', () => {
  const s = game(0, 0)
  const thief = steal(s)
  const p = { x: 22, z: -10 }
  const escort = fighter('guard', s.war.next++, where(p))
  s.war.guards.push(escort)
  thief.position = { x: 26, z: -10 }
  resolveCrowns(s)
  planCrowns(s)
  const last = crown(s, 'main').seen.rival
  expect(last).toEqual(thief.position)
  expect(sq(escort.path.at(-1)!, last!)).toBeLessThan(snatch.radius ** 2)
  thief.position = { x: 75, z: -10 }
  resolveCrowns(s)
  planCrowns(s)
  const target = escort.path.at(-1)!
  expect(sq(target, crown(s, 'player').stand)).toBeLessThanOrEqual(snatch.radius ** 2)
  escort.position = { x: 7, z: -5 }
  planCrowns(s)
  expect(escort.path.at(-1)).toEqual(target)
  expect(crown(s, 'main').seen.rival).toEqual(last)
})

test('a searching rival finishes the trip to a public stand without claiming a hidden crown', () => {
  const s = game(1, 981)
  const rider = scout(s, 'main')
  s.tick = 220 * cfg.tick
  const destination = crown(s, 'player')
  const closer = crown(s, 0)
  rider.position = { x: closer.stand.x - 12, z: closer.stand.z + 24 }
  expect(crownView(s, destination, 'rival').live).toBe(false)
  rider.path = route(rider.position, destination.stand, s.sites)
  expect(rider.path.at(-1)).toEqual(destination.stand)
  planCrowns(s)
  expect(rider.path.at(-1)).toEqual(destination.stand)
  expect(rider.snatch).toBeUndefined()
  // An unavailable target frees the rider to scout elsewhere.
  destination.state = { status: 'retired' }
  planCrowns(s)
  expect(rider.path.at(-1)).toEqual(closer.stand)
})

test('the Sound free-for-all resolves instead of reversing both scout routes every second', () => {
  const s = start({ ...standard, seed: 981, mode: 1, temper: 2, terrain: 6, battle: 'crown' })
  let stolen = false
  for (let i = 0; i < cfg.tick * 240 && !s.contest!.result; i++) {
    step(s)
    stolen ||= s.contest!.notices.some((e) => e.event === 'stolen')
  }
  expect(s.contest!.result).toMatchObject({ outcome: 'defeat', reason: 'score' })
  expect(stolen).toBe(true)
})

test('Peaceful and a truce prevent new thefts without stranding a returning carrier', () => {
  for (const truce of [false, true]) {
    const s = game()
    s.tick = 120 * cfg.tick
    if (truce) s.realm.truce = 180 * cfg.tick
    else s.war.difficulty = 0
    const u = scout(s, 'main')
    u.position = where(crown(s, 'player').stand)
    u.snatch = 'player'
    planCrowns(s)
    resolveCrowns(s)
    expect(crown(s, 'player').state.status).toBe('home')
    const home = crown(s, 'main').stand
    expect(sq(u.path.at(-1)!, home)).toBeLessThanOrEqual(snatch.radius ** 2)
  }
})

test('a fresh free-for-all rider tries another crown after seeing a guarded stand, including after reload', () => {
  let s = start({
    ...standard,
    seed: 2027,
    mode: 1,
    temper: 2,
    terrain: 5,
    faction: 3,
    rival: 2,
    battle: 'crown',
  })
  s.tick = 220 * cfg.tick
  const rider = scout(s, 'main')
  const target = crown(s, 'player').stand
  const other = crown(s, 0)
  const home = where(crown(s, 'main').stand)
  const guards = Array.from({ length: 3 }, () => fighter('guard', s.war.next++, target))
  s.war.army.push(...guards)
  rider.position = home
  planCrowns(s)
  expect(rider.path.at(-1)).toEqual(target)
  rider.position = { x: target.x + 5, z: target.z }
  rider.path = [where(target)]
  planCrowns(s)
  // Seeing guards does not interrupt the committed trip.
  expect(rider.snatch).toBe('player')
  expect(rider.path.at(-1)).toEqual(target)
  const spawn = () => {
    const w = s.war
    w.guards = w.guards.filter((g) => g.kind !== 'scout')
    const replacement = fighter('scout', w.next++, home)
    w.guards.push(replacement)
    return replacement
  }
  spawn()
  s = reload(s)
  s.tick += cfg.tick * 8
  planCrowns(s)
  const fresh = scout(s, 'main')
  expect(fresh.path.at(-1)).toEqual(other.stand)
  expect(fresh.snatch).toBeUndefined()
  // An old defensive sighting is not a permanent ban.
  s.tick += cfg.tick * snatch.search
  const retry = spawn()
  planCrowns(s)
  expect(retry.path.at(-1)).toEqual(target)
})

test('the remembered defence requires visible guards and never prevents the only available trip', () => {
  const s = game(1, 981)
  s.tick = 220 * cfg.tick
  const rider = scout(s, 'main')
  const target = crown(s, 'player').stand
  const own = crown(s, 'main')
  const guard = () => fighter('guard', s.war.next++, target)
  const soldiers = Array.from({ length: snatch.escort + 1 }, guard)
  s.war.army.push(...soldiers)
  rider.path = [where(target)]
  planCrowns(s)
  expect(own.guarded).toBeUndefined()
  rider.position = { x: target.x + 5, z: target.z }
  const last = soldiers.at(-1)!
  last.hidden = true
  planCrowns(s)
  expect(own.guarded).toBeUndefined()
  last.hidden = false
  planCrowns(s)
  expect(own.guarded).toEqual({ owner: 'player', tick: s.tick })
  crown(s, 0).state = { status: 'retired' }
  rider.position = where(own.stand)
  rider.path = []
  rider.snatch = undefined
  planCrowns(s)
  expect(rider.path.at(-1)).toEqual(target)
  for (const entry of [
    { owner: 'main', tick: s.tick },
    { owner: 'player', tick: s.tick + 1 },
    { owner: 500, tick: s.tick },
    { owner: 'player', tick: -1 },
  ] as const) {
    own.guarded = entry
    expect(() => decode(snapshot(s, 'invalid report'))).toThrow()
  }
})
