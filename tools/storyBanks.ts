// bun tools/storyBanks.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/banks.csv"
import { strict as assert } from 'node:assert'
import { landowner, resolve } from '../src/sim/stories'
import { fromRoute, play, atCheckpoint } from '../tests/storyPlay'
import { banks } from '../src/data/stories'
import { complete } from '../src/sim/settlement'
import { crew } from '../src/sim/storyEvents'
let total = 0,
  wins = 0,
  reads = 0,
  attacks = 0
console.log(
  'seed,delay,previous,hostess,owner,order,tick,result,restores,under,gate,ashore,outpost,charge,repelled,wharf,mine,rightBank,bridge,army',
)
for (const seed of [9, 79468, 298784])
  for (const wait of [0, 30, 60, 120])
    for (const path of ['AAAAAAABBBB', 'AABAAAABBBB'])
      for (const owner of ['Both', 'Yrsa', 'Autumn'] as const)
        for (const choice of ['A', 'B'] as const) {
          const r = { ...fromRoute(path, 8), seed, owner }
          let outpost = 0,
            extra = 0,
            opposition = 0
          const { s, b, bookmarks } = play(r, choice, true, wait, (s, b) => {
            const x = b.river!
            if (!b.landed && owner !== 'Autumn') {
              assert.equal(s.aboard, b.flagship)
              assert.equal(crew(s, b)?.crew.length, banks.settlers)
              assert.equal(crew(s, b)?.army.length, banks.escort)
            }
            const fort = s.sites.find((v) => v.id === b.works?.outpost)
            if (!outpost && fort && complete(fort)) outpost = s.tick
            if ([x.horn, x.under, x.sentry, x.ashore, x.cleared, outpost].includes(s.tick)) {
              atCheckpoint(s, b, r)
              extra++
            }
            if (x.horn === s.tick)
              opposition = s.war.guards.filter((g) => g.hp && x.riders.includes(g.id)).length
          })
          total++
          const x = b.river!,
            c = b.control!
          console.log(
            [
              seed,
              wait,
              r.orders,
              resolve(r).hostess,
              owner,
              choice,
              s.tick,
              b.lost ?? b.mode,
              extra + bookmarks,
              x.under,
              x.sentry,
              x.ashore,
              outpost,
              x.horn,
              x.cleared,
              c.wharf,
              c.mine,
              c.outpost,
              c.crossing,
              s.war.army.filter((u) => u.hp).length,
            ].join(','),
          )
          reads += extra + bookmarks
          if (opposition) attacks++
          if (b.mode !== 'won') continue
          for (const key of ['wharf', 'mine', 'outpost'] as const) {
            const lot = s.sites.find((v) => v.id === b.works?.[key])!
            assert.equal(lot.court, landowner(r, key))
            assert.ok(complete(lot))
            assert.equal(c[key], lot.court)
          }
          assert.equal(c.crossing, landowner(r, 'crossing'))
          if (owner === 'Autumn')
            assert.ok(b.heldSites.includes('gap') && b.heldSites.includes('hedge') && !x.under)
          else {
            assert.ok(x.under! < x.ashore!)
            if (owner === 'Both') assert.ok(x.sentry! <= x.under!)
            else assert.ok(b.heldSites.includes('upriver'))
          }
          assert.ok(x.cleared! >= x.horn! && x.horn! > outpost)
          wins++
        }
console.error({ total, wins, reads, attacks })
assert.equal(wins, total)
