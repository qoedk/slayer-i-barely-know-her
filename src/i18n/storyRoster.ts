import { courtFor } from './registry'
import { healerName, patrolName } from './civilisation'
import { scoutLabel } from './animals'
import { ui } from './strategy'
import { saga } from './saga'
import { captions } from './realm'
import type { State } from '../sim/harbour'
import type { Fighter } from '../sim/battle'
import type { Ship } from '../sim/realm'
import type { Site } from '../sim/settlement'

// A story field can have nine hostile courts at once. The normal HUD's
// two dictionaries still apply to native matches and unassigned troops.
function owner(s: State, item: { court?: number }) {
  if (s.realm.setup.theatre && item.court !== undefined) return courtFor(item.court)
}
export function soldierLabel(s: State, u: Fighter, clean: boolean) {
  const c = owner(s, u)
  if (!c || u.kind === 'queen') return
  if (u.kind === 'scout') return scoutLabel(c.art.scout, clean)
  if (u.myth) return c.champion
  if (u.role === 2) return c.mount
  if (u.role === 3) return patrolName(c)
  if (u.role === 1) return healerName(c)
  return c.units[u.kind]
}
export function vesselLabel(s: State, v: Ship, clean: boolean) {
  return (clean ? captions.kinds : (owner(s, v)?.ships ?? captions.ships))[v.kind]
}
export function worksLabel(s: State, v: Site, clean = true) {
  const c = owner(s, v)
  return clean ? (c?.buildings ?? ui)[v.kind] : (c?.puns ?? saga.puns)[v.kind]
}
export function worksComment(s: State, v: Site) {
  return (owner(s, v)?.comments ?? ui.comments)[v.kind]
}
