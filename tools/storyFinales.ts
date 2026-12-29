// bun tools/storyFinales.ts Crown > title.csv
// Rotate a third court and terrain seed across the casting desk. Within each
// pairing compare the same orders at the same pace, varying only the last
// two decisions. Failures are part of the record and set a non-zero status.
import { strict as assert } from 'node:assert'
import { factions } from '../src/data/dynasty'
import { field, operations } from '../src/data/stories'
import { plan } from '../src/sim/storyBattle'
import { resolve } from '../src/sim/stories'
import { crew } from '../src/sim/storyEvents'
import { atCheckpoint, fromRoute, play } from '../tests/storyPlay'

const ending = process.argv[2]
assert.ok(ending === 'Crown' || ending === 'Courts' || ending === 'Pact')
const prefix = { Crown: 'ABAAAB', Courts: 'AAABAA', Pact: 'AABAAA' }[ending]
const post = { Crown: 'tower', Courts: 'first', Pact: 'yard' }[ending]
let cases = 0,
  wins = 0,
  reads = 0
console.log(
  'scenario,hero,friend,rival,seed,delay,previous,order,result,tick,reads,troops,' +
    'starts,reserve,firstHold,broken,lastHold,passengers,salvo',
)
for (const hero of factions)
  for (const friend of factions) {
    if (hero === friend) continue
    const third = (n: number) => factions[(hero + n) % factions.length]!
    const rival = third(7) === friend ? third(13) : third(7)
    const seed = [9, 79468, 298784][(hero + 2 * friend) % 3]!
    const wait = [0, 30, 60, 120][(hero + 3 * friend + Math.floor(hero / 5)) % 4]!
    for (const benefit of ['A', 'B'])
      for (const tactic of ['A', 'B'] as const) {
        const r = { ...fromRoute(prefix + benefit), hero, friend, rival, seed }
        assert.equal(resolve(r).id, ending)
        const stages = plan(r, tactic).stages
        const last = stages.length - 1
        let sent = 0,
          first = 0,
          broken = 0,
          hold = 0,
          extra = 0,
          passengers = 0
        const { b, s, split, bookmarks } = play(r, tactic, true, wait, (state, battle) => {
          const check = () => {
            extra++
            return atCheckpoint(state, battle, r)
          }
          if (state.tick === 1) {
            assert.equal(battle.assists.includes('marine'), benefit === 'A')
          }
          if (battle.phase === (ending === 'Pact' ? 0 : 1) && battle.elapsed === 1) {
            assert.equal(battle.recalled, benefit === 'B' ? post : undefined)
          }
          if (ending === 'Crown' && tactic === 'A' && !passengers && battle.crewIds?.length) {
            const copy = check()
            const people = crew(copy.s, copy.b)!.army
            assert.deepEqual(
              people.map((u) => u.id),
              battle.crewIds,
            )
            assert.ok(people.every((u) => u.court === r.rival))
            assert.equal(people.length, operations.guard)
            passengers = people.length
          }
          if (ending === 'Pact' && battle.roll?.length && battle.roll.length > passengers) {
            const copy = check()
            assert.deepEqual(crew(copy.s, copy.b)?.crew, battle.roll)
            passengers = battle.roll.length
          }
          if (battle.phase !== last) return
          if (!sent && battle.sent) {
            sent = battle.sent
            assert.ok(check().b.reserve?.length)
          }
          if (battle.held) {
            assert.ok(battle.flags.every(Boolean) && !battle.contested?.some(Boolean))
            if (!hold) {
              hold = state.tick
              first ||= hold
            }
            if (battle.held === stages[last]!.ticks - 1) assert.equal(check().b.held, battle.held)
          } else if (hold) {
            broken++
            hold = 0
          }
        })
        cases++
        reads += bookmarks + extra
        if (b.mode === 'won') {
          wins++
          if (ending !== 'Pact') {
            assert.ok(sent)
            assert.equal(s.tick - hold + 1, ending === 'Crown' ? field.hold : field.defend)
          }
          if (ending === 'Crown') {
            if (tactic === 'A') {
              assert.ok(passengers)
              assert.deepEqual(b.landed, b.crewIds)
            } else assert.ok(b.assists.includes('colours'))
          } else if (ending === 'Courts') assert.equal(!!b.salvo, tactic === 'A')
          else {
            assert.equal(passengers, 6)
            assert.equal(s.aboard, undefined)
          }
        }
        console.log(
          [
            ending,
            hero,
            friend,
            rival,
            seed,
            wait,
            r.orders,
            tactic,
            b.lost ?? b.mode,
            s.tick,
            bookmarks + extra,
            s.war.army.filter((u) => u.hp).length,
            split.join(' '),
            sent,
            first,
            broken,
            hold,
            passengers,
            b.salvo ?? 0,
          ].join(','),
        )
      }
  }
console.error({ ending, cases, wins, reads })
if (wins !== cases) process.exitCode = 1
