import { settings as cfg, type Point } from '../data/harbour'
import { factionSlug } from '../data/dynasty'
import { choreography as cue, field, operations as op, silver } from '../data/stories'
import { district, locationOf as at, type Mark } from '../data/storyMaps'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import { landowner, type Run } from './stories'
import { direct } from './realm'
import { closeTo, crew, ranksAt, sail, screen } from './storyEvents'
import { beachParty } from './storyNaval'
import { route, walk } from './paths'

const yrsa = factionSlug('vikings')!,
  jade = factionSlug('china')!
export type Convoy = {
  carts: { at: Point; path: Point[] }[]
  released: boolean
  uncovered: boolean
  seized: boolean
  retaken: boolean
  turned?: number[]
}
export function quartermasters(s: State, b: Battle, r: Run) {
  const starts = r.orders[4] === 'A' ? silver.outside : silver.behind
  b.convoy = {
    carts: starts.map((p, i) => ({ at: { ...p }, path: route(p, silver.bays[i]!, s.sites) })),
    released: false,
    uncovered: false,
    seized: false,
    retaken: false,
  }
  b.control = { ...b.control, wharf: jade, mine: jade }
  if (r.owner !== 'Autumn') {
    const v = sail(s, b, district.moorings, yrsa, cue.raft)
    const men = ranksAt(s, at('guns'), silver.party, yrsa, 'foot')
    b.crewIds = men.map((u) => u.id)
    direct(s, { type: 'realm', action: 'load', army: b.crewIds, index: v.id })
  }
}
function passage(s: State, b: Battle, mark: Mark) {
  const convoy = b.convoy!
  const exposed = mark === 'lane'
  if (b.flags[0]) convoy.released = true
  if (!convoy.released) return false
  if (!b.flags[0]) {
    // Leaving the curtain before the last cart clears it gives the guards
    // a sightline from the other bank. They can come round the bridge.
    if (!exposed && !convoy.uncovered) {
      convoy.uncovered = true
      screen(s, b, at('bridge'), at('wharf'), op.guards, jade)
    }
    return false
  }
  for (const cart of convoy.carts) {
    if (!cart.path.length) continue
    walk(cart.at, cart.path, (exposed ? silver.speed : silver.concealedSpeed) / cfg.tick)
    if (!cart.path.length) s.stock.ore += silver.ore
  }
  return convoy.carts.every((c) => !c.path.length)
}
export function portAction(s: State, b: Battle, r: Run, mark: Mark) {
  const convoy = b.convoy!
  if (b.phase <= 1 && b.flagship !== undefined) {
    const ship = crew(s, b)
    if (!ship?.hp) {
      b.lost = 'ship'
      return false
    }
    if (b.phase === 1) {
      beachParty(s, b, ship, 'wharf')
      if (!b.landed) return false
    }
  }
  if (b.phase === 0) return passage(s, b, mark)
  // The disputed markers are temporary deeds. The permanent port is
  // commissioned only after BOTH positions have survived the return.
  for (const m of ['wharf', 'mine'] as const) {
    const p = at(m)
    const rivals = s.war.guards.some((g) => g.hp && closeTo(g.position, p, field.radius))
    const friendly = s.war.army.some((g) => g.hp && !g.tower && closeTo(g.position, p, field.radius))
    if (m === 'mine' && !b.sent) continue
    if (rivals === friendly) continue
    const owner = landowner(r, m)
    if (m === 'wharf') {
      if (friendly) convoy.seized = true
      else if (convoy.seized) convoy.retaken = true
    }
    b.control![m] = friendly ? owner : jade
  }
  return true
}
export function mineRoad(s: State, b: Battle) {
  // If Autumn reached the cut, the reserve turns down the path through
  // the trees. The open approach goes straight onto the mine otherwise.
  const closed = b.assists.includes('copse')
  const target = closed ? 'copse' : 'mine'
  const line = screen(s, b, at('stair'), at(target), silver.trap, jade, 'horse')
  if (closed) b.convoy!.turned = line.map((u) => u.id)
  return line
}
