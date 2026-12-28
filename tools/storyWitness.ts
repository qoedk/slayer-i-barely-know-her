// bun tools/storyWitness.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/witness.csv"
// Seed 9, Normal. The two arrivals must be different living escorts.
import { strict as assert } from 'node:assert'
import { fromRoute, play } from '../tests/storyPlay'
import { resolve, landowner } from '../src/sim/stories'
import { sq } from '../src/sim/terrain'
import { interview, operations as op } from '../src/data/stories'
let won = 0,
  checkpoints = 0,
  sighted = 0
console.log(
  'delay,prefix,owner,role,order,interview,result,tick,checkpoints,troops,watched,attacked,spotted,guide,porter',
)
for (const wait of [0, 60, 120, 180])
  for (const prefix of ['AAAAAA', 'AABAAA', 'AAAAAB', 'AABAAB'])
    for (const owner of ['Yrsa', 'Autumn', 'Both'] as const)
      for (const choice of ['A', 'B'] as const) {
        const r = { ...fromRoute(prefix + 'AAAAA', 6), owner }
        const hall = prefix.endsWith('A')
        let attacked = 0,
          spotted = 0
        const { s, b, bookmarks } = play(r, choice, true, wait, (s, b) => {
          if (b.phase !== 2 || !b.elapsed) return
          if (b.elapsed === 1) {
            assert.equal(b.caution, hall ? 'orchardGate' : 'bridge')
            assert.equal(b.interview!.watch.length, hall ? 0 : interview.posts.length * op.patrol)
            for (const id of b.interview!.watch)
              assert.equal(s.war.army.find((u) => u.id === id)!.court, landowner(r, 'wharf'))
          }
          if (!b.sent) return
          attacked ||= b.sent
          if (
            !spotted &&
            s.war.guards.some((g) => b.reserve!.includes(g.id) && sq(g.home, b.cargo[1]!.at) === 0)
          )
            spotted = s.tick
        })
        const team = b.interview!
        console.log(
          [
            wait,
            prefix,
            owner,
            resolve(r).hostess === 'Sari' ? 'Hostess' : 'Contender',
            choice,
            hall ? 'silver' : 'docks',
            b.lost ?? b.mode,
            s.tick,
            bookmarks,
            s.war.army.length,
            team.watch.length,
            attacked,
            spotted,
            ...(team.arrived ?? []),
          ].join(','),
        )
        assert.equal(b.mode, 'won')
        assert.equal(b.pending, choice)
        assert.ok(attacked)
        assert.equal(new Set(team.arrived).size, 2)
        assert.ok(team.arrived!.every((id) => s.war.army.some((u) => u.id === id && u.hp)))
        won++
        checkpoints += bookmarks
        if (spotted) sighted++
      }
console.error({ won, checkpoints, sighted })
