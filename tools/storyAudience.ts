import { strict as assert } from 'node:assert'
import { fromRoute, play, atCheckpoint } from '../tests/storyPlay'
import { fightOn } from '../tests/storyRetake'
import { cutOff, leaveSquare, withdraw } from '../tests/storyFestival'
import { helpStand, returnEscort, objectiveHeld } from '../src/sim/storyBattle'
import { resolve } from '../src/sim/stories'
import { choreography as cue } from '../src/data/stories'

// bun tools/storyAudience.ts > audience-split.csv
// Apply the same challenge twice. The withdrawing units can still fight
// back. Record every outcome, including unaided arrivals.
let count = 0,
  errors = 0
console.log(
  'orders,owner,tactic,role,step,tick,dangerAtOrder,withdrawal,withdrawTicks,responders,peakDanger,firstClear,atFountain,otherArrivals,final',
)
for (const lead of ['AAA', 'AAB'])
  for (const owner of ['Both', 'Yrsa', 'Autumn'] as const)
    for (const votes of ['AAA', 'BBB'])
      for (const choice of ['A', 'B'] as const) {
        const r = { ...fromRoute(lead + 'AABBA' + votes), owner }
        assert.equal(resolve(r).id, 'Crowd')
        const seen = new Set<number | string>()
        const run = play(r, choice, true, 30, (s, b) => {
          const index = b.phase - 5
          if (index >= 0 && index < 3 && b.elapsed === 0 && !seen.has(index)) {
            seen.add(index)
            const cut = cutOff(s, b, r, choice, index)
            const idle = atCheckpoint(cut.s, cut.b, r)
            withdraw(idle.s, idle.b, r, index)
            for (let i = 1; i < 400 && idle.b.mode === 'play' && !idle.b.parade[index]!.arrived; i++)
              fightOn(idle.s, idle.b, r)
            const risk = cut.b.parade[index]!.danger
            const withdrawal = idle.b.parade[index]!.arrived ? 'arrived' : (idle.b.lost ?? idle.b.mode)
            const orders = helpStand(cut.s, cut.b, index)
            const responders = orders[0]?.type === 'march' ? orders[0].ids : []
            assert.ok(!responders.includes(cut.b.cargo[0]!.id!))
            fightOn(cut.s, cut.b, r, orders)
            const cp = atCheckpoint(cut.s, cut.b, r)
            let max = 0,
              first = 0
            const party = cp.b.parade[index]!
            for (let i = 0; i < 400 && cp.b.mode === 'play' && !party.arrived; i++) {
              max = Math.max(max, party.danger)
              if (!party.danger && !first) first = cp.s.tick
              fightOn(cp.s, cp.b, r)
            }
            const end = party.arrived ? 'arrived' : (cp.b.lost ?? cp.b.mode)
            console.log(
              [
                r.orders,
                owner,
                choice,
                party.role,
                b.phase,
                s.tick,
                risk,
                withdrawal,
                idle.s.tick - s.tick,
                responders.length,
                max,
                first ? first - s.tick : '-',
                cp.s.tick - s.tick,
                cp.b.parade.filter((p) => p.arrived && p !== party).length,
                end,
              ].join(','),
            )
            count++
            if (
              end !== 'arrived' ||
              !first ||
              max >= cue.escortDanger ||
              !['stand', 'arrived'].includes(withdrawal) ||
              responders.length !== 2
            )
              errors++
          }
          if (b.phase === 7 && b.held === 18 && !seen.has('fan')) {
            seen.add('fan')
            for (const lost of [false, true]) {
              const cp = leaveSquare(s, b, r, lost)
              const now = cp.s.tick
              assert.equal(objectiveHeld(cp.s, cp.b, 0), false)
              const orders = returnEscort(cp.s, cp.b, 0)
              const responders = orders[0]?.type === 'march' ? orders[0].ids : []
              let hold = 0
              for (let i = 0; i < 450 && cp.b.mode === 'play'; i++) {
                fightOn(cp.s, cp.b, r, i ? [] : orders)
                if (!hold && cp.b.held) hold = cp.s.tick
              }
              console.log(
                [
                  r.orders,
                  owner,
                  choice,
                  lost ? 'fallen' : 'fan',
                  b.phase,
                  now,
                  0,
                  '-',
                  '-',
                  responders.length,
                  0,
                  '-',
                  hold ? hold - now : '-',
                  cp.b.parade.filter((p) => p.arrived).length,
                  cp.b.mode,
                ].join(','),
              )
              count++
              if (cp.b.mode !== 'won' || responders.length !== 1) errors++
            }
          }
        })
        assert.equal(run.b.mode, 'won')
        assert.equal(seen.size, 4)
      }
console.error({ count, errors })
assert.equal(count, 120)
if (errors) process.exitCode = 1
