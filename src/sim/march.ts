import { ranks } from '../data/battle'
import { house } from '../data/dynasty'
import type { Fighter } from './battle'
import type { State } from './harbour'
import { atlas, cell } from './terrain'

// Frontier allies use the player's court. Opposing outposts use the rival's.
export function marchSpeed(s: State, u: Fighter, friendly: boolean) {
  const { faction, rival } = s.realm.setup
  const owner=house(friendly?faction:rival)
  if(owner.mounted===u.kind && owner.rideSpeed)return ranks[u.kind].speed*owner.rideSpeed
  if(owner.cavalcade && u.kind==='berserker')return ranks.berserker.speed*owner.cavalcade.speed
  if(owner.elephant && u.kind==='berserker')return ranks.berserker.speed*owner.elephant.speed
  const factor=owner.forestSpeed
  const base = ranks[u.kind].speed
  if (!factor || u.kind === 'queen' || u.kind === 'catapult' || u.kind === 'ram') return base
  return atlas[cell(u.position)] === 'forest' ? base * factor : base
}
