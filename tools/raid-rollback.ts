// Compare an in-progress repair with the last public build. Run 'write'
// in the candidate and 'read' from the older checkout with the same folder.
import { strict as assert } from 'node:assert'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { generate } from '../src/sim/terrain'
import { snapshot, decode } from '../src/match'
import { step } from '../src/sim/harbour'
import { settings } from '../src/data/harbour'
import { complete } from '../src/sim/settlement'

const [, , task, root] = process.argv
if ((task !== 'write' && task !== 'read') || !root) throw Error('Use write or read with a results directory')
if (task === 'write') mkdirSync(root, { recursive: true })
for (const [faction, level, reassign] of [
  [0, 2, true],
  [19, 2, true],
  [19, 3, false],
] as const) {
  const file = join(root, faction + '-' + level + '.json')
  if (task === 'write') {
    const { beforeRaid, raid } = await import('./raid-fixture')
    const { auditEconomy } = await import('../src/economy-audit')
    const { economy } = await import('../src/data/settlement')
    const { s, t, normal } = beforeRaid(faction, level)
    const { camp, slots } = raid(s)
    const ledger = auditEconomy(s)
    for (let i = 0; i < 100 * settings.tick && !t.sites.some((v) => v.id === camp.id); i++) normal()
    assert(t.capitalRaid)
    // Both Medium courts borrow a worker. Hard Axiom has already paid
    // for the two replacements before laying the foundation.
    assert.equal(t.builderIndex !== slots[0], reassign)
    assert(slots.every((i) => !!t.hands[i]!.down === reassign))
    if (!reassign) {
      const grain = ledger().rival?.stock.byReason.worker?.grain ?? 0
      assert(grain <= -2 * economy.recruit)
    }
    assert(t.sites.some((v) => v.id === camp.id && !complete(v)))
    writeFileSync(file, JSON.stringify({ slots, id: camp.id, raw: snapshot(s, 'Interrupted') }), {
      flag: 'wx',
    })
  }
  const { slots, id, raw } = JSON.parse(readFileSync(file, 'utf8')) as {
    slots: number[]
    id: number
    raw: string
  }
  const s = decode(raw).state
  const t = s.war.town,
    m = s.realm.setup
  generate(
    m.seed,
    s.realm.works.filter((v) => v.kind === 'bridge'),
    s.realm.matched ? m.mode : 0,
    !s.realm.matched,
    m.terrain,
    m.starts,
    m.port,
    m.waterfront === 1,
  )
  const before = JSON.parse(snapshot(s, 'Before')).state
  for (let i = 0; i < 100; i++) step(s)
  const during = JSON.parse(snapshot(s, 'During')).state
  for (let i = 0; i < 40 * settings.tick; i++) step(s)
  assert(t.sites.some((v) => v.id === id && v.kind === 'barracks' && complete(v)))
  assert(slots.every((i) => !t.hands[i]!.down))
  // At completion the new build clears the siege flag. The older build
  // has no such concept. Compare the actual crew, purchases and plots.
  const after = { hands: t.hands, stock: t.stock, id, sites: t.sites, builder: t.builderIndex, tick: s.tick }
  const observed = JSON.stringify({ before, during, after })
  if (task === 'write') writeFileSync(file + '.ref', observed, { flag: 'wx' })
  else assert.deepEqual(JSON.parse(observed), JSON.parse(readFileSync(file + '.ref', 'utf8')))
  console.log(task, faction, level, s.tick, id, t.builderIndex, 'both crew active')
}
