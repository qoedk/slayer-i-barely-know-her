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
