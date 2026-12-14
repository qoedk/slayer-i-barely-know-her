import type { Troop } from './battle'
import type { Plan } from './settlement'
export type Faction = 0 | 1 | 2 | 3 | 4
// One row per court. Everything a civilisation swaps or unlocks is read from here,
// so the simulation never asks which court it is by number.
export type House = {
  monuments: boolean
  // The specialist hired for coin at the barracks.
  mount: Troop
  // The shared caster this court gives up for its own.
  drops?: Troop
  capital: string
  champion: Troop
  // The age at which the champion answers.
  legend: number
  // The one building only this court may raise.
  builds?: Plan
  camps?: boolean
  stances?: boolean
  canopy?: boolean
}
export const houses: readonly [House, House, House, House, House] = [
  { monuments: false, mount: 'berserker', capital: 'hall', champion: 'berserker', legend: 2 },
  {
    monuments: true,
    mount: 'chariot',
    drops: 'wizard',
    capital: 'palace',
    champion: 'colossus',
    legend: 3,
    builds: 'obelisk',
  },
  {
    monuments: false,
    mount: 'rider',
    drops: 'mage',
    capital: 'pavilion',
    champion: 'cockerel',
    legend: 3,
    camps: true,
  },
  {
    monuments: false,
    mount: 'lancer',
    drops: 'warlock',
    capital: 'keep',
    champion: 'armour',
    legend: 3,
    builds: 'dojo',
    stances: true,
  },
  {
    monuments: false,
    mount: 'jaguar',
    drops: 'witch',
    capital: 'palace',
    champion: 'ocelot',
    legend: 3,
    builds: 'chinampa',
    canopy: true,
  },
]
// Troops and buildings that belong to one court alone.
export const courtly: Partial<Record<Troop, Faction>> = {
  solar: 1,
  chariot: 1,
  colossus: 1,
  rider: 2,
  sibyl: 2,
  cockerel: 2,
  samurai: 3,
  lancer: 3,
  onmyoji: 3,
  armour: 3,
  jaguar: 4,
  mirror: 4,
  ocelot: 4,
}
export const courtPlans: Plan[] = ['obelisk', 'dojo', 'chinampa']
// The three court rules. Seconds, tiles and multipliers.
export const courts = {
  // Strike Camp: which buildings fold into a wagon, and how the wagon fares.
  movable: ['house', 'barracks', 'range', 'sanctum', 'store'] as Plan[],
  pack: 6,
  pitch: 8,
  wagonSpeed: 2.4,
  wagonHP: 0.4,
  // A Horse Archer looses at this share of her power while riding.
  ridingShot: 0.6,
  riderBonus: 1.2,
  sibylSight: 16,
  mark: 6,
  markBonus: 1.2,
  crowEvery: 20,
  crowRadius: 5,
  crowSeconds: 3,
  // Stances: Stillness and Storm.
  still: { speed: 0.75, ranged: 0.7 },
  storm: { speed: 1.2, dealt: 1.2, taken: 1.15 },
  stanceLock: 6,
  stanceSwitch: 1,
  ward: 0.75,
  // Canopy Paths.
  hidden: 3,
  pounce: 2,
  lurk: 5,
  reflect: 6,
  reflection: 0.3,
  gardenYield: 1.2,
  // A floating garden must stand this close to open water.
  shore: 4,
  rangedFrom: 3,
}
export const dynasty = {
  start: 30,
  limit: 250,
  shrine: 1,
  monument: 0.35,
  spacing: 14,
  radius: 12,
  threshold: 0.5,
  construction: 10,
  blessing: [10, 10, 20, 20, 35, 35],
  rest: [35, 55, 80],
  pulse: 14,
  heal: 40,
  shield: 15,
  ward: 0.65,
  curse: 8,
  slow: 0.45,
  magicResist: 0.4,
  drain: 0.33,
  medic: 9,
  hex: 0.7,
  bonus: 1.25,
  mining: 3,
  secondaryBeds: 6,
  secondaryHP: 220,
  fortHP: 130,
  fortCost: 20,
  siegeCost: 25,
  upgradeHP: 85,
  ramBonus: 4,
  fortReach: 2,
  champion: 30,
  gateCost: 6,
  aiWatch: 24,
  aiBudget: 2,
}
