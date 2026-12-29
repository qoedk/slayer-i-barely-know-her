// bun tools/storyContest.ts Judges 0 60 120 > judges.csv
// All three deeds, both Hostesses and every combination of the last three
// earlier decisions. Start at the earned battle, never at the ending.
import { strict as assert } from 'node:assert'
import { panel } from '../src/data/storyGuests'
import { field, operations as op } from '../src/data/stories'
import { plan, objectiveHeld } from '../src/sim/storyBattle'
import { closeTo } from '../src/sim/storyEvents'
import { locationOf } from '../src/data/storyMaps'
import { jointCommand, landowner, resolve, type Run } from '../src/sim/stories'
import { atCheckpoint, fromRoute, play } from '../tests/storyPlay'

const ending = process.argv[2]
assert.ok(ending === 'Judges' || ending === 'Crowd' || ending === 'Street')
const delays = process.argv.length === 3 ? [0, 60] : process.argv.slice(3).map(Number)
assert.ok(delays.every((v) => Number.isSafeInteger(v) && v >= 0))
const choices = ['A', 'B'] as const
const pairs = choices.flatMap((a) => choices.map((b) => a + b))
const effects = pairs.flatMap((pair) => choices.map((c) => pair + c))
const owners = ['Both', 'Yrsa', 'Autumn'] as const
// Use the paths in the Takeover decision table. Judges needs another
// early vote in the BBA row to preserve the same earned ending.
const path = { Judges: 'AAAAB', Crowd: 'AABBA', Street: 'BABBB' }[ending]
function route(first: string, last: string, owner: Run['owner']) {
  const prefix = ending === 'Judges' && last === 'BBA' ? 'BAAAA' : path
  const r = { ...fromRoute(first + prefix + last), owner }
  assert.equal(resolve(r).id, ending)
  return r
}
let cases = 0,
  wins = 0,
  reads = 0
console.log(
  'scenario,hostess,owner,orders,order,delay,role,benefits,result,tick,reads,starts,block,fan,reversed,firstDrop,falseGreen,orderTick,interrupted,waiting,hold,party,watch,arrivals,aligned,health,waitingGuests,fanOnly,otherArrivals,earlyPickup',
)
for (const delay of delays)
  for (const first of ['AAA', 'AAB'])
    for (const owner of owners)
      for (const last of effects)
        for (const choice of choices) {
          const r = route(first, last, owner)
          const x = resolve(r)
          const initiative = plan(r, choice)
          const end = initiative.stages.length - 1
          const signal = last[0] === 'A'
          const foot = last[1] === 'A'
          const adviser = last[2] === 'A'
          const escort = foot ? 'fan' : 'escort'
          let extra = 0,
            bearer = -1,
            interruption = 0,
            lastHold = 0,
            guards = 0,
            arrivals = 0,
            firstDrop = 0,
            green = 0,
            miss = 0
          let shown = false,
            turn = 0,
            others = 0,
            absent = 0,
            peak = 0,
            early = 0
          const { s, b, split, bookmarks } = play(r, choice, true, delay, (s, b) => {
            const save = () => {
              extra++
              const cp = atCheckpoint(s, b, r)
              assert.equal(cp.b.activeCourt, jointCommand(ending, owner, b.phase)?.activeCourt)
              assert.equal(
                cp.b.simultaneous ?? false,
                jointCommand(ending, owner, b.phase)?.simultaneous ?? false,
              )
              return cp
            }
            if (s.tick === 1) {
              assert.equal(b.scheme, escort)
              for (const m of ['wharf', 'mine', 'outpost', 'crossing'] as const)
                assert.equal(b.control?.[m], landowner(r, m))
              if (adviser) assert.equal(b.control?.balcony, x.out)
              else assert.equal(b.control?.reverse, landowner(r, 'gate'))
            }
            if (b.phase === 1 && !b.elapsed) {
              assert.equal(b.heldSites[0], signal ? 'heralds' : 'carts')
              assert.equal(b.block, signal ? undefined : s.tick + op.block)
            }
            if (b.phase === 2 && !b.elapsed) {
              const { b: copy, s: world } = save()
              const fan = copy.cargo[0]!
              assert.equal(fan.source, escort)
              assert.equal(fan.id, copy.bearerGuard?.[0])
              const member = world.war.army.find((u) => u.id === fan.id)!
              bearer = member.court!
              assert.equal(bearer, foot ? x.contender : x.out)
              assert.equal(member.kind, 'guard')
              assert.equal(member.role === 2, !foot)
            }
            if (b.phase === 3 && !b.elapsed) {
              assert.deepEqual(b.heldSites.slice(0, 3), [
                signal ? 'heralds' : 'carts',
                escort,
                adviser ? 'balcony' : 'reverse',
              ])
              assert.equal(!!b.reversedAt, !adviser)
              assert.equal(b.assists.includes('balcony'), adviser)
            }
            if (b.mode === 'order') {
              turn = save().s.tick
              assert.equal(b.pending, undefined)
            }
            if (!firstDrop && b.cargo.some((c) => c.id === undefined)) {
              firstDrop = s.tick
              if (b.mode !== 'lost') save()
            }
            if (
              ending === 'Judges' &&
              b.phase === end - 1 &&
              b.mode === 'play' &&
              b.flags[0] &&
              !b.held &&
              objectiveHeld(s, b, 0)
            )
              early++
            if (b.phase !== end || b.mode !== 'play') return
            if (!shown) {
              const cp = save()
              assert.equal(cp.b.pending, choice)
              if (ending === 'Judges') {
                assert.deepEqual(
                  cp.b.cargo.slice(1).map((c) => c.guest),
                  panel,
                )
                assert.ok((cp.b.turns ?? 0) >= (choice === 'A' ? op.turn : op.drawers))
                assert.equal(cp.b.shieldWall?.length, choice === 'A' ? op.guard : undefined)
              }
              shown = true
            }
            if (b.sent === s.tick || b.alignedAt === s.tick) save()
            if (b.flags[0]) {
              const finish = locationOf(initiative.stages[end]!.targets[0]!)
              const away = b.cargo.filter((c) => c.id === undefined || !closeTo(c.at, finish, field.arrival))
              const guests = away.filter((c) => c.guest !== undefined)
              if (guests.length) others++
              else if (away.length) absent++
              const waiting =
                ending === 'Crowd'
                  ? b.parade.length !== 3 || b.parade.some((p) => !p.arrived)
                  : ending === 'Street'
                    ? b.parade.length !== 2 || b.parade.some((p) => !p.arrived)
                    : false
              if (waiting) peak++
              if (away.length || waiting) {
                miss++
                if (objectiveHeld(s, b, 0)) green++
              }
            }
            arrivals = Math.max(arrivals, b.parade.filter((p) => p.arrived).length)
            guards = Math.max(guards, b.reserve?.length ?? 0)
            if (b.held) {
              if (!lastHold) {
                lastHold = s.tick
                save()
              }
              if (b.held === initiative.stages[end]!.ticks - 1) assert.equal(save().b.held, b.held)
            } else if (lastHold) {
              lastHold = 0
              interruption++
            }
          })
          reads += extra + bookmarks
          cases++
          if (b.mode === 'won') {
            wins++
            assert.equal(b.pending, choice)
            assert.equal(b.cargo.length, 0)
            assert.equal(s.tick - lastHold + 1, initiative.stages[end]!.ticks)
          }
          console.log(
            [
              ending,
              x.hostess,
              owner,
              r.orders,
              choice,
              delay,
              x.player,
              last,
              b.lost ?? b.mode,
              s.tick,
              extra + bookmarks,
              split.join(' '),
              b.block ?? 0,
              bearer,
              b.reversedAt ?? 0,
              firstDrop,
              green,
              turn,
              interruption,
              miss,
              lastHold,
              s.war.army.length,
              guards,
              arrivals,
              b.alignedAt ?? 0,
              s.war.homeHP,
              others,
              absent,
              peak,
              early,
            ].join(','),
          )
        }
console.error({ ending, cases, wins, reads })
assert.equal(cases, delays.length * 96)
assert.equal(wins, cases)
