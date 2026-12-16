// Summarise the complete Hard matrix, including losses before the 10-minute sample.
import { readFileSync, writeFileSync } from 'node:fs'
import { equal, deepStrictEqual, ok } from 'node:assert/strict'

const dir = (process.env.COMPETITIVE_DIR ?? 'output/competitive-rematch') + '/1500'
// With a baseline, verify that each pair started with the same rules and budgets.
const baseline = process.env.BASELINE_DIR
const cases = ['shore', 'raid', 'fleet', 'both', 'thin', 'thinFleet']
const rows = []
for (const seed of [73, 981, 2027])
  for (let rival = 0; rival < 4; rival++) {
    let initial
    for (const mode of cases) {
      const file = seed + '-' + rival + '-' + mode + '.json'
      const {
        setup,
        result: r,
        snapshots,
        losses,
        ships,
        trips,
        accounts,
        initial: start,
      } = JSON.parse(readFileSync(dir + '/' + file, 'utf8'))
      deepStrictEqual(
        [
          setup.seed,
          setup.rival,
          setup.faction,
          setup.temper,
          setup.mode,
          setup.terrain,
          setup.starts,
          setup.personality,
          r.mode,
        ],
        [seed, rival, 1, 3, 0, 6, 2, 0, mode],
      )
      if (baseline) {
        const before = JSON.parse(readFileSync(baseline + '/1500/' + file, 'utf8'))
        deepStrictEqual(setup, before.setup, file)
        deepStrictEqual(start, before.initial, file)
        equal(r.mode, before.result.mode)
      }
      initial ??= start
      deepStrictEqual(start, initial)
      deepStrictEqual(start.stock, start.rivalStock)
      equal(start.home, 1920)
      equal(start.rival, 325)
      for (const account of Object.values(accounts))
        for (const b of [account.stock, account.cargo])
          for (const v of Object.values(b.difference)) equal(v, 0)
      // Prices in this trial. Orders still building at the cutoff also cost a full hull.
      const ledger = accounts.rival.stock.byReason
      const paidWorkers = -(ledger.worker?.grain ?? 0) / 25
      ok(Number.isInteger(paidWorkers) && paidWorkers >= r.replaced, file)
      const spent = ledger['ship:1'] ?? {}
      const paidHulls = -(spent.timber ?? 0) / 65
      ok(Number.isInteger(paidHulls) && paidHulls >= ships.length, file)
      equal((spent.ore ?? 0) + paidHulls * 20, 0)
      const purchases = ledger['market:buy'] ?? {}
      const sales = ledger['market:sell'] ?? {}
      const goods = (entry) => (entry.grain ?? 0) + (entry.timber ?? 0) + (entry.ore ?? 0)
      equal(goods(purchases) * 10 + (purchases.gold ?? 0) * 12, 0)
      equal(goods(sales) * 10 + (sales.gold ?? 0) * 20, 0)
      const snapshot = (t) => snapshots.find((s) => s.time === t)
      const at15 = losses.filter((l) => l.at < 900)
      const loaded = trips.filter((t) => t.loaded)
      // Match each sinking to one subsequent launch. An escort already afloat is not a replacement.
      const available = ships.map((v) => v.at)
      const waits = []
      for (const lost of ships.map((v) => v.lost).filter(Boolean).sort((a, b) => a - b)) {
        const index = available.findIndex((at) => at > lost)
        if (index >= 0) waits.push(available.splice(index, 1)[0] - lost)
      }
      for (const t of loaded) {
        equal(t.ids.length, new Set(t.ids).size)
        ok(!t.hit || t.hit >= t.landed)
        ok(!t.landed || t.landed >= t.loaded)
      }
      equal(r.earlyDowns, at15.length)
      equal(r.loaded, loaded.length)
      const aborted = loaded.filter((t) => t.aborted).length
      const unfinished = loaded.filter((t) => !t.aborted && !t.sunk && !t.landed).length
      equal(r.loaded, r.intercept + r.land + aborted + unfinished)
      const ore600 = snapshot(600)?.ore
      const paired = mode === 'raid' ? 'shore' : mode === 'both' ? 'fleet' : null
      const control = rows.find((v) => v.seed === seed && v.rival === r.rival && v.mode === paired)
      rows.push({
        ...r,
        launches: r.launches.join(' '),
        ore600,
        oreDelta: control && ore600 != null ? ore600 - control.ore600 : undefined,
        firstHullDelay: control?.firstHull && r.firstHull ? r.firstHull - control.firstHull : undefined,
        replacedBy900: at15.filter((l) => l.replaced <= 900).length,
        workers900: snapshot(900)?.workers,
        aborted,
        unfinished,
        paidWorkers,
        paidHulls,
        grainBought: purchases.grain ?? 0,
        replacements: waits.length,
        waits: waits.join(' '),
        file,
      })
    }
  }
const columns = Object.keys(rows[0])
const csv = [columns.join(','), ...rows.map((r) => columns.map((k) => r[k] ?? '').join(','))]
writeFileSync(dir + '/matches.csv', csv.join('\n') + '\n')
const sum = (list, k) => list.reduce((v, row) => v + row[k], 0)
const report = (group, list) => ({
  group,
  games: list.length,
  ...Object.fromEntries(
    ['victory', 'defeat', 'timeout'].map((k) => [k, list.filter((r) => r.outcome === k).length]),
  ),
  ...Object.fromEntries(
    [
      'earlyDowns',
      'replacedBy900',
      'musters',
      'loaded',
      'intercept',
      'land',
      'hit',
      'aborted',
      'unfinished',
      'sunk',
      'replacements',
    ].map((k) => [k, sum(list, k)]),
  ),
})
console.table([
  ...cases.map((k) =>
    report(
      k,
      rows.filter((r) => r.mode === k),
    ),
  ),
  report('all', rows),
])
console.table(
  [...new Set(rows.map((r) => r.rival))].map((k) => {
    const group = rows.filter((r) => r.rival === k && ['raid', 'both'].includes(r.mode))
    return {
      rival: k,
      losses: sum(group, 'earlyDowns'),
      replaced: sum(group, 'replacedBy900'),
      ore600: sum(group, 'ore600'),
      oreDelta: sum(group, 'oreDelta'),
      ships: group.filter((r) => r.hulls).length,
      legend: group.filter((r) => r.era === 3).length,
    }
  }),
)
