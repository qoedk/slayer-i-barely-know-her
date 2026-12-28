import { factionSlug } from '../data/dynasty'
import { settings as cfg, type Point } from '../data/harbour'
import { choreography as cue, field, reception as gate, type Mark } from '../data/stories'
import { locationOf as at } from '../data/storyMaps'
import type { Run } from './stories'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import { closeTo, procession, travel } from './storyEvents'
import { route } from './paths'
import { sq } from './terrain'

// The public party and Sari's entourage cross at different bridges. The end of
// the second journey is decided at the terrace, not by what the clock reads.
export function guests(s: State, b: Battle) {
  b.deadline = s.tick + gate.admission
  const party = procession(s, 'guests', gate.guests, gate.aisle)
  party.path.push(...route(gate.aisle, gate.meet, s.sites))
  const herd = procession(s, 'elephants', gate.herd, gate.turn)
  for (const p of [party, herd]) {
    p.trail = [{ ...p.at, x: p.at.x + cue.tracks * cue.trackStep }]
    b.parade.push(p)
  }
}
export function admit(s: State, b: Battle) {
  const [party, herd] = b.parade
  if (!party || !herd || !s.war.army.some((u) => u.id === b.lead && u.hp)) {
    b.lost = 'welcome'
    return false
  }
  travel(s, party, gate.walk, false)
  const lock = b.pending === 'B'
  const guard = b.phase === 1 && b.flags[0] && b.cargo[0]?.id === b.lead
  if (!herd.waiting) travel(s, herd, b.reversedAt ? gate.rejoin : gate.charge, false)
  if (herd.arrived && b.reversedAt === undefined) {
    herd.arrived = false
    herd.waiting = lock && !guard
    if (!herd.waiting) redirect(s, b)
  } else if (herd.waiting && guard) redirect(s, b)
  b.progress = Number(party.arrived) + Number(herd.arrived)
  return !b.phase || (!!guard && b.progress === 2)
}
function redirect(s: State, b: Battle) {
  const herd = b.parade[1]!
  herd.waiting = false
  b.reversedAt = s.tick
  herd.path =
    b.pending === 'B'
      ? [...route(herd.at, gate.around, s.sites), ...route(gate.around, gate.host, s.sites)]
      : route(herd.at, at('jewels'), s.sites)
}

// Ranks move two abreast along the road centre. Distance from the first bend
// is enough to reconstruct every footfall on either side of the span, even
// while the vanguard is fighting or the player orders it back over the deck.
export type Rank = { distance: number; walking: boolean; danger: number }
export function column(s: State, r: Run, b: Battle) {
  b.deadline = s.tick + cue.processionTimeout
  b.entry = r.orders[0] === 'A' ? 'jewels' : 'band'
  b.control = {
    [b.entry]: factionSlug('india'),
    [b.entry === 'jewels' ? 'rose' : 'jewels']: factionSlug('persia'),
  }
  b.train = Array.from({ length: Math.floor(cue.animals / 2) }, (_, i) => ({
    distance: -i * gate.interval,
    walking: false,
    danger: 0,
  }))
}
// Keep the animals in the eastern aisle. The middle aisle has to be
// completely clear for the musicians if Sari greeted the twelve guests.
export function rankAt(rank: Rank): Point {
  const start = at('front')
  const road = at('elephant').x
  const x = start.x - rank.distance
  return { x: Math.max(road, x), z: start.z + Math.min(0, x - road) }
}
export function lineEnd(i: number) {
  const start = at('front')
  return start.x - at('elephant').x + start.z - gate.line - i * gate.interval
}
export function overBridge(s: State, b: Battle) {
  const main = s.war.army.find((u) => u.id === b.lead && u.hp)
  let n = main && main.position.x <= gate.bank ? 1 : 0
  for (const [i, row] of (b.train ?? []).entries())
    if (rankAt(row).x <= gate.bank) n += i === b.train!.length - 1 ? 1 : 2
  return n
}
export function keepMoving(s: State, b: Battle, mark: Mark) {
  const lead = s.war.army.find((u) => u.id === b.lead && u.hp)
  if (!lead || !b.train) {
    b.lost = 'column'
    return false
  }
  const bank = at('front').x - gate.bank
  let limit = b.phase ? lineEnd(0) : Math.min(bank, at('front').x - lead.position.x) - gate.interval
  let formed = true
  for (const [i, row] of b.train.entries()) {
    const p = rankAt(row)
    const cut =
      s.war.guards.some((g) => g.hp && closeTo(p, g.position, cue.danger)) &&
      !s.war.army.some((u) => u.hp && closeTo(p, u.position, cue.screen))
    row.danger = cut ? row.danger + 1 : Math.max(0, row.danger - 1)
    if (row.danger >= gate.trapped) b.lost = 'rear'
    row.walking = !cut && limit > row.distance
    if (row.walking) row.distance = Math.min(row.distance + gate.column / cfg.tick, limit)
    if (row.distance < lineEnd(i) - 1e-6) formed = false
    limit = row.distance - gate.interval
  }
  if (lead.position.x > gate.bank || !closeTo(lead.position, at(mark), field.radius)) return false
  return !b.phase || formed
}
export function turnIn(s: State, b: Battle) {
  b.deadline = undefined
  const bridge = at('elephant')
  const guards = s.war.army.filter((u) => u.hp && u.id !== b.lead && !u.tower)
  guards.sort((a, c) => sq(a.position, bridge) - sq(c.position, bridge) || a.id - c.id)
  b.guards = guards.slice(0, Math.ceil(guards.length / 2)).map((u) => u.id)
  if (b.entry === 'band') b.parade.push({ ...procession(s, 'band', gate.band, gate.beyond), waiting: true })
}
