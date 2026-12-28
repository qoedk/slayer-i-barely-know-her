// bun tools/after-raid.ts <results> [only-opponent]
// Controlled recovery check, separate from the win-rate trials. A one-tick
// ambush fixes the number of losses. The court keeps its actual stock and jobs.
import { strict as assert } from 'node:assert'
import { revision, rivalSource } from './pressure-source'
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { factions, house, type Faction } from '../src/data/dynasty'
import { settings } from '../src/data/harbour'
import { economy, plans } from '../src/data/settlement'
import { rivalSpace } from '../src/sim/rival'
import { complete } from '../src/sim/settlement'
import { beforeRaid, damageAt, raid } from './raid-fixture'
import { auditEconomy } from '../src/economy-audit'

const [, , folder, only] = process.argv
if (!folder) throw Error('Choose a results directory')
const out = join(folder, 'relief')
mkdirSync(out, { recursive: true })
const hz = settings.tick
const limit = damageAt + 180 * hz
function play(rival: Faction, temper: number) {
  const file = join(out, [house(rival).slug, temper].join('-') + '.json')
  if (existsSync(file)) {
    const prev = JSON.parse(readFileSync(file, 'utf8'))
    assert.equal(prev.rivalSource, rivalSource, 'Opponent changed, use a new results directory')
    assert.equal(prev.revision, revision)
    return
  }
  const { setup, s, t, w, normal } = beforeRaid(rival, temper)
  const before = {
    stock: { ...t.stock },
    level: t.level,
    era: t.era,
    arrivals: t.hands.filter((h) => !h.down).length,
    room: rivalSpace(s),
    sites: t.sites.filter(complete).map((v) => v.kind),
    armies: w.guards.length,
    hall: w.homeHP,
  }
  const { slots, camp } = raid(s)
  const after = { room: rivalSpace(s), stock: { ...t.stock }, builder: t.builderIndex }
  let blocked = 0
  let maxBeds = after.room
  let minCost = Number.MAX_SAFE_INTEGER
  const audit = auditEconomy(s)
  const at = () => (s.tick - damageAt) / hz
  const times: Record<string, number> = {}
  const mark = (key: string) => {
    times[key] ??= at()
  }
  while (w.homeHP && t.hall && s.tick < limit) {
    normal()
    for (const [i, index] of slots.entries()) if (!t.hands[index]!.down) mark(i ? 'farmer' : 'builder')
    if (s.tick % hz === 0) {
      const room = rivalSpace(s)
      maxBeds = Math.max(maxBeds, room)
      minCost = Math.min(minCost, t.stock.grain)
      if (t.hands[t.builderIndex]!.down && room < 1 && t.stock.grain >= economy.recruit && !w.hireReady)
        blocked++
    }
    if (!t.hands[t.builderIndex]!.down) mark('activeBuilder')
    if (t.builderIndex !== after.builder) mark('reassigned')
    const current = t.sites.find((v) => v.kind === 'barracks')
    if (current) {
      mark('paid')
      assert.equal(current.id, camp.id)
      if (complete(current)) {
        mark('complete')
        if (w.recruit) mark('training')
      }
    }
    if (t.era > before.era) mark('advance')
    if (t.level > before.level) mark('hall')
  }
  const books = audit()
  for (const b of Object.values(books))
    for (const ledger of [b.stock, b.cargo])
      for (const dx of Object.values(ledger.difference))
        assert.ok(Math.abs(dx) < 0.001, 'Unbalanced account in ' + file)
  const paid = books.rival!.stock.byReason
  const barracksCost = paid['build:barracks']
  const handsCost = -(paid.worker?.grain ?? 0)
  if (times.paid) assert.equal(-barracksCost!.timber!, plans.barracks.cost.timber)
  if (times.farmer && times.builder) assert.ok(handsCost >= economy.recruit * 2)
  const result = {
    revision,
    rivalSource,
    setup,
    rival: house(rival).slug,
    at: at(),
    before,
    after,
    room: rivalSpace(s),
    maxBeds,
    minGrain: minCost,
    blocked,
    lastBuilder: t.builderIndex,
    spent: books.rival!.stock.spent,
    delivery: paid.delivery,
    times,
    stock: { ...t.stock },
    handsCost,
    barracksCost,
    home: w.homeHP,
    keep: t.hall,
    quiet: t.quiet ?? 0,
    level: t.level,
    era: t.era,
    sites: t.sites.filter(complete).map((v) => v.kind),
    down: t.hands.filter((h) => h.down).length,
  }
  writeFileSync(file, JSON.stringify(result))
  console.log(
    result.rival,
    temper,
    'builder',
    times.builder,
    'farmer',
    times.farmer,
    'camp',
    times.complete,
    'resume',
    times.training,
    'observed',
    at(),
  )
}
for (const rival of factions) if (!only || house(rival).slug === only) for (const d of [2, 3]) play(rival, d)
