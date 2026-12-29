// bun tools/storyArch.ts > street-split.csv
// Play each position to the first real hold. Branch each checkpoint in
// memory to withdraw from one post, split a column or take away the fan.
import { strict as assert } from 'node:assert'
import { field, choreography as cue } from '../src/data/stories'
import { dispatch, objectiveHeld, helpStand } from '../src/sim/storyBattle'
import { landowner, resolve } from '../src/sim/stories'
import { atCheckpoint, fromRoute, play } from '../tests/storyPlay'
import { fightOn, leavePost } from '../tests/storyRetake'
import { cutOff, leaveSquare, withdraw } from '../tests/storyFestival'

const posts = ['wharf', 'crossing', 'outpost'] as const
let count = 0,
  errors = 0
console.log(
  'orders,owner,tactic,point,step,tick,responders,retained,withdrawal,peakDanger,recoveredTicks,finalTicks,result',
)
for (const lead of ['AAA', 'AAB'])
  for (const owner of ['Both', 'Yrsa', 'Autumn'] as const)
    for (const votes of ['AAA', 'BBB'])
      for (const choice of ['A', 'B'] as const) {
        const r = { ...fromRoute(lead + 'BABBB' + votes), owner }
        assert.equal(resolve(r).id, 'Street')
        const seen = new Set<string>()
        const playthrough = play(r, choice, true, 30, (s, b) => {
          function report(
            label: string,
            start: number,
            responders: number,
            retained: number,
            withdrawal: string,
            peak: number,
            recovered: number,
            end: number,
            result: string,
            ok: boolean,
          ) {
            seen.add(label)
            console.log(
              [
                r.orders,
                owner,
                choice,
                label,
                b.phase,
                start,
                responders,
                retained,
                withdrawal,
                peak,
                recovered - start,
                end - start,
                result,
              ].join(','),
            )
            count++
            if (!ok) errors++
          }
          if (b.phase === 3 && b.held === 48 && !seen.has('wharf')) {
            for (const [index, post] of posts.entries()) {
              const cp = leavePost(s, b, r, index)
              const now = cp.s.tick
              const orders = dispatch(cp.s, r, cp.b, index)
              const ids = orders.flatMap((cmd) => (cmd.type === 'march' ? cmd.ids : []))
              const held = () => cp.b.flags.filter((v, j) => v && j !== index).length
              let first = 0,
                retained = held()
              assert.ok(!cp.b.held && !cp.b.flags[index])
              assert.equal(cp.b.control?.[post], landowner(r, post))
              for (let i = 0; i < 460 && cp.b.phase === 3 && cp.b.mode === 'play'; i++) {
                fightOn(cp.s, cp.b, r, i ? [] : orders)
                if (cp.b.phase === 3) retained = Math.min(retained, held())
                if (cp.b.held === 1) first = cp.s.tick
              }
              const ok =
                cp.b.phase === 4 &&
                retained === 2 &&
                !!first &&
                cp.s.tick - first + 1 === field.defend &&
                ids.length > 0
              report(
                post,
                now,
                ids.length,
                retained,
                '-',
                0,
                first,
                cp.s.tick,
                cp.b.phase === 4 ? 'held' : (cp.b.lost ?? cp.b.mode),
                ok,
              )
            }
          }
          if (b.phase !== 6) return
          if (!b.elapsed)
            for (const index of [0, 1]) {
              const cp = cutOff(s, b, r, choice, index)
              const now = cp.s.tick
              const withdrawal = atCheckpoint(cp.s, cp.b, r)
              withdraw(withdrawal.s, withdrawal.b, r, index)
              const isolated = withdrawal.b.parade[index]!
              for (let i = 0; i < 590 && withdrawal.b.mode === 'play' && !isolated.arrived; i++)
                fightOn(withdrawal.s, withdrawal.b, r)
              const unaided = isolated.arrived ? 'arrived' : (withdrawal.b.lost ?? withdrawal.b.mode)
              const orders = helpStand(cp.s, cp.b, index)
              const responders = orders[0]?.type === 'march' ? orders[0].ids : []
              const party = cp.b.parade[index]!
              let peak = party.danger,
                first = 0
              // Clear the isolated rider with a pair, then order the
              // main company forward to face the attack at the arch.
              for (let i = 0; i < 590 && cp.b.mode === 'play' && !party.arrived; i++) {
                const advance = cp.s.tick === first ? dispatch(cp.s, r, cp.b, 0) : []
                fightOn(cp.s, cp.b, r, i ? advance : orders)
                peak = Math.max(peak, party.danger)
                if (!first && !party.danger) first = cp.s.tick
                if (cp.b.alignedAt === cp.s.tick) atCheckpoint(cp.s, cp.b, r)
              }
              const ok =
                party.arrived &&
                cp.b.parade.every((p) => p.arrived) &&
                !!first &&
                peak < cue.escortDanger &&
                responders.length === 2 &&
                ['arrived', 'column'].includes(unaided)
              report(
                party.role,
                now,
                responders.length,
                Number(cp.b.parade[1 - index]!.arrived),
                unaided,
                peak,
                first,
                cp.s.tick,
                party.arrived ? 'arrived' : (cp.b.lost ?? cp.b.mode),
                ok,
              )
            }
          if (b.held === 55 && !seen.has('fan'))
            for (const lost of [false, true]) {
              const cp = leaveSquare(s, b, r, lost)
              const now = cp.s.tick
              assert.equal(objectiveHeld(cp.s, cp.b, 0), false)
              const orders = dispatch(cp.s, r, cp.b, 0, true)
              const responders = orders[0]?.type === 'march' ? orders[0].ids : []
              let first = 0,
                retained = 2
              for (let i = 0; i < 495 && cp.b.mode === 'play'; i++) {
                fightOn(cp.s, cp.b, r, i ? [] : orders)
                retained = Math.min(retained, cp.b.parade.filter((p) => p.arrived).length)
                if (cp.b.held === 1) first = cp.s.tick
              }
              const ok =
                cp.b.mode === 'won' &&
                !!first &&
                cp.s.tick - first + 1 === field.defend &&
                retained === 2 &&
                responders.length === 1
              report(
                lost ? 'fallen' : 'fan',
                now,
                responders.length,
                retained,
                '-',
                0,
                first,
                cp.s.tick,
                cp.b.lost ?? cp.b.mode,
                ok,
              )
            }
        })
        assert.equal(playthrough.b.mode, 'won')
        assert.equal(seen.size, 7)
      }
console.error({ count, errors })
assert.equal(count, 168)
assert.equal(errors, 0)
