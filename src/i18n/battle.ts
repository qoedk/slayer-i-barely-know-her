import { shadows } from '../data/shinobi'
import { campaign } from '../data/expansion'
import { script } from './yrsa'
import { rankCost, type Troop } from '../data/battle'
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
  seer: 'Rune Seer',
  archer: 'Archer',
  airbow: 'Bowhalla',
  bomber: 'Puffin’ Hell',
  airlift: 'Air Fjord One',
  catapult: 'Rune catapult',
  berserker: 'Berserker',
  scout: 'Fjord pony scout',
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
  hidden: 'Hidden',
  hiding: 'Taking cover',
  decoy: 'Paper tower',
  decoyTip: `Leave a false lookout here while moving or hidden. It draws ${shadows.hits} attacks or lasts ${shadows.duration}s. Scouts expose it. Shared ${shadows.rest}s cooldown.`,
  hiddenTip: `Still for ${shadows.still}s to hide. Moving, fighting and damage reveal you. Detection range: troops ${shadows.detection}, towers ${shadows.tower}, scouts ${shadows.scout}.`,
  troop: 'troop',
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
  hint: `Right-click Frostholm to attack. Raze all buildings and hold the hall for ${campaign.hold}s.`,
  tooltip: 'Select all troops (T) or open the Barracks',
  troopTip: {
    airbow:'Flying archer · Attacks troops from above',
    bomber:'Siege bomber · Drops charges on buildings and walls',
    airlift:'Air transport · Load nearby troops and unload over clear ground',
    wizard: 'Lightning arcs between two enemies',
    warlock: 'Hex reduces enemy power by 30%',
    witch: 'Heals a wounded ally within reach',
    warden: 'Resists magic damage and curses',
    ram: 'Fourfold damage to structures',
    solar: 'Sunfire ignites enemies',
    chariot: 'Fast ranged cavalry',
    colossus: 'Mythical champion',
    mage: 'Frost magic slows enemy movement',
    archer: 'Long range · Quick volleys',
    catapult: 'Triple power against buildings',
    berserker: 'Elite front line · Fast and hardy',
    guard: 'Front line · High health, close combat',
    seer: 'Back line · Casts runes from a distance',
    scout: 'Fast rider with long sight and little armour · one at a time',
  },
  error: {
    aether: 'Hold a watchpost, then click Aether to raise a shrine.',
    age: 'Advance your age in the Royal Court.',
    busy: 'Training queue full',
    limit: 'Not enough population space',
    incomplete: 'Finish the Barracks first',
    riding: 'Your scout is already in the saddle.',
  },
  event: {
    building: 'An enemy has destroyed one of your buildings.',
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
    explored: 'Your scout has finished exploring and is riding home.',
    retreat: 'Hilda’s wave is broken. The survivors fall back to Frostholm.',
    outpost: 'Hilda has founded an outpost in the wilds.',
  },
  tip: `Raze all buildings and hold the hall for ${campaign.hold}s`,
}
export function price(kind: Troop | 'scout',discount=0) {
  const c = rankCost(kind,discount)
  return resources
    .filter((k) => c[k] > 0)
    .map((k) => c[k] + ' ' + ui[k])
    .join(' + ')
}
// Specialists share a combat rank with ordinary troops. Name them by role,
// so a Cavalry rider is never announced as a Berserker.
export function troopName(u: { kind: Troop | 'scout' | 'queen'; role?: number; myth?: boolean }) {
  if (u.kind === 'colossus' || u.kind === 'chariot') return warText[u.kind]
  if (u.myth) return captions.valk
  if (u.role) return captions.recruits[u.role - 1] ?? warText[u.kind]
  return warText[u.kind]
}
