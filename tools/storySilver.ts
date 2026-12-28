// bun tools/storySilver.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/silver.csv"
// Seed 9. Round-trip every checkpoint including the joint change of command.
import { strict as assert } from 'node:assert'
import { fromRoute, play } from '../tests/storyPlay'
import { landowner } from '../src/sim/stories'
import { silver, choreography } from '../src/data/stories'
import { complete } from '../src/sim/settlement'
let won = 0,
  checkpoints = 0
console.log(
  'delay,previous,owner,order,result,tick,checkpoints,troops,release,oreAfter,landing,seized,handover,road,retaken,wharf,mine,turned',
)
for (const delay of [0, 60, 120, 180])
  for (const previous of ['A', 'B'])
    for (const owner of ['Yrsa', 'Autumn', 'Both'] as const)
      for (const choice of ['A', 'B'] as const) {
        const r = { ...fromRoute('AAAA' + previous + 'AAAAAA', 5), owner }
        let release = 0,
          stock = 0,
          seized = 0,
          handover = 0,
          road = 0
        const { s, b, bookmarks } = play(r, choice, true, delay, (s, b) => {
          if (b.convoy!.released) release ||= s.tick
          if (b.phase === 1 && !b.elapsed) stock = s.stock.ore
          if (b.convoy!.seized) seized ||= s.tick
          if (b.shift) handover ||= s.tick
          if (b.sent) road ||= s.tick
        })
        const c = b.convoy!
        console.log(
          [
            delay,
            previous,
            owner,
            choice,
            b.lost ?? b.mode,
            s.tick,
            bookmarks,
            s.war.army.length,
            release,
            stock,
            b.landed?.length ?? 0,
            seized,
            handover,
            road,
            c.retaken,
            b.control?.wharf,
            b.control?.mine,
            c.turned?.length ?? 0,
          ].join(','),
        )
        assert.equal(b.mode, 'won')
        assert.equal(b.pending, choice)
        assert.ok(release && seized && road)
        assert.equal(!!handover, owner === 'Both')
        assert.equal(stock, choreography.resources.ore + silver.ore * silver.bays.length)
        assert.equal(b.landed?.length ?? 0, owner === 'Autumn' ? 0 : silver.party)
        assert.equal(c.turned?.length ?? 0, owner === 'Yrsa' ? 0 : silver.trap)
        for (const m of ['wharf', 'mine'] as const) {
          const site = s.sites.find((v) => v.id === b.works![m])!
          assert.ok(complete(site))
          assert.equal(site.court ?? s.realm.setup.faction, landowner(r, m))
          assert.equal(b.control![m], landowner(r, m))
        }
        won++
        checkpoints += bookmarks
      }
console.error({ won, checkpoints })
