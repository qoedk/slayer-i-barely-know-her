// bun tools/storyPalace.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/palace.csv"
import { strict as assert } from 'node:assert'
import { field, palace } from '../src/data/stories'
import { factionSlug } from '../src/data/dynasty'
import { resolve } from '../src/sim/stories'
import { palaceBeat } from '../src/storyPercussion'
import { atCheckpoint, fromRoute, play } from '../tests/storyPlay'

let total = 0,
  wins = 0,
  checks = 0,
  restarts = 0
console.log(
  'seed,delay,previous,hostess,owner,order,tick,result,restores,entry,approach,loads,escort,breach,firstFoot,attackersInside,resets,firstBars,complete,queen,guards',
)
for (const seed of [9, 79468, 298784])
  for (const delay of [0, 30, 60, 120])
    for (const early of ['AAA', 'AAB', 'BBB', 'BBA'])
      for (const entry of ['A', 'B'])
        for (const owner of ['Both', 'Yrsa', 'Autumn'] as const)
          for (const choice of ['A', 'B'] as const) {
            const run = { ...fromRoute(early + 'ABAA' + entry + 'ABA', 10), owner, seed }
            let bars = 0,
              restores = 0,
              recorded = 0
            const { s, b, split, bookmarks } = play(run, choice, true, delay, (s, b) => {
              const x = b.siege!
              const beat = palaceBeat(b, s.tick)
              if (!x.entered) assert.equal(beat, undefined)
              if (beat && (x.entered === s.tick || b.bar === 1)) bars++
              if (b.phase === 2 && b.wave) assert.equal(b.bar, b.held)
              if (x.entered === s.tick || (b.turns ?? 0) > recorded || b.bar === field.hold - 1) {
                atCheckpoint(s, b, run)
                restores++
                recorded = b.turns ?? 0
              }
            })
            const x = b.siege!
            console.log(
              [
                seed,
                delay,
                run.orders,
                resolve(run).hostess,
                owner,
                choice,
                s.tick,
                b.lost ?? b.mode,
                restores + bookmarks,
                b.entry,
                x.stair ? 'stair' : 'cover',
                x.loads,
                x.escort.length,
                split[2],
                x.entered,
                x.arrived.length,
                b.turns ?? 0,
                bars,
                b.bar,
                s.war.yrsa.hp,
                s.war.army.filter((u) => u.hp).length,
              ].join(','),
            )
            total++
            checks += restores + bookmarks
            if (b.turns) restarts++
            if (
              b.mode === 'won' &&
              b.control?.throne === factionSlug('persia') &&
              b.control?.keys === factionSlug('india') &&
              b.bar === field.hold &&
              (x.stair ? x.loads === palace.stair / palace.relay : !x.loads) &&
              bars > 0
            )
              wins++
          }
console.error({ total, wins, checks, restarts })
assert.equal(wins, total)
