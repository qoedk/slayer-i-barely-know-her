// bun tools/storyBlockade.ts > "campaigns/Campaign - Neighbourhood Takeover/evidence/lotus.csv"
// Test every combination of lead, toast, building and rescue at four command delays.
import { strict as assert } from 'node:assert'
import { fromRoute, play } from '../tests/storyPlay'
import { resolve } from '../src/sim/stories'
import { guns } from '../src/sim/storyNaval'
import { crew } from '../src/sim/storyEvents'
import { pools } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
let count = 0,
  checkpoints = 0
console.log(
  'delay,prefix,lead,toast,building,order,result,tick,checkpoints,troops,hull,guns,fire,gardenHits,rescueHits,block,ashore,landing,judgesZ',
)
for (const delay of [0, 60, 100, 180])
  for (const prefix of ['AAAA', 'AABA', 'ABAA', 'BBBA', 'AAAB', 'AABB', 'ABAB', 'BBBB'])
    for (const choice of ['A', 'B'] as const) {
      const r = fromRoute(prefix + 'AAAAAAA', 4)
      const x = resolve(r)
      const shots: string[] = []
      const { s, b, bookmarks } = play(r, choice, true, delay, (s, b) => {
        const hit = b.pools!.last
        if (hit?.tick === s.tick) shots.push(hit.tick + '-' + hit.hit)
      })
      const sea = b.pools!
      const chain = prefix.endsWith('A')
      const drum = prefix[1] === 'A'
      console.log(
        [
          delay,
          prefix,
          x.hostess === 'Shah' ? 'Sari' : 'Shah',
          drum ? 'drummer' : 'fountain',
          chain ? 'chain' : 'timber',
          choice,
          b.lost ?? b.mode,
          s.tick,
          bookmarks,
          s.war.army.length,
          crew(s, b)?.hp,
          guns(s, b)?.hp ?? 0,
          shots.join(' '),
          sea.garden,
          sea.damage,
          sea.stopped,
          sea.rescued ? sea.stranded.length : 0,
          b.landed?.length ?? 0,
          sea.pavilion.z.toFixed(2),
        ].join(','),
      )
      assert.equal(b.mode, 'won')
      assert.equal(sea.rescued, chain)
      assert.equal(sea.stopped, drum)
      assert.equal(b.pending, choice)
      assert.equal(sea.stranded.length, chain ? pools.landingParty : 0)
      if (choice === 'A') {
        assert.ok(Math.abs(sea.pavilion.z - at('tow').z + pools.cable) < 1e-5)
        assert.ok(sea.wake?.length)
      } else {
        assert.equal(b.landed?.length, pools.landingParty)
        assert.deepEqual(sea.pavilion, pools.pavilion)
      }
      count++
      checkpoints += bookmarks
    }
console.error({ won: count, checkpoints })
