import { departure as op, choreography as cue, field, type Mark } from '../data/stories'
import { district, locationOf as at } from '../data/storyMaps'
import { campaignRules } from '../data/saga'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import type { Run } from './stories'
import type { Fighter } from './battle'
import { direct } from './realm'
import { sq, voyage } from './terrain'
import { closeTo, crew, hull, ranksAt, sail } from './storyEvents'
import { weight } from './settlement'
import type { Point } from '../data/harbour'

export type Mooring = 'west' | 'east' | 'riverGate' | 'hillFort' | 'quay'
export type HarbourWatch = {
  letters: number[]
  relief: number[]
  board?: number
  launch?: number
  sailed?: number
  next: number
  shots: number
  shell?: { from: Point; to: Point; tick: number; hit?: boolean }
  post?: 'riverGate' | 'hillFort'
}

export function harbourWatch(s: State, b: Battle, r: Run) {
  sail(s, b, district.moorings, r.hero, cue.raft)
  b.departure = { letters: [], relief: [], next: s.tick + op.grace, shots: 0 }
}

// Both shores are on screen. Only a live, unopposed party at a battery can
// shoot. An attack that arrives during the hold breaks the count as usual.
export function firingBank(s: State, mark: Mark) {
  const banks: Mooring[] =
    mark === 'west' ? ['west', 'east'] : mark === 'quay' ? ['quay'] : ['riverGate', 'hillFort']
  return banks.find((key) => {
    const p = at(key)
    return (
      s.war.guards.some((u) => u.hp && closeTo(u.position, p, field.radius)) &&
      !s.war.army.some((u) => u.hp && !u.tower && closeTo(u.position, p, field.radius))
    )
  })
}
export function departureWatch(s: State, b: Battle, mark: Mark, here: Fighter[][]) {
  const watch = b.departure!
  const ship = crew(s, b)
  if (!ship?.hp || (watch.board && (!ship.queen || s.aboard !== ship.id))) {
    b.lost = 'ship'
    return false
  }
  if (!s.war.yrsa.hp) {
    b.lost = 'royal'
    return false
  }
  if (watch.shell && s.tick - watch.shell.tick === op.flight) {
    watch.shell.hit = closeTo(ship, watch.shell.to, campaignRules.dock)
    if (watch.shell.hit) ship.hp = Math.max(0, ship.hp - op.shot)
    if (!ship.hp) b.lost = 'ship'
  }
  if (s.tick >= watch.next) {
    watch.next = s.tick + op.interval
    const key = firingBank(s, mark)
    if (key) {
      watch.shell = { tick: s.tick, from: at(key), to: { x: ship.x, z: ship.z } }
      watch.shots++
      b.salvo = s.tick
    }
  }
  if (mark === 'quay') {
    const near =
      closeTo(s.position, at('quay'), field.radius) && closeTo(s.position, ship, campaignRules.landing)
    const guard = here[0]!.filter(
      (u) => !u.myth && weight(u.kind) === 1 && closeTo(u.position, ship, campaignRules.landing),
    )
    b.progress = guard.length
    if (!b.flags[0] || !b.flags[1] || !near || guard.length < op.minGuard) return false
  }
  if (watch.launch) {
    const letters = s.realm.ships.filter((v) => watch.letters.includes(v.id))
    if (letters.some((v) => !v.hp) || letters.length !== op.channels.length) {
      b.lost = 'dispatch'
      return false
    }
    if (letters.some((v) => v.path.length)) return false
    if (letters.some((v) => sq(v, op.channels[watch.letters.indexOf(v.id)]!.to) !== 0)) {
      b.lost = 'dispatch'
      return false
    }
    watch.sailed ??= s.tick
  }
  return true
}

export function boardParty(s: State, b: Battle) {
  const watch = b.departure!
  const ship = crew(s, b)!
  const escort = s.war.army.filter(
    (u) =>
      u.hp &&
      !u.tower &&
      !u.myth &&
      weight(u.kind) === 1 &&
      closeTo(u.position, at('quay'), field.radius) &&
      closeTo(u.position, ship, campaignRules.landing),
  )
  b.crewIds = escort.slice(0, op.party).map((u) => u.id)
  direct(s, { type: 'realm', action: 'load', index: ship.id, queen: true, army: b.crewIds })
  watch.board = s.tick
  ship.hp = Math.max(ship.hp, op.repair)
  watch.next = s.tick + op.grace
}

export function sketches(s: State, b: Battle, r: Run) {
  const watch = b.departure!
  const river = b.pending === 'A'
  const post = river ? 'riverGate' : 'hillFort'
  watch.launch = s.tick
  watch.post = post
  ;(b.control ??= {})[post] = r.friend
  watch.relief = ranksAt(s, at(post), op.relief, r.friend, river ? 'foot' : 'bows').map((u) => u.id)
  for (const { from, to } of op.channels) {
    const packet = hull(s, r.friend, from, cue.raft)
    packet.path = voyage(packet, to)
    watch.letters.push(packet.id)
  }
}
