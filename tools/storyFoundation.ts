// bun tools/storyFoundation.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/foundation.csv"
import { strict as assert } from 'node:assert'
import { foundation as fair } from '../src/data/stories'
import { hopefuls } from '../src/data/storyGuests'
import { fieldLots } from '../src/data/storyMaps'
import { complete } from '../src/sim/settlement'
import { landowner, resolve } from '../src/sim/stories'
import { sq } from '../src/sim/terrain'
import { atCheckpoint, fromRoute, play } from '../tests/storyPlay'

let wins = 0,
  checks = 0,
  total = 0
console.log(
  'seed,delay,previous,hostess,owner,order,tick,result,restores,delivery,kitchen,laid,raid,repelled,hallDamage,roof,safe,commissionDamage,crew,army,hallLot,roofLot',
)
for (const seed of [9, 79468, 298784])
  for (const delay of [0, 60, 120, 180]) {
    for (const orders of ['AAA', 'AAB', 'ABA', 'ABB', 'BAA', 'BAB', 'BBA', 'BBB'])
      for (const owner of ['Both', 'Yrsa', 'Autumn'] as const)
        for (const choice of ['A', 'B'] as const) {
          const run = { ...fromRoute('AAAAAAABBBB', 0), orders, owner, seed }
          const plot = choice === 'A' ? 'stand' : 'build'
          const { player, hostess } = resolve(run)
          let laid = 0,
            roof = 0,
            damage = 0,
            second = 0,
            restores = 0
          const { b, s, bookmarks } = play(run, choice, true, delay, (s, b) => {
            const f = b.foundation!
            const hall = s.sites.find((v) => v.id === b.works?.settle)
            const yard = s.sites.find((v) => v.id === b.works?.[plot])
            if (hall && !laid) {
              assert.equal(hall.court, player)
              assert.equal(hall.kind, 'hall')
              assert.equal(f.raid.length, hopefuls.length)
              assert.ok(f.delivered && f.delivered < s.tick)
              atCheckpoint(s, b, run)
              restores++
              laid = s.tick
            }
            if (yard && complete(yard) && !roof) {
              assert.equal(yard.court, choice === 'A' ? player : landowner(run, 'build'))
              assert.equal(f.riders.length, fair.riders)
              assert.ok(b.elapsed <= fair.roof)
              atCheckpoint(s, b, run)
              restores++
              roof = b.elapsed
            }
            damage = Math.max(damage, hall?.loss ?? 0)
            second = Math.max(second, yard?.loss ?? 0)
          })
          const f = b.foundation!
          const hall = s.sites.find((v) => v.id === b.works?.settle)
          const yard = s.sites.find((v) => v.id === b.works?.[plot])
          console.log(
            [
              seed,
              delay,
              orders,
              hostess,
              owner,
              choice,
              s.tick,
              b.lost ?? b.mode,
              bookmarks + restores,
              f.delivered,
              f.meals,
              laid,
              f.raid.length,
              f.repelled,
              damage,
              roof,
              f.safe,
              second,
              s.workers.filter((w) => !w.aboard).length,
              s.war.army.length,
              hall && sq(hall, fieldLots.settle) === 0,
              yard && sq(yard, fieldLots[plot]) === 0,
            ].join(','),
          )
          if (b.mode === 'won') {
            assert.ok(hall && complete(hall) && yard && complete(yard))
            assert.equal(f.meals > 0, orders[2] === 'A')
            assert.ok(f.repelled && f.safe && f.repelled < f.safe)
            wins++
          }
          total++
          checks += bookmarks + restores
        }
  }
console.error(wins, 'wins out of', total, checks, 'checkpoint restores')
assert.equal(wins, total)
