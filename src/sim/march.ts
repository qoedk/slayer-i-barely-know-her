import { ranks } from '../data/battle'
import { dynasty, house } from '../data/dynasty'
import type { Fighter } from './battle'
import type { State } from './harbour'
import { atlas, cell } from './terrain'

// Frontier allies use the player's court. Opposing outposts use the rival's.
export function marchSpeed(s: State, u: Fighter, friendly: boolean) {
  const { faction, rival } = s.realm.setup
  const court = house(friendly ? faction : rival)
  const factor = court.forestSpeed
  const returning =
    u.action === 'return' ||
    (!friendly &&
      !u.raid &&
      !!u.path.length &&
      u.path.at(-1)!.x === u.home.x &&
      u.path.at(-1)!.z === u.home.z)
  const speed = court.mounted === u.kind ? court.rideSpeed :
    u.kind === 'berserker' ? court.cavalcade?.speed ?? court.elephant?.speed : undefined
  const base = (speed ?? 1) *
    ranks[u.kind].speed *
    (returning ? (court.regroup ?? 1) : 1) *
    (!friendly && s.war.town.haste > s.tick ? dynasty.bonus : 1)
  if (!factor || u.kind === 'queen' || u.kind === 'catapult' || u.kind === 'ram') return base
  return atlas[cell(u.position)] === 'forest' ? base * factor : base
}
