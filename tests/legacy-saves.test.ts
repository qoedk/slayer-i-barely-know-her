import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { expect, test } from 'vitest'
import { decode, snapshot } from '../src/match'
import { step } from '../src/sim/harbour'
import { generate } from '../src/sim/terrain'

// Generated in the last public build before the new waterfronts. These are
// synthetic slots. Do not refresh the expectations with a later simulation.
const original = gunzipSync(readFileSync(new URL('./fixtures/1e8a294.json.gz', import.meta.url)))
const fixtures = JSON.parse(original.toString()) as Record<string, { slot: unknown; after: unknown }>

for (const name of ['research', 'air', 'atlantis', 'fae']) {
  test('1e8a294 ' + name + ' slot continues on the original harbour for 500 ticks', () => {
    const { slot, after } = fixtures[name]!
    const s = decode(JSON.stringify(slot)).state
    const m = s.realm.setup
    expect(m.waterfront).toBeUndefined()
    expect(m.battle).toBeUndefined()
    expect(s.tick).toBe(101)
    if (name === 'research') expect(s.court.projects).toHaveLength(1)
    if (name === 'air') expect(s.war.army[0]?.passengers).toHaveLength(4)
    if (name === 'atlantis') expect(s.workers.filter((w) => w.job.type === 'gather')).toHaveLength(3)
    if (name === 'fae') expect(s.war.army).toHaveLength(52)
    generate(m.seed, [], m.mode, false, m.terrain, m.starts, m.port, m.waterfront === 1)
    for (let i = 0; i < 500; i++) step(s)
    expect(s.tick).toBe(601)
    expect(JSON.parse(snapshot(s, name)).state).toEqual(after)
  })
}
