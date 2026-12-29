// bun tools/opening-grid.ts > openings.csv
// Keep the full set out of the fast unit suite. Use the same opening per map
// across both control and reload and compare the entire saved simulation.
import { strict as assert } from 'node:assert'
import { factions } from '../src/data/dynasty'
import { settings } from '../src/data/harbour'
import { mapSlugs } from '../src/data/landscapes'
import { battleTypes } from '../src/data/modes'
import { homeX, homeZ } from '../src/data/realm'
import { economy, plans } from '../src/data/settlement'
import { decode, snapshot } from '../src/match'
import { start, step, type State } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { complete, placement, snapPlot } from '../src/sim/settlement'
import { generate } from '../src/sim/terrain'

function checkState(actual: State, expected: State, label: string) {
  function saved(s: State): Record<string, unknown> {
    return JSON.parse(snapshot(s, '')).state
  }
  const a = saved(actual),
    b = saved(expected)
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)]))
    assert.deepEqual(a[key], b[key], label + ' at tick ' + actual.tick + ' · ' + key)
}

function reload(s: State, label: string) {
  const copy = decode(snapshot(s, 'Opening')).state
  const p = copy.realm.setup
  generate(p.seed, [], p.mode, false, p.terrain, p.starts, p.port, p.waterfront === 1)
  checkState(copy, s, label)
  return copy
}

function checkOpening(s: State, label: string) {
  const p = s.realm.setup
  assert.equal(p.port, p.faction, label)
  assert.equal(s.war.difficulty, p.temper, label)
  assert.equal(s.realm.towns.length, p.mode, label)
  assert.equal(s.realm.towns.filter((t) => t.ally).length, Number(p.mode === 2), label)
  assert.equal(s.contest?.crowns.length ?? 0, p.battle === 'crown' ? 2 + p.mode : 0, label)

  const [x, z] = [homeX(), homeZ()]
  const plots = [
    { x: x + 19, z: z - 5 },
    { x: x + 25, z: z - 11 },
    { x: x + 17, z: z - 14 },
  ]
  const target = plots.map((v) => snapPlot(v, 'house', s)).find((v) => !placement(s, v, 'house'))
  assert(target, label)
  const before = { ...s.stock }
  const ids = s.workers.map((w) => w.id)
  step(s, [{ type: 'place', ids, kind: 'house', target }])
  assert.equal(s.sites[0]?.kind, 'house', label)
  assert.equal(s.stock.timber, before.timber - plans.house.cost.timber, label)
  const building = reload(s, label)
  while (s.tick < 30 * settings.tick && !complete(s.sites[0]!)) {
    step(s)
    step(building)
  }
  assert(complete(s.sites[0]!), label)
  checkState(building, s, label)
  const built = s.tick
  const grain = s.stock.grain
  step(s, [{ type: 'train' }])
  assert.equal(s.queue, 1, label)
  assert.equal(s.stock.grain, grain - economy.recruit, label)
  const training = reload(s, label)
  for (let i = 0; i < (economy.training + 1) * settings.tick; i++) {
    step(s)
    step(training)
  }
  assert.equal(s.queue, 0, label)
  assert.equal(s.workers.length, ids.length + 1, label)
  assert.equal(s.stock.grain, grain - economy.recruit, label)
  assert.equal(s.stock.timber, before.timber - plans.house.cost.timber, label)
  checkState(training, s, label)
  console.log([label, p.starts, x, z, target.x, target.z, built, s.tick].join(','))
}

console.log('court,rival,map,format,battle,seed,temper,placement,homeX,homeZ,siteX,siteZ,built,final')
for (const faction of factions) {
  for (const [terrain, map] of mapSlugs.entries()) {
    for (const mode of [0, 1, 2]) {
      const seed = [73, 981, 2027][(terrain + mode) % 3]!
      const rival = factions[(faction + terrain + 3 * mode) % factions.length]!
      for (const [i, battle] of battleTypes.entries()) {
        const temper = 1 + ((terrain + mode + i + faction) % 3)
        const s = start({ ...standard, faction, rival, terrain, mode, battle, seed, temper })
        checkOpening(s, [faction, rival, map, mode, battle, seed, temper].join(','))
      }
    }
  }
}
