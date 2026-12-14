import { saga } from './saga'
import { economy, plans, resources, type Plan, type Resource } from '../data/settlement'
import type { Worker } from '../sim/settlement'
import { town } from './town'

export const ui = {
  grain: 'Grain',
  timber: 'Timber',
  ore: 'Ore',
  population: 'Population',
  onJob: 'villagers on this resource',
  stores: 'Village stores',
  idle: 'Idle',
  all: 'Select all',
  stop: 'Stop',
  workers: 'Villagers',
  build: 'Build',
  commands: 'Village orders',
  hall: 'Great Hall',
  tower: saga.tower,
  barracks: 'Barracks',
  house: 'House',
  farm: 'Farm',
  store: 'Storehouse',
  mine: 'Ore mine',
  yard: 'Lumberjack yard',
  harbour: 'Harbour',
  range: 'Archery range',
  library: 'Royal Library',
  outpost: 'Secondary hall',
  obelisk: 'Obelisk',
  forge: 'Armour forge',
  sanctum: 'Mage hall',
  workshop: 'Siege workshop',
  dojo: 'Dojo',
  chinampa: 'Floating garden',
  armour: 'Armour',
  armourHint: 'Permanent protection for the queen and army · 10% per tier',
  catalogue: 'Building upgrades',
  group: 'Selected',
  tier: ['Arrows', 'Cannon', 'Flaming cannon · burns for 4s'],
  batch: 'Upgrade selected',
  train: 'Train villager',
  training: 'Training',
  trained: 'A new villager has joined the crew.',
  choose: 'Select a villager or drag a box around a group.',
  ready: 'Ready for orders',
  gathering: 'Gathering',
  delivering: 'Delivering',
  walk: 'Moving',
  home: 'Harbour duty',
  jobs: 'Right-click a resource or choose a job below.',
  cancelled: 'Site cleared. Materials returned.',
  cancel: 'Cancel build',
  resume: 'Send builders',
  building: 'Building',
  queued: 'Queued',
  next: 'Up next',
  waypoint: 'Move',
  mixed: 'Different orders',
  queueTip: 'Shift-click to add a job. Stop clears all orders.',
  paused: 'Needs builders',
  back: 'Back',
  close: 'Clear selection',
  move: 'Move here',
  placing: 'Click to place  ·  Esc to cancel',
  select: 'Select',
  error: {
    culture: 'Another court builds these.',
    shore: 'A floating garden belongs at the water’s edge.',
    capstone: 'One Obelisk per age',
    spacing: 'Leave 14 units between Obelisks',
    unexplored: saga.unexplored,
    outside: saga.unexplored,
    berth: saga.shore,
    conquer: 'Claim Frostholm Hall to build here.',
    age: 'Advance your age in the Royal Court.',
    blocked: 'Leave room for the trees, fields and other buildings.',
    occupied: 'Move your units off this site first.',
    full: 'Build a house for more villagers.',
    limit: 'Population limit reached.',
    grain: 'Gather more grain to train a villager.',
    crowded: 'A new Great Hall needs open country, well away from your other halls.',
  },
  gatheringAt: { grain: 'Barley field', timber: 'Spruce grove', ore: 'Ore seam' },
  action: { grain: 'Harvest grain', timber: 'Gather timber', ore: 'Mine ore' },
  benefit: {
    outpost: 'Local training, deliveries and six beds per tier',
    obelisk: 'Aether and faster nearby construction. Keep at least half health.',
    tower: saga.fire,
    barracks: 'Train troops',
    mine: 'Boost nearby ore · drop-off',
    yard: 'Boost nearby wood · drop-off',
    harbour: 'Build fishing and trade boats',
    range: 'Train archers',
    library: 'Manage building upgrades',
    forge: 'Research army armour',
    sanctum: 'Train Fjord Mages',
    workshop: 'Train rune catapults',
    house: 'Adds ' + economy.beds + ' population per age',
    farm: 'Double grain per trip',
    store: 'Deliver supplies here',
    hall: 'Drop-off, villagers and arrows',
    dojo: 'Train Samurai',
    chinampa: 'Double grain per trip, and a fifth more',
  },
  comments: {
    outpost: 'Ready for local recruits.',
    obelisk: 'The capstone catches the sun.',
    tower: 'The shade now has a postcode.',
    mine: 'The ore is yours. The shade is complimentary.',
    yard: 'Timber! Even the trees are dropping it low.',
    harbour: 'Build a boat to start fishing.',
    range: 'The archers are accepting applications.',
    library: 'The library is open.',
    forge: 'Armour ready for fitting.',
    sanctum: 'A spell of good weather.',
    workshop: 'Ready to roll. Literally.',
    barracks: 'Click the Barracks to train troops.',
    house: 'Room for three. Four if the hats sleep outside.',
    farm: 'The grain is thriving. So, frankly, am I.',
    store: 'Shorter walks, darling. These shoes are ceremonial.',
    hall: 'A second hall. One for the week, one for the weekend.',
    dojo: 'The mats are down. Shoes off, standards up.',
    chinampa: 'A garden that floats. Unlike some reputations.',
  },
  recruits: [
    'Sigrid',
    'Bjørn',
    'Inga',
    'Finn',
    'Solveig',
    'Otto',
    'Astrid',
    'Leif',
    'Helga',
    'Dag',
    'Stine',
    'Edda',
    'Knut',
    'Bodil',
  ],
  personal: [
    'Clocked in. Emotionally, we’ll see.',
    'The boots are giving manual labour.',
    'Booked, busy and barely paid.',
  ],
  prompt: 'Pick idle villagers',
  multi: 'Villagers selected',
  empty: 'No idle villagers',
  queue: 'In training',
  spot: 'Centre on villager',
  host: 'The Hostess adds ' + economy.extraGrain + ' Grain to nearby harvests.',
  maximum: 'Housing full',
  chooseSite: 'Choose a building',
  click: 'Click to select',
  more: 'Still needed',
  finished: 'complete',
  haul: 'Carrying',
  selectIdle: 'Select idle villagers',
  assign: 'Assign workers',
  tasks: 'Work orders',
  crew: 'Harbour crew',
  shift: 'Shift-click to add or remove a villager.',
  steer: 'Drag to select  ·  Right-click to give orders',
  pick: 'Choose a job or right-click a resource',
  help: 'Right-drag to pan  ·  M for the full map',
}
export function cost(kind: Plan) {
  return resources
    .filter((k) => plans[kind].cost[k])
    .map((k) => plans[kind].cost[k] + ' ' + ui[k])
    .join(' + ')
}
export const nameOf = (w: Worker) =>
  w.resident
    ? town[w.resident][0].split(' •')[0]!
    : (ui.recruits[w.id - economy.workers.length] ?? ui.workers + ' ' + (w.id + 1))
export function task(w: Worker) {
  if (w.cargo) return ui.haul + ' ' + w.cargo.amount + ' ' + ui[w.cargo.kind]
  switch (w.job.type) {
    case 'home':
      return ui.home
    case 'idle':
      return ui.ready
    case 'walk':
      return ui.walk
    case 'mend':
      return saga.repair
    case 'build':
      return ui.building
    case 'gather':
      return ui.gathering + ' ' + ui[w.job.resource]
  }
}
export const deficit = (k: Resource, n: number) => ui.more + '  ·  ' + n + ' ' + ui[k]
