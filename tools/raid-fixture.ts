// Use an identical saveable battle in browser tests and the economy comparison.
// Score the attack through ordinary combat, then remove the three intruders.
import { strict as assert } from 'node:assert'
import type { Faction } from '../src/data/dynasty'
import { settings } from '../src/data/harbour'
import { fighter } from '../src/sim/battle'
import { handKey } from '../src/sim/courtCombat'
import { start, step, type State } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { grainHand } from '../src/sim/rival'
import { complete, durability } from '../src/sim/settlement'
import { cell } from '../src/sim/terrain'
import { player } from './competitive-player'

const hz = settings.tick
export const damageAt = 150 * hz
export function beforeRaid(rival: Faction, temper: number) {
  const setup = { ...standard, terrain: 6, seed: 981, faction: 1 as const, rival, temper, starts: 2 }
  const s = start(setup),
    w = s.war,
    t = w.town
  const bot = player(s, 'walls')
  const normal = () => step(s, s.tick % hz ? [] : bot.order())
  while (s.tick < damageAt && w.homeHP && t.hall) normal()
  assert.equal(s.tick, damageAt)
  return { setup, s, w, t, normal }
}
export function raid(s: State) {
  const w = s.war,
    t = w.town
  const camp = t.sites.find((v) => v.kind === 'barracks' && complete(v))
  assert(camp, 'Barracks unavailable at ' + s.tick)
  const slots = [t.builderIndex, t.hands.findIndex((h, i) => !h.down && grainHand(t, i))]
  assert(slots[1] !== -1)
  const attackers = slots.map((index) => {
    const h = t.hands[index]!
    assert(!h.down)
    h.hp = 1
    s.chart[cell(h.position)] = 255
    const u = fighter('guard', w.next++, { ...h.position, x: h.position.x + 0.5 })
    u.action = 'attack'
    u.focus = handKey('main', index)
    return u
  })
  const catapult = fighter('catapult', w.next++, { x: camp.x, z: camp.z + 3 })
  catapult.action = 'attack'
  catapult.focus = -1000 - camp.id
  attackers.push(catapult)
  s.chart[cell(camp)] = 255
  camp.loss = durability(camp) - 1
  w.army.push(...attackers)
  step(s)
  w.army = w.army.filter((u) => !attackers.includes(u))
  assert(!t.sites.includes(camp), 'Camp survived')
  assert(
    slots.every((i) => t.hands[i]!.down),
    'Crew survived',
  )
  return { slots, camp }
}
