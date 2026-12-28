// bun tools/storyCasting.ts 2 > departure.csv
// One mission for every ordered pair available at the casting desk.
// The two tactics share a seed, prefix and command delay for comparison.
import { strict as assert } from 'node:assert'
import { factions } from '../src/data/dynasty'
import { departure } from '../src/data/stories'
import { water } from '../src/sim/terrain'
import { crew } from '../src/sim/storyEvents'
import { atCheckpoint, fromRoute, play, reference } from '../tests/storyPlay'

const chapter = Number(process.argv[2] ?? 2)
assert.ok(Number.isInteger(chapter) && chapter > 0 && chapter <= 8)
let cases = 0,
  wins = 0,
  restores = 0
console.log(
  'scenario,hero,friend,rival,seed,delay,previous,order,result,tick,restores,army,board,launch,cleared,post,escort,health,shots',
)
for (const hero of factions)
  for (const friend of factions) {
    if (hero === friend) continue
    const rival = factions.find((id) => id !== hero && id !== friend)!
    const seed = [9, 79468, 298784][(hero + 2 * friend) % 3]!
    const wait = [0, 30, 60, 120][(hero + 3 * friend) % 4]!
    const route =
      chapter === 8
        ? reference[(hero + friend) % 3]!
        : Array.from({ length: 7 }, (_, i) => (((hero * 19 + friend) >> i) & 1 ? 'A' : 'B')).join('')
    const r = { ...fromRoute(route, chapter - 1), seed, hero, friend, rival }
    for (const choice of ['A', 'B'] as const) {
      cases++
      let extra = 0
      const { b, s, bookmarks } = play(r, choice, true, wait, (s, b) => {
        const x = b.departure
        if (!x || !s.tick) return
        if (x.launch === s.tick || x.sailed === s.tick) {
          atCheckpoint(s, b, r)
          extra++
          assert.equal(crew(s, b)?.court, hero)
          assert.equal(s.aboard, b.flagship)
          assert.equal(x.post, choice === 'A' ? 'riverGate' : 'hillFort')
          for (const [i, id] of x.letters.entries()) {
            const v = s.realm.ships.find((v) => v.id === id)!
            assert.equal(v.court, friend)
            assert.ok(water(v))
            assert.ok(v.path.every(water))
            if (x.launch === s.tick) assert.ok(v.path.length)
            if (x.sailed) assert.deepEqual({ x: v.x, z: v.z }, departure.channels[i]!.to)
          }
        }
      })
      restores += bookmarks + extra
      const x = b.departure
      console.log(
        [
          b.scenario,
          hero,
          friend,
          rival,
          seed,
          wait,
          r.orders || '-',
          choice,
          b.lost ?? b.mode,
          s.tick,
          bookmarks + extra,
          s.war.army.filter((u) => u.hp).length,
          x?.board,
          x?.launch,
          x?.sailed,
          x?.post,
          b.crewIds?.length,
          crew(s, b)?.hp,
          x?.shots,
        ].join(','),
      )
      if (b.mode !== 'won') continue
      if (x) {
        assert.ok(x.board! < x.launch! && x.sailed! > x.launch!)
        assert.equal(extra, 2)
        assert.equal(b.control![x.post!], friend)
        assert.deepEqual(
          crew(s, b)!.army.map((u) => u.id),
          b.crewIds,
        )
      }
      wins++
    }
  }
console.error({ cases, wins, restores })
assert.equal(cases, factions.length * (factions.length - 1) * 2)
assert.equal(wins, cases)
