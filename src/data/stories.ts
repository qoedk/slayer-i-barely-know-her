export const votes = {
  byoc: [
    ['Pact', 'Crown'],
    ['Pact', 'Crown'],
    ['Courts', 'Pact'],
    ['Crown', 'Courts'],
    ['Courts', 'Crown'],
    ['Courts', 'Crown'],
    ['Pact', 'Courts'],
  ],
  takeover: [
    ['Shah', 'Sari'],
    ['Sari', 'Shah'],
    ['Shah', 'Sari'],
    ['Crowd', 'Street'],
    ['Judges', 'Crowd'],
    ['Judges', 'Street'],
    ['Judges', 'Crowd'],
    ['Crowd', 'Street'],
    ['Judges', 'Street'],
    ['Judges', 'Crowd'],
    ['Crowd', 'Street'],
  ],
} as const
export type Story = keyof typeof votes
export type Ending = Exclude<(typeof votes)[Story][number][number], 'Shah' | 'Sari'>
export type Choice = 'A' | 'B'
export const field = {
  arrival: 5.25,
  radius: 3.8,
  hold: 240,
  defend: 120,
  visit: 16,
  deadline: 600,
  limit: 4800,
  autosave: 400,
  bunks: 32,
}
export const deployment = { short: 1800, escape: 1200 }
export type { Mark } from './storyMaps'
export const fleet = { shot: 32, boarding: 10, passengers: 6, formation: 4 }
export const plots = {
  settle: 'outpost',
  barracks: 'barracks',
  stand: 'house',
  build: 'yard',
  outpost: 'outpost',
  mine: 'mine',
} as const
export const offsets = [-4, 4, -6, 6, -8, 8, 0] as const

export const chapterIds = {
  byoc: ['byoc1', 'byoc2', 'byoc3', 'byoc4', 'byoc5', 'byoc6', 'byoc7'],
  takeover: [
    'takeover1',
    'takeover2',
    'takeover3',
    'takeover4',
    'takeover5',
    'takeover6',
    'takeover7',
    'takeover8',
    'takeover9',
    'takeover10',
    'takeover11',
  ],
} as const
export type Scenario = (typeof chapterIds)[Story][number] | Ending
export const maps = {
  byoc1: 'island',
  byoc2: 'capital',
  byoc3: 'locks',
  byoc4: 'locks',
  byoc5: 'banquet',
  byoc6: 'banquet',
  byoc7: 'capital',
  Pact: 'palace',
  Courts: 'palace',
  Crown: 'palace',
  takeover1: 'rosewater',
  takeover2: 'rosewater',
  takeover3: 'rosewater',
  takeover4: 'rosewater',
  takeover5: 'lotus',
  takeover6: 'rosewater',
  takeover7: 'rosewater',
  takeover8: 'rosewater',
  takeover9: 'rosewater',
  takeover10: 'rosewater',
  takeover11: 'rosewater',
  Judges: 'rosewater',
  Crowd: 'rosewater',
  Street: 'rosewater',
} as const satisfies Record<Scenario, import('./storyMaps').Theatre>
export const staging = {
  // Each new chapter starts as a new match. Only the story determines role and map.
  terrain: { island: 0, capital: 3, locks: 1, banquet: 5, palace: 8, rosewater: 7, lotus: 7, culvert: 7 },
  temper: 1,
  placement: 0,
  seedMax: 999999,
  force: 16,
  row: 4,
  infantryPerBow: 3,
  builderCheck: 10,
  support: 2,
  single: 1,
  freeBuild: { grain: 80, timber: 140, ore: 40 },
} as const
export const choreography = {
  screen: 6,
  danger: 5,
  tempo: 20,
  bargeSpeed: 1.28,
  guardRadius: 3.8,
  launchVolley: 12,
  pursuitEnd: { x: 49, z: -34 },
  delay: 80,
  unitRadius: 1.75,
  deadlineWarning: 200,
  originalFlagship: { x: 49, z: -20 },
  floodgate: { x: 49, z: -44 },
  lastLock: { x: 49, z: -40 },
  locks: [-12, -26, -40],
  thiefExit: { x: 79, z: -12 },
  narrow: 3,
  escortDanger: 100,
  counter: 4,
  broadsidePeriod: 120,
  startGrace: 180,
  mapZoom: 26,
  attackZoom: 19,
  resources: { grain: 320, timber: 440, ore: 190 },
  processionTimeout: 1200,
  raft: 0,
  warship: 1,
  six: 6,
  animals: 22,
  tracks: 65,
  trackStep: 0.6,
} as const

// Mission dispatches use the game's usual pathfinder, collision and time scale.
export const operations = {
  guards: 3,
  escort: 2,
  echelon: 4,
  steps: [
    [0, 0],
    [0, -2],
    [0, 2],
    [0, -4],
    [0, 4],
    [-2, 0],
    [2, 0],
  ] as const,
  patrol: 2,
  witnesses: 3,
  march: 1.75,
  runaway: 0.73,
  ahead: 300,
  guard: 4,
  keys: 1,
  turn: 100,
  drawers: 36,
  lockUp: 720,
  feed: 32,
  ferry: 7,
  fire: 1600,
  spoil: 1400,
  dishes: 2,
  serve: 900,
  fig: 1800,
  lockReach: 3.2,
  lockPause: 40,
  passageCrew: 2,
  lockHalt: 400,
  pressure: 360,
  counterTime: 80,
  block: 200,
  broadside: 160,
  hullDamage: 34,
  waveSize: 3,
  passage: 3.1,
  blockadeHp: 3,
  navalRange: 24,
  strength: 4,
  fog: 100,
  aisle: 2,
  distance: 10,
} as const
// The bathing machine enters behind the north lock. Its first shot is
// announced only after the landing, even if the player takes time to scout.
export const pools = {
  aqua: { x: 51, z: -46 },
  wreck: { x: 47, z: -27 },
  pavilion: { x: 49, z: -44 },
  barricade: { x: 51, z: -21 },
  dockRepair: 146,
  berths: 10,
  landingParty: 3,
  mounted: 4,
  cable: 4,
  impactTicks: 14,
  crossing: 40,
  rescue: 1000,
} as const
// The ore carts leave from the outer lane or the wings of the second
// stage. Both lines stop just short of the berth, keeping the pier open.
export const silver = {
  rally: { x: 33, z: -2 },
  outside: [
    { x: 35, z: -22 },
    { x: 31, z: -22 },
  ],
  behind: [
    { x: 43, z: -24 },
    { x: 45, z: -28 },
  ],
  bays: [
    { x: 41, z: -10 },
    { x: 37, z: -12 },
  ],
  speed: 3.75,
  concealedSpeed: 3.15,
  ore: 30,
  party: 3,
  trap: 2,
  kiosk: { x: 35, z: -10 },
  platform: { x: 43, z: -42 },
  curtain: { x: 40, z: -19 },
} as const
export const interview = {
  rally: { x: 41, z: 0 },
  // Two files of dockworkers guard the walk from the crowd to the kiosk.
  posts: [
    { x: 41, z: -17 },
    { x: 37, z: -11 },
  ],
  notice: 60,
  seizure: 300,
} as const
export const recordLimits = {
  // Leave room for both adventures alongside the existing local match slots.
  characters: 1_600_000,
  frame: 160,
  history: 256,
  allies: 600,
  paths: 4096,
  token: 96,
  steps: 120_000,
  reloadMargin: 300,
  maxShips: 128,
} as const
