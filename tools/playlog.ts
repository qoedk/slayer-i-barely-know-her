// Run with bun tools/playlog.ts path/to/ravenfjord-playlog.json. Summarises the
// play logs downloaded from the pause menu, one row per match, then the pooled
// figures that most often point at balance problems.
import { readFileSync } from 'node:fs'
import { insights, type PlayLog } from '../src/telemetry'

const file = process.argv[2]
if (!file) {
  console.error('Usage: bun tools/playlog.ts ravenfjord-playlog.json')
  process.exit(1)
}
const data = JSON.parse(readFileSync(file, 'utf8')) as { matches: PlayLog[] }
const rows = data.matches.map((m) => ({ started: m.started.slice(0, 16), ...insights(m) }))
console.table(
  rows.map((r) => ({
    started: r.started,
    minutes: r.minutes,
    result: r.result,
    firstRaid: r.firstRaid,
    oursRazed: r.ourBuildingsRazed,
    hitsOurs: r.hitsToRazeOurs,
    theirsRazed: r.theirBuildingsRazed,
    hitsTheirs: r.hitsToRazeTheirs,
    troopsLost: r.troopsLost,
    enemies: r.enemiesDefeated,
    villagersLost: r.villagersLost,
    idle: r.idlePercent + '%',
  })),
)
const rivals = data.matches.flatMap((m, i) => {
  const a = m.rivalActivity
  const report = rows[i]!
  if (!a && report.rivalScoutGrain === undefined) return []
  const current = a?.latest
  return [
    {
      started: report.started,
      scoutGrain: report.rivalScoutGrain,
      share: report.rivalScoutSharePercent === undefined ? undefined : report.rivalScoutSharePercent + '%',
      age: current?.era,
      hall: current?.hallLevel,
      sites: current?.sites,
      outposts: current?.outposts,
      launches: a && (a.counts.attack ?? 0),
      townAttacks: a && (a.counts.townAttack ?? 0),
      decision: current?.decision,
    },
  ]
})
if (rivals.length) {
  console.log('\nRival activity by recording. Blank cells have no recorded value.')
  console.table(rivals)
}
const events = data.matches.flatMap((m) => m.events)
const razed = events.filter((e) => e.type === 'razed')
const byKind = new Map<string, number[]>()
for (const e of razed) {
  const k = e.side + ' ' + e.kind
  byKind.set(k, [...(byKind.get(k) ?? []), Number(e.hits)])
}
console.log('\nHits needed to raze, by side and building')
for (const [k, hits] of [...byKind].sort())
  console.log(
    k.padEnd(22),
    'n=' + hits.length,
    'mean=' + (hits.reduce((a, b) => a + b, 0) / hits.length).toFixed(1),
  )
const lost = events.filter((e) => e.type === 'fallen' && e.side === 'ours')
const lives = new Map<string, number[]>()
for (const e of lost) lives.set(String(e.kind), [...(lives.get(String(e.kind)) ?? []), Number(e.lived)])
console.log('\nOur troops lost, with mean lifetime in seconds')
for (const [k, l] of lives)
  console.log(k.padEnd(12), 'n=' + l.length, 'lived=' + (l.reduce((a, b) => a + b, 0) / l.length).toFixed(0))
