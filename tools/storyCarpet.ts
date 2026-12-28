// bun tools/storyCarpet.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/carpet.csv"
import { strict as assert } from 'node:assert'
import { factionSlug } from '../src/data/dynasty'
import { evening } from '../src/data/stories'
import { resolve } from '../src/sim/stories'
import { royalLift } from '../src/sim/storyCarpet'
import { atCheckpoint, fromRoute, play } from '../tests/storyPlay'

let wins = 0,
  checks = 0,
  total = 0
console.log(
  'seed,delay,previous,hostess,owner,order,tick,result,restores,posted,board,cross,land,passengers,bodyguard,queenHealth,gate',
)
for (const seed of [9, 79468, 298784])
  for (const delay of [0, 30, 60, 120])
    for (const route of ['AAAAAAABBBB', 'AABAAAABBBB'])
      for (const owner of ['Both', 'Yrsa', 'Autumn'] as const)
        for (const choice of ['A', 'B'] as const) {
          const run = { ...fromRoute(route, 7), owner, seed }
          let boarded = 0,
            crossed = 0,
            landed = 0,
            restores = 0
          const { s, b, bookmarks } = play(run, choice, true, delay, (s, b) => {
            if (s.aboard) {
              const air = royalLift(s, b)!
              assert.equal(s.aboard, b.navy)
              assert.deepEqual(s.position, air.position)
              assert.deepEqual(
                b.crewIds,
                air.passengers?.map((v) => v.id),
              )
              if (!boarded) boarded = s.tick
              if (!crossed && air.position.x > evening.wall) {
                crossed = s.tick
                atCheckpoint(s, b, run)
                restores++
              }
            }
            if (!landed && b.landed) {
              landed = s.tick
              assert.deepEqual(b.crewIds, b.landed)
              assert.equal(s.aboard, undefined)
              atCheckpoint(s, b, run)
              restores++
            }
          })
          const alive = s.war.army.filter((u) => u.hp && b.landed?.includes(u.id))
          const gate = s.realm.works.find((w) => w.service && w.kind === 'gate')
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
              b.guards?.length,
              boarded,
              crossed,
              landed,
              b.landed?.length,
              alive.length,
              s.war.yrsa.hp,
              gate?.rival ? 'closed' : gate ? 'open' : 'missing',
            ].join(','),
          )
          total++
          checks += restores + bookmarks
          if (
            b.mode === 'won' &&
            alive.length &&
            boarded &&
            crossed > boarded &&
            landed > crossed &&
            b.control?.gate === factionSlug('persia') &&
            gate &&
            !gate.rival
          )
            wins++
        }
console.error({ wins, total, checks })
assert.equal(wins, total)
