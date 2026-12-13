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
  seer: 'Rune Seer',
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
  hint: 'Right-click Frostholm to attack. Take the hall to win.',
  tooltip: 'Select all troops (T) or open the Barracks',
  troopTip: {
    guard: 'Front line · High health, close combat',
    seer: 'Back line · Casts runes from a distance',
  },
  error: { busy: 'Training queue full', limit: 'Army at capacity', incomplete: 'Finish the Barracks first' },
  event: {
    arrived: 'A new recruit is ready. Press T to select your army.',
    contact: 'Hilda Grudge  ·  “A delegation? How brave to send the entire guest list.”',
    fallen: 'Hilda has fled. Take her hall before she returns!',
    victory: 'Frostholm is yours. One village, two crowns, zero taste in curtains.',
    queenFalls: 'Yrsa has returned home to recover.',
    queenBack: 'Hilda is back. Apparently the farewell tour was a lie.',
    routed: 'The army has fallen. Train reinforcements at the Barracks.',
  },
  tip: 'Take the hall to win',
}
export function price(kind: Troop) {
  const c = ranks[kind].cost
  return resources
    .filter((k) => c[k] > 0)
    .map((k) => c[k] + ' ' + ui[k])
    .join(' + ')
}
