import { captions } from './realm'
import { armourCosts, elite, weaponBonus, type forgeTracks } from '../data/expansion'
import { script } from './yrsa'
import { resources, type Stock } from '../data/settlement'
import { ui } from './strategy'
import { warText } from './battle'
import { en } from './en'
export const text = {
  title: 'Royal Court',
  open: 'Royal Court (C)',
  era: 'Age',
  advance: 'Advance to ',
  max: 'Legend reached',
  study: 'Research',
  researched: 'Learned',
  royal: 'Queen',
  worker: 'Villager',
  boat: 'Boat',
  perk: { worker: '+4 per load', boat: '+8 per voyage', queen: '+35% magic', combat: '+35% power' },
  chapters: [
    'Found your settlement',
    'Archers, research, level II buildings and Rally',
    'Catapults, level III buildings and Homecoming',
    'Berserkers and Whiteout',
  ],
  powers: { rally: 'Rally', return: 'Homecoming', frost: 'Whiteout' },
  effect: {
    rally: 'All allies deal 50% more damage for 15 seconds.',
    return: 'Return your queen to the royal pier.',
    frost: 'Freeze all rivals for 9 seconds.',
  },
  active: 'Active',
  ready: 'Ready',
  empty: 'Earn powers by advancing an age.',
  error: {
    age: 'Advance an age first.',
    full: 'All fishing berths are reserved. Upgrade this harbour for more.',
    portFull: 'Harbour queue full.',
    cost: 'Gather the missing supplies first.',
    done: 'Already claimed.',
    max: 'Fully upgraded.',
    queueFull: 'Library queue full.',
    queued: 'Already queued.',
    busy: 'Ceremony in progress.',
    missing: 'Finish construction first.',
    points: 'Earn more renown first.',
    rest: 'Your queen is recovering.',
    cool: 'Magic is recharging.',
  },
  persona: { host: 'The Hostess', seer: 'The Oracle', warrior: 'The Valkyrie' },
  voice: {
    host: script['SEL-02'],
    seer: script['SEL-17'],
    warrior: script['SEL-13'],
  },
  trait: {
    host: '+4 grain per nearby harvest',
    seer: '+7 scouting distance',
    warrior: '+50% royal magic damage',
  },
  wardrobe: 'Bring Your Own Crown',
  openWardrobe: 'Dress your queen',
  name: 'Stage name',
  roll: 'Roll a name',
  names: [
    'Freya Slays',
    'Heidi N. Fjord',
    'Erik the Read',
    'Björn This Way',
    'Frigg Around',
    'Liv Laugh Lunge',
    'Hella Highwater',
    'Rune With a View',
    'Val Kyrie',
    'Skål Me Maybe',
  ],
  she: 'She / her',
  he: 'He / him',
  they: 'They / them',
  beard: 'Beard',
  hair: 'Hair',
  copper: 'Copper',
  silver: 'Silver',
  raven: 'Raven',
  fjord: 'Fjord',
  wine: 'Mulberry',
  aurora: 'Aurora',
  wallet: 'Renown',
  earned: 'Earn renown by building, advancing, winning fights and claiming land.',
  local: 'Queen and renown saved on this browser.',
  unsaved: 'Storage unavailable. This look lasts for this match.',
  wear: 'Owned',
  look: 'Court silks',
  preview: 'Preview only',
  aggressive: 'Let Hilda attack Ravenfjord',
  passive: 'Hilda defends her village unless attacks are enabled.',
  wave: 'Next operation in',
  operations: {
    raid: 'Raid · protect your workers',
    skirmish: 'Skirmish · reinforce the field',
    siege: 'Siege · protect your buildings',
    invasion: 'Invasion · defend your capital',
  },
  lastStand: 'Last stand · double volleys',
  incoming: 'Raid on the road',
  mobilising: 'Hilda is gathering troops',
  defend: 'Defend hall',
  defeat: 'Ravenfjord has fallen',
  restart: 'New match',
  zone: { meadow: 'Meadow', east: 'East fields', north: 'Frostholm', berths: 'Shore' },
  level: 'Level',
  freeSlot: 'Open slot',
  room: 'Room',
  noCost: 'No supplies spent',
  needsAge: 'Requires ',
  inspectStudy: 'View in tree',
  upgrade: 'Upgrade',
  remove: 'Tear down',
  confirm: 'Confirm demolition',
  keep: 'Keep',
  refund: 'Recover',
  boatsLost: 'Boats will be lost.',
  refunded: 'Queued recruits refunded.',
  launch: 'Build boat',
  trade: 'Gather driftwood',
  fish: 'Fish for fresh tilapia',
  tilapia: 'Fresh tilapia',
  driftwood: 'Driftwood',
  catchTip: 'Fresh tilapia adds to Grain. Driftwood adds to Timber. Boats bring each load back to the harbour.',
  fleet: 'Boats',
  route: 'per boat every',
  boatReady: 'Boat launched',
  cost: 'Cost',
  benefit: {
    outpost: 'More beds and hall defence',
    obelisk: 'More Aether',
    library: 'Manage upgrades across your realm',
    forge: 'Unlock the next forge tier',
    house: '+1 bed',
    farm: '+4 grain per load',
    mine: '+2 ore per load',
    yard: '+4 timber per load',
    store: '+2 per delivery',
    harbour: '+1 boat',
    tower: '+4 power and +1 reach',
    camp: '+50% training speed',
  },
}
export function forgeEffect(action: typeof forgeTracks[number], tier: number) {
  const duration = tier === armourCosts.length ? ' · Lasts ' + elite.seconds / 60 + ' minutes, renewable' : ''
  if (action === 'armour') return tier > elite.forge
    ? 'Reinforced towers · +' + elite.towerDamage + ' damage per volley' + duration
    : ui.armourHint
  const hint = action === 'melee' ? ui.meleeHint : ui.archeryHint
  return hint + ' +' + weaponBonus * 100 + '%' + (action === 'archery' && tier > elite.forge
    ? ' · Warships +' + elite.navalDamage + ' damage per volley' : '') + duration
}
export function listCost(cost: Stock & { gold?: number }) {
  return resources
    .filter((k) => cost[k])
    .map((k) => cost[k] + ' ' + ui[k])
    .concat(cost.gold ? [cost.gold + ' ' + captions.gold] : [])
    .join(' · ')
}
export const studyNames = { ...warText, queen: text.royal, worker: text.worker, boat: text.boat }
export const name = (n: string) => n || en.queen
