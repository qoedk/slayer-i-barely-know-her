import { expect, test } from 'vitest'
import { fleet, offsets, staging } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { plans } from '../src/data/settlement'
import { battleBrief } from '../src/i18n/storyScript'
import { cause } from '../src/i18n/storyField'
import { cell } from '../src/sim/terrain'
import { snapshot } from '../src/match'
import { start } from '../src/sim/harbour'
import { disbandPlan } from '../src/sim/disband'
import {
  canOrderWorker,
  idleWorker,
  complete,
  placement,
  settlementCommand,
  snapPlot,
} from '../src/sim/settlement'
import { setupFor } from '../src/sim/stories'
import { order, prepare } from '../src/sim/storyBattle'
import { replenish } from '../src/sim/storyEvents'
import { validCheckpoint } from '../src/sim/storyRecords'
import { atCheckpoint, fixed, play } from './storyPlay'

const home = { ...fixed, hero: 14, friend: 19, orders: 'AAAAAA' }

for (const orders of ['AAAAAA', 'AAAAAB', 'ABAAAA', 'ABAAAB', 'BAAAAA', 'BAAAAB', 'BBAAAA', 'BBAAAB']) {
  test('the capital remembers the approach, support and mobilisation for ' + orders, () => {
    const r = { ...home, orders }
    const workers = orders[0] === 'A'
    const guns = orders[5] === 'A'
    expect(battleBrief(r)).toContain(guns ? 'admirals' : 'riders')
    expect(battleBrief(r)).toContain(workers ? 'six villagers' : 'veterans')
    expect(battleBrief(r)).not.toContain(workers ? 'veterans' : 'villagers')
    const { s, b } = play(r, 'B', true, 60, (s, b) => {
      if (s.tick === 1) {
        expect(b.control?.hall).toBe(r.friend)
        expect(s.workers.filter((w) => w.captive)).toHaveLength(workers ? fleet.passengers : 0)
      }
      if (b.phase === 1 && b.elapsed === 1) {
        if (guns) expect(s.realm.ships.some((v) => v.id === b.flagship && v.hp > 0)).toBe(true)
        else expect(b.assists).toContain('breach')
      }
    })
    expect(b.mode).toBe('won')
    expect(b.heldSites).toEqual([
      orders[1] === 'A' ? 'mill' : 'quarry',
      guns ? 'battery' : 'breach',
      ...(workers ? ['workers', 'barracks'] : ['ovens']),
      'hall',
    ])
    expect(b.control?.hall).toBe(r.hero)
    expect(b.pending).toBe('B')
    expect(b.assists).toContain(workers ? 'barracks' : 'ovens')
    expect(s.workers.some((w) => w.captive)).toBe(false)
    if (workers) {
      expect([...b.saved!].sort()).toEqual([0, 1, 2, 3, 4, 5])
      const plot = s.sites.find((v) => v.id === b.works?.barracks)!
      expect(plot.kind).toBe('barracks')
      expect(complete(plot)).toBe(true)
    } else {
      expect(b.saved).toBeUndefined()
      expect(b.works?.barracks).toBeUndefined()
    }
  })
}

test('the original six cannot work or disappear before the rescue', () => {
  const s = start(setupFor(home))
  const b = prepare(s, home)
  const ids = s.workers.map((w) => w.id)
  expect(new Set(s.workers.map((w) => cell(w.position))).size).toBe(fleet.passengers)
  expect(s.workers.filter(idleWorker)).toHaveLength(0)
  expect(s.chart[cell(at('workers'))]).toBeLessThan(255)
  expect(s.workers.filter(canOrderWorker)).toHaveLength(0)
  const location = s.workers.map((w) => ({ ...w.position }))
  settlementCommand(s, { type: 'go', ids, target: at('barracks') })
  expect(s.workers.map((w) => w.position)).toEqual(location)
  expect(s.workers.every((w) => !w.path.length && w.job.type === 'idle')).toBe(true)
  expect(disbandPlan(s, { crew: ids, army: [], boats: [] }).order.crew).toHaveLength(0)
  const world = snapshot(s, '')
  expect(validCheckpoint(home, b, world)).toBe(true)
  expect(validCheckpoint(home, { ...b, roll: [] }, world)).toBe(true)
  expect(validCheckpoint(home, { ...b, control: { hall: home.hero } }, world)).toBe(false)
  expect(validCheckpoint(home, { ...b, saved: ids }, world)).toBe(false)
  delete s.workers[0]!.captive
  expect(validCheckpoint(home, b, snapshot(s, ''))).toBe(false)
})

test('the six builders earn one supply grant and can restore one manually placed barracks', () => {
  let id = -1,
    timber = -1
  const { s, b } = play(home, 'A', true, 35, (s, b) => {
    if (b.phase !== 3 || id !== -1) return
    expect(s.workers.filter(canOrderWorker)).toHaveLength(fleet.passengers)
    expect(b.saved).toBeUndefined()
    expect(b.works?.barracks).toBeUndefined()
    const received = s.stock.timber
    replenish(s, b, 'workers')
    expect(s.stock.timber).toBe(received)
    expect(received).toBeGreaterThanOrEqual(staging.freeBuild.timber)
    const p = at('barracks')
    const lots = offsets.flatMap((x) =>
      offsets.map((z) => snapPlot({ x: p.x + x, z: p.z + z }, 'barracks', s)),
    )
    const target = lots.find((site) => !placement(s, site, 'barracks'))!
    expect(target).toBeDefined()
    id = s.nextSite
    settlementCommand(s, { type: 'place', ids: [0], kind: 'barracks', target })
    expect(s.nextSite).toBe(id + 1)
    timber = received - plans.barracks.cost.timber
    expect(s.stock.timber).toBe(timber)
    const restored = atCheckpoint(s, b, home)
    expect(restored.b.works?.barracks).toBeUndefined()
    expect(restored.s.sites.some((v) => v.id === id)).toBe(true)
    expect(validCheckpoint(home, { ...b, saved: [0, 1, 2, 3, 4, 6] }, snapshot(s, ''))).toBe(false)
  })
  expect(b.mode).toBe('won')
  expect(b.works?.barracks).toBe(id)
  expect(s.stock.timber).toBe(timber)
  expect(s.sites.filter((v) => v.kind === 'barracks')).toHaveLength(1)
})

test('losing the ship before the bank is clear grants neither the hall nor a vote', () => {
  const r = { ...fixed, orders: 'ABAAAA' }
  const { b } = play(r, 'A', true, 240)
  expect(b.mode).toBe('lost')
  expect(b.lost).toBe('ship')
  expect(cause(b.scenario, b.lost)).toContain('March')
  expect(order(r, b, b.scenario, 'A')).toBe(false)
  expect(b.pending).toBeUndefined()
  expect(b.control?.hall).toBe(r.friend)
})

test('cancelled works can be re-sited without a second automatic bill', () => {
  let replacement = 0,
    after = 0
  const { s, b } = play(home, 'B', true, 30, (s, b) => {
    if (b.phase !== 3 || !b.works?.barracks || replacement) return
    const site = s.sites.find((v) => v.id === b.works?.barracks)!
    expect(complete(site)).toBe(false)
    expect(b.saved).toHaveLength(fleet.passengers)
    const timber = s.stock.timber
    settlementCommand(s, { type: 'cancel', site: site.id })
    expect(s.stock.timber).toBe(timber + plans.barracks.cost.timber)
    expect(atCheckpoint(s, b, home).b.works?.barracks).toBe(site.id)
    replacement = s.nextSite
    settlementCommand(s, { type: 'place', kind: 'barracks', target: { x: site.x, z: site.z }, ids: [1] })
    after = s.stock.timber
    expect(after).toBe(timber)
  })
  expect(b.mode).toBe('won')
  expect(replacement).toBeGreaterThan(1)
  expect(b.works?.barracks).toBe(replacement)
  expect(s.stock.timber).toBe(after)
  expect(s.sites.filter((v) => v.kind === 'barracks')).toHaveLength(1)
})

test('losing an original builder stops the rescue before the vote', () => {
  const { b } = play(home, 'A', true, 30, (s, b) => {
    if (b.phase !== 3 || b.elapsed !== 1) return
    const lost = s.workers[1]!
    lost.hp = 0
    lost.aboard = -1
  })
  expect(b.mode).toBe('lost')
  expect(b.lost).toBe('workers')
  expect(b.works?.barracks).toBeUndefined()
  expect(b.control?.hall).toBe(home.friend)
  expect(b.pending).toBeUndefined()
})
