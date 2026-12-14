import { script } from './yrsa'
import { ranks, type Troop } from '../data/battle'
import { resources } from '../data/settlement'
import { ui } from './strategy'
import { captions } from './realm'

export const warText = {
  name: 'Hilda Grudge',
  town: 'Frostholm',
  keep: 'Frostholm Hall',
  queen: 'Hilda Grudge',
  defender: 'defender',
  fighting: 'In battle',
  guard: 'Shieldmaiden',
  mage: 'Fjord Mage',
  wizard: 'Rune Wizard',
  warlock: 'Warlock',
  witch: 'Witch',
  warden: 'Warden',
  ram: 'Siege ram',
  solar: 'Solar Adept',
  chariot: 'Chariot',
  colossus: 'Royal Colossus',
  rider: 'Horse Archer',
  sibyl: 'Sibyl',
  cockerel: 'Poultry in Motion',
  samurai: 'Samurai',
  lancer: 'Mounted Samurai',
  onmyoji: 'Onmyoji',
  armour: 'The Empty Suit',
  jaguar: 'Jaguar Warrior',
  mirror: 'Mirror Witch',
  ocelot: 'Mother of Pounce',
  seer: 'Rune Seer',
  archer: 'Archer',
  catapult: 'Rune catapult',
  berserker: 'Berserker',
  scout: 'Scout rider',
  explore: 'Auto-scout',
  exploreTip: 'Ride out alone to the nearest unexplored ground, again and again (E)',
  exploring: 'Scouting the unknown',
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
    wizard: 'Lightning arcs between two enemies',
    warlock: 'Hex reduces enemy power by 30%',
    witch: 'Heals a wounded ally within reach',
    warden: 'Resists magic damage and curses',
    ram: 'Fourfold damage to structures',
    solar: 'Sunfire ignites enemies',
    chariot: 'Fast ranged cavalry',
    colossus: 'Mythical champion',
    rider: 'Fast horse archer · Looses arrows on the move',
    sibyl: 'Second Sight marks a foe: ranged hits land 20% harder · Sees far',
    cockerel: 'Mythical champion · Crows to slow nearby enemies',
    samurai: 'Elite foot · Takes a stance: Stillness or Storm',
    lancer: 'Elite cavalry · Takes a stance: Stillness or Storm',
    onmyoji: 'Paper wards · Allies in reach take 25% less damage',
    armour: 'Mythical champion · Shrugs off curses, cannot be healed',
    jaguar: 'Walks the forest unseen · Pounce doubles the first blow',
    mirror: 'Heals an ally · Self-Reflection returns 30% of a foe’s damage',
    ocelot: 'Mythical champion · Pounces from the trees',
    mage: 'Frost magic slows enemy movement',
    archer: 'Long range · Quick volleys',
    catapult: 'Triple power against buildings',
    berserker: 'Elite front line · Fast and hardy',
    guard: 'Front line · High health, close combat',
    seer: 'Back line · Casts runes from a distance',
    scout: 'Fast rider with long sight and little armour · one at a time',
  },
  error: {
    aether: 'Claim a Ley Stone and raise a shrine for Aether.',
    age: 'Advance your age in the Royal Court.',
    busy: 'Training queue full',
    limit: 'Army at capacity',
    incomplete: 'Finish the Barracks first',
    riding: 'Your scout is already in the saddle.',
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
    villager: 'A villager has fallen. Send troops to guard the workers.',
    hand: 'An enemy villager has fallen.',
    scout: 'Your scout rider is saddled and ready.',
    explored: 'Your scout has seen every road it can reach.',
    retreat: 'Hilda’s wave is broken. The survivors fall back to Frostholm.',
    outpost: 'Hilda has founded an outpost in the wilds.',
  },
  tip: 'Raze all buildings and hold the hall for 5s',
}
export function price(kind: Troop | 'scout') {
  const c = ranks[kind].cost
  return resources
    .filter((k) => c[k] > 0)
    .map((k) => c[k] + ' ' + ui[k])
    .join(' + ')
}
// Specialists share a combat rank with ordinary troops. Name them by role,
// so a Cavalry rider is never announced as a Berserker.
export function troopName(u: { kind: Troop | 'scout' | 'queen'; role?: number; myth?: boolean }) {
  // The Valkyrie wears a Berserker's rank. Every other court's champion has a name of its own.
  if (u.myth && u.kind === 'berserker') return captions.valk
  if (u.myth) return warText[u.kind]
  if (u.role && !['chariot', 'rider', 'lancer', 'jaguar'].includes(u.kind))
    return captions.recruits[u.role - 1] ?? warText[u.kind]
  return warText[u.kind]
}
