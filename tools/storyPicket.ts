// bun tools/storyPicket.ts [split|relief]
// The ordinary chapter matrix lives in storyCarpet.ts. Here we vary the
// tick of every March, then the gap between the two independent buttons.
import { strict as assert } from 'node:assert'
import { field } from '../src/data/stories'
import { locationOf } from '../src/data/storyMaps'
import { start, type Order } from '../src/sim/harbour'
import { resolve, setupFor } from '../src/sim/stories'
import { dispatch, order, prepare, resume } from '../src/sim/storyBattle'
import { boardingParty } from '../src/sim/storyCarpet'
import { closeTo } from '../src/sim/storyEvents'
import { atCheckpoint, fromRoute, march, play } from '../tests/storyPlay'
import { fightOn } from '../tests/storyRetake'

const split = process.argv[2]
assert(!split || split === 'split' || split === 'relief')
let wins = 0,
  total = 0
console.log(
  split
    ? 'seed,hostess,prefix,owner,order,wait,queen,flank,result,tick,reads,board,embarked,health,aid'
    : 'seed,delay,hostess,prefix,owner,order,result,tick,reads,board,embarked,guards,queen,checkpoint,switchback',
)
for (const prefix of ['AABAAAA', 'AAAAAAA']) {
  const r = fromRoute(prefix + 'BBBB', 7)
  const { hostess } = resolve(r)
  if (!split) {
    for (let wait = 0; wait <= 180; wait++) {
      let board = 0
      const choice = wait % 2 ? 'A' : 'B'
      const { b, s, bookmarks } = play(r, choice, true, wait, (s) => {
        if (!board && s.aboard) board = s.tick
      })
      const mounted = s.war.army.filter((u) => u.hp && u.role === 2)
      const posted = mounted.filter((u) => closeTo(u.position, locationOf('switchback'), field.radius))
      console.log(
        [
          r.seed,
          wait,
          hostess,
          prefix,
          r.owner,
          choice,
          b.lost ?? b.mode,
          s.tick,
          bookmarks,
          board,
          b.landed?.length ?? 0,
          mounted.length,
          s.war.yrsa.hp,
          boardingParty(s, b).length,
          posted.length,
        ].join(','),
      )
      total++
      if (b.mode === 'won') wins++
    }
    continue
  }
  for (const wait of [0, 20, 40, 60, 90, 120])
    for (const gap of [0, 6, 12, 24, 40, 60, 90, 120])
      for (const flankFirst of gap ? [false, true] : [false]) {
        const choice = flankFirst ? 'A' : 'B'
        const queen = wait + (flankFirst ? gap : 0),
          flank = wait + (!flankFirst ? gap : 0)
        let s = start(setupFor(r)),
          b = prepare(s, r),
          board = 0,
          reads = 0,
          aid = 0
        resume(r, b)
        while (b.mode !== 'won' && b.mode !== 'lost' && s.tick < 7000) {
          if (b.mode === 'pledge') {
            resume(r, b)
            continue
          }
          if (b.mode === 'reveal') b.mode = 'order'
          if (b.mode === 'order') {
            assert(order(r, b, 'takeover8', choice))
            continue
          }
          let cmd: Order[] = []
          if (b.phase === 1) {
            if (b.elapsed === queen) cmd.push(...dispatch(s, r, b, 0))
            if (b.elapsed === flank) cmd.push(...dispatch(s, r, b, 1))
            if (split === 'relief' && b.elapsed === 760) {
              for (const i of [0, 1])
                if (!b.flags[i]) {
                  cmd.push(...dispatch(s, r, b, i))
                  aid += i + 1
                }
            }
          } else if (b.elapsed === wait) cmd = march(s, r, b)
          fightOn(s, b, r, cmd)
          if (!board && s.aboard) board = s.tick
          if (b.mode === 'play' && (b.elapsed === 1 || (b.phase === 1 && b.elapsed === wait + gap + 1))) {
            const cp = atCheckpoint(s, b, r)
            s = cp.s
            b = cp.b
            reads++
          }
        }
        console.log(
          [
            r.seed,
            hostess,
            prefix,
            r.owner,
            choice,
            wait,
            queen,
            flank,
            b.lost ?? b.mode,
            s.tick,
            reads,
            board,
            b.landed?.length ?? 0,
            s.war.yrsa.hp,
            aid,
          ].join(','),
        )
        total++
        if (b.mode === 'won') wins++
        // A late flank can cost the Queen or her bodyguard in battle.
        // A quick pair of orders should work in either sequence.
        if (gap <= 24) assert.equal(b.mode, 'won')
        if (split === 'relief') assert.notEqual(b.lost, 'time')
      }
}
console.error({ wins, total })
if (!split) assert.equal(wins, total)
