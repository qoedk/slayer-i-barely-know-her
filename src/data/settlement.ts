import type { Point } from './harbour'
import type { Resident } from './life'

export const resources = ['grain', 'timber', 'ore'] as const
export type Resource = (typeof resources)[number]
export type Stock = Record<Resource, number>
export const plans = {
  outpost: { cost: { grain: 50, timber: 95, ore: 25 }, seconds: 22 },
  obelisk: { cost: { grain: 0, timber: 50, ore: 20 }, seconds: 18 },
  library: { cost: { grain: 35, timber: 60, ore: 10 }, seconds: 14 },
  forge: { cost: { grain: 20, timber: 55, ore: 25 }, seconds: 14 },
  sanctum: { cost: { grain: 35, timber: 65, ore: 35 }, seconds: 16 },
  tower: { cost: { grain: 0, timber: 35, ore: 10 }, seconds: 12 },
  barracks: { cost: { grain: 0, timber: 30, ore: 0 }, seconds: 10 },
  house: { cost: { grain: 0, timber: 25, ore: 0 }, seconds: 8 },
  farm: { cost: { grain: 0, timber: 35, ore: 0 }, seconds: 10 },
  yard: { cost: { grain: 10, timber: 20, ore: 0 }, seconds: 8 },
  mine: { cost: { grain: 0, timber: 30, ore: 0 }, seconds: 10 },
  harbour: { cost: { grain: 0, timber: 40, ore: 5 }, seconds: 12 },
  range: { cost: { grain: 0, timber: 35, ore: 5 }, seconds: 10 },
  workshop: { cost: { grain: 0, timber: 50, ore: 20 }, seconds: 14 },
  store: { cost: { grain: 0, timber: 45, ore: 10 }, seconds: 12 },
  // A second Great Hall: a drop-off for every load, villager training and arrows, far from home.
  hall: { cost: { grain: 80, timber: 140, ore: 40 }, seconds: 30 },
  hangar: { cost: { grain: 0, timber: 55, ore: 25 }, seconds: 16 },
} as const
export type Plan = keyof typeof plans
export const groups: Plan[][] = [
  ['house','store','outpost','hall'],
  ['farm','yard','mine','harbour'],
  ['barracks','range','workshop','hangar'],
  ['library','sanctum','obelisk','forge'],
  ['tower'],
]
export const blueprints = Object.keys(plans) as Plan[]
export const sources = [
  { kind: 'grain', x: 14.5, z: -3.5 },
  { kind: 'timber', x: 14, z: -9.5 },
  { kind: 'ore', x: 20, z: -11 },
] as const
export const meadow = {
  gate: { x: 12, z: -1.5 },
  east: 27,
  north: -13.5,
  south: -1,
  cell: 0.5,
  clearance: 2,
  workerGap: 1.5,
  centre: { x: 19, z: -7 },
  hall: { x: 3.54, z: -5.51 },
  drop: { x: 3.5, z: -1.5 },
} as const
export const crops = { yield: 3000, automation: 500 } as const
export const economy = {
  counterMax: 9999,
  market: { sell: 20, gold: 10, buy: 12 },
  startingGold: 15,
  startingStone: 35,
  stock: { grain: 35, timber: 35, ore: 0 },
  supply: { bread: 2, fish: 2, timber: 3 },
  workers: ['rune', 'freydis', 'liv', 'tor'] as Resident[],
  arrivals: [
    { x: 12.35, z: -3.8 },
    { x: 13.55, z: -3.8 },
    { x: 13.55, z: -2.6 },
    { x: 12.35, z: -1.5 },
    { x: 12.35, z: -2.6 },
    { x: 13.55, z: -1.5 },
  ] as Point[],
  housing: 6,
  barracksBeds: 10,
  beds: 5,
  limit: 200,
  recruit: 25,
  training: 7,
  speed: 2.85,
  // The original coast stored partial shifts against the old work clock.
  originalGather: [3.6, 4.2, 5.4, 6.6],
  gather: 4.1,
  gatherDelay: [0, 0.9, 2.4, 3.9],
  upgradeLoad: { grain: 4, timber: 4, ore: 2 },
  load: { grain: 10, timber: 10, ore: 5 },
  harvest: 2,
  hostRadius: 4,
  extraGrain: 4,
  separation: 0.69,
  squadWidth: 4,
  // When a grove or seam runs dry, look for the next one only this far away.
  autoReach: 18,
  // New villagers step out this far in front of a second Great Hall.
  hallDoor: 3,
} as const
