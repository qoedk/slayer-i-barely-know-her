// bun tools/operation-summary.mjs <results-directory> <run-directory>...
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const [out, ...dirs] = process.argv.slice(2)
assert(out && dirs.length)
const read = (p) => readFileSync(p, 'utf8')
const rows = [],
  trips = [],
  tests = [],
  runs = [],
  long = []
const kinds = ['raid', 'skirmish', 'siege', 'invasion']
const metric = { raid: 'downs', skirmish: 'kills', siege: 'razed', invasion: 'captured' }
const role = (id) => (id === 'main' ? 'main' : id === 0 ? 'independent' : 'outpost')
const total = (a, k) => a.reduce((s, e) => s + Number(e[k]), 0)
const count = (a, k) => a.filter((e) => e[k]).length
const sum = (a) =>
  Object.fromEntries(
    kinds.map((kind) => {
      const all = a.filter((e) => e.kind === kind)
      const done = all.filter((e) => e.reason !== 'cutoff')
      return [
        kind,
        {
          sent: all.length,
          done: done.length,
          success: count(done, 'success'),
          hit: count(done, 'strikes'),
          size: total(done, 'size'),
          lost: total(done, 'lost'),
          redirected: count(done, 'redirected'),
          held: count(done, 'held'),
          downs: total(done, 'downs'),
          kills: total(done, 'kills'),
          razed: total(done, 'razed'),
        },
      ]
    }),
  )
for (const dir of dirs) {
  const meta = JSON.parse(read(join(dir, 'run.json')))
  assert.equal(meta.mode, 1)
  if (runs.length) {
    assert.equal(meta.sha256, runs[0].sha256)
    assert.equal(meta.seconds, runs[0].seconds)
    assert(!runs.some((r) => r.seed === meta.seed))
  }
  runs.push(meta)
  const extra = readdirSync(dir).includes('overtime.ndjson')
    ? read(join(dir, 'overtime.ndjson'))
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l))
    : []
  const games = readdirSync(dir)
    .filter((p) => p.endsWith('.jsonl'))
    .flatMap((p) =>
      read(join(dir, p))
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l)),
    )
    .sort((a, b) => a.terrain - b.terrain || a.personality - b.personality)
  assert.equal(games.length, 45)
  for (const [i, g] of games.entries()) {
    assert.equal(g.seed, meta.seed)
    assert.equal(g.terrain, Math.floor(i / 5))
    assert.equal(g.personality, i % 5)
    assert.deepEqual(g.startPositions, games[5 * g.terrain].startPositions)
    const base = { seed: g.seed, map: g.map, style: g.style, actual: games[g.actual].style }
    if (g.personality === 4) {
      const paired = games[5 * g.terrain + g.actual]
      assert.deepEqual(g.events, paired.events)
      assert.equal(g.winner, paired.winner)
      assert.equal(g.end, paired.end)
    }
    if (!g.personality) {
      const replay = extra.find((r) => r.terrain === g.terrain)
      if (replay) {
        assert.equal(g.winner, 'timeout')
        assert.equal(replay.seed, g.seed)
        assert.equal(replay.personality, 0)
        for (const [j, e] of g.events.entries())
          if (e.reason !== 'cutoff') assert.deepEqual(replay.events[j], e)
      }
      long.push({
        ...base,
        at12: g.winner,
        at25: replay?.winner ?? (g.winner === 'timeout' ? 'pending' : g.winner),
        end: replay?.end ?? g.end,
      })
    }
    const game = []
    for (const [dispatch, phases] of Object.entries(Object.groupBy(g.events, (e) => e.dispatch))) {
      const first = phases[0],
        last = phases.at(-1)
      assert(first && last && last.reason !== 'redirect')
      assert(
        phases.length === 1 ||
          (phases.length === 2 && first.kind === 'invasion' && first.reason === 'redirect'),
      )
      const trip = {
        ...base,
        dispatch: Number(dispatch),
        source: role(first.from),
        target: role(first.to),
        initial: first.kind,
        kind: last.kind,
        redirected: phases.length > 1,
        launch: first.start,
        start: last.start,
        end: last.end,
        reason: last.reason,
        size: last.size,
        lost: last.lost,
        strikes: last.strikes,
        downs: last.downs,
        kills: last.kills,
        razed: last.razed,
        held: last.held,
        success: last.reason === 'cutoff' ? '' : Boolean(last[metric[last.kind]]),
      }
      assert(trip.source !== trip.target && trip.lost <= trip.size)
      game.push(trip)
      trips.push(trip)
    }
    const details = sum(game)
    const distance = Math.round(Math.hypot(...g.startPositions[0].map((x, i) => x - g.startPositions[1][i])))
    const data = {
      ...base,
      distance,
      winner: g.winner,
      seconds: g.end,
      dispatches: game.length,
      redirected: count(game, 'redirected'),
      cutoff: game.filter((t) => t.reason === 'cutoff').length,
    }
    rows.push({
      ...data,
      ...Object.fromEntries(
        kinds.flatMap((k) => [
          [k, details[k].done],
          [k + 'Success', details[k].success],
        ]),
      ),
    })
    tests.push({ ...data, details })
  }
}
mkdirSync(out, { recursive: true })
const csv = (name, records) => {
  const keys = Object.keys(records[0])
  const field = (x) => (String(x).includes(',') ? '"' + String(x).replaceAll('"', '""') + '"' : String(x))
  writeFileSync(
    join(out, name + '.csv'),
    [keys.join(','), ...records.map((r) => keys.map((k) => field(r[k])).join(','))].join('\n') + '\n',
  )
}
csv('matches', rows)
csv('dispatches', trips)
csv('balanced-25min', long)
const unique = trips.filter((t) => t.style !== 'Seeded surprise')
const games = rows.filter((t) => t.style !== 'Seeded surprise')
const overview = { runs, summary: sum(unique), games: tests }
writeFileSync(join(out, 'results.json'), JSON.stringify(overview))
console.table(overview.summary)
for (const [group, part] of Object.entries(Object.groupBy(unique, (t) => t.source))) {
  console.log(group)
  console.table(sum(part))
}
for (const key of ['map', 'style', 'seed']) {
  console.table(
    Object.entries(Object.groupBy(games, (g) => g[key])).map(([k, a]) => ({
      [key]: k,
      main: a.filter((g) => g.winner === 'rival').length,
      independent: a.filter((g) => g.winner === 'independent').length,
      timeout: a.filter((g) => g.winner === 'timeout').length,
      dispatches: total(a, 'dispatches'),
      ...Object.fromEntries(kinds.map((t) => [t, total(a, t + 'Success') + '/' + total(a, t)])),
    })),
  )
}
