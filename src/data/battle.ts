import type { Point } from './harbour'
import type { Plan, Resource } from './settlement'

export const troops = [
  'guard',
  'seer',
  'archer',
  'catapult',
  'berserker',
  'mage',
  'wizard',
  'witch',
  'warlock',
  'warden',
  'ram',
  'solar',
  'chariot',
  'colossus',
  'rider',
  'sibyl',
  'cockerel',
  'samurai',
  'lancer',
  'onmyoji',
  'armour',
  'jaguar',
  'mirror',
  'ocelot',
] as const
export type Troop = (typeof troops)[number]
export const ranks = {
  wizard: {
    hp: 65,
    damage: 35,
    range: 8,
    cooldown: 36,
    speed: 3.8,
    cost: { grain: 25, timber: 5, ore: 12 },
    seconds: 8,
  },
  witch: {
    hp: 65,
    damage: 8,
    range: 6,
    cooldown: 36,
    speed: 3.8,
    cost: { grain: 25, timber: 0, ore: 15 },
    seconds: 8,
  },
  warlock: {
    hp: 70,
    damage: 18,
    range: 6,
    cooldown: 32,
    speed: 3.7,
    cost: { grain: 30, timber: 0, ore: 18 },
    seconds: 8,
  },
  warden: {
    hp: 150,
    damage: 19,
    range: 1.8,
    cooldown: 23,
    speed: 4,
    cost: { grain: 35, timber: 0, ore: 15 },
    seconds: 8,
  },
  ram: {
    hp: 245,
    damage: 10,
    range: 2,
    cooldown: 43,
    speed: 2.7,
    cost: { grain: 10, timber: 55, ore: 10 },
    seconds: 12,
  },
  solar: {
    hp: 72,
    damage: 20,
    range: 7,
    cooldown: 32,
    speed: 4,
    cost: { grain: 30, timber: 0, ore: 20 },
    seconds: 8,
  },
  chariot: {
    hp: 95,
    damage: 15,
    range: 6,
    cooldown: 22,
    speed: 4,
    cost: { grain: 20, timber: 0, ore: 0 },
    seconds: 7,
  },
  colossus: {
    hp: 300,
    damage: 38,
    range: 2,
    cooldown: 33,
    speed: 3,
    cost: { grain: 25, timber: 0, ore: 0 },
    seconds: 12,
  },

  // The three later courts. See docs/CIVILISATIONS.md for the reasoning behind each line.
  rider: {
    hp: 80,
    damage: 11,
    range: 6.2,
    cooldown: 20,
    speed: 5.4,
    cost: { grain: 22, timber: 10, ore: 0 },
    seconds: 7,
  },
  sibyl: {
    hp: 62,
    damage: 18,
    range: 7,
    cooldown: 34,
    speed: 3.8,
    cost: { grain: 30, timber: 0, ore: 18 },
    seconds: 9,
  },
  cockerel: {
    hp: 340,
    damage: 34,
    range: 1.9,
    cooldown: 24,
    speed: 5,
    cost: { grain: 60, timber: 0, ore: 40 },
    seconds: 12,
  },
  samurai: {
    hp: 150,
    damage: 24,
    range: 1.65,
    cooldown: 20,
    speed: 3.9,
    cost: { grain: 28, timber: 0, ore: 14 },
    seconds: 7,
  },
  lancer: {
    hp: 175,
    damage: 26,
    range: 1.8,
    cooldown: 22,
    speed: 5,
    cost: { grain: 40, timber: 0, ore: 25 },
    seconds: 9,
  },
  onmyoji: {
    hp: 68,
    damage: 16,
    range: 6,
    cooldown: 32,
    speed: 3.7,
    cost: { grain: 30, timber: 0, ore: 18 },
    seconds: 8,
  },
  armour: {
    hp: 420,
    damage: 30,
    range: 2,
    cooldown: 30,
    speed: 3,
    cost: { grain: 50, timber: 0, ore: 60 },
    seconds: 12,
  },
  jaguar: {
    hp: 135,
    damage: 22,
    range: 1.6,
    cooldown: 19,
    speed: 4.3,
    cost: { grain: 26, timber: 0, ore: 10 },
    seconds: 7,
  },
  mirror: {
    hp: 65,
    damage: 8,
    range: 6,
    cooldown: 36,
    speed: 3.8,
    cost: { grain: 25, timber: 0, ore: 15 },
    seconds: 8,
  },
  ocelot: {
    hp: 300,
    damage: 36,
    range: 1.8,
    cooldown: 22,
    speed: 5.2,
    cost: { grain: 55, timber: 0, ore: 35 },
    seconds: 12,
  },
  mage: {
    hp: 68,
    damage: 26,
    range: 7,
    cooldown: 36,
    speed: 3.55,
    cost: { grain: 30, timber: 0, ore: 18 },
    seconds: 9,
  },
  guard: {
    hp: 110,
    damage: 15,
    range: 1.55,
    cooldown: 21,
    speed: 3.72,
    cost: { grain: 15, timber: 0, ore: 0 },
    seconds: 4,
  },
  seer: {
    hp: 62,
    damage: 22,
    range: 5.7,
    cooldown: 30,
    speed: 3.72,
    cost: { grain: 12, timber: 0, ore: 5 },
    seconds: 5,
  },
  archer: {
    hp: 72,
    damage: 16,
    range: 7.3,
    cooldown: 18,
    speed: 4,
    cost: { grain: 15, timber: 8, ore: 0 },
    seconds: 5,
  },
  catapult: {
    hp: 145,
    damage: 38,
    range: 8,
    cooldown: 55,
    speed: 2.85,
    cost: { grain: 10, timber: 30, ore: 15 },
    seconds: 9,
  },
  berserker: {
    hp: 162,
    damage: 29,
    range: 1.65,
    cooldown: 19,
    speed: 4.25,
    cost: { grain: 25, timber: 0, ore: 15 },
    seconds: 7,
  },
  // A fragile rider who sees far and outruns everything. One at a time, from the Great Hall.
  scout: {
    hp: 50,
    damage: 5,
    range: 1.5,
    cooldown: 24,
    speed: 7.2,
    cost: { grain: 45, timber: 0, ore: 0 },
    seconds: 8,
  },
  queen: { hp: 185, damage: 26, range: 6.25, cooldown: 30, speed: 2.4 },
} as const
export type Unit = Troop | 'scout'

export const battle = {
  capacity: 10,
  limit: 200,
  queue: 8,
  hallHP: 325,
  queenReturn: 60,
  queenId: -1,
  yrsaId: -2,
  hallId: 0,
  sight: 9,
  scoutSight: 21,
  alarm: 10,
  pursuit: 12,
  recovery: 6,
  formation: 4,
  spacing: 1.16,
  gap: 1.03,
  yardRows: 3,
  yardWidth: 5,
  yardGap: 1.5,
  hitFlash: 0.33,
  arcTime: 0.43,
  guardLimit: 5,
  lane: { west: 53, east: 61, z: -39, grove: 45 },
  builderStart: { x: 56, z: -39 },
  homeRally: { x: 24, z: -3 },
  clash: { x: 57, z: -36 },
  gate: { x: 57, z: -30 },
  keep: { x: 57, z: -44 },
  // Frostholm Hall is wider than an ordinary plot. Nobody may stand within this half-width.
  keepSize: 2.3,
  throne: { x: 57, z: -40 },
  door: { x: 57, z: -41 },
  visibility: 18,
  camera: { x: 57, z: -39 },
  courtyard: { west: 51.5, east: 62.5, north: -40.7, south: -26 },
  rivalSpawn: { x: 51, z: -40 },
  recruitDelay: 4,
  defenceDelay: 16,
  colours: { home: 0x106169, rival: 0x972d4a },
} as const
// Skirmish reflexes: who answers an attack, how far they chase and how
// tough a villager is when raiders reach the fields.
export const melee = {
  alert: 6,
  leash: 15,
  call: 9,
  buildingCall: 16,
  hunt: 6,
  villagerHP: 45,
  villagerDamage: 4,
  heal: 2,
  calm: 5,
  handReturn: 40,
  // Idle and attack-moving troops engage any enemy this close without orders.
  acquire: 7,
  // A struck villager and neighbours this close down tools and fight back.
  villagerCall: 4.5,
  villagerLeash: 9,
  villagerRange: 1.3,
  villagerCooldown: 24,
  villagerSpeed: 2.6,
  // An exploring scout keeps this far from any hostile hall.
  scoutBerth: 16,
} as const
// Hilda's war council, indexed by difficulty (peaceful, then the three raiding tempers).
// Like most RTS opponents, she follows a build order, lets her army cap grow
// with time, attacks only once a group has gathered, pulls back a broken
// wave and settles an outpost. Harder tempers get a small resource bonus
// rather than sharper reflexes.
export const warlord = {
  armyBase: [5, 6, 8, 10],
  // Extra troops allowed for every minute of the match.
  armyGrowth: [0, 0.6, 0.9, 1.3],
  armyMax: [5, 16, 26, 36],
  // Grain and timber added to her stores every second, and ore every third second.
  bonus: [0, 1, 2, 3],
  oreBonus: [0, 1, 1, 2],
  // Harvesters she keeps, hiring one more every so often for grain.
  hands: [3, 4, 6, 8],
  handEvery: 60,
  handCost: 40,
  // The first wave and how much each later wave grows.
  waveBase: [0, 3, 5, 7],
  waveGrowth: [0, 1, 1, 2],
  // Share of the ready army she commits; the rest guard the hall.
  commit: 0.7,
  keep: 2,
  // A wave gathers outside her gate first, so it arrives together.
  muster: { x: 0, z: 9 },
  musterSeconds: 20,
  // Survivors fall back once a wave drops below this share of its strength.
  retreat: 0.35,
  // After this many seconds a wave is left to fight on and the next one may gather.
  waveLife: 90,
  // Seconds into the match before she founds an outpost, and its price.
  outpost: [0, 720, 540, 360],
  outpostCost: { grain: 120, timber: 180, ore: 40 },
  // Recruits widen with her age: archers from the first, berserkers from the second.
  roster: [
    ['guard', 'seer', 'guard'],
    ['guard', 'archer', 'seer', 'guard'],
    ['guard', 'archer', 'berserker', 'seer', 'archer'],
  ] as Troop[][],
} as const
export const plots: (Point & { kind: Plan })[] = [
  { kind: 'house', x: 65, z: -44 },
  { kind: 'barracks', x: 49, z: -42 },
  { kind: 'farm', x: 47, z: -36 },
  { kind: 'store', x: 69, z: -42 },
  { kind: 'house', x: 51, z: -48 },
]
export const wildResources = [
  { x: 45, z: -44, kind: 'timber' },
  { x: 65, z: -34, kind: 'grain' },
  { x: 69, z: -38, kind: 'ore' },
] as const
export const towers = [
  { x: 49, z: -32 },
  { x: 65, z: -30 },
]
export const harvesters: { kind: Resource; from: Point; to: Point }[] = [
  { kind: 'timber', from: { x: 54, z: -39 }, to: { x: 45, z: -42 } },
  { kind: 'grain', from: { x: 58, z: -40 }, to: { x: 63, z: -34 } },
  { kind: 'ore', from: { x: 59, z: -39.5 }, to: { x: 67, z: -39 } },
]
export const defences: Troop[] = ['guard', 'seer', 'guard', 'guard', 'seer']
export const sentrySpots: Point[] = [
  { x: 55, z: -35 },
  { x: 54, z: -38 },
  { x: 59, z: -35 },
  { x: 57, z: -34 },
  { x: 60, z: -38 },
]
export function inCourt(p: Point) {
  const c = battle.courtyard
  return p.x >= c.west && p.x <= c.east && p.z >= c.north && p.z <= c.south
}
export function inVillage(p: Point) {
  return Math.abs(p.x - battle.camera.x) <= 14 && Math.abs(p.z - battle.camera.z) <= 12
}
export const district = [
  { x: 61, z: -48, kind: 'house' },
  { x: 55, z: -50, kind: 'house' },
  { x: 49, z: -37, kind: 'bread' },
  { x: 65, z: -37, kind: 'fish' },
] as const
