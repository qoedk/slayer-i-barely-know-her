// bun tools/operation-overtime.mjs output/operations-981 output/operations-73 output/operations-2027
// Separately replay unresolved Balanced fixtures to the midpoint of the design's 20–30 minute window.
import { resolve, join } from 'node:path'
import { readFileSync, readdirSync, appendFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
for (const dir of process.argv.slice(2)) {
  const { match } = await import(resolve(dir, process.env.SLAYER_REPLAY ?? 'match.mjs'))
  const dest = join(dir, 'overtime.ndjson')
  const load = (p) =>
    readFileSync(p, 'utf8')
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l))
  const finished = existsSync(dest) ? load(dest).map((g) => g.terrain) : []
  const games = readdirSync(dir)
    .filter((p) => p.endsWith('.jsonl'))
    .flatMap((p) => load(join(dir, p)))
    .filter((g) => g.personality === 0)
  assert.equal(games.length, 9)
  for (const g of games) {
    if (g.winner !== 'timeout' || finished.includes(g.terrain)) continue
    const extra = match(g.terrain, 0, g.mode, g.seed, 1500)
    assert.deepEqual(extra.startPositions, g.startPositions)
    for (const [i, e] of g.events.entries()) if (e.reason !== 'cutoff') assert.deepEqual(extra.events[i], e)
    appendFileSync(dest, JSON.stringify(extra) + '\n')
    console.log(extra.seed, extra.map, extra.end, extra.winner)
  }
}
