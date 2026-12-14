import { plots, troops, type Troop } from './battle'
import type { Age, Point } from './harbour'
import type { Plan, Resource, Stock } from './settlement'

export const east = [33, 39, 45].flatMap((x) => [
  { x, z: -18 },
  { x, z: -12 },
  ...(x < 45 ? [{ x, z: 0 }] : []),
])
export const north = [
  ...plots.map(({ x, z }) => ({ x, z })),
  ...[45, 51, 57, 63, 69].map((x) => ({ x, z: -56 })),
  ...[-54, -48, -42].map((z) => ({ x: 75, z })),
]
export const berths = [
  { x: 16.5, z: 1.5 },
  { x: 23, z: 1.5 },
]
export const lots: Point[] = [...east, ...north]
export const areas = {
  meadow: { x: 19, z: -7 },
  east: { x: 39, z: -9 },
  north: { x: 59, z: -46 },
  berths: { x: 20, z: 1.5 },
}
export const industry: Partial<Record<Plan, Resource>> = {
  farm: 'grain',
  chinampa: 'grain',
  mine: 'ore',
  yard: 'timber',
}
export const recruits: Partial<Record<Plan, Troop[]>> = {
  barracks: ['guard', 'seer', 'berserker', 'warden', 'jaguar'],
  range: ['archer', 'rider'],
  dojo: ['samurai', 'lancer'],
  workshop: ['catapult', 'ram'],
  sanctum: ['mage', 'wizard', 'witch', 'warlock', 'solar', 'sibyl', 'onmyoji', 'mirror'],
}
export const requires: Partial<Record<Plan | Troop, Age>> = {
  range: 1,
  hall: 1,
  workshop: 2,
  forge: 1,
  sanctum: 1,
  mage: 1,
  wizard: 1,
  witch: 1,
  warlock: 2,
  solar: 1,
  warden: 2,
  ram: 2,
  chariot: 1,
  colossus: 3,
  archer: 1,
  catapult: 2,
  berserker: 3,
  dojo: 1,
  rider: 1,
  sibyl: 1,
  samurai: 1,
  lancer: 2,
  onmyoji: 2,
  jaguar: 1,
  mirror: 1,
}
export const studies = ['worker', 'boat', 'queen', ...troops] as const
export type Study = (typeof studies)[number]
export const powers = ['rally', 'return', 'frost'] as const
export type Power = (typeof powers)[number]
export const spells = {
  rally: { era: 1, duration: 15, cooldown: 45 },
  return: { era: 2, duration: 0, cooldown: 25 },
  frost: { era: 3, duration: 9, cooldown: 55 },
} as const
export const rites = [
  { cost: { grain: 80, timber: 55, ore: 20 }, seconds: 12 },
  { cost: { grain: 165, timber: 110, ore: 50 }, seconds: 18 },
  { cost: { grain: 300, timber: 190, ore: 95 }, seconds: 24 },
]
export const hallUpgrades: Stock[] = [
  { grain: 40, timber: 80, ore: 30 },
  { grain: 100, timber: 160, ore: 70 },
]
export const upgrades: Stock[] = [
  { grain: 0, timber: 30, ore: 10 },
  { grain: 0, timber: 60, ore: 25 },
]
export const armourCosts: Stock[] = [
  { grain: 30, timber: 15, ore: 35 },
  { grain: 60, timber: 30, ore: 65 },
  { grain: 90, timber: 60, ore: 95 },
]
export const tech: Stock = { grain: 15, timber: 10, ore: 10 }
// A fishing boat fills its hold for haul seconds on its grounds, then sails the catch home.
export const boat = {
  cost: { grain: 0, timber: 20, ore: 0 },
  seconds: 7,
  trip: 23,
  haul: 18,
  cargo: 14,
  improved: 22,
}
export const prizes = { build: 5, post: 15, hall: 60, era: 20, guard: 3 }
export const gowns = { fjord: 0, wine: 25, aurora: 60 }
export const wigs = ['copper', 'silver', 'raven'] as const
export const styles = ['host', 'seer', 'warrior'] as const
export const rules = {
  snap: 2.55,
  storeBonus: 2,
  workerBonus: 4,
  production: 0.5,
  research: 1.35,
  rally: 1.5,
  warrior: 1.5,
  siege: 3,
  vision: 7,
  homeId: -3,
  homeHP: 480,
  northernBeds: 2,
  // A second Great Hall houses a household and must stand this far from any other hall.
  hallBeds: 6,
  hallSpacing: 34,
  northernLimit: 6,
  salvage: 0.5,
  nameLength: 26,
}
export const campaign = {
  ore: 450,
  wood: 300,
  regrow: 80,
  radius: 16,
  // Buildings must outlast a small raid. Playtests found three volleys razed a house.
  hitPoints: 150,
  levelHP: 75,
  hold: 5,
  range: 9,
  arrow: 4,
  armourDivisor: 10,
  wallReach: 1.6,
  burnSeconds: 4,
  burnDamage: 3,
  arcRadius: 3,
  arcPower: 0.5,
  intercept: 5,
  waveSize: [0, 2, 3, 4],
  repair: { grain: 0, timber: 5, ore: 0 },
  waves: [0, 180, 125, 85],
  missions: [0, 160, 100, 60],
  speed: 1.2,
  harvest: 3,
  postTax: 5,
  returnDelay: 45,
}
