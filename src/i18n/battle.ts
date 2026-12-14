import { script } from './yrsa'
import { ranks, type Troop } from '../data/battle'
import { resources } from '../data/settlement'
import { ui } from './strategy'

export const warText = {
  name: 'Hilda Grudge',
  town: 'Frostholm',
  keep: 'Frostholm Hall',
  queen: 'Hilda Grudge',
  defender: 'defender',
  fighting: 'In battle',
  guard: 'Shieldmaiden',
  mage: 'Fjord Mage',
  seer: 'Rune Seer',
  archer: 'Archer',
  catapult: 'Rune catapult',
  berserker: 'Berserker',
  troops: 'troops',
  army: 'Army',
  defenders: 'defenders',
  ready: 'Ready to train',
  undo: 'Undo last',
  rally: 'Select army',
  attack: 'March on Frostholm',
  recall: 'Recall',
  halt: 'Hold',
  move: 'On the move',
  defence: 'Holding ground',
  advance: 'On the march',
  return: 'Returning home',
  empty: 'Train a Shieldmaiden or a Rune Seer at the Barracks.',
  home: 'Ravenfjord',
  view: 'Visit Frostholm (R)',
  back: 'Return to Ravenfjord (R)',
  peaceful: 'Defends her village',
  building: 'Building',
  secured: 'Held by Ravenfjord',
  fallen: 'Regrouping',
  recover: 'Recovering',
  hint: 'Right-click Frostholm to attack. Raze all buildings and hold the hall for 5s.',
  tooltip: 'Select all troops (T) or open the Barracks',
  troopTip: {
    mage: 'Storm magic arcs to a second nearby enemy',
    archer: 'Long range · Quick volleys',
    catapult: 'Triple power against buildings',
    berserker: 'Elite front line · Fast and hardy',
    guard: 'Front line · High health, close combat',
    seer: 'Back line · Casts runes from a distance',
  },
  error: {
    age: 'Advance your age in the Royal Court.',
    busy: 'Training queue full',
    limit: 'Army at capacity',
    incomplete: 'Finish the Barracks first',
  },
  event: {
    raid: 'Hilda is sending raiders. Defend the Great Hall!',
    defeat: 'Ravenfjord has fallen.',
    arrived: 'A new recruit is ready. Press T to select your army.',
    contact: 'Hilda Grudge  ·  “' + script['ATK-09'] + '”',
    fallen: 'Hilda has fled. Take her hall before she returns!',
    victory: 'Frostholm is yours! Train villagers at its hall and build in the north.',
    queenFalls: 'Your queen has returned home to recover.',
    queenBack: 'Hilda Grudge  ·  “' + script['BACK-02'] + '”',
    routed: 'The army has fallen. Train reinforcements at the Barracks.',
  },
  tip: 'Raze all buildings and hold the hall for 5s',
}
export function price(kind: Troop) {
  const c = ranks[kind].cost
  return resources
    .filter((k) => c[k] > 0)
    .map((k) => c[k] + ' ' + ui[k])
    .join(' + ')
}
