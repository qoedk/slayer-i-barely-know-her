import { ranks } from '../data/battle'
import type { Point } from '../data/harbour'
import { region } from '../data/realm'
import { campaignRules } from '../data/saga'
import { choreography as cue, field, operations, postHouse as post, type Mark } from '../data/stories'
import { district, locationOf as at } from '../data/storyMaps'
import { strength, type Fighter } from './battle'
import type { State } from './harbour'
import { direct } from './realm'
import type { Run } from './stories'
import type { Battle } from './storyBattle'
import { closeTo, crew, hull, ranksAt, sail } from './storyEvents'
import { payOut } from './storyNaval'
import { sq } from './terrain'

export type PostHouse = {
  engines: number[]
  hits: number
  boat?: number
  wake?: Point[]
  archers: number[]
  hulls?: [number, number]
  shot?: { from: Point; to: Point; tick: number }
  opened?: number
  entered?: number
  found?: number
  rescued?: number
  danger: number
  risk?: 'book' | 'post'
  arrived?: number[]
}
export const barge = (s: State, b: Battle) => s.realm.ships.find((v) => v.id === b.postHouse?.boat)
export const gatehouse = (s: State) =>
  s.realm.works.find((w) => w.service && w.kind === 'gate' && sq(w, post.gate) === 0)

export function postHouse(s: State, b: Battle, r: Run) {
  const x: PostHouse = { engines: [], hits: 0, archers: [], danger: 0 }
  b.postHouse = x
  if (r.orders[1] === 'A') {
    b.entry = 'towline'
    const tug = sail(s, b, post.tug, r.friend, cue.warship)
    const raft = hull(s, r.hero, post.barge, cue.raft)
    const marines = ranksAt(s, post.pier, post.marines, r.friend, 'foot')
    const guard = ranksAt(s, post.pier, post.guard, r.hero, 'foot')
    s.position = { ...post.pier }
    s.war.yrsa.position = { ...s.position }
    const landing = marines.map((u) => u.id),
      escort = guard.map((u) => u.id)
    direct(s, { type: 'realm', action: 'load', index: tug.id, army: landing })
    direct(s, { type: 'realm', action: 'load', index: raft.id, army: escort, queen: true })
    b.crewIds = [...landing, ...escort]
    s.position = { ...post.barge }
    s.war.yrsa.position = { ...s.position }
    x.boat = raft.id
    x.wake = [{ x: tug.x, z: tug.z }]
    x.hulls = [tug.hp, raft.hp]
    return
  }
  // The crews that left home with the Queen belong to her own court.
  // The rival can shoot them. Only a surviving engine can storm the gate.
  b.entry = 'siege'
  x.engines = ranksAt(s, district.assembly, post.engines, r.hero, 'siege').map((u) => u.id)
  for (let z: number = post.north; z <= post.south; z += region.unit) {
    const kind = z === post.gate.z ? 'gate' : 'wall'
    s.realm.works.push({
      kind,
      x: post.gate.x,
      z,
      rival: true,
      service: true,
      hp: campaignRules.workHP[kind],
    })
  }
  ;(b.control ??= {}).yardGate = r.rival
}

function landing(s: State, b: Battle, x: PostHouse) {
  const tug = crew(s, b),
    raft = barge(s, b)
  if (!tug?.hp || !raft?.hp || !raft.queen || s.aboard !== raft.id) {
    b.lost = 'ship'
    return false
  }
  // Coming back downstream puts the barge on the far side of the
  // landing. Haul it in along the travelled channel until the gangway fits.
  const wind =
    !tug.path.length &&
    closeTo(tug, at('towline'), campaignRules.dock) &&
    !closeTo(raft, post.steps, campaignRules.landing)
  payOut(tug, raft, x.wake!, wind ? 0 : post.cable)
  s.position = { x: raft.x, z: raft.z }
  s.war.yrsa.position = { ...s.position }
  // Native fleet combat already accounts for both the marine broadside and
  // the archers' return fire. Keep the shot for the field and the replay.
  const struck = raft.hp < x.hulls![1] ? raft : tug.hp < x.hulls![0] ? tug : undefined
  if (struck) {
    const archer = s.war.guards.find((u) => x.archers.includes(u.id))
    x.shot = {
      from: { ...(archer?.position ?? at('bowmen')) },
      to: { x: struck.x, z: struck.z },
      tick: s.tick,
    }
    x.hits++
  }
  if (tug.hp !== x.hulls![0] || raft.hp !== x.hulls![1]) x.hulls = [tug.hp, raft.hp]
  return (
    closeTo(tug, post.bow, campaignRules.landing) &&
    closeTo(raft, post.steps, campaignRules.landing) &&
    !tug.path.length
  )
}

function assault(s: State, b: Battle, mark: Mark, guards: Fighter[], r: Run) {
  const x = b.postHouse!
  const engines = s.war.army.filter((u) => u.hp && x.engines.includes(u.id))
  if (!engines.length && !x.opened) {
    b.lost = 'catapults'
    return false
  }
  if (mark === 'siege') return guards.some((u) => x.engines.includes(u.id))
  const gate = gatehouse(s)
  if (!gate) {
    b.lost = 'catapults'
    return false
  }
  if (x.opened) return true
  // This grille is operated by the story like the palace service entrance.
  // Use native siege range, damage, shot clock and animation for each crew.
  for (const u of engines) {
    if (u.cool || u.tower || !closeTo(u.position, gate, ranks.catapult.range)) continue
    u.cool = ranks.catapult.cooldown
    u.aim = { ...post.gate }
    u.attack = s.tick
    x.hits++
    x.shot = { from: { ...u.position }, to: { ...post.gate }, tick: s.tick }
    const damage = strength(s, u, true, undefined, true)
    if (gate.hp > damage) gate.hp -= damage
    else {
      gate.rival = false
      gate.hp = 1
      x.opened = s.tick
      b.control!.yardGate = r.hero
      break
    }
  }
  return !!x.opened
}

export function postWatch(s: State, b: Battle, r: Run, mark: Mark, here: Fighter[]) {
  const x = b.postHouse!
  if (mark === 'bowmen') return landing(s, b, x)
  if (mark === 'siege' || mark === 'yardGate') return assault(s, b, mark, here, r)
  const witness = b.cargo.find((c) => c.source === 'post')
  if (mark === 'book') return witness?.id !== undefined && closeTo(witness.at, at(mark), field.arrival)
  if (mark !== 'safe') return true
  const missing = b.cargo.find(
    (c) =>
      c.id === undefined &&
      (closeTo(c.at, at('book'), post.fireline) ||
        s.war.guards.some((u) => u.hp && closeTo(u.position, c.at, field.radius))),
  )
  const risk = missing?.source === 'post' ? 'post' : missing?.source === 'book' ? 'book' : undefined
  x.danger = risk ? (x.risk === risk ? x.danger + 1 : 1) : 0
  x.risk = risk
  if (x.danger >= post.unattended) b.lost = missing!.source === 'post' ? 'custody' : 'stores'
  return true
}

export function beyondGate(s: State, b: Battle, mark: Mark) {
  const x = b.postHouse!
  if (mark === 'bowmen') {
    const tug = crew(s, b)!,
      raft = barge(s, b)!
    direct(s, { type: 'realm', action: 'land', index: tug.id, p: post.bow })
    direct(s, { type: 'realm', action: 'land', index: raft.id, p: post.steps })
    if (tug.army.length || raft.army.length || raft.queen) {
      b.lost = 'ship'
      return
    }
    b.landed = [...b.crewIds!]
    x.wake = undefined
    x.hulls = undefined
    b.assists.push('marine')
  }
  if (mark === 'bowmen' || mark === 'yardGate') {
    x.entered = s.tick
    b.deadline = s.tick + operations.fire
  } else if (mark === 'post') x.found = s.tick
  else if (mark === 'book') x.rescued = s.tick
}
