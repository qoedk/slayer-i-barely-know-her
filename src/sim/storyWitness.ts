import { battle } from '../data/battle'
import { choreography as cue, field, operations as op, interview } from '../data/stories'
import { locationOf as at } from '../data/storyMaps'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import { landowner, type Run } from './stories'
import { closeTo, ranksAt } from './storyEvents'
import { route } from './paths'

export type Interview = {
  witness: number
  bag: number
  watch: number[]
  arrived?: number[]
}

export function guardPosts(s: State, b: Battle, r: Run) {
  const owner = landowner(r, 'wharf')
  const team = b.interview!
  b.assists.push('docks')
  for (const p of interview.posts) {
    team.watch.push(...ranksAt(s, p, op.patrol, owner, 'foot').map((u) => u.id))
  }
}

export function testimony(s: State, b: Battle) {
  const team = b.interview!
  const witness = b.cargo.find((c) => c.source === 'witness')
  const bag = b.cargo.find((c) => c.source === 'bag')
  // Dropping something in an empty street leaves a recoverable marker.
  // The footmen have to take uncontested possession to end the escort.
  for (const key of ['witness', 'bag'] as const) {
    const item = key === 'bag' ? bag : witness
    const seized =
      item &&
      item.id === undefined &&
      s.war.guards.some((g) => g.hp && closeTo(g.position, item.at, field.radius)) &&
      !s.war.army.some((u) => u.hp && !u.tower && closeTo(u.position, item.at, field.radius))
    team[key] = seized ? team[key] + 1 : 0
    if (team[key] >= interview.seizure) {
      b.lost = key === 'bag' ? 'evidence' : 'witness'
      return false
    }
  }
  // A second escort cannot take the bag away without its owner.
  if (b.phase === 1) return witness?.id !== undefined && closeTo(witness.at, at('bag'), field.arrival)
  if (!b.sent || !bag || s.tick % cue.tempo) return true
  const target = witness?.id === undefined && witness ? witness : bag
  for (const man of s.war.guards) {
    if (!man.hp || !b.reserve?.includes(man.id) || !closeTo(man.position, target.at, battle.sight)) continue
    // Sight of the bag supersedes the order to block the platform.
    // Once out of sight, follow the last seen position.
    man.home = { ...target.at }
    if (!man.target) man.path = route(man.position, man.home, s.sites)
  }
  return true
}
