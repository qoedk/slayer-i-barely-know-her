import {courtTick} from '../src/sim/court'
import { expect, test } from 'vitest'
import { landing, start, step } from '../src/sim/harbour'
import { settings } from '../src/data/harbour'
test('the queen can reach each pier and never crosses water', () => {
  const s = start()
  for (const [x, z, , d] of settings.deck) {
    const target = { x, z: z + d / 2 }
    step(s, [{ type: 'move', target }])
    for (let i = 0; i < 200; i++) {
      step(s)
      expect(landing(s.position).miss).toBeLessThan(1e-8)
    }
    expect(s.position).toEqual(landing(target).target)
  }
})
test('repeat ten minutes of interrupted orders and outfit changes', () => {
  function play() {
    const s = start()
    let fingerprint = 0
    for (let i = 0; i < 600 * settings.tick; i++) {
      step(
        s,
        i % 53 === 0
          ? [
              { type: 'move', target: { x: (i % 23) - 11, z: (i % 12) - 3 } },
              { type: 'age', age: 3 },
            ]
          : [],
      )
      if (landing(s.position).miss > 1e-7) throw Error('off route')
      fingerprint = Math.imul(fingerprint ^ Math.round(s.position.x * 1e5 + s.position.z * 1e3), 31)
    }
    expect(s.age).toBe(3)
    return { s, fingerprint }
  }
  expect(play()).toEqual(play())
})

test('the fish move from sea to skiff, then into a basket and finally to the stall', () => {
  const s = start()
  function through(seconds: number) {
    while (s.tick <= seconds * settings.tick) step(s)
  }
  through(4)
  expect(s.village).toMatchObject({ aboard: 1, inBasket: 0, fish: 0 })
  through(8.25)
  expect(s.village).toMatchObject({ aboard: 0, inBasket: 1, fish: 0 })
  through(12.6)
  expect(s.village).toMatchObject({ aboard: 0, inBasket: 0, fish: 1, bread: 0, timber: 0 })
  through(32.65)
  expect(s.village.fish).toBe(3)
})
test('only one bonus per trip, with the work continuing while the queen moves', () => {
  const s = start()
  for (let n = 0; n < 40 * settings.tick; n++)
    step(s, [{ type: 'assist' }, { type: 'move', target: { x: 6.8, z: 2.55 } }])
  expect(s.village.fish).toBe(5)
  expect(s.village.timber).toBe(0)
  expect(s.workers.map((w) => w.job.type)).toEqual(Array(6).fill('idle'))
  expect(s.position.x).toBeCloseTo(6.8)
})

import { beds, complete, placement } from '../src/sim/settlement'
import { clear, inside, route } from '../src/sim/paths'
import { economy, meadow, plans, resources, sources } from '../src/data/settlement'
function advance(s: ReturnType<typeof start>, seconds: number) {
  for (let i = 0; i < seconds * settings.tick; i++) step(s)
}
const plot = { x: 19, z: -5 }
test('a crew spends timber once, pauses, resumes and opens housing for a paid recruit', () => {
  const s = start()
  const plan = { type: 'place', kind: 'house', ids: [4, 5], target: plot } as const
  step(s, [{ type: 'train' }])
  expect(s.queue).toBe(0)
  step(s, [{ ...plan, ids: [4, 5] }])
  expect(s.stock.timber).toBe(economy.stock.timber - plans.house.cost.timber)
  expect(placement(s, plot)).toBe('blocked')
  advance(s, 4)
  step(s, [{ type: 'stop', ids: [4, 5] }])
  const site = s.sites[0]!,
    before = site.progress
  expect(before).toBeGreaterThan(0)
  advance(s, 5)
  expect(site.progress).toBe(before)
  step(s, [{ type: 'build', ids: [0, 1, 2, 3, 4, 5], site: site.id }])
  advance(s, 9)
  expect(complete(site)).toBe(true)
  expect(beds(s)).toBe(economy.housing + economy.beds)
  const grain = s.stock.grain
  step(s, [{ type: 'train' }, { type: 'train' }])
  expect(s.queue).toBe(1)
  expect(s.stock.grain).toBe(grain - economy.recruit)
  advance(s, economy.training)
  expect(s.workers.length).toBe(7)
})
test('overlap, water, insufficient stock and duplicate refunds cannot create free buildings', () => {
  const s = start()
  for (const p of [sources[0], { x: 0, z: 0 }, { x: NaN, z: 0 }]) {
    step(s, [{ type: 'place', kind: 'house', ids: [4], target: p }])
  }
  step(s, [{ type: 'place', kind: 'store', ids: [4], target: plot }])
  expect(s.sites).toHaveLength(0)
  step(s, [{ type: 'place', kind: 'farm', ids: [4], target: plot }])
  const cancel = { type: 'cancel', site: s.sites[0]!.id } as const
  step(s, [cancel, cancel])
  expect(s.stock).toEqual(economy.stock)
  expect(s.sites).toHaveLength(0)
  expect(s.workers[4]!.job.type).toBe('idle')
})
test('manual jobs replace old routes, reserve loads until delivery and keep cargo through new orders', () => {
  const s = start()
  step(s, [
    { type: 'gather', ids: [4], resource: 'ore' },
    { type: 'stop', ids: [0, 1] },
  ])
  advance(s, 8)
  const w = s.workers[4]!
  expect(w.cargo?.kind).toBe('ore')
  expect(s.stock.ore).toBe(0)
  step(s, [{ type: 'gather', ids: [4], resource: 'timber' }])
  expect(w.held?.ore).toBe(economy.load.ore)
  expect(w.destination?.z).toBeLessThan(-6)
  expect(s.stock.ore).toBe(0)
  advance(s, 25)
  expect(s.stock.ore).toBe(economy.load.ore)
  expect(s.stock.timber).toBeGreaterThan(economy.stock.timber)
  expect(s.village.timber + s.village.bread).toBe(0)
})
test(
  'replay a ten-minute building and gathering session, with every field route staying open',
  { timeout: 30000 },
  () => {
    function run() {
      const s = start()
      s.stock = { grain: 350, timber: 250, ore: 50 }
      for (const [i, kind] of (['store', 'farm', 'house'] as const).entries()) {
        step(s, [{ type: 'place', ids: [0, 1, 2, 3, 4, 5], kind, target: { x: 18.5 + i * 4, z: -5 } }])
        advance(s, 12)
      }
      expect(s.sites).toHaveLength(2)
      expect(s.sites.every(complete)).toBe(true)
      const startStock = { ...s.stock }
      step(
        s,
        resources.map((resource, i) => ({ type: 'gather', resource, ids: [i, i + 3] })),
      )
      for (let i = 0; i < 600 * settings.tick; i++) {
        if (i % 495 === 0) step(s, [{ type: 'move', target: i % 2 ? meadow.gate : { x: 26, z: -12 } }])
        step(s)
        for (const u of [s, ...s.workers]) {
          if (inside(u.position) && !clear(u.position, s.sites)) throw Error('walked through building')
        }
      }
      for (const k of resources) expect(s.stock[k]).toBeGreaterThan(startStock[k] + 100)
      return s
    }
    expect(run()).toEqual(run())
  },
)

import { caches, posts, region, starts } from '../src/data/realm'
import { cell, journey, passable, sq } from '../src/sim/terrain'
test('the Salt Road connects every cache and rival fort to the harbour', () => {
  for (const p of [...caches, ...posts]) {
    const path = journey(region.gate, p)
    expect(sq(path.at(-1)!, p)).toBeLessThan(region.rally ** 2)
    expect(path.every((q) => passable(cell(q)))).toBe(true)
  }
})
test('unescorted scouts reveal the road and keep their loot after being driven back', () => {
  const s = start()
  const n = s.chart.filter(Boolean).length
  step(s, [{ type: 'move', target: posts[0] }])
  advance(s, 60)
  expect(s.position).toEqual(region.gate)
  expect(s.chart.filter(Boolean).length).toBeGreaterThan(n)
  expect(s.chart[cell(posts[0])]).toBe(100)
  expect(s.taken[0]).toBe(true)
  expect(s.forts[0]?.banner).toBe(false)
  expect(s.notices.some((n) => n.type === 'retreat')).toBe(true)
  step(s, [{ type: 'move', target: caches[0] }])
  advance(s, 10)
  expect(s.notices.filter((n) => n.type === 'cache')).toHaveLength(1)
})
test('Yrsa and an escort can claim all four posts and keep sight of the coast', () => {
  const s = start()
  for (const p of posts) {
    const target = { x: p.x, z: p.z + region.guard }
    step(s, [
      { type: 'move', target, escort: [4, 5] },
      { type: 'go', ids: [4, 5], target },
    ])
    advance(s, 65)
    const group = [s.position, s.workers[4]!.position, s.workers[5]!.position]
    expect(new Set(group.map(cell)).size).toBe(3)
  }
  expect(s.forts.every((f) => f.banner)).toBe(true)
  expect(posts.every((p) => s.chart[cell(p)] === 255)).toBe(true)
})
test('the first expedition stays together throughout the patrol cycle', () => {
  for (let second = 0; second < 21; second++) {
    const s = start()
    advance(s, second)
    const target = { x: posts[0].x, z: posts[0].z + region.guard }
    step(s, [
      { type: 'move', target, escort: [4, 5] },
      { type: 'go', target, ids: [4, 5] },
    ])
    advance(s, 36)
    expect(s.forts[0]?.banner, 'departing after ' + second + 's').toBe(true)
  }
})

import { battle, plots, ranks, inVillage, warlord } from '../src/data/battle'
import { trainError } from '../src/sim/battle'

function withBarracks() {
  const s = start()
  step(s, [{ type: 'place', ids: [4, 5], kind: 'barracks', target: plot }])
  expect(s.stock.timber).toBe(economy.stock.timber - plans.barracks.cost.timber)
  expect(trainError(s, 1, 'guard')).toBe('incomplete')
  advance(s, 12)
  expect(beds(s)).toBe(economy.housing + economy.barracksBeds)
  return s
}

test('Barracks take payment once, reserve places, and refund the last order', () => {
  const s = withBarracks()
  expect(trainError(s, 1, 'seer')).toBe('ore')
  const grain = s.stock.grain
  const order = { type: 'enlist', site: 1, kind: 'guard' } as const
  step(s, [order, order, order])
  expect(s.stock.grain).toBe(grain - 2 * ranks.guard.cost.grain)
  expect(population(s)).toBe(villagers(s) + 2)
  advance(s, 1)
  const beforeRefund = s.stock.grain
  step(s, [{ type: 'withdraw', site: 1 }])
  expect(s.stock.grain).toBe(beforeRefund + ranks.guard.cost.grain)
  expect(s.war.camp[0]!.time).toBeGreaterThan(settings.tick)
  expect(s.war.army).toHaveLength(0)
  advance(s, ranks.guard.seconds - 1)
  expect(s.war.army).toHaveLength(1)
  expect(population(s)).toBe(villagers(s) + 1)
  const p = s.war.army[0]!.position
  expect(clear(p, s.sites)).toBe(true)
  s.stock.grain = 500
  step(
    s,
    Array.from({ length: 10 }, () => order),
  )
  expect(trainError(s, 1, 'guard')).toBe('busy')
  advance(s, ranks.guard.seconds)
  step(s, [order])
  advance(s, ranks.guard.seconds)
  expect(trainError(s, 1, 'guard')).toBe('limit')
  expect(population(s)).toBe(beds(s))
})

test('one Barracks can fill all remaining housing up to 200 shared population', () => {
  const s = withBarracks()
  s.stock.grain = 5000
  for (let i = 0; i < 40; i++)
    s.sites.push({ id: 10 + i, kind: 'house', x: 20 + i, z: -5, progress: 9999 })
  expect(beds(s)).toBe(200)
  expect(villagers(s)).toBe(6)
  for (let i = 0; i < 193; i++) s.war.army.push(fighter('guard', s.war.next++, battle.homeRally))
  expect(trainError(s, 1, 'guard')).toBeUndefined()
  step(s, [{ type: 'enlist', site: 1, kind: 'guard' }])
  expect(population(s)).toBe(200)
  expect(trainError(s, 1, 'guard')).toBe('limit')
  expect(recruitError(s)).toBe('limit')
  step(s, [{ type: 'withdraw', site: 1 }])
  expect(population(s)).toBe(199)
  expect(recruitError(s)).toBeUndefined()
})
test('Hilda needs deliveries, builds all five plots and leaves Ravenfjord alone', () => {
  const s = start()
  const stock = s.war.town.stock
  stock.timber = 0
  advance(s, 3)
  expect(s.war.town.sites).toHaveLength(0)
  expect(s.war.guards).toHaveLength(0)
  advance(s, 300)
  expect(s.war.town.sites.map((v) => v.kind)).toEqual(plots.map((v) => v.kind))
  expect(s.war.town.sites.every(complete)).toBe(true)
  expect(s.war.guards).toHaveLength(battle.guardLimit)
  expect(s.war.guards.every((u) => inVillage(u.position))).toBe(true)
  expect(s.war.contact).toBe(false)
  expect(s.war.yrsa.hp).toBe(ranks.queen.hp)
})

function raiseArmy(n: number) {
  const s = withBarracks()
  step(s, [
    { type: 'gather', ids: [4, 5], resource: 'grain' },
    { type: 'gather', ids: [3], resource: 'ore' },
  ])
  advance(s, 70)
  step(
    s,
    Array.from({ length: n }, (_, i) => ({
      type: 'enlist' as const,
      site: 1,
      kind: i % 3 === 2 ? ('seer' as const) : ('guard' as const),
    })),
  )
  advance(s, 125)
  expect(s.war.army.length).toBe(n)
  expect(s.war.guards.length).toBe(battle.guardLimit)
  return s
}
test('orders for individual units, hold and recall leave the rest of the army and Yrsa alone', () => {
  const s = raiseArmy(2)
  const [lead, other] = s.war.army
  const home = { ...other!.position }
  const ids = [lead!.id]
  step(s, [{ type: 'march', ids, target: { x: 39, z: -6 } }])
  advance(s, 5)
  step(s, [{ type: 'halt', ids }])
  const p = { ...lead!.position }
  expect(p.x).toBeGreaterThan(region.gate.x)
  advance(s, 1)
  expect(lead!.position).toEqual(p)
  step(s, [{ type: 'recall', ids }])
  advance(s, 10)
  expect(lead!.position).toEqual(battle.homeRally)
  expect(other!.position).toEqual(home)
  expect(s.position).toEqual(settings.spawn)
})
test('a small raid can be lost and its places are released', () => {
  const s = raiseArmy(4)
  step(s, [{ type: 'assault', ids: s.war.army.map((u) => u.id) }])
  advance(s, 105)
  expect(s.war.losses).toBe(4)
  expect(s.war.events).toContain('routed')
  expect(s.war.town.hall).toBeGreaterThan(0)
  expect(population(s)).toBe(villagers(s))
  expect(s.war.guards.every((u) => inVillage(u.position))).toBe(true)
})
test('a mixed force can take Frostholm, end recruitment and march home', () => {
  const s = raiseArmy(8)
  const ids = s.war.army.map((u) => u.id)
  step(s, [{ type: 'assault', ids }])
  advance(s, 110)
  expect(s.war.town.hall).toBe(0)
  expect(s.war.events).toContain('contact')
  expect(s.war.events).toContain('fallen')
  expect(s.war.events).toContain('victory')
  expect(s.war.losses).toBeGreaterThan(0)
  expect(s.war.army.length).toBeGreaterThan(0)
  const stock = { ...s.war.town.stock }
  step(s, [{ type: 'recall', ids }])
  advance(s, battle.queenReturn + 10)
  expect(s.war.army.every((u) => inside(u.position))).toBe(true)
  expect(s.war.guards).toHaveLength(0)
  expect(s.war.hilda.hp).toBe(0)
  expect(s.war.town.stock).toEqual(stock)
  expect(s.war.events.filter((k) => k === 'victory')).toHaveLength(1)
})

test('Yrsa joins combat in the courtyard, falls back home and recovers', { timeout: 30000 }, () => {
  const s = start()
  advance(s, 135)
  step(s, [{ type: 'move', target: battle.clash }])
  advance(s, 75)
  expect(s.war.yrsa.attack).toBeGreaterThan(0)
  expect(s.war.events).toContain('queenFalls')
  expect(s.war.yrsaReturn).toBeGreaterThan(0)
  expect(s.position).toEqual(settings.spawn)
  expect(s.path).toHaveLength(0)
  advance(s, battle.queenReturn)
  expect(s.war.yrsa.hp).toBe(0)
  expect(s.war.crown).toBeDefined()
  s.war.guards = []
  s.workers[4]!.position = { ...s.war.crown! }
  advance(s, battle.queenReturn + 1)
  expect(s.war.yrsa.hp).toBe(ranks.queen.hp)
  expect(s.war.guards.every((u) => inVillage(u.position))).toBe(true)
})

test('recalling an assault mid-battle disengages the survivors and ends pursuit', () => {
  const s = raiseArmy(8)
  const ids = s.war.army.map((u) => u.id)
  step(s, [{ type: 'assault', ids, focus: battle.queenId }])
  for (let n = 0; n < 75 * settings.tick && !s.war.contact; n++) step(s)
  expect(s.war.contact).toBe(true)
  expect(s.war.army.some((u) => u.target && sq(u.target, battle.throne) === 0)).toBe(true)
  step(s, [{ type: 'recall', ids }])
  advance(s, 90)
  expect(s.war.army.length).toBeGreaterThan(0)
  expect(s.war.army.every((u) => inside(u.position) && !u.target)).toBe(true)
  expect(s.war.guards.every((u) => inVillage(u.position) && !u.target)).toBe(true)
  expect(s.war.town.hall).toBe(battle.hallHP)
})

test('builders finish a house, exhaust the grove, then keep mining', () => {
  const s = start(),
    ids = [4, 5]
  step(s, [{ type: 'place', ids, kind: 'house', target: plot }])
  advance(s, 3)
  const before = s.sites[0]!.progress
  step(s, [
    { type: 'gather', ids, resource: 'timber', append: true },
    { type: 'gather', ids, resource: 'ore', append: true },
  ])
  expect(s.workers[4]!.pending).toHaveLength(2)
  expect(s.workers[5]!.job.type).toBe('build')
  expect(s.sites[0]!.progress).toBeGreaterThan(before)
  advance(s, 6)
  expect(complete(s.sites[0]!)).toBe(true)
  for (const id of ids) expect(s.workers[id]!.job).toMatchObject({ type: 'gather', resource: 'timber' })
  advance(s, 60)
  const grove = s.nodes.find((n) => n.kind === 'timber')!
  expect(grove.amount).toBeGreaterThan(0)
  expect(grove.amount).toBeLessThan(2500 - 2 * economy.load.timber)
  expect(s.stock.ore).toBe(0)
  const removed = grove.amount - 5
  grove.amount = 5
  advance(s, 60)
  expect(grove.amount).toBe(0)
  expect(s.stock.timber - s.village.timber * economy.supply.timber).toBe(
    economy.stock.timber - plans.house.cost.timber + 2500 - removed,
  )
  expect(s.stock.ore).toBeGreaterThan(2 * economy.load.ore)
  for (const id of ids) {
    expect(s.workers[id]!.job).toMatchObject({ type: 'gather', resource: 'ore' })
    expect(s.workers[id]!.pending).toHaveLength(0)
  }
})
test('queued foundations reserve once, skip cancelled work and override automatic farming', () => {
  const s = start(),
    ids = [4, 5]
  s.stock.timber = 120
  step(s, [
    { type: 'place', ids, kind: 'farm', target: plot },
    { type: 'place', ids, kind: 'house', target: { x: 24, z: -5 }, append: true },
    { type: 'gather', ids, resource: 'ore', append: true },
  ])
  expect(s.sites).toHaveLength(2)
  expect(s.stock.timber).toBe(120 - plans.house.cost.timber - plans.farm.cost.timber)
  expect(s.sites[1]!.progress).toBe(0)
  step(s, [{ type: 'cancel', site: 2 }])
  expect(s.stock.timber).toBe(120 - plans.farm.cost.timber)
  expect(s.workers[4]!.pending).toHaveLength(1)
  advance(s, 12)
  expect(s.workers[4]!.job).toMatchObject({ type: 'gather', resource: 'ore' })
  expect(s.workers[5]!.pending).toHaveLength(0)
})
test('movement advances to the next task and replacement or Stop clears only the selected queues', () => {
  const s = start(),
    ids = [4, 5]
  step(s, [
    { type: 'go', ids, target: { x: 24, z: -4 }, append: true },
    { type: 'gather', ids, resource: 'ore', append: true },
    { type: 'gather', ids, resource: 'grain', append: true },
    { type: 'gather', ids: [5], resource: 'timber' },
  ])
  expect(s.workers[5]!.pending).toHaveLength(0)
  expect(s.workers[4]!.pending).toHaveLength(2)
  advance(s, 6)
  expect(s.workers[4]!.job).toMatchObject({ type: 'gather', resource: 'ore' })
  step(s, [{ type: 'stop', ids: [4] }])
  advance(s, 10)
  expect(s.workers[4]!.pending).toHaveLength(0)
  expect(s.workers[4]!.job.type).toBe('idle')
  expect(s.workers[5]!.job).toMatchObject({ type: 'gather', resource: 'timber' })
})
test('Yrsa and troops can follow independent waypoints and queue a return after victory', () => {
  const s = raiseArmy(8),
    ids = s.war.army.map((u) => u.id)
  // This checks queued orders, not balance. Veterans settle the siege quickly.
  s.court.studied.push('guard', 'seer')
  s.court.armour = 3
  step(s, [
    { type: 'move', target: { x: 6.8, z: 2.7 } },
    { type: 'move', target: { x: -8, z: 2.4 }, append: true },
    { type: 'march', ids, target: { x: 37, z: -6 } },
    { type: 'assault', ids, append: true },
    { type: 'recall', ids, append: true },
  ])
  expect(s.waypoints).toHaveLength(1)
  expect(s.war.army[0]!.pending.map((j) => j.action)).toEqual(['attack', 'return'])
  advance(s, 5)
  expect(s.position.x).toBeGreaterThan(4)
  advance(s, 150)
  expect(s.position).toEqual({ x: -8, z: 2.4 })
  expect(s.war.town.hall).toBe(0)
  expect(s.war.army.length).toBeGreaterThan(0)
  expect(s.war.army.every((u) => inside(u.position) && !u.pending.length)).toBe(true)
})

import {
  east,
  north,
  berths,
  boat,
  studies,
  rites,
  rules,
  tech,
  gowns,
  prizes,
  spells,
} from '../src/data/expansion'
import { salvage, snapPlot } from '../src/sim/settlement'
import { refusal, type Decree } from '../src/sim/court'
import type { State } from '../src/sim/harbour'

const act = (s: State, decree: Decree) => step(s, [{ type: 'court', decree }])
function addRoom(s: State) {
  s.sites.push({ kind: 'library', id: 99, x: 43, z: -12, progress: 999 })
}
function rich() {
  const s = start()
  s.stock = { grain: 900, timber: 1500, ore: 990 }
  return s
}
test('construction and upgrades earn renown, preview ages grant no power, each outfit is charged once', () => {
  const s = rich()
  step(s, [{ type: 'age', age: 3 }])
  expect(s.court.era).toBe(0)
  expect(refusal(s, { action: 'cast', power: 'rally' })).toBe('age')
  expect(refusal(s, { action: 'outfit', gown: 'wine' })).toBe('points')
  expect(placement(s, plot, 'range')).toBe('age')
  step(s, [{ type: 'place', ids: [4, 5], kind: 'house', target: plot }])
  advance(s, 12)
  expect(refusal(s, { action: 'advance' })).toBe('missing')
  step(s, [{ type: 'place', ids: [4, 5], kind: 'yard', target: east[0]! }])
  advance(s, 22)
  const before = s.stock.ore
  act(s, { action: 'advance' })
  act(s, { action: 'advance' })
  expect(s.stock.ore).toBe(before - rites[0]!.cost.ore)
  expect(s.court.era).toBe(0)
  advance(s, rites[0]!.seconds)
  expect(s.court.era).toBe(1)
  expect(s.court.profile.renown).toBe(prizes.era + 2 * prizes.build)
  expect(placement(s, plot, 'workshop')).toBe('age')
  act(s, { action: 'outfit', gown: 'wine' })
  act(s, { action: 'outfit', gown: 'fjord' })
  act(s, { action: 'outfit', gown: 'wine' })
  expect(s.court.profile.gown).toBe('wine')
  expect(s.court.profile.renown).toBe(prizes.era + 2 * prizes.build - gowns.wine)
  addRoom(s)
  act(s, { action: 'improve', library: 99, kind: 'house', level: 2 })
  advance(s, 30)
  expect(beds(s)).toBe(economy.housing + economy.beds * 2 + 1)
  expect(refusal(s, { action: 'improve', library: 99, kind: 'house', level: 3 })).toBe('age')
})
test('new fields are connected to the road, improve loads and survive a change of work orders', () => {
  const s = rich()
  s.stock.ore=100
  s.stock.timber=100
  for (const p of east) {
    expect(placement(s, p, 'mine')).toBeUndefined()
    expect(snapPlot({ x: p.x + 0.45, z: p.z - 0.32 }, 'yard')).toEqual(p)
  }
  for (const p of north) expect(placement(s, p, 'yard')).toBe('conquer')
  const mine = east[0]!,
    yard = east[4]!
  step(s, [
    { type: 'place', kind: 'mine', ids: [4], target: mine },
    { type: 'place', kind: 'yard', ids: [5], target: yard },
  ])
  advance(s, 29)
  expect(s.sites.filter(complete)).toHaveLength(2)
  expect(s.workers[4]!.job).toMatchObject({ type: 'gather', target: { x: 20, z: -11 }, resource: 'ore' })
  expect(s.workers[5]!.job).toMatchObject({ type: 'gather', target: { x: 14, z: -9.5 }, resource: 'timber' })
  advance(s, 24)
  expect(s.stock.ore).toBeGreaterThanOrEqual(90 + 2 * economy.load.ore)
  step(s, [
    { type: 'gather', resource: 'grain', append: true, ids: [4] },
    { type: 'gather', resource: 'ore', farm: 1, append: true, ids: [5] },
    { type: 'demolish', site: 1 },
  ])
  advance(s, 34)
  expect(s.workers[4]!.job).toMatchObject({ type: 'gather', resource: 'ore' })
  expect(s.workers[5]!.job).toMatchObject({ type: 'gather', resource: 'timber' })
  for (const n of s.nodes) if (n.kind === 'timber') n.amount = 0
  advance(s, 34)
  expect(s.workers[4]!.pending[0]).toMatchObject({ type: 'gather', resource: 'grain' })
  expect(s.workers[5]!.job).toMatchObject({ type: 'gather', resource: 'ore' })
  expect(s.sites.map((v) => v.id)).toEqual([2])
})
test('demolition releases capacity and refunds only salvage and paid orders, once', () => {
  const s = withBarracks()
  const v = s.sites[0]!
  const before = { ...s.stock }
  step(s, [
    { type: 'enlist', site: 1, kind: 'guard' },
    { type: 'enlist', site: 1, kind: 'guard' },
  ])
  step(s, [
    { type: 'demolish', site: 1 },
    { type: 'demolish', site: 1 },
  ])
  expect(s.stock.timber).toBe(before.timber + salvage(v).timber)
  expect(s.stock.grain).toBe(before.grain)
  expect(s.war.camp).toHaveLength(0)
  expect(beds(s)).toBe(economy.housing)
  expect(placement(s, plot, 'house')).toBeUndefined()
  advance(s, 14)
  expect(s.war.army).toHaveLength(0)
})
test('harbour builders finish on separate walkable tiles', () => {
  const s = rich()
  step(s, [{ type: 'place', kind: 'harbour', ids: [0, 1], target: berths[0]! }])
  advance(s, 20)
  expect(complete(s.sites[0]!)).toBe(true)
  const a = s.workers[0]!, b = s.workers[1]!
  expect([a.job.type, b.job.type]).toEqual(['idle', 'idle'])
  expect(Math.hypot(a.position.x - b.position.x, a.position.z - b.position.z)).toBeGreaterThanOrEqual(1.5)
})
test('fishing boats launch from the shore, fish their grounds, bring the catch home and stop at demolition', () => {
  const s = rich()
  expect(placement(s, plot, 'harbour')).toBe('berth')
  expect(placement(s, berths[0]!, 'mine')).toBe('outside')
  step(s, [{ type: 'place', kind: 'harbour', ids: [4, 5], target: berths[0]! }])
  advance(s, 15)
  const port = s.sites[0]!
  expect(complete(port)).toBe(true)
  act(s, { action: 'launch', site: 1 })
  expect(refusal(s, { action: 'launch', site: 1 })).toBe('full')
  advance(s, boat.seconds)
  const boats = () => s.realm.ships.filter((v) => v.kind === fisher)
  expect(boats()).toHaveLength(1)
  expect(boats()[0]!.port).toBe(port.id)
  expect(boats()[0]!.grounds).toBeDefined()
  const control = structuredClone(s)
  control.realm.ships = []
  advance(s, boat.haul + 6)
  advance(control, boat.haul + 6)
  expect(s.stock.grain - control.stock.grain).toBe(boat.cargo)
  expect(s.realm.ships.length).toBeGreaterThan(control.realm.ships.length)
  s.court.era = 2
  s.sites.push({ kind: 'library', id: 2, x: 19, z: -6, progress: 999 })
  act(s, { action: 'research', study: 'boat', library: 2 })
  advance(s, 30)
  act(s, { action: 'improve', library: 2, kind: 'harbour', level: 2 })
  advance(s, 30)
  act(s, { action: 'launch', site: 1 })
  act(s, { action: 'trade', site: 1 })
  s.stock.timber=100
  const timber = s.stock.timber
  advance(s, boat.seconds + boat.haul + 8)
  expect(boats()).toHaveLength(2)
  expect(s.stock.timber - timber).toBeGreaterThanOrEqual(boat.improved)
  step(s, [{ type: 'demolish', site: 1 }])
  expect(s.sites.map(v => v.kind)).toEqual(['library'])
  // With no harbour left, the boats keep their catch instead of delivering it.
  const ashore = structuredClone(s)
  ashore.realm.ships = []
  advance(s, boat.haul + 8)
  advance(ashore, boat.haul + 8)
  expect(s.stock).toEqual(ashore.stock)
})
test('a fishing boat can gather driftwood directly and switch back to tilapia', () => {
  const s = start()
  const fleet = { trips: [], build: 0, trade: false }
  const port = { ...berths[0]!, id: 1, kind: 'harbour' as const, progress: 999, fleet }
  s.sites.push(port)
  const ship = launch(s, port, fisher)!
  const [fish, logs] = s.sites[0]!.fleet!.waters!
  expect(ship.grounds).toEqual(fish)
  expect(logs).toBeDefined()
  direct(s, { type: 'realm', action: 'sail', index: ship.id, p: logs! })
  expect(ship.driftwood).toBe(true)
  // A full trip can cross the thirty-second income counter reset.
  const before = { ...s.stock }
  advance(s, boat.haul + 10)
  expect(s.stock.timber - before.timber).toBe(boat.cargo)
  direct(s, { type: 'realm', action: 'sail', index: ship.id, p: fish! })
  expect(ship.driftwood).toBe(false)
  advance(s, boat.haul + 12)
  expect(s.stock.grain - before.grain).toBe(boat.cargo)
})

test('the three production buildings train distinct units, with faster upgrades, research and spells', () => {
  const s = rich()
  s.stock = { grain: 5000, timber: 5000, ore: 5000 }
  for (const rite of rites) {
    expect(refusal(s, { action: 'advance' })).toBe('missing')
    s.sites = rite.needs.map((kind, i) => ({
      ...east[i]!,
      kind,
      id: i + 1,
      progress: plans[kind].seconds * settings.tick,
    }))
    act(s, { action: 'advance' })
    advance(s, rite.seconds)
  }
  expect(s.court.era).toBe(3)
  s.sites = [{ kind: 'library', id: 10, x: 19, z: -6, progress: 999 }]
  s.sites.push({ kind: 'workshop', id: 11, x: 23, z: -6, progress: 999 })
  for (const study of studies) {
    const ore = s.stock.ore
    const order: Decree = study === 'ram' || study === 'catapult'
      ? { action: study, site: 11 }
      : { action: 'research', study, library: 10 }
    act(s, order)
    act(s, order)
    for (let i=0;i<30*settings.tick;i++) courtTick(s)
    expect(s.stock.ore).toBe(ore - tech.ore)
  }
  expect(s.court.studied).toEqual(studies)
  s.sites = []
  step(s, [
    { type: 'place', kind: 'range', target: east[1]!, ids: [3] },
    { type: 'place', kind: 'workshop', target: east[4]!, ids: [4] },
    { type: 'place', kind: 'barracks', target: east[7]!, ids: [5] },
  ])
  advance(s, 38)
  expect(trainError(s, 2, 'archer')).toBe('incomplete')
  addRoom(s)
  act(s, { action: 'improve', library: 99, kind: 'workshop', level: 2 })
  advance(s, 30)
  act(s, { action: 'improve', library: 99, kind: 'workshop', level: 3 })
  advance(s, 30)
  step(s, [
    { type: 'enlist', site: 1, kind: 'archer' },
    { type: 'enlist', site: 2, kind: 'catapult' },
    { type: 'enlist', site: 3, kind: 'berserker' },
  ])
  advance(s, 5)
  expect(s.war.army.map((u) => u.kind)).toEqual(['archer', 'catapult'])
  advance(s, 3)
  expect(s.war.army[2]!.kind).toBe('berserker')
  act(s, { action: 'cast', power: 'rally' })
  expect(refusal(s, { action: 'cast', power: 'rally' })).toBe('cool')
  step(s, [{ type: 'move', target: meadow.gate }])
  advance(s, 2)
  act(s, { action: 'cast', power: 'return' })
  expect(s.position).toEqual(settings.spawn)
  expect(s.path).toHaveLength(0)
  act(s, { action: 'cast', power: 'frost' })
  expect(s.court.active.frost).toBeGreaterThan(s.tick)
  advance(s, spells.rally.cooldown)
  expect(refusal(s, { action: 'cast', power: 'rally' })).toBeUndefined()
})
test('capturing Frostholm requires razing its buildings, workers train locally and can rebuild', () => {
  const s = raiseArmy(8)
  step(s, [{ type: 'assault', ids: s.war.army.map((u) => u.id) }])
  advance(s, 110)
  expect(s.captured).toBe(true)
  expect(s.war.town.sites).toHaveLength(0)
  expect(s.sites).toHaveLength(1)
  expect(s.war.razed).toBe(plots.length)
  expect(s.war.town.perimeter).toHaveLength(0)
  s.stock.timber += plans.yard.cost.timber
  const point = north[plots.length]!
  expect(placement(s, point, 'yard')).toBeUndefined()
  step(s, [{ type: 'train', north: true }])
  advance(s, 10)
  expect(inVillage(s.workers[6]!.position)).toBe(true)
  step(s, [{ type: 'place', kind: 'yard', target: point, ids: [6] }])
  advance(s, 20)
  expect(complete(s.sites.at(-1)!)).toBe(true)
  expect(s.workers[6]!.job).toMatchObject({ resource: 'timber', target: { x: battle.lane.grove, z: -44 } })
})
test('aggressive Hilda dispatches real defenders, can be recalled, and can win against an empty village', () => {
  const s = start()
  advance(s, 155)
  expect(s.war.homeHP).toBe(rules.homeHP)
  act(s, { action: 'raids', on: true })
  advance(s, campaign.waves[1]! + warlord.musterSeconds + 4)
  // A wave gathers outside the gate and then sets out together, bigger than the old pairs.
  expect(s.war.guards.filter((g) => g.raid).length).toBeGreaterThanOrEqual(warlord.waveBase[1]!)
  act(s, { action: 'raids', on: false })
  advance(s, 75)
  expect(s.war.guards.every((g) => !g.raid && inVillage(g.position))).toBe(true)
  // Raiders now answer anyone who shoots them, so keep the queen off their road.
  step(s, [{ type: 'move', target: { x: -8, z: 2.4 } }])
  act(s, { action: 'raids', on: true })
  advance(s, campaign.waves[1]! + 115)
  expect(s.war.homeHP).toBe(0)
  expect(s.war.events.filter((e) => e === 'defeat')).toHaveLength(1)
  const tick = s.tick
  advance(s, 5)
  expect(s.tick).toBe(tick)
})

import { snapshot, decode } from '../src/match'
import { harvest } from '../src/sim/resources'
import { campaign } from '../src/data/expansion'
test('a saved forest grows back on schedule while a spent mine stays empty', () => {
  const s = start()
  const wood = s.nodes.findIndex((v) => v.kind === 'timber'),
    ore = s.nodes.findIndex((v) => v.kind === 'ore')
  for (const i of [wood, ore]) harvest(s.nodes[i]!, 2500, s.tick)
  advance(s, 10)
  const loaded = decode(snapshot(s, 'Midwinter')).state
  expect(loaded.nodes[wood]!.amount).toBe(0)
  advance(loaded, campaign.regrow)
  expect(loaded.nodes[wood]!.amount).toBeGreaterThan(0)
  expect(loaded.nodes[ore]!.amount).toBe(0)
  expect(loaded.nodes[ore]!.recover).toBe(0)
})

test('a remote tower needs exploration and can be built beyond the original districts', () => {
  const s = rich()
  const target = { x: 137, z: -80 }
  expect(placement(s, target, 'tower')).toBe('unexplored')
  s.memory[cell(target)] = s.chart[cell(target)] = 100
  expect(placement(s, target, 'tower')).toBeUndefined()
  step(s, [{ type: 'place', kind: 'tower', target, ids: [4, 5] }])
  advance(s, 150)
  expect(s.sites[0]).toMatchObject({ ...target, kind: 'tower' })
  expect(complete(s.sites[0]!)).toBe(true)
})
test('upgraded hall and defence tower both shoot nearby raiders', () => {
  const s = rich()
  s.court.era = 1
  addRoom(s)
  act(s, { action: 'improve', library: 99, kind: 'hall', level: 2 })
  advance(s, 60)
  expect(s.hallLevel).toBe(2)
  step(s, [{ type: 'place', kind: 'tower', target: plot, ids: [4, 5] }])
  advance(s, 120)
  const guard = s.war.guards[0]!
  guard.position = { x: 11, z: -5 }
  guard.path = []
  s.tick += settings.tick - (s.tick % settings.tick)
  step(s)
  expect(s.war.shots.filter((v) => !v.enemy).map((v) => v.from)).toEqual([meadow.hall, plot])
})
test('Hilda takes an unattended post and loses the refuge when Yrsa reclaims it', () => {
  const s = rich()
  advance(s, 150)
  const fort = s.forts[0]!
  fort.banner = true
  act(s, { action: 'raids', on: true, difficulty: 1 })
  const guards=s.war.guards.slice(0,region.holders)
  expect(guards).toHaveLength(region.holders)
  for(const guard of guards.slice(1)){
    guard.position={...posts[0]}
    guard.mission=0
    guard.path=[]
  }
  advance(s,region.capture+1)
  expect(fort.rival).toBe(false)
  const guard=guards[0]!
  guard.position={...posts[0]}
  guard.mission=0
  guard.path=[]
  advance(s,region.capture+1)
  expect(fort.rival).toBe(true)
  expect(fort.banner).toBe(false)
  s.war.guards = []
  s.captured = true
  s.war.town.hall = 0
  s.verdict = 'escape'
  step(s)
  expect(s.war.refuge).toBe(0)
  for (const u of [s, s.workers[4]!, s.workers[5]!]) u.position = { ...posts[0] }
  advance(s, region.capture + 1)
  expect(fort.banner).toBe(true)
  expect(s.war.refuge).toBe(-1)
})

import { standard, direct, cargo, fisher } from '../src/sim/realm'
import { population, recruitError, villagers } from '../src/sim/settlement'
import { atlas } from '../src/sim/terrain'
test('independent hall and troop rally points survive reload, dispatch and clearing', () => {
  const s = withBarracks()
  s.stock.grain = 500
  const target = { x: 22, z: -3 }
  step(s, [
    { type: 'rally', site: 0, target: s.nodes[1]!, node: 1 },
    { type: 'rally', site: 1, target },
    { type: 'train' },
    { type: 'enlist', kind: 'guard', site: 1 },
  ])
  const a = decode(snapshot(s, 'Gather and defend')).state
  advance(a, 17)
  expect(a.workers[6]!.job).toMatchObject({ type: 'gather', resource: 'timber' })
  expect(a.war.army[0]!.position).toEqual(target)
  step(a, [{ type: 'rally', site: 1 }])
  expect(a.rallies[1]).toBeUndefined()
  expect(a.rallies[0]!.node).toBe(1)
})
test('repair crews travel, share a timber cost and resume queued work', () => {
  const s = withBarracks()
  s.stock.timber = 80
  s.sites[0]!.loss = 40
  step(s, [
    { type: 'mend', site: 1, ids: [4, 5] },
    { type: 'gather', resource: 'timber', ids: [4, 5], append: true },
  ])
  expect(s.sites[0]!.loss).toBe(40)
  advance(s, 8)
  expect(s.sites[0]!.loss).toBe(0)
  expect(s.workers[4]!.job.type).toBe('gather')
})
test('seeded skirmishes reproduce terrain, independent economies and teams', () => {
  const setup = { ...standard, mode: 2, seed: 981, temper: 2 }
  const a = start(setup),
    terrain = atlas.join()
  advance(a, 130)
  expect(a.realm.towns.map((t) => t.ally)).toEqual([false, true])
  expect(a.realm.towns.every((t) => t.buildings && t.army.length)).toBe(true)
  start()
  expect(atlas.join()).not.toBe(terrain)
  start(setup)
  expect(atlas.join()).toBe(terrain)
  start()
})
test('paid ferries reserve population and return workers to land', () => {
  const s = rich()
  step(s, [{ type: 'place', kind: 'harbour', target: berths[0]!, ids: [4, 5] }])
  advance(s, 20)
  direct(s, { type: 'realm', action: 'ship', index: 0, crew: [1] })
  expect(s.realm.ships.some((v) => v.kind === 0)).toBe(false)
  advance(s, campaignRules.shipSeconds[0]!)
  const v = s.realm.ships[0]!
  direct(s, { type: 'realm', action: 'load', index: v.id, crew: [4, 5] })
  expect(cargo(v)).toBe(2)
  expect(population(s)).toBe(6)
  direct(s, { type: 'realm', action: 'sail', index: v.id, p: { x: 39, z: 10 } })
  advance(s, 9)
  expect(v.x).toBe(39)
  direct(s, { type: 'realm', action: 'land', index: v.id, p: { x: 39, z: 2 } })
  expect(cargo(v)).toBe(0)
  expect(s.workers[4]!.aboard).toBeUndefined()
})

import { fighter } from '../src/sim/battle'
test('new ships rally at sea, embarked archers fire and sinking costs all passengers', () => {
  const s = rich()
  step(s, [{ type: 'place', kind: 'harbour', target: berths[0]!, ids: [4, 5] }])
  advance(s, 20)
  step(s, [{ type: 'rally', site: 1, target: { x: 45, z: 10 } }])
  direct(s, { type: 'realm', action: 'ship', index: 0, crew: [1] })
  expect(s.realm.ships.some((v) => v.kind === 0)).toBe(false)
  advance(s, campaignRules.shipSeconds[0]!)
  const v = s.realm.ships[0]!
  expect(v.path.at(-1)).toMatchObject({ x: 45, z: 10 })
  s.war.army.push(fighter('archer', s.war.next++, v))
  direct(s, { type: 'realm', action: 'load', index: v.id, crew: [4], army: [s.war.army[0]!.id] })
  advance(s, 10)
  expect(v.x).toBe(45)
  const foe = fighter('guard', s.war.next++, { x: 45, z: 8 })
  s.war.guards.push(foe)
  s.tick += settings.tick - (s.tick % settings.tick)
  step(s)
  expect(foe.hp).toBeLessThan(ranks.guard.hp)
  v.hp = 1
  foe.position = { x: v.x, z: v.z }
  foe.home = { ...foe.position }
  advance(s, 1)
  expect(s.realm.ships).toHaveLength(0)
  expect(population(s)).toBe(5)
  expect(s.war.losses).toBe(2)
})
test('Legend houses, divine patronage and a mythical recruit use shared housing', () => {
  const s = rich()
  step(s, [{ type: 'place', kind: 'house', ids: [4, 5], target: plot }])
  advance(s, 15)
  s.court.era = 3
  expect(beds(s)).toBe(26)
  s.realm.favour = 90
  s.realm.gold = 90
  direct(s, { type: 'realm', action: 'patron', index: 1 })
  direct(s, { type: 'realm', action: 'patron', index: 1 })
  direct(s, { type: 'realm', action: 'summon', index: 0 })
  expect(s.realm.patrons).toEqual([1])
  expect(population(s)).toBe(10)
  expect(s.war.army).toHaveLength(0)
  advance(s, campaignRules.summonSeconds)
  expect(s.war.army[0]?.myth).toBe(true)
  direct(s, { type: 'realm', action: 'storm', index: 0 })
  expect(s.court.active.frost).toBeGreaterThan(s.tick)
})

import { generate } from '../src/sim/terrain'
import { campaignRules } from '../src/data/saga'
import { hallUpgrades, upgrades } from '../src/data/expansion'
test('Frostholm moves with its roads and deposits while old maps keep the old court', () => {
  generate(0, [], 0, true)
  expect(battle.keep.x).toBe(57)
  const s = start()
  expect(battle.keep.x - region.home.x).toBeGreaterThan(140)
  expect(s.nodes[3]!.x).toBe(battle.lane.grove)
  const path = journey(region.gate, battle.gate)
  expect(path.at(-1)).toEqual(battle.gate)
  path[0]!.x = 999
  expect(journey(region.gate, battle.gate)[0]).toEqual(region.gate)
})
test('Great Hall charges its full price and refuses an underfunded upgrade', () => {
  const s = start()
  s.court.era = 1
  addRoom(s)
  s.stock = { ...hallUpgrades[0]! }
  s.stock.ore--
  expect(refusal(s, { action: 'improve', library: 99, kind: 'hall', level: 2 })).toBe('cost')
  s.stock.ore++
  act(s, { action: 'improve', library: 99, kind: 'hall', level: 2 })
  expect(s.stock).toEqual({ grain: 0, timber: 0, ore: 0 })
  expect(s.hallLevel).toBe(1)
  advance(s, 60)
  expect(s.hallLevel).toBe(2)
})
test('allied and rival villages have matched resources, shared vision and simultaneous damage', () => {
  const s = start({ ...standard, mode: 2, seed: 981, temper: 2 })
  const [enemy, friend] = s.realm.towns
  for (const t of s.realm.towns) {
    for (const kind of ['grain', 'timber', 'ore'])
      expect(s.nodes.some((n) => n.kind === kind && sq(n, t) === 64)).toBe(true)
  }
  s.realm.delivered.grain = 11
  s.tick = 30 * settings.tick
  const a = fighter('guard', s.war.next++, friend!),
    b = fighter('guard', s.war.next++, friend!)
  a.hp = b.hp = 1
  friend!.army.push(a)
  enemy!.army.push(b)
  step(s)
  expect(s.realm.income.grain).toBe(22)
  expect(s.chart[cell(friend!)]).toBe(255)
  expect(a.hp).toBe(0)
  expect(b.hp).toBe(0)
  start()
})
test('a garrison cannot bypass intact buildings and must hold the cleared hall continuously', () => {
  const s = start({ ...standard, mode: 2, seed: 981 })
  const town = s.realm.towns[0]!
  town.buildings = 1
  const a = fighter('guard', s.war.next++, town)
  s.war.army.push(a)
  const f = campaignRules.frontier
  advance(s, 2)
  expect(town.hp).toBe(f.hallHP)
  expect(town.occupation).toBe(0)
  town.buildings = 0
  advance(s, 2)
  expect(town.hp).toBeLessThan(f.hallHP)
  a.position = { ...region.home }
  step(s)
  expect(town.occupation).toBe(0)
  a.position = { x: town.x, z: town.z }
  advance(s, campaign.hold)
  expect(town.hp).toBe(0)
  expect(s.war.events).not.toContain('victory')
  start()
})

test('forge tiers gate permanent armour and mage halls train a distinct army type', () => {
  const s = rich()
  s.court.era = 2
  expect(refusal(s, { action: 'armour' })).toBe('missing')
  s.sites.push(
    { kind: 'forge', id: 10, x: 19, z: -6, progress: 999 },
    { kind: 'sanctum', id: 11, x: 25, z: -5, progress: 999 },
    { kind: 'house', id: 12, x: 15, z: -6, progress: 999 },
  )
  act(s, { action: 'armour' })
  advance(s, 30)
  expect(s.court.armour).toBe(1)
  expect(refusal(s, { action: 'armour' })).toBe('missing')
  addRoom(s)
  act(s, { action: 'improve', library: 99, kind: 'forge', level: 2 })
  advance(s, 30)
  act(s, { action: 'armour' })
  advance(s, 30)
  expect(s.court.armour).toBe(2)
  step(s, [{ type: 'enlist', kind: 'mage', site: 11 }])
  advance(s, ranks.mage.seconds)
  expect(s.war.army[0]?.kind).toBe('mage')
})
test('tower shots progress through three tiers and only the final tier ignites', () => {
  for (const level of [1, 2, 3]) {
    const s = rich()
    const t = { kind: 'tower' as const, id: 1, x: 19, z: -5, level, progress: 999 }
    s.sites.push(t)
    const enemy = fighter('guard', s.war.next++, { x: 24, z: -5 })
    s.war.guards.push(enemy)
    step(s)
    expect(s.war.shots[0]?.tier).toBe(level)
    expect(!!enemy.burning).toBe(level === 3)
    const hp = enemy.hp
    s.sites = []
    advance(s, 1)
    expect(enemy.hp).toBe(level === 3 ? hp - campaign.burnDamage : hp)
  }
})
test('a remote foundation blocks its centre and diagonal corner cuts', () => {
  const target = { x: 57, z: -18 }
  const p = journey(region.gate, target)
  const lot = p[Math.floor(p.length / 2)]!
  const route = journey(region.gate, lot, [lot])
  expect(route.length).toBeGreaterThan(0)
  expect(route.at(-1)).not.toEqual(lot)
  for (let i = 1; i < route.length; i++) {
    const a = route[i - 1]!,
      b = route[i]!
    for (let n = 0; n <= 100; n++) {
      const x = a.x + ((b.x - a.x) * n) / 100,
        z = a.z + ((b.z - a.z) * n) / 100
      expect(Math.abs(x - lot.x) >= 2 || Math.abs(z - lot.z) >= 2).toBe(true)
    }
  }
})

import { provoke, type Fighter } from '../src/sim/battle'
import { melee } from '../src/data/battle'
test('a struck guard calls its neighbours and chases the attacker beyond the courtyard', () => {
  const s = start()
  advance(s, 150)
  expect(s.war.guards.length).toBeGreaterThan(1)
  const archer = fighter('archer', s.war.next++, { x: 57, z: -24 })
  s.war.army.push(archer)
  const [first, second] = s.war.guards as [Fighter, Fighter]
  first.position = { x: 57, z: -31 }
  second.position = { x: 59, z: -32 }
  const index = new Map([...s.war.guards, archer].map((u) => [u.id, u]))
  provoke(s, index, first.id, archer, true)
  expect(first.foe).toBe(archer.id)
  expect(second.foe).toBe(archer.id)
  const hp = archer.hp
  advance(s, 4)
  expect(archer.hp).toBeLessThan(hp)
})
test('raiders cut down villagers in the open and the dead free their place', () => {
  const s = start()
  const victim = s.workers[4]!
  const raider = fighter('guard', s.war.next++, { x: victim.position.x + 0.8, z: victim.position.z })
  raider.raid = true
  s.war.guards.push(raider)
  const before = s.workers.filter((w) => w.aboard !== -1).length
  advance(s, 8)
  expect(victim.aboard).toBe(-1)
  expect(s.war.events).toContain('villager')
  expect(s.workers.filter((w) => w.aboard !== -1).length).toBeLessThan(before)
  expect(melee.villagerHP).toBeGreaterThan(0)
})
test('three villagers claim a post without the queen', () => {
  const s = start()
  const p = posts[0]!
  const target = { x: p.x, z: p.z + region.guard }
  step(s, [{ type: 'go', ids: [3, 4, 5], target }])
  advance(s, 65)
  expect(s.forts[0]!.banner).toBe(true)
  expect(Math.hypot(s.position.x - p.x, s.position.z - p.z)).toBeGreaterThan(region.rally)
})
test('the Great Hall saddles one scout rider at a time', () => {
  const s = start()
  s.stock.grain = 500
  s.sites.push({ id: 99, kind: 'house', x: 19, z: -5, progress: 9999 })
  step(s, [{ type: 'scout' }, { type: 'scout' }])
  expect(s.stock.grain).toBe(500 - ranks.scout.cost.grain)
  advance(s, ranks.scout.seconds + 1)
  const riders = s.war.army.filter((u) => u.kind === 'scout')
  expect(riders).toHaveLength(1)
  step(s, [{ type: 'scout' }])
  expect(s.war.scouting).toBe(0)
  riders[0]!.hp = 0
  step(s)
  step(s, [{ type: 'scout' }])
  expect(s.war.scouting).toBeGreaterThan(0)
})
test('a spent grove sends its cutter only to a nearby one', () => {
  const s = start()
  s.chart.fill(255)
  const home = s.nodes.find((n) => n.kind === 'timber')!
  const groves = s.nodes.filter((n) => n.kind === 'timber' && n !== home)
  const far = groves.reduce((a, b) =>
    (b.x - home.x) ** 2 + (b.z - home.z) ** 2 > (a.x - home.x) ** 2 + (a.z - home.z) ** 2 ? b : a,
  )
  // Only a grove across the map is left, so the cutter stops instead of crossing it.
  for (const n of groves) if (n !== far) n.amount = 0
  home.amount = 1
  step(s, [{ type: 'gather', ids: [4], resource: 'timber', node: s.nodes.indexOf(home) }])
  advance(s, 40)
  expect(home.amount).toBe(0)
  expect(far.amount).toBeGreaterThan(0)
  expect(s.workers[4]!.job.type).toBe('idle')
})
import { openLine } from '../src/sim/terrain'
test('a chase across Frostholm Hall goes round it, never through it', () => {
  const s = start()
  const k = battle.keep
  expect(openLine({ x: k.x, z: k.z + 4 }, { x: k.x, z: k.z - 5 }, 1)).toBe(false)
  expect(openLine({ x: k.x - 3, z: k.z + 6 }, { x: k.x + 3, z: k.z + 6 }, 1)).toBe(true)
  const hunter = fighter('guard', s.war.next++, { x: k.x, z: k.z + 4 })
  const prey = fighter('guard', s.war.next++, { x: k.x, z: k.z - 5 })
  s.war.army.push(hunter)
  s.war.guards.push(prey)
  hunter.foe = prey.id
  hunter.alert = 1e9
  let inside = 0
  for (let i = 0; i < 6 * settings.tick; i++) {
    step(s)
    if (Math.abs(hunter.position.x - k.x) < 2 && Math.abs(hunter.position.z - k.z) < 2) inside++
  }
  expect(inside).toBe(0)
  expect(hunter.attack).toBeGreaterThan(0)
})
import { recorder, insights } from '../src/telemetry'
test('the play log counts same-tick lethal strikes and separates dismantling', () => {
  const s = start({ ...standard, temper: 1 })
  const log = recorder(s)
  s.position = { x: -8, z: 2 }
  s.sites.push({ id: 77, kind: 'house', ...meadow.drop, progress: 9999, loss: campaign.hitPoints - 1 })
  for (let i = 0; i < 3; i++) {
    const raider = fighter('archer', s.war.next++, { ...meadow.drop })
    raider.raid = true
    s.war.guards.push(raider)
  }
  const troop = fighter('guard', s.war.next++, { x: 40, z: -6 })
  s.war.army.push(troop)
  step(s, [], log.trace)
  log.observe('')
  expect(log.log.damage?.[0]).toMatchObject({side:'ours', id:77, before:1, after:0})
  expect(log.log.damage?.[0]?.hits).toHaveLength(3)
  expect(log.log.events.find(e => e.type === 'razed')).toMatchObject({side:'ours',kind:'house',hits:3,damage:1})
  troop.hp = 0
  s.sites.push({ id: 78, kind: 'house', x:19,z:-5,progress:9999,loss:20 })
  step(s, [{type:'demolish',site:78}], log.trace)
  log.observe('')
  expect(log.log.events.some(e => e.type === 'dismantled' && e.id === 78)).toBe(true)
  expect(insights(log.log)).toMatchObject({ ourBuildingsRazed: 1, hitsToRazeOurs: 3, troopsLost: 1 })
})

test('free difficulty changes and outpost milestones survive between samples', () => {
  const s = start({...standard, rival:2})
  const log = recorder(s)
  step(s, [1,3,0].map(difficulty => ({type:'court',decree:{action:'raids',on:!!difficulty,difficulty}})),log.trace)
  log.observe('')
  expect(log.log.events.filter(e=>e.type==='difficulty').map(e=>[e.from,e.to])).toEqual([[0,1],[1,3],[3,0]])
  const town = start({...standard,mode:1}).realm.towns[0]!
  town.outpost = true
  s.realm.towns.push(town)
  log.observe('')
  town.buildings++
  log.observe('')
  town.buildings--
  log.observe('')
  town.hp = 0
  log.observe('')
  expect(log.log.events.filter(e=>e.type==='town').map(e=>e.action)).toEqual(['founded','built','razed','captured'])
  expect(log.log.events.find(e=>e.type==='town')).toMatchObject({faction:2,side:'rival',outpost:true,x:town.x,z:town.z})
})
test('troops standing on one spot in the field ease apart', () => {
  const s = start()
  const spot = { x: 41, z: -10 }
  const a = fighter('guard', s.war.next++, spot),
    b2 = fighter('guard', s.war.next++, spot)
  s.war.army.push(a, b2)
  advance(s, 1)
  expect(Math.hypot(a.position.x - b2.position.x, a.position.z - b2.position.z)).toBeGreaterThan(0.9)
})
test('attack-move troops engage an enemy in sight and bring their comrades', () => {
  const s = start()
  step(s, [{ type: 'realm', action: 'stance', index: 1 }])
  const near = fighter('guard', s.war.next++, { x: 41, z: -10 }),
    back = fighter('guard', s.war.next++, { x: 36, z: -10 }),
    enemy = fighter('guard', s.war.next++, { x: 46, z: -10 })
  s.war.army.push(near, back)
  s.war.guards.push(enemy)
  expect(s.realm.stance).toBe(1)
  step(s)
  expect(near.foe).toBe(enemy.id)
  expect(back.foe).toBe(enemy.id)
  advance(s, 4)
  expect(enemy.hp).toBeLessThan(ranks.guard.hp)
})
test('villagers struck by a raider fight back alongside their neighbours', () => {
  const s = start()
  const victim = s.workers[4]!,
    friend = s.workers[5]!
  friend.position = { x: victim.position.x + 1, z: victim.position.z }
  const raider = fighter('guard', s.war.next++, { x: victim.position.x + 0.8, z: victim.position.z + 0.5 })
  raider.raid = true
  s.war.guards.push(raider)
  advance(s, 2)
  expect(friend.foe ?? victim.foe).toBe(raider.id)
  advance(s, 3)
  expect(raider.hp).toBeLessThan(ranks.guard.hp)
})
test('troops trained to a rally flag fall in side by side instead of on one spot', () => {
  const s = withBarracks()
  s.stock.grain = 900
  s.sites.push(
    { id: 98, kind: 'house', x: 19, z: -5, progress: 9999 },
    { id: 97, kind: 'house', x: 23, z: -9, progress: 9999 },
  )
  const flag = { x: 22, z: -4 }
  step(s, [
    { type: 'rally', site: 1, target: flag },
    ...Array.from({ length: 5 }, () => ({ type: 'enlist' as const, kind: 'guard' as const, site: 1 })),
  ])
  advance(s, 60)
  const army = s.war.army
  expect(army).toHaveLength(5)
  for (const a of army)
    for (const b2 of army)
      if (a !== b2)
        expect(Math.hypot(a.position.x - b2.position.x, a.position.z - b2.position.z)).toBeGreaterThan(0.9)
  expect(army.every((u) => Math.hypot(u.position.x - flag.x, u.position.z - flag.z) < 5)).toBe(true)
})
test('an auto-scout rides on to unseen ground until told otherwise', () => {
  const s = start()
  s.stock.grain = 500
  s.sites.push({ id: 99, kind: 'house', x: 19, z: -5, progress: 9999 })
  step(s, [{ type: 'scout' }])
  advance(s, ranks.scout.seconds + 1)
  const rider = s.war.army.find((u) => u.kind === 'scout')!
  const seen = () => s.memory.reduce((n, v) => n + (v ? 1 : 0), 0)
  const before = seen()
  step(s, [{ type: 'explore', ids: [rider.id] }])
  expect(rider.explore).toBe(true)
  advance(s, 40)
  expect(seen()).toBeGreaterThan(before + 150)
  step(s, [{ type: 'halt', ids: [rider.id] }])
  expect(rider.explore).toBeUndefined()
})
import { centre, length as cells } from '../src/sim/terrain'
import { rules as realmRules } from '../src/data/expansion'
test('a second Great Hall far from home houses, trains and receives villagers', () => {
  const s = start()
  s.chart.fill(255)
  s.court.era = 2
  expect(placement(s, plot, 'hall')).toBe('age')
  s.court.era = 3
  s.stock = { grain: 900, timber: 900, ore: 900 }
  let spot: { x: number; z: number } | undefined
  for (let i = 0; i < cells && !spot; i++) {
    const p = centre(i)
    if (sq(p, meadow.hall) > 45 ** 2 && sq(p, meadow.hall) < 70 ** 2 && !placement(s, p, 'hall')) spot = p
  }
  expect(spot).toBeDefined()
  const before = beds(s)
  step(s, [{ type: 'place', kind: 'hall', target: spot!, ids: [3, 4, 5] }])
  const hall = s.sites.find((v) => v.kind === 'hall')!
  for (let i = 0; i < 200 && !complete(hall); i++) advance(s, 1)
  expect(complete(hall)).toBe(true)
  expect(beds(s)).toBe(before + realmRules.hallBeds)
  const crowded = Array.from({ length: cells }, (_, i) => centre(i)).filter(
    (p) => sq(p, hall) > 8 ** 2 && sq(p, hall) < 30 ** 2,
  )
  expect(crowded.some((p) => placement(s, p, 'hall') === 'crowded')).toBe(true)
  expect(crowded.some((p) => placement(s, p, 'hall') === undefined)).toBe(false)
  const count = s.workers.length
  step(s, [{ type: 'train', site: hall.id }])
  advance(s, economy.training + 1)
  const born = s.workers[count] ?? s.workers.find((w) => sq(w.position, hall) < 100)
  expect(born && sq(born.position, hall)).toBeLessThan(100)
  // A loaded villager beside the new hall delivers there instead of walking home.
  const porter = s.workers[3]!
  porter.position = landing({ x: hall.x, z: hall.z + 3 }, s.sites).target
  porter.cargo = { kind: 'timber', amount: 10 }
  const grove = s.nodes.filter((n) => n.kind === 'timber').sort((a, b) => sq(a, hall) - sq(b, hall))[0]!
  porter.job = { type: 'gather', resource: 'timber', target: { x: grove.x, z: grove.z } }
  porter.path = []
  const timber = s.stock.timber
  advance(s, 4)
  expect(s.stock.timber).toBeGreaterThanOrEqual(timber + 10)
})
test('troops walk aboard a transport, which lands them on a far beach; a warship shoots unaided', () => {
  const s = rich()
  step(s, [{ type: 'place', kind: 'harbour', target: berths[0]!, ids: [4, 5] }])
  advance(s, 20)
  const port = s.sites[0]!
  direct(s, { type: 'realm', action: 'ship', index: 0, crew: [port.id] })
  expect(s.realm.ships.some((v) => v.kind === 0)).toBe(false)
  advance(s, campaignRules.shipSeconds[0]!)
  const v = s.realm.ships[0]!
  const troops = [0, 1].map((i) => fighter('guard', s.war.next++, landing({ x: 22 + i, z: -3 }).target))
  s.war.army.push(...troops)
  direct(s, { type: 'realm', action: 'board', queen: true, index: v.id, army: troops.map((u) => u.id) })
  expect(troops.every((u) => u.board === v.id)).toBe(true)
  advance(s, 12)
  expect(v.army).toHaveLength(2)
  expect(s.aboard).toBe(v.id)
  expect(v.queen).toBe(true)
  expect(s.position).toEqual({ x: v.x, z: v.z })
  expect(s.war.army.some((u) => troops.includes(u))).toBe(false)
  const beach = { x: 39, z: 2 }
  direct(s, { type: 'realm', action: 'beach', index: v.id, p: beach })
  advance(s, 12)
  expect(v.army).toHaveLength(0)
  expect(s.aboard).toBeUndefined()
  expect(s.position).toEqual(landing(beach, s.sites).target)
  expect(
    troops.every(
      (u) => s.war.army.includes(u) && Math.hypot(u.position.x - beach.x, u.position.z - beach.z) < 5,
    ),
  ).toBe(true)
  direct(s, { type: 'realm', action: 'ship', index: 1, crew: [port.id] })
  expect(s.realm.ships.some((v) => v.kind === 1)).toBe(false)
  advance(s, campaignRules.shipSeconds[1]!)
  const longship = s.realm.ships.find((a) => a.kind === 1)!
  direct(s, { type: 'realm', action: 'sail', index: longship.id, p: { x: 45, z: 10 } })
  advance(s, 10)
  const foe = fighter('guard', s.war.next++, { x: 45, z: 7 })
  s.war.guards.push(foe)
  advance(s, 2)
  expect(foe.hp).toBeLessThan(ranks.guard.hp)
})
test('ships lift the fog along their course', () => {
  const s = rich()
  step(s, [{ type: 'place', kind: 'harbour', target: berths[0]!, ids: [4, 5] }])
  advance(s, 20)
  direct(s, { type: 'realm', action: 'ship', index: 2, crew: [s.sites[0]!.id] })
  expect(s.realm.ships.some((v) => v.kind === 2)).toBe(false)
  advance(s, campaignRules.shipSeconds[2]!)
  const v = s.realm.ships[0]!
  const far = { x: 61, z: 10 }
  expect(s.memory[cell(far)]).toBe(0)
  direct(s, { type: 'realm', action: 'sail', index: v.id, p: far })
  advance(s, 20)
  expect(Math.hypot(v.x - far.x, v.z - far.z)).toBeLessThan(2)
  expect(s.memory[cell(far)]).toBeGreaterThan(0)
  expect(s.memory[cell({ x: 61, z: -4 })]).toBeGreaterThan(0)
})
import { armyCap } from '../src/sim/battle'
test('a hard Hilda grows her economy and army, attacks in gathered waves and founds an outpost', () => {
  const s = start({ ...standard, temper: 3 })
  // Keep Ravenfjord out of the fight so only her plans are measured.
  s.war.homeHP = 1e9
  let peak = 0,
    biggest = 0
  for (let minute = 0; minute < 10; minute++) {
    advance(s, 60)
    peak = Math.max(peak, s.war.guards.length)
    if (s.war.wave?.launched) biggest = Math.max(biggest, s.war.wave.size)
  }
  expect(armyCap(s)).toBeGreaterThan(battle.guardLimit * 2)
  expect(peak).toBeGreaterThan(battle.guardLimit)
  expect(s.war.town.surveyed.length).toBeGreaterThan(0)
  expect(s.war.town.sites.filter((v) => v.kind === 'house').length).toBeGreaterThan(1)
  expect(s.war.town.level).toBeGreaterThan(1)
  expect(s.war.town.hands.length).toBeGreaterThan(3)
  expect(s.war.waveCount).toBeGreaterThan(0)
  expect(biggest).toBeGreaterThanOrEqual(warlord.waveBase[3]!)
  expect(s.realm.towns.some((t) => t.outpost)).toBe(true)
}, 60000)

test('Frostholm assaults can enter from the north, east and west without visiting the southern gate', () => {
  for (const [dx, dz] of [
    [0, -14],
    [20, 2],
    [-20, 2],
  ] as const) {
    const s = start()
    const u = fighter('guard', s.war.next++, { x: battle.keep.x + dx, z: battle.keep.z + dz })
    s.war.army.push(u)
    step(s, [{ type: 'assault', ids: [u.id], focus: battle.hallId }])
    expect(u.path.length).toBeGreaterThan(0)
    expect(u.path.every((p) => p.z < battle.gate.z)).toBe(true)
    for (let n = 0; n < settings.tick * 10 && !u.sieging; n++) step(s)
    expect(u.sieging).toBe(true)
    expect(u.position.z).toBeLessThan(battle.gate.z)
  }
})

test('idle villagers walk sideways before a column reaches them and keep their job', () => {
  const s = start(),
    a = s.workers[0]!,
    b = s.workers[1]!
  a.position = { x: 19, z: -6 }
  b.position = { x: 17, z: -6 }
  b.path = [{ x: 23, z: -6 }]
  b.job = { type: 'walk', target: b.path[0]! }
  step(s)
  expect(a.position.x).toBe(19)
  expect(Math.abs(a.position.z + 6)).toBeGreaterThan(0)
  expect(Math.abs(a.position.z + 6)).toBeLessThan(0.2)
  advance(s, 3)
  expect(a.job.type).toBe('idle')
  expect(Math.abs(a.position.z + 6)).toBeGreaterThan(0.8)
  expect(b.position.x).toBe(23)
})

import { workLine } from '../src/sim/realm'
import { guardMovement } from '../src/sim/barriers'
test('diagonal palisades join edge to edge, upgrade in place and accept Legend turrets', () => {
  const s = start(),
    p = { x: 19, z: -6 }
  const line = workLine(s, 'wall', p, { x: 25, z: -12 })
  expect(line.length).toBe(7)
  expect(line.every((v, i) => !i || sq(v, line[i - 1]!) === 4)).toBe(true)
  s.realm.stone = 500
  direct(s, { type: 'realm', action: 'build', index: 0, p, kind: 'wall', crew: [1] })
  const wall = s.realm.works[0]!,
    hp = wall.hp
  s.court.era = 2
  for (let i = 0; i < 2; i++) direct(s, { type: 'realm', action: 'fortify', index: 0 })
  expect(wall.hp).toBeGreaterThan(hp)
  direct(s, { type: 'realm', action: 'arrows', index: 0, p })
  expect(wall.arrows).toBeUndefined()
  s.court.era = 3
  direct(s, { type: 'realm', action: 'arrows', index: 0, p })
  expect(wall.arrows).toBe(true)
})
test('locked gates intercept old routes and auto gates admit allies but never enemies', () => {
  const s = start({ ...standard, mode: 2 }),
    p = { x: 19, z: -6 }
  const own = s.workers[0]!,
    ally = s.realm.towns.find((t) => t.ally)!.hands[0]!,
    enemy = s.war.hilda
  for (const kind of ['wall', 'gate'] as const)
    direct(s, { type: 'realm', action: 'build', index: 0, p, kind, crew: [1] })
  expect(s.realm.works).toHaveLength(1)
  for (const index of [0, 1, 2]) {
    direct(s, { type: 'realm', action: 'access', index, p })
    const units = [own, ally, enemy]
    for (const u of units) u.position = { x: 17, z: -6 }
    const enforce = guardMovement(s)!
    for (const u of units) u.position.x = 21
    enforce()
    expect(units.map((u) => u.position.x)).toEqual([index === 2 ? 17 : 21, index === 0 ? 21 : 17, 17])
  }
  own.position = { x: 17, z: -6 }
  step(s, [{ type: 'go', ids: [own.id], target: { x: 23, z: -6 } }])
  for (let i = 0; i < settings.tick * 5; i++) {
    step(s)
    expect(Math.max(Math.abs(own.position.x - 19), Math.abs(own.position.z + 6))).toBeGreaterThanOrEqual(1)
  }
  expect(own.position.x).toBe(23)
})

test('secondary courts pay up front and wait the full training time', () => {
  const s = start({ ...standard, mode: 2, temper: 1 })
  for (const t of s.realm.towns) {
    t.buildings = 1
    t.stock.grain = ranks.guard.cost.grain
  }
  advance(s, 1)
  step(s)
  for (const t of s.realm.towns) {
    expect(t.stock.grain).toBe(0)
    expect(t.army).toHaveLength(0)
    expect(t.recruit).toBe('guard')
  }
  advance(s, ranks.guard.seconds)
  for (const t of s.realm.towns) expect(t.army[0]?.kind).toBe('guard')
})
test('queued cavalry reserve beds but cannot be sent into battle early', () => {
  const s = withBarracks()
  s.court.era = 1
  s.stock.grain = 50
  direct(s, {type:'realm', action:'train', index:1})
  expect(s.war.army).toHaveLength(0)
  expect(population(s)).toBe(8)
  advance(s, campaignRules.musterSeconds)
  expect(s.war.army[0]?.role).toBe(2)
  expect(population(s)).toBe(8)
})

import { troopName } from '../src/i18n/battle'
import { flow } from '../src/sim/dynasty'
import { dynasty, house } from '../src/data/dynasty'

test('Egypt earns Aether at Hearth and fields named Chariots and one Royal Colossus', () => {
  const s = start({ ...standard, faction: 1 })
  s.stock = { grain: 900, timber: 1500, ore: 990 }
  step(s, [{ type: 'place', ids: [4, 5], kind: 'obelisk', target: plot }])
  advance(s, 25)
  expect(flow(s)).toBe(dynasty.monument)
  expect(s.realm.path.aether).toBeGreaterThan(dynasty.start)
  s.sites[0]!.kind = 'barracks'
  s.court.era = 1
  direct(s, { type: 'realm', action: 'train', index: 1 })
  advance(s, campaignRules.musterSeconds)
  expect(troopName(s.war.army[0]!)).toBe('Chariot')
  s.realm.gold = s.realm.favour = 100
  s.court.era = 2
  const summon = () => direct(s, { type: 'realm', action: 'summon', index: 0 })
  summon()
  expect(s.realm.recruits).toHaveLength(0)
  s.court.era = 3
  summon()
  summon()
  expect(s.realm.recruits).toHaveLength(1)
  advance(s, campaignRules.summonSeconds)
  expect(troopName(s.war.army[1]!)).toBe('Royal Colossus')
  summon()
  expect(s.realm.recruits).toHaveLength(0)
  s.war.army.pop()
  summon()
  expect(s.realm.recruits).toHaveLength(1)
})

test('terrain is independent of faction and the delta keeps both courts connected', () => {
  start({ ...standard, faction: 0, rival: 1, terrain: 1 })
  const delta = [...atlas]
  expect(journey(region.gate, battle.gate).length).toBeGreaterThan(1)
  for (const post of posts) expect(journey(region.gate, post).length).toBeGreaterThan(1)
  start({ ...standard, faction: 1, rival: 0, terrain: 1 })
  expect(atlas).toEqual(delta)
  start({ ...standard, faction: 1, rival: 0, terrain: 0 })
  expect(atlas).not.toEqual(delta)
  generate(0, [], 0, false, 1)
  expect(atlas).toEqual(delta)
})

test('the Sun Court funds its Obelisk, trains specialists and launches a raid', () => {
  const s = start({ ...standard, faction: 0, rival: 1, terrain: 1, temper: 1 })
  advance(s, 120)
  const town = s.war.town
  expect(town.sites.map((v) => v.kind).slice(0, 3)).toEqual(['house', 'barracks', 'obelisk'])
  expect(town.aether).toBeGreaterThan(dynasty.start)
  advance(s, 120)
  expect(s.war.waveCount).toBeGreaterThan(0)
  expect(s.war.guards.some((u) => u.kind === 'chariot' && u.role === 2)).toBe(true)
  expect(town.gold).toBeGreaterThan(0)
  // Let the rival finish its school without ending the match at an undefended hall.
  s.realm.truce = s.tick + 120 * settings.tick
  advance(s, 120)
  expect(s.war.guards.some((u) => u.kind === 'solar')).toBe(true)
  const saved = decode(snapshot(s, 'Delta')).state
  expect(saved.realm.setup).toMatchObject({ faction: 0, rival: 1, terrain: 1 })
  expect(saved.war.town.aether).toBe(town.aether)
}, 60000)

test('each Reading Room reserves three paid places and completes in sequence across saves', () => {
  const s = rich()
  expect(rites.map((r) => r.seconds)).toEqual([60, 90, 120])
  s.court.era = 2
  s.sites.push({ kind: 'library', id: 1, x: 19, z: -6, progress: 999 })
  const ore = s.stock.ore
  for (const study of ['worker', 'boat', 'queen', 'guard'] as const) act(s, { action: 'research', study, library: 1 })
  expect(s.stock.ore).toBe(ore - 3 * tech.ore)
  expect(s.court.projects).toHaveLength(3)
  expect(s.court.studied).toEqual([])
  const saved = decode(snapshot(s, 'Queue')).state
  for (const study of ['worker', 'boat', 'queen']) {
    while (saved.court.projects[0]!.left > 1) courtTick(saved)
    expect(saved.court.studied).not.toContain(study)
    courtTick(saved)
    expect(saved.court.studied.at(-1)).toBe(study)
    if (saved.court.projects.length) expect(saved.court.projects[0]!.left).toBe(30 * settings.tick)
  }
})
test('individual cancellations refund supplies and upgraded troops still take five seconds', () => {
  const s = rich()
  s.court.era = 2
  s.sites.push(
    { kind: 'barracks', id: 1, x: 19, z: -6, progress: 999, level: 3 },
    { kind: 'house', id: 2, x: 23, z: -6, progress: 999 },
  )
  const stock = { ...s.stock }
  step(s, [
    { type: 'enlist', site: 1, kind: 'guard' },
    { type: 'enlist', site: 1, kind: 'seer' },
    { type: 'scout' },
    { type: 'train' },
  ])
  const camp = s.war.camp[0]!
  step(s, [
    { type: 'withdraw', site: 1, index: 1 },
    { type: 'realm', action: 'cancelWorker', index: 0 },
    { type: 'realm', action: 'cancelScout', index: 0 },
  ])
  expect(camp.queue).toEqual(['guard'])
  expect(camp.time).toBe(2)
  step(s, [{ type: 'withdraw', site: 1, index: 0 }])
  expect(camp.time).toBe(0)
  expect(s.stock).toEqual(stock)
  step(s, [{ type: 'enlist', site: 1, kind: 'guard' }])
  for (let i = 1; i < 5 * settings.tick - 1; i++) step(s)
  expect(s.war.army).toHaveLength(0)
  step(s)
  expect(s.war.army).toHaveLength(1)
})
test('auto-scout returns to the home rally when the map is exhausted', () => {
  const s = start()
  const rider = fighter('scout', s.war.next++, { x: 39, z: -12 })
  s.war.army.push(rider)
  s.memory.fill(100)
  step(s, [{ type: 'explore', ids: [rider.id] }])
  expect(rider.explore).toBeUndefined()
  expect(rider.action).toBe('return')
  advance(s, 25)
  expect(
    Math.hypot(rider.position.x - battle.homeRally.x, rider.position.z - battle.homeRally.z),
  ).toBeLessThan(3)
})
test('play log separates affordability from building prerequisites and ceremony costs', () => {
  const s = rich(),
    log = recorder(s)
  step(s)
  log.observe('')
  s.sites = rites[0]!.needs.map((kind, i) => ({ ...east[i]!, id: i + 1, kind, progress: 999 }))
  const orders = [{ type: 'court', decree: { action: 'advance' } }] as const
  const before = log.balances()
  step(s, [...orders])
  log.observe('', [...orders], before)
  expect(log.log.events.find((e) => e.type === 'orderBalance')?.ore).toBe(-rites[0]!.cost.ore)
  expect(log.log.events.filter((e) => e.type.startsWith('age')).map((e) => e.type)).toEqual([
    'ageFunded',
    'ageReady',
    'ageStarted',
  ])
})

test('a tower hits the closest invader even from a second hostile settlement', () => {
  const s = start({ ...standard, mode: 2, seed: 981 })
  const town = s.realm.towns[1]!
  town.ally = false
  const p = { x: 19, z: -6 }
  s.sites.push({ ...p, id: 1, kind: 'tower', progress: 999 })
  const enemy = fighter('guard', s.war.next++, { x: 22, z: -6 })
  town.army.push(enemy)
  s.war.guards.push(fighter('guard', s.war.next++, { x: 26, z: -6 }))
  step(s)
  expect(s.war.shots.some((v) => !v.enemy && sq(v.from, p) === 0 && v.to.x === 22)).toBe(true)
  expect(enemy.hp).toBeLessThan(ranks.guard.hp)
})

test('ship and special recruitment cancellation returns the exact payment only once', () => {
  const s = rich()
  s.court.era = 2
  s.sites.push(
    { kind: 'barracks', id: 10, x: 19, z: -6, progress: 999 },
    { kind: 'house', id: 11, x: 23, z: -6, progress: 999 },
  )
  step(s, [{ type: 'place', kind: 'harbour', target: berths[0]!, ids: [4, 5] }])
  advance(s, 20)
  const port = s.sites.find((v) => v.kind === 'harbour')!
  const stock = { ...s.stock },
    gold = s.realm.gold
  direct(s, { type: 'realm', action: 'ship', index: 0, crew: [port.id] })
  direct(s, { type: 'realm', action: 'train', index: 1, crew: [10] })
  expect(port.fleet!.build).toBeGreaterThan(0)
  const index = s.realm.recruits[0]!.unit.id
  for (let i = 0; i < 2; i++) {
    direct(s, { type: 'realm', action: 'cancelShip', index: port.id })
    direct(s, { type: 'realm', action: 'cancelRecruit', index })
  }
  expect(s.stock).toEqual(stock)
  expect(s.realm.gold).toBe(gold)
  expect(port.fleet!.build).toBe(0)
  expect(s.realm.recruits).toHaveLength(0)
})
test('a sunken transport sends the queen into recovery without stranding her crown at sea', () => {
  const s = rich()
  s.realm.ships.push({ kind: 0, x: 17, z: 3, id: 7, path: [], army: [], crew: [], hp: 0, queen: true })
  s.aboard = 7
  step(s)
  expect(s.aboard).toBeUndefined()
  expect(s.war.yrsa.hp).toBe(0)
  expect(s.war.crown).toBeUndefined()
  expect(s.war.yrsaReturn).toBe(battle.queenReturn * settings.tick)
  expect(s.position).toEqual(settings.spawn)
})

test('a massed raid shares one damage limit per second and the last stand doubles hall fire', () => {
  for (const [i, limit] of rules.hallDamagePerSecond.entries()) {
    const s = start({ ...standard, temper: 1 })
    s.hallLevel = i + 1
    s.position = { x: -8, z: 2 }
    s.war.homeHP = rules.homeHP * rules.lastStand
    for (let j = 0; j < 12; j++) {
      const raider = fighter('archer', s.war.next++, { ...meadow.drop })
      raider.raid = true
      s.war.guards.push(raider)
    }
    const hp = s.war.homeHP
    step(s)
    expect(s.war.homeHP).toBe(hp - limit)
    expect(s.war.shots.filter((v) => sq(v.from, meadow.hall) === 0)).toHaveLength(2)
    for (const g of s.war.guards) g.cool = 0
    step(s)
    expect(s.war.homeHP).toBe(hp - limit)
    while (s.tick < settings.tick) step(s)
    for (const g of s.war.guards) g.cool = 0
    step(s)
    expect(s.war.homeHP).toBe(hp - 2 * limit)
  }
})

test('old saves keep the fraction of hall health and new saves keep this second’s damage', () => {
  const s = start()
  const legacy = JSON.parse(snapshot(s, 'Old hall'))
  delete legacy.homeMax
  delete legacy.state.war.hallDamage
  legacy.state.war.homeHP = rules.legacyHomeHP / 2
  const loaded = decode(JSON.stringify(legacy)).state
  expect(loaded.war.homeHP).toBe(rules.homeHP / 2)
  expect(loaded.war.hallDamage).toBe(0)
  loaded.war.hallDamage = 21
  expect(decode(snapshot(loaded, 'New hall')).state.war).toMatchObject({ homeHP: rules.homeHP / 2, hallDamage: 21 })
})

test('Hard skips idle time from era two but still completes the full training clock', () => {
  for (const [temper, era, ore, delay] of [[1, 3, 500, 16], [2, 3, 500, 14], [2, 3, 0, 16],
    [3, 1, 500, 16], [3, 3, 500, 0], [3, 2, 500, 0], [3, 3, 0, 0]] as const) {
    const s = start({ ...standard, temper })
    const t = s.war.town
    s.war.contact = true
    t.era = era
    t.stock = { grain: 800, timber: 800, ore }
    t.sites.push({ kind: 'barracks', id: 12, x: 45, z: -56, progress: 999 })
    s.war.recruit = 'guard'
    const before = s.war.guards.length
    t.training = ranks.guard.seconds * settings.tick - 2
    step(s)
    expect(s.war.guards).toHaveLength(before)
    step(s)
    expect(s.war.guards).toHaveLength(before + 1)
    expect(t.rest).toBe(delay * settings.tick)
  }
})

test('the rival hall fires back and needs a continuous occupation after its buildings fall', () => {
  const s = start()
  const w = s.war
  w.town.perimeter = []
  w.town.stock = { grain: 0, timber: 0, ore: 0 }
  w.hilda.hp = 0
  w.hildaReturn = 60 * settings.tick
  const guard = fighter('guard', w.next++, { ...battle.door })
  guard.action = 'attack'
  guard.hp = 1000
  w.army.push(guard)
  advance(s, 5)
  expect(guard.hp).toBeLessThan(1000)
  expect(s.captured).toBe(false)
  guard.action = 'hold'
  step(s)
  expect(w.occupation).toBe(0)
  expect(w.town.hall).toBe(battle.hallHP)
  guard.action = 'attack'
  for (let i = 1; i < campaign.hold * settings.tick; i++) step(s)
  expect(s.captured).toBe(false)
  step(s)
  expect(s.captured).toBe(true)
})

test('rival construction follows the keep when switching save layouts', () => {
  const egypt = house(1).ai
  for (const legacy of [false, true, false]) {
    generate(0, [], 0, legacy)
    expect(egypt.opening.find((p) => p.kind === 'obelisk')?.x).toBe(battle.keep.x + warlord.horizon.monument.dx)
    expect(egypt.expansion.find((p) => p.kind === 'sanctum')?.x).toBe(battle.keep.x + warlord.horizon.school.dx)
    expect(house(0).ai.expansion.find((p) => p.kind === 'tower')?.x).toBe(battle.keep.x)
  }
})

import { harbourFacing, mooring, offset, water } from '../src/sim/ports'
import { launch } from '../src/sim/realm'
import { nearest } from '../src/sim/terrain'

test('either court can start in any quadrant without losing its gate or harbour', () => {
  const quadrants = [new Set<string>(), new Set<string>()]
  for (const seed of [1, 2, 3, 9, 12]) {
    const s = start({ ...standard, seed })
    expect(s.realm.setup.starts).toBe(starts.version)
    expect(sq(meadow.hall, battle.keep)).toBeGreaterThanOrEqual(starts.hallGap ** 2)
    for (const [i, p] of [meadow.hall, battle.keep].entries())
      quadrants[i]!.add([p.x > (region.east + region.west) / 2, p.z > (region.north + region.south) / 2].join())
    expect(landing(s.position).miss).toBe(0)
    expect(inside(s.workers[0]!.position)).toBe(true)
    expect(journey(region.gate, battle.door).at(-1)).toEqual(nearest(battle.door))
    for (const p of berths) expect(mooring(p)).toBeDefined()
  }
  expect(quadrants.map(q => q.size)).toEqual([4, 4])
  const match = start({ ...standard, seed: 9, terrain: 2, mode: 2 })
  const { seed, mode, terrain, starts: version } = match.realm.setup
  const bridge = centre(atlas.indexOf('sea'))
  const tiles = atlas.slice()
  start()
  generate(seed, [bridge], mode, false, terrain, version)
  expect(settings.spawn).toEqual(match.position)
  expect(battle.throne).toEqual(match.war.hilda.position)
  tiles[cell(bridge)] = 'road'
  expect(atlas).toEqual(tiles)
  const old = start({ ...standard, seed: 1, starts: 1 })
  expect(old.position).toEqual({ x: 0, z: -69.6 })
  expect(old.war.hilda.position.z).toBe(-40)
  start()
}, 30000)

test('all four starting settlements move reproducibly and retain access to the map', () => {
  const seats = Array.from({ length: 4 }, () => new Set<string>())
  for (const terrain of [0, 1, 2]) {
    for (const seed of [1, 2, 3, 4, 5, 8]) {
      const setup = { ...standard, mode: 2, seed, terrain }
      const s = start(setup)
      const positions = [s.position, s.war.hilda.position, ...s.realm.towns]
      for (const [i, town] of s.realm.towns.entries())
        for (const other of [meadow.hall, battle.keep, ...s.realm.towns.slice(0,i)])
          expect(sq(town, other)).toBeGreaterThanOrEqual(starts.campGap ** 2)
      positions.forEach(({x,z}, i) => seats[i]!.add(x + ',' + z))
      expect(s.position).toEqual(settings.spawn)
      expect(s.war.hilda.position).toEqual(battle.throne)
      for (const p of [battle.door, ...s.realm.towns, ...posts, ...caches])
        expect(sq(p, nearest(p))).toBeLessThanOrEqual(16)
      for (const town of s.realm.towns)
        for (const kind of resources)
          expect(s.nodes.some(n => n.kind === kind && sq(n,town) === 64)).toBe(true)
      expect(placement(s, berths[0]!, 'harbour')).toBeUndefined()
      const layout = atlas.join()
      const saved = decode(snapshot(s, 'Shuffle')).state.realm.setup
      start()
      generate(saved.seed, [], saved.mode, false, saved.terrain, saved.starts)
      expect(atlas.join()).toBe(layout)
      expect(settings.spawn).toEqual(s.position)
    }
  }
  expect(seats.every(s => s.size > 1)).toBe(true)
  const classic = start({ ...standard, seed: 1, starts: 0 })
  expect(classic.position).toEqual({ x: 0, z: 2.4 })
  expect(classic.war.hilda.position.x).toBe(173)
  start()
}, 30000)

test('harbours face all four shores, persist their preview and land the catch', () => {
  for (const facing of [0, 1, 2, 3]) {
    const s = start({ ...standard, seed: 1 })
    s.chart.fill(255)
    s.stock.timber = 100
    s.stock.ore = 100
    const p = atlas.map((_,i) => centre(i)).find(q =>
      q.x > 40 && q.z > -100 && q.z < -10 &&
      !placement(s,q,'harbour') && harbourFacing(q,s.sites) === facing)!
    expect(p).toBeDefined()
    s.workers[4]!.position = offset(p,facing,0,-2)
    step(s,[{ type: 'place', ids: [4], kind: 'harbour', target: p }])
    const site = s.sites[0]!
    expect(site.facing).toBe(facing)
    advance(s, 15)
    expect(complete(site)).toBe(true)
    const loaded = decode(snapshot(s, 'Port')).state
    const port = loaded.sites[0]!
    expect(port.facing).toBe(facing)
    expect(mooring(port)).toEqual(offset(p,facing,0,4))
    const boat = launch(loaded,port,fisher)!
    expect(water(boat)).toBe(true)
    expect(water(boat.grounds!)).toBe(true)
    const grain = loaded.stock.grain
    advance(loaded, 50)
    expect(loaded.stock.grain - grain).toBeGreaterThan(0)
  }
  start()
}, 30000)

test('the seeded landscapes have distinct terrain and reproducible connected routes', () => {
  for (const seed of [0, 42, 981]) {
    const counts = []
    for (const terrain of [3, 4, 5, 6, 7, 8]) {
      const s = start({ ...standard, seed, terrain, mode: 2 })
      const tiles = atlas.join()
      counts.push({
        grass: atlas.filter(t => t === 'grass').length,
        forest: atlas.filter(t => t === 'forest').length,
        ridge: atlas.filter(t => t === 'ridge').length,
      })
      for (const p of [...caches, ...posts, battle.door, ...s.realm.towns]) {
        const path = journey(region.gate, p)
        expect(sq(path.at(-1)!, p)).toBeLessThanOrEqual(16)
      }
      for (const p of berths) expect(placement(s, p, 'harbour')).toBeUndefined()
      const saved = decode(snapshot(s, 'Terrain')).state.realm.setup
      start({ ...standard, seed, mode: 2 })
      expect(atlas.join()).not.toBe(tiles)
      start(saved)
      expect(atlas.join()).toBe(tiles)
    }
    const [downs, canopy, jade] = counts
    expect(downs!.grass).toBeGreaterThan(jade!.grass)
    expect(canopy!.forest).toBeGreaterThan(jade!.forest)
    expect(jade!.ridge).toBeGreaterThan(downs!.ridge)
  }
  start()
}, 30000)

test('Blossom Sound ferries can land workers at the Fan Cape cache', () => {
  for (const seed of [0, 42, 981]) {
    const s = start({ ...standard, seed, terrain: 6 })
    s.stock = { grain: 900, timber: 1500, ore: 990 }
    step(s, [{ type: 'place', kind: 'harbour', target: berths[0]!, ids: [4, 5] }])
    advance(s, 20)
    direct(s, { type: 'realm', action: 'ship', index: 0, crew: [1] })
    advance(s, campaignRules.shipSeconds[0]!)
    const v = s.realm.ships[0]!
    direct(s, { type: 'realm', action: 'load', index: v.id, crew: [4, 5] })
    expect(cargo(v)).toBe(2)
    const cape = caches[3]!
    direct(s, { type: 'realm', action: 'beach', index: v.id, p: cape })
    expect(v.path.length).toBeGreaterThan(0)
    advance(s, 60)
    expect(sq(v, cape)).toBeLessThan(100)
    expect(cargo(v)).toBe(0)
  }
  start()
})

test('general research needs a finished Reading Room and cannot bypass it through the Court', () => {
  const s = rich()
  s.court.era = 2
  const stock = { ...s.stock }
  s.sites.push(
    { kind: 'library', id: 1, x: 19, z: -6, progress: 0 },
    { kind: 'house', id: 2, x: 23, z: -6, progress: 999 },
  )
  for (const library of [1, 2, 3]) act(s, { action: 'research', study: 'worker', library })
  act(s, { action: 'research', study: 'worker' } as Decree)
  expect(s.stock).toEqual(stock)
  expect(s.court.projects).toHaveLength(0)
  s.sites[0]!.progress = 999
  act(s, { action: 'research', study: 'worker', library: 1 })
  const legacy = JSON.parse(snapshot(s, 'Court')) as { state: { court: { projects: { library?: number }[] } } }
  delete legacy.state.court.projects[0]!.library
  const saved = decode(JSON.stringify(legacy)).state
  expect(saved.stock).toEqual(stock)
  expect(saved.court.projects).toHaveLength(0)
})

test('a full Reading Room leaves another library free to upgrade all houses once', () => {
  const s = rich()
  s.court.era = 2
  for (const id of [1, 2, 3, 4, 5, 6])
    s.sites.push({ kind: id <= 2 ? 'library' : 'house', id, x: 10 + id * 4, z: -6, progress: 999 })
  for (const study of ['worker', 'boat', 'queen'] as const) act(s, { action: 'research', study, library: 1 })
  expect(refusal(s, { action: 'research', study: 'guard', library: 1 })).toBe('queueFull')
  expect(refusal(s, { action: 'research', study: 'queen', library: 2 })).toBe('queued')
  act(s, { action: 'research', study: 'guard', library: 2 })
  const order = { action: 'improve', library: 2, kind: 'house', level: 2 } as const
  expect(refusal(s, { ...order, library: 1 })).toBe('queueFull')
  expect(refusal(s, { action: 'upgrade', site: 3 })).toBe('missing')
  const before = s.stock.ore
  act(s, order)
  act(s, order)
  expect(s.stock.ore).toBe(before - upgrades[0]!.ore)
  expect(s.court.projects).toHaveLength(5)
  s.court.projects.find((q) => q.action === 'research' && q.study === 'guard')!.left = 1
  courtTick(s)
  for (let i = 0; i < 30 * settings.tick; i++) courtTick(s)
  expect(s.court.studied).toEqual(['guard', 'worker'])
  expect(s.sites.slice(2).map(v => v.level)).toEqual([2, 2, 2, 2])
  step(s, [{ type: 'demolish', site: 1 }])
  const ore = s.stock.ore
  courtTick(s)
  expect(s.stock.ore).toBe(ore + 2 * tech.ore)
  expect(s.court.projects).toHaveLength(0)
  expect(refusal(s, { action: 'research', study: 'queen', library: 2 })).toBeUndefined()
})

test('type upgrades survive losing the last site and apply to new foundations after reload', () => {
  const s = rich()
  s.court.era = 2
  const order = { action: 'improve', library: 99, kind: 'house', level: 2 } as const
  s.sites.push({ kind: 'house', id: 8, x: 33, z: -12, progress: 999 })
  expect(refusal(s, order)).toBe('missing')
  addRoom(s)
  act(s, order)
  step(s, [{ type: 'demolish', site: 8 }])
  s.court.projects[0]!.left = 1
  courtTick(s)
  const copy = decode(snapshot(s, 'Shared')).state
  step(copy, [{ type: 'place', kind: 'house', target: plot, ids: [4] }])
  expect(copy.sites.find((v) => v.kind === 'house')?.level).toBe(2)
  expect(copy.court.levels.house).toBe(2)
})

test('a Reading Room upgrades in order between its own studies', () => {
  const s = rich()
  s.court.era = 2
  s.sites.push({ kind: 'library', id: 1, x: 19, z: -6, progress: 999 })
  act(s, { action: 'research', study: 'worker', library: 1 })
  act(s, { action: 'improve', library: 1, kind: 'library', level: 2 })
  act(s, { action: 'research', study: 'queen', library: 1 })
  for (const job of s.court.projects) job.left = 1
  courtTick(s)
  expect(s.court.studied).toEqual(['worker'])
  expect(s.sites[0]!.level).toBeUndefined()
  courtTick(s)
  expect(s.sites[0]!.level).toBe(2)
  expect(s.court.studied).toEqual(['worker'])
  courtTick(s)
  expect(s.court.studied).toEqual(['worker', 'queen'])
})

test('barracks train while the library upgrades building types in order', () => {
  const s = rich()
  s.court.era = 2
  s.sites.push(
    { kind: 'barracks', id: 1, x: 19, z: -6, progress: 999 },
    { kind: 'house', id: 2, x: 23, z: -6, progress: 999 },
    { kind: 'hall', id: 3, x: 28, z: -6, progress: 999 },
  )
  addRoom(s)
  step(s, [
    { type: 'enlist', site: 1, kind: 'guard' },
    { type: 'court', decree: { action: 'improve', library: 99, kind: 'barracks', level: 2 } },
    { type: 'enlist', site: 1, kind: 'guard' },
    { type: 'court', decree: { action: 'improve', library: 99, kind: 'house', level: 2 } },
    { type: 'train' }, { type: 'train', site: 3 },
  ])
  const saved = decode(snapshot(s, 'Local')).state
  step(saved)
  const [camp, house] = saved.court.projects
  expect(camp!.left).toBe(camp!.total - 1)
  expect(house!.left).toBe(house!.total)
  expect(saved.production[0]!.training).toBe(2)
  expect(saved.production[3]!.training).toBe(2)
  expect(saved.production[1]!.order).toEqual(['troop', 'troop'])
  camp!.left = 1
  step(saved)
  expect(saved.sites[0]!.level).toBe(2)
  expect(saved.war.camp[0]!.time).toBeGreaterThan(0)
})

test('older saves keep paid training and upgrades at their original buildings', () => {
  const s = rich()
  s.court.era = 2
  s.sites.push({ kind: 'house', id: 1, x: 19, z: -6, progress: 999 })
  step(s, [{ type: 'train' }])
  s.court.projects.push({ action: 'upgrade', site: 1, paid: upgrades[0]!, total: 600, left: 600 })
  const legacy = JSON.parse(snapshot(s, 'Before')) as { state: { production?: unknown; training: number } }
  delete legacy.state.production
  legacy.state.training = 27
  const loaded = decode(JSON.stringify(legacy)).state
  step(loaded)
  expect(loaded.production[0]!.training).toBe(28)
  expect(loaded.court.projects[0]!.left).toBe(30 * settings.tick - 1)
  expect(loaded.stock).toEqual(s.stock)
})

test('age technologies share the local study queue and lock the other choice', () => {
  const s = rich()
  s.court.era = 2
  s.sites.push({ kind: 'library', id: 1, x: 19, z: -6, progress: 999 })
  act(s, { action: 'research', study: 'queen', library: 1 })
  act(s, { action: 'branch', index: 0, library: 1 })
  expect(refusal(s, { action: 'branch', index: 1, library: 1 })).toBe('queued')
  for (const job of s.court.projects) job.left = 1
  courtTick(s)
  expect(s.realm.path.tech).toEqual([])
  courtTick(s)
  expect(s.realm.path.tech).toEqual([0])
  expect(refusal(s, { action: 'branch', index: 1, library: 1 })).toBe('done')
})

test('workshop research queues between units without a library', () => {
  const s = rich()
  s.court.era = 2
  s.sites.push(
    { kind: 'workshop', id: 1, x: 19, z: -6, progress: 999 },
    { kind: 'house', id: 2, x: 24, z: -6, progress: 999 },
  )
  const ore = s.stock.ore
  step(s, [
    { type: 'enlist', site: 1, kind: 'ram' },
    { type: 'court', decree: { action: 'engines', site: 1 } },
    { type: 'enlist', site: 1, kind: 'ram' },
  ])
  expect(s.production[1]!.order).toEqual(['troop', 'engines', 'troop'])
  expect(s.stock.ore).toBe(ore - 2 * ranks.ram.cost.ore - dynasty.siegeCost)
  const job = s.court.projects[0]!
  job.left = 1
  step(s, [{ type: 'withdraw', site: 1, index: 0 }])
  expect(s.realm.path.siege).toBe(0)
  expect(s.war.camp[0]!.time).toBe(0)
  step(s)
  expect(s.realm.path.siege).toBe(1)
  expect(s.war.camp[0]!.time).toBeGreaterThan(0)
})

import { achieved } from '../src/sim/haus'
test('Haus graduates through real building, study, defence, sortie and settlement orders', () => {
  const s = start({ ...standard, tutorial: 1, faction: 0, rival: 0 })
  const ids = [1,2,3,4,5]
  function waitFor(done:()=>boolean) {
    for(let i=0;i<4800&&!done();i++) step(s)
    expect(done(),JSON.stringify([s.lesson,s.sites,s.stock,s.war.wave,s.war.army.length,s.war.guards.length])).toBe(true)
  }
  function next() {
    waitFor(()=>achieved(s))
    step(s,[{type:'lesson',action:'next'}])
  }
  function build(kind:'house'|'yard'|'library'|'barracks'|'tower'|'outpost',target:{x:number;z:number}){
    expect(placement(s,target,kind),kind).toBeUndefined()
    step(s,[{type:'place',kind,ids,target}])
    const site=s.sites.find(v=>v.kind===kind)!
    waitFor(()=>complete(site))
    return site.id
  }
  step(s,[{type:'gather',resource:'timber',ids:[0]}])
  next()
  build('house',plot)
  next()
  build('yard',{x:25,z:-11})
  next()
  step(s,[{type:'court',decree:{action:'advance'}}])
  next()
  const library=build('library',{x:25,z:-5})
  step(s,[{type:'court',decree:{action:'improve',library,kind:'house',level:2}}])
  next()
  step(s,[{type:'court',decree:{action:'research',library,study:'worker'}}])
  next()
  const site=build('barracks',east[1]!)
  next()
  for(let i=0;i<3;i++)step(s,[{type:'enlist',kind:'guard',site}])
  next()
  build('tower',east[0]!)
  next()
  expect(s.war.aggressive).toBe(false)
  step(s,[{type:'lesson',action:'invite'}])
  next()
  expect(s.war.aggressive).toBe(false)
  const squad=s.war.army.map(u=>u.id)
  step(s,[{type:'assault',ids:squad}])
  for(let i=0;i<60;i++)step(s)
  step(s,[{type:'recall',ids:squad}])
  next()
  build('outpost',east[3]!)
  next()
  expect(s.lesson).toMatchObject({index:12,skipped:0,defended:true})
  step(s,[{type:'lesson',action:'finish'}])
  expect(s.lesson).toBeUndefined()
},30000)

import {goal} from '../src/sim/haus'
function classroomRun(tutorial:2|3|4){
  const s=start({...standard,tutorial,faction:0,rival:0})
  const ids=s.workers.map(w=>w.id)
  const squad=()=>s.war.army.map(u=>u.id)
  function wait(done:()=>boolean){
    for(let i=0;i<5000&&!done();i++)step(s)
    expect(done(),JSON.stringify([goal(s),s.lesson,s.sites,s.war.army.map(u=>u.kind),s.war.town.hall,s.war.town.sites.length])).toBe(true)
  }
  function next(k:string){
    expect(goal(s)).toBe(k)
    wait(()=>achieved(s))
    step(s,[{type:'lesson',action:'next'}])
  }
  function build(kind:import('../src/data/settlement').Plan,target:{x:number;z:number}){
    expect(placement(s,target,kind),kind).toBeUndefined()
    step(s,[{type:'place',kind,target,ids}])
    const site=s.sites.find(v=>v.kind===kind)!
    wait(()=>complete(site))
    return site.id
  }
  return {s,wait,next,build,ids,squad}
}

test('Mother recognises group queues, new workers, resource jobs and paid trades',()=>{
 const {s,ids,next,build}=classroomRun(2)
 Object.assign(s.lesson!,{pan:true,zoom:true,map:true})
 next('camera')
 step(s,[{type:'go',ids,target:{x:18,z:-4}},{type:'go',ids,append:true,target:{x:20,z:-4}}])
 next('queue')
 step(s,[{type:'gather',ids:[0],resource:'timber'}])
 next('gather')
 build('house',plot)
 next('house')
 step(s,[{type:'train'}])
 next('worker')
 step(s,[{type:'gather',ids:[1],resource:'grain'},{type:'gather',ids:[2],resource:'ore'}])
 next('income')
 step(s,[{type:'realm',action:'trade',index:0}])
 next('trade')
})
test('Empire class holds a post, casts a power, trains a wizard and lands passengers before Legend',()=>{
 const {s,squad,build,next,wait}=classroomRun(4)
 step(s,[{type:'march',ids:squad(),target:posts[0]!}])
 next('post')
 step(s,[{type:'realm',action:'shrine',index:0}])
 next('shrine')
 step(s,[{type:'realm',action:'skill',index:0},{type:'realm',action:'invoke',index:0}])
 next('power')
 const site=build('sanctum',plot)
 step(s,[{type:'enlist',kind:'wizard',site}])
 next('wizard')
 const port=build('harbour',berths[0]!)
 step(s,[{type:'realm',action:'ship',index:0,crew:[port]}])
 next('port')
 const index=s.realm.ships[0]!.id
 step(s,[{type:'realm',action:'board',index,crew:[1]}])
 wait(()=>!!s.lesson!.boarded)
 step(s,[{type:'realm',action:'beach',index,p:{x:39,z:2}}])
 next('crossing')
 build('outpost',east[3]!)
 next('expand')
 step(s,[{type:'court',decree:{action:'advance'}}])
 next('legend')
 expect(goal(s)).toBeUndefined()
},30000)
test('Assets class builds defences, repairs, recalls and takes Frostholm',()=>{
 const {s,squad,build,next,wait}=classroomRun(3)
 const site=build('barracks',plot)
 next('barracks')
 for(let i=0;i<3;i++)step(s,[{type:'enlist',kind:'guard',site}])
 next('guards')
 step(s,[{type:'scout'}])
 wait(()=>s.war.army.some(u=>u.kind==='scout'))
 step(s,[{type:'explore',ids:squad()}])
 next('scout')
 const range=s.sites.find(v=>v.kind==='range')!.id
 step(s,[{type:'enlist',kind:'archer',site:range},{type:'realm',action:'train',index:1}])
 next('mixed')
 const tower=build('tower',east[0]!)
 next('tower')
 for(const kind of ['wall','gate'] as const)step(s,[{type:'realm',action:'build',index:0,p:{x:23,z:-5},q:kind==='wall'?{x:23,z:-9}:undefined,crew:[1],kind}])
 next('walls')
 step(s,[{type:'lesson',action:'invite'}])
 next('raid')
 step(s,[{type:'mend',site:tower,ids:[1]}])
 next('repair')
 step(s,[{type:'assault',ids:squad()}])
 advance(s,4)
 step(s,[{type:'recall',ids:squad()}])
 next('sortie')
 const shop=build('workshop',east[3]!)
 step(s,[{type:'enlist',kind:'ram',site:shop}])
 next('siege')
 for(let i=0;i<6;i++){
   step(s,[{type:'enlist',kind:'guard',site},{type:'enlist',kind:'archer',site:range}])
   advance(s,9)
 }
 step(s,[{type:'assault',ids:squad()}])
 next('capture')
},30000)

test('a wall detour ending mid-step cannot follow a missing meadow predecessor', () => {
  start({ ...standard, seed: 981, starts: 2, terrain: 6, temper: 3, faction: 0, rival: 1 })
  const from = { x: 71.55148042835573, z: -44.9901293986406 }
  const to = { x: 71.53567718974523, z: -45.01327071148016 }
  expect(inside(from) && inside(to)).toBe(true)
  expect(route(from, to, [])).toEqual([])
})
