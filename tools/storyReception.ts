// bun tools/storyReception.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/reception.csv"
import { strict as assert } from 'node:assert'
import { choreography as cue } from '../src/data/stories'
import { overBridge } from '../src/sim/storyReception'
import { fromRoute, play } from '../tests/storyPlay'

let wins = 0,
  checks = 0
console.log(
  'seed,delay,previous,order,scenario,tick,result,checkpoint,turn,guests,herd,lead,tail,musicians,entrance,toast',
)
for (const seed of [9, 79468, 298784])
  for (const delay of [0, 30, 60, 120, 180]) {
    for (const first of ['', 'A', 'B'])
      for (const choice of ['A', 'B'] as const) {
        const run = { ...fromRoute('AAAAAAABBBB', 0), orders: first, seed }
        let guests = 0,
          herd = 0,
          lead = 0,
          tail = 0,
          musicians = 0
        const { b, s, bookmarks } = play(run, choice, true, delay, (s, b) => {
          if (b.train) {
            if (b.phase) lead ||= s.tick
            if (overBridge(s, b) === cue.animals) tail ||= s.tick
            if (b.parade[0]?.arrived) musicians ||= s.tick
          } else {
            if (b.parade[0]?.arrived) guests ||= s.tick
            if (b.parade[1]?.arrived) herd ||= s.tick
          }
        })
        console.log(
          [
            seed,
            delay,
            first,
            choice,
            b.scenario,
            s.tick,
            b.lost ?? b.mode,
            bookmarks,
            b.reversedAt,
            guests,
            herd,
            lead,
            tail,
            musicians,
            b.heldSites[1],
            b.heldSites[2],
          ].join(','),
        )
        if (b.mode === 'won') {
          if (first) {
            assert.ok(lead > 0 && tail > lead)
            assert.equal(!!musicians, first === 'B')
            assert.equal(b.heldSites[1], first === 'B' ? 'band' : 'jewels')
            assert.equal(b.heldSites[2], choice === 'A' ? 'bells' : 'wine')
          } else {
            assert.ok(guests > 0 && herd > 0 && b.reversedAt)
            assert.equal(b.heldSites[1], choice === 'A' ? 'rose' : 'jewels')
          }
          wins++
        }
        checks += bookmarks
      }
  }
console.error(wins, 'wins', checks, 'checkpoint restores')
assert.equal(wins, 90)
