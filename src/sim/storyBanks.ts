import { factionSlug } from '../data/dynasty'
import { campaignRules } from '../data/saga'
import { banks, choreography as cue, field, operations as op, type Mark } from '../data/stories'
import { district, locationOf as at } from '../data/storyMaps'
import { region } from '../data/realm'
import type { State, Order } from './harbour'
import type { Fighter } from './battle'
import { direct } from './realm'
import { landing, route } from './paths'
import { closeTo, companyAt, crew, mustering, ranksAt, sail } from './storyEvents'
import type { Run } from './stories'
import { landowner } from './stories'
import type { Battle } from './storyBattle'
import type { Phase } from './storyPlan'

export type Crossing = {
  builders: number[]
  relief: number[]
  riders: number[]
  sentry?: number
  waiting?: boolean
  under?: number
  ashore?: number
  horn?: number
  cleared?: number
  called?: number
  vacated: number
}
const yrsa = factionSlug('vikings')!,
  autumn = factionSlug('woodland')!,
  hippolyta = factionSlug('amazons')!

export function bothBanks(s: State, b: Battle, r: Run) {
  const sailFirst = r.owner !== 'Autumn'
  const start = sailFirst ? banks.quayside : banks.gathering
  const pioneers = s.workers.slice(0, banks.settlers)
  for (const [i, w] of pioneers.entries()) {
    w.position = landing({ x: start.x, z: start.z + i * region.unit }, s.sites).target
    w.path = []
    w.job = { type: 'idle' }
  }
  b.entry = sailFirst ? 'ferry' : 'hedge'
  const relief = ranksAt(s, banks.sentries, banks.detachment, landowner(r, 'wharf'), 'bows')
  // Put the cavalry beside the mirror before the player sees either bank.
  // An early raid can cut down their number before the charge.
  const riders = ranksAt(s, banks.approach, banks.charge, hippolyta, 'horse', true)
  b.river = {
    builders: pioneers.map((u) => u.id),
    relief: relief.map((u) => u.id),
    riders: riders.map((u) => u.id),
    vacated: 0,
  }
  if (!sailFirst) return
  const boat = sail(s, b, district.moorings, yrsa, cue.raft)
  const party = s.war.army
    .filter((u) => u.court === yrsa && !b.river!.relief.includes(u.id))
    .slice(0, banks.escort)
  for (const [i, u] of party.entries())
    u.position = landing({ x: start.x, z: start.z + (i - op.escort) * region.unit }, s.sites).target
  b.crewIds = party.map((u) => u.id)
  s.position = { ...start }
  s.war.yrsa.position = { ...s.position }
  direct(s, {
    type: 'realm',
    action: 'load',
    index: boat.id,
    queen: true,
    army: b.crewIds,
    crew: b.river.builders,
  })
}

// Reserves are already defending the wharf. This is a new march order for
// the same archers, even when the player signals more than once.
export function callWatch(s: State, b: Battle): Order[] {
  const river = b.river
  if (!river || b.mode !== 'play' || !b.heldSites.includes('outpost')) return []
  const ids = s.war.army.filter((u) => u.hp && !u.tower && river.relief.includes(u.id)).map((u) => u.id)
  return ids.length ? [{ type: 'march', ids, target: at('crossing') }] : []
}

export function throughHedge(s: State, mark: Mark): Order {
  const ids = s.workers.filter((w) => !w.aboard && !w.captive && w.hp !== 0).map((w) => w.id)
  return { type: 'go', ids, target: at(mark) }
}

// A bridge is both an elevated road and an open channel. Neither a rider
// above the ferry nor a sailor directly below the toll can claim both.
export function riverFront(s: State, b: Battle, r: Run, stage: Phase, here: Fighter[][]) {
  const river = b.river!
  const mark = stage.targets[0]!
  if (
    (['wharf', 'mine', 'outpost'] as const).some(
      (m) => b.works?.[m] !== undefined && !s.sites.some((v) => v.id === b.works?.[m]),
    )
  )
    b.lost = 'deed'
  if (r.owner === 'Both' && !b.lost) {
    for (const court of [autumn, yrsa]) {
      if (companyAt(s, court) || (court === b.activeCourt && mustering(s))) continue
      b.lost = court === autumn ? 'trailGuard' : 'riverGuard'
      return false
    }
  }
  if (mark === 'upriver' || mark === 'ferry') {
    const vessel = crew(s, b)
    if (!vessel?.hp || (!b.landed && !vessel.queen)) {
      b.lost = 'ship'
      return false
    }
    const p = at(mark)
    b.contested![0] = false
    b.flags[0] = closeTo(vessel, p, campaignRules.dock)
    if (mark === 'upriver') return b.flags[0]
    const dual = r.owner === 'Both'
    if (dual) {
      b.flags[1] = !!b.flags[1] && here[1]!.some((u) => u.court === autumn)
      if (b.flags[1]) river.sentry ??= s.tick
    }
    // Let the player send either order first. The ferryman holds in the
    // shadow of the gate until the Trail Guards have the road above it.
    const bridge = at('toll').z
    if (!river.under && Math.abs(vessel.z - bridge) <= district.halfDeck) {
      const end = vessel.path.at(-1)
      if (end && end.z < bridge - district.halfDeck) river.waiting = false
      else if (dual && !b.flags[1]) {
        if (end && end.z > bridge + district.halfDeck) {
          river.waiting = true
          vessel.path = []
        }
      } else {
        river.under = s.tick
        if (river.waiting) direct(s, { type: 'realm', action: 'sail', index: vessel.id, p })
        river.waiting = false
      }
    }
    if (!b.flags[0] || !river.under || (dual && !b.flags[1])) return false
    if (!b.landed) {
      direct(s, { type: 'realm', action: 'land', index: vessel.id, p: at('lookout') })
      if (vessel.army.length || vessel.crew.length || vessel.queen) return false
      b.landed = [...b.crewIds!]
      river.ashore = s.tick
    }
    return true
  }
  if (mark === 'hedge' || mark === 'gap') {
    const p = at(mark)
    const settlers = s.workers.filter(
      (w) => w.hp !== 0 && !w.captive && !w.aboard && closeTo(w.position, p, field.arrival),
    )
    b.progress = settlers.length
    if (s.workers.filter((w) => w.hp !== 0 && !w.captive).length < banks.settlers) b.lost = 'settlers'
    return settlers.length >= banks.settlers
  }
  if (!s.workers.some((w) => w.hp !== 0 && !w.captive) && !b.heldSites.includes('outpost'))
    b.lost = 'settlers'
  if (stage.targets.length === 1) return true
  if (r.owner === 'Both') {
    b.flags[0] = !!b.flags[0] && here[0]!.some((u) => u.court === autumn)
    b.flags[1] = !!b.flags[1] && here[1]!.some((u) => u.court === yrsa)
  }
  if (
    !river.called &&
    s.war.army.some(
      (u) => u.hp && river.relief.includes(u.id) && closeTo(u.position, at('crossing'), field.radius),
    )
  )
    river.called = s.tick
  if (!b.flags[0] && b.contested?.[0] && !here[0]!.length) {
    if (++river.vacated >= banks.empty) b.lost = 'deed'
  } else river.vacated = 0
  const horse = s.war.guards.filter((g) => g.hp && river.riders.includes(g.id))
  if (!river.horn) {
    if (b.elapsed < banks.drums) return false
    river.horn = b.sent = s.tick
    for (const g of horse) {
      const k = river.riders.indexOf(g.id)
      g.home = at(k < banks.flank ? 'outpost' : 'crossing')
      g.path = route(g.position, g.home, s.sites)
    }
  }
  for (const g of horse)
    if (!g.path.length && !g.target && s.tick % cue.tempo === 0 && !closeTo(g.position, g.home, field.radius))
      g.path = route(g.position, g.home, s.sites)
  if (horse.length) return false
  river.cleared ??= s.tick
  return true
}
