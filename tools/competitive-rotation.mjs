// ROTATION=1 bun tools/competitive.ts, then node tools/competitive-rotation.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { deepStrictEqual, equal, ok } from 'node:assert/strict'

// TACTICS=1 selects the four matched wall, siege and combined rematches.
const tactics = process.env.TACTICS === '1'
const root =
  (process.env.COMPETITIVE_DIR ?? (tactics ? 'output/competitive-tactics' : 'output/competitive-rotation')) +
  '/1500'
const baseline = tactics && process.env.BASELINE_DIR
const courts = ['vikings', 'egypt', 'japan', 'mexicana']
const modes = tactics
  ? ['walls', 'siege', 'combined', 'combinedFleet']
  : ['shore', 'walls', 'outer', 'siege', 'raid', 'fleet']
const rows = []
const starts = new Map()
const outcomes = new Map()
function lots(reason, key, price, min = 0) {
  const n = Math.abs(reason?.[key] ?? 0) / price
  ok(Number.isInteger(n) && n >= min)
  if (n) ok(reason[key] < 0)
  return n
}
for (const seed of [73, 981, 2027])
  for (const [faction, player] of courts.entries())
    for (const [id, rival] of courts.entries())
      for (const mode of modes) {
        const file = [seed, faction, id, mode].join('-') + '.json'
        const {
          setup,
          initial,
          result: r,
          accounts,
          trips,
          losses,
          orders,
        } = JSON.parse(readFileSync(root + '/' + file, 'utf8'))
        deepStrictEqual(
          [
            setup.seed,
            setup.faction,
            setup.rival,
            setup.mode,
            setup.temper,
            setup.personality,
            setup.terrain,
            setup.starts,
          ],
          [seed, faction, id, 0, 3, 0, 6, 2],
        )
        deepStrictEqual([r.seed, r.player, r.rival, r.mode], [seed, player, rival, mode])
        // Compare only like-for-like strategies. The two combined openings have no predecessor.
        let previous
        if (baseline && !mode.startsWith('combined')) {
          const prior = JSON.parse(readFileSync(baseline + '/1500/' + file, 'utf8'))
          deepStrictEqual(prior.setup, setup, file)
          deepStrictEqual(prior.initial, initial, file)
          equal(prior.result.mode, mode)
          previous = prior.result
        }
        if (!starts.has(seed)) starts.set(seed, initial)
        deepStrictEqual(initial, starts.get(seed))
        deepStrictEqual(initial.stock, initial.rivalStock)
        equal(initial.home, 1920)
        equal(initial.rival, 325)
        equal(r.hp === 0, r.outcome === 'defeat')
        if (r.outcome === 'timeout') equal(r.end, 1500)
        for (const a of Object.values(accounts))
          for (const b of [a.stock, a.cargo])
            for (const value of Object.values(b.difference)) equal(value, 0, file)
        const p = accounts.player.stock.byReason
        const q = accounts.rival.stock.byReason
        for (const [ledger, hulls] of [
          [p, r.ours],
          [q, r.hulls],
        ]) {
          const orders = lots(ledger['ship:1'], 'timber', 65, hulls)
          equal(orders, lots(ledger['ship:1'], 'ore', 20))
        }
        const hires = lots(q.worker, 'grain', 25, r.replaced)
        const playerHires = lots(p.worker, 'grain', 25)
        const mounted = lots(p.special, 'grain', 20)
        equal(mounted, lots(p.special, 'gold', 15))
        for (const ledger of [p, q]) {
          const goods = (x) => (x?.grain ?? 0) + (x?.timber ?? 0) + (x?.ore ?? 0)
          const buy = ledger['market:buy']
          const sell = ledger['market:sell']
          equal(goods(buy), lots(buy, 'gold', 10) * 12)
          equal(goods(sell) * 10 + (sell?.gold ?? 0) * 20, 0)
        }
        const scoutHires = lots(p['train:scout'], 'grain', 45)
        const gate = orders.some((o) => o.commands.some((c) => c.action === 'build' && c.kind === 'gate'))
        equal(-(p.wall?.stone ?? 0) || 0, r.walls * 4 + Number(gate) * 2, file)
        let paidEngines = 0
        for (const [kind, timber, ore] of [
          ['ram', 55, 10],
          ['catapult', 30, 15],
        ]) {
          const entry = p['train:' + kind]
          const count = lots(entry, 'grain', 10)
          equal(count, lots(entry, 'ore', ore))
          equal(count, lots(entry, 'timber', timber))
          paidEngines += count
        }
        ok(paidEngines >= r.engines, file)
        const loaded = trips.filter((t) => t.loaded)
        equal(loaded.length, r.loaded)
        equal(
          r.loaded,
          r.intercept + r.land + loaded.filter((t) => t.aborted || (!t.landed && !t.sunk)).length,
        )
        ok(r.hit <= r.land)
        const key = [seed, id, mode].join('-')
        if (!outcomes.has(key)) outcomes.set(key, new Set())
        outcomes.get(key).add(JSON.stringify([r.outcome, r.end, r.hp]))
        rows.push({
          ...r,
          ...(baseline
            ? {
                previousOutcome: previous?.outcome,
                previousEngines: previous?.engines,
                previousHits: previous?.siegeHits,
                previousAge: previous?.playerEra,
              }
            : {}),
          launches: r.launches.join(' '),
          gate,
          paidEngines,
          mounted,
          playerHires,
          scoutHires,
          hires,
          playerOre: p.delivery?.ore ?? 0,
          rivalOre: q.delivery?.ore ?? 0,
          orePerMinute: +(((p.delivery?.ore ?? 0) * 60) / r.end).toFixed(2),
          focusOrders: orders.reduce(
            (n, o) => n + o.commands.filter((c) => c.type === 'assault' && c.focus !== undefined).length,
            0,
          ),
          workerRefills: losses.filter((l) => l.at < 900 && l.replaced <= 900).length,
          file,
        })
      }
const columns = Object.keys(rows[0])
writeFileSync(
  root + '/matches.csv',
  [columns.join(','), ...rows.map((r) => columns.map((k) => r[k] ?? '').join(','))].join('\n') + '\n',
)
for (const [key, groups] of [
  ['mode', modes],
  ['player', courts],
  ['rival', courts],
]) {
  for (const group of groups) {
    const games = rows.filter((r) => r[key] === group)
    const count = (f) => games.filter(f).length
    const sum = (k) => games.reduce((a, r) => a + r[k], 0)
    console.log(
      key,
      group,
      ...['victory', 'defeat', 'timeout'].map((x) => count((r) => r.outcome === x)),
      'captures',
      count((r) => r.captured),
      'loss/refill',
      sum('earlyDowns'),
      sum('workerRefills'),
      'naval',
      sum('loaded'),
      sum('intercept'),
      sum('land'),
      sum('hit'),
    )
  }
}
console.log(
  'Same outcome, end time and HP across all players',
  [...outcomes.values()].filter((s) => s.size === 1).length,
  '/',
  outcomes.size,
)
