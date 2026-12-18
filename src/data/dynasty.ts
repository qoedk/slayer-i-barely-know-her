import {airframes,flying} from './flight'
import axiom from './civilisations/axiom'
import pelagia from './civilisations/pelagia'
import fae from './civilisations/fae'
import china from './civilisations/china'
import india from './civilisations/india'
import france from './civilisations/france'
import atlantis from './civilisations/atlantis'
import greece from './civilisations/greece'
import persia from './civilisations/persia'
import woodland from './civilisations/woodland'
import arctic from './civilisations/arctic'
import rus from './civilisations/rus'
import morocco from './civilisations/morocco'
import amazons from './civilisations/amazons'
import andes from './civilisations/andes'
import mali from './civilisations/mali'
import mexicana from './civilisations/mexicana'
import japan from './civilisations/japan'
import { courtPlot } from './court-plot'
export { courtPlot } from './court-plot'
import { plots, warlord, type Troop } from './battle'

// Pure game rules. The numeric position is the persistent save ID. Append only.
export type House = {
  id: string
  slug: string
  profileSuffix: string
  saleGold?:number
  mounted?:Troop
  rideSpeed?:number
  phalanx?: { radius: number; neighbours: number; taken: number }
  tides?: { haul: number; incomeSeconds: number }
  cavalcade?: { speed: number; radius: number; bonus: number }
  farmBonus?: number
  elephant?: {speed:number;damageTaken:number}
  siegeDiscount?: number
  studySeconds?: number
  buildInterval?: number
  regroup?: number
  forestSpeed?: number
  shinobi?: boolean
  escort?: { radius: number; multiplier: number }
  monuments: boolean
  mount: Troop
  champion: Troop
  championAge: 2 | 3
  uniqueChampion: boolean
  excluded: readonly Troop[]
  trade: { unit: Troop; gold: number; tradeGold: number; tradeTimber: number } | null
  ai: {
    opening: typeof plots
    expansion: typeof plots
    peacefulExpansion: boolean
    priorities: readonly Troop[]
    roster: readonly Troop[][]
    firstRaid: Troop | null
  }
}
const { school, monument } = warlord.horizon
const expansion: typeof plots = [
  courtPlot('mine', 18, -42),
  courtPlot('range', 6, -56),
  courtPlot('tower', 0, -56),
]
export function blankHouse(): House {
  return {
    trade: null,
    id: '',
    slug: '',
    profileSuffix: '',
    monuments: false,
    mount: 'berserker',
    champion: 'berserker',
    championAge: 2,
    uniqueChampion: false,
    excluded: [],
    ai: { opening: [], expansion: [], peacefulExpansion: false, priorities: [], roster: [], firstRaid: null },
  }
}
export const houses = [
  {
    ...blankHouse(),
    id: 'fjord',
    regroup: 1.25,
    slug: 'vikings',
    profileSuffix: '',
    excluded: ['solar', 'chariot', 'colossus'],
    ai: {
      opening: plots,
      expansion,
      peacefulExpansion: false,
      priorities: [],
      roster: warlord.roster,
      firstRaid: null,
    },
  },
  {
    ...blankHouse(),
    trade: {
      unit: 'chariot',
      gold: warlord.horizon.gold,
      tradeGold: warlord.horizon.tradeGold,
      tradeTimber: warlord.horizon.tradeTimber,
    },
    id: 'horizon',
    slug: 'egypt',
    profileSuffix: '.horizon',
    monuments: true,
    mount: 'chariot',
    champion: 'colossus',
    championAge: 3,
    uniqueChampion: true,
    excluded: ['wizard'],
    ai: {
      opening: [...plots.slice(0, 2), courtPlot('obelisk', monument.dx, monument.z), ...plots.slice(2)],
      expansion: [courtPlot('sanctum', school.dx, school.z), ...expansion.slice(0, 2)],
      peacefulExpansion: true,
      priorities: ['chariot', 'solar'],
      roster: [warlord.roster[0]!, warlord.horizon.roster],
      firstRaid: 'chariot',
    },
  },
  japan,
  mexicana,
  china,
  india,
  france,
  atlantis,
  greece,
  persia,
  woodland,
  arctic,
  rus,
  morocco,
  amazons,
  andes,
  mali,
  fae,
  pelagia,
  axiom,
] as const satisfies readonly House[]
type Index<T> = T extends `${infer N extends number}` ? N : never
export type Faction = Index<keyof typeof houses>
export const factions = houses.map((_, i) => i as Faction)
export function house(id: number = 0): House {
  const rule = houses[id]
  if (!rule) throw new RangeError('Unknown civilisation ID ' + id)
  return rule
}
export function otherFaction(id: Faction = 0): Faction {
  return factions.find((other) => other !== id)!
}
export const factionSlug = (slug: string | null) => factions.find((i) => houses[i].slug === slug)
export function allows(rule: House, kind: string) {
  if(flying(kind)&&!airframes[rule.id])return false
  return !rule.excluded.some((unit) => unit === kind)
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

export function farmLoad(amount:number,owner:number|undefined,farm:boolean){
 return farm?amount+Math.round(amount*(house(owner).farmBonus??0)):amount
}

export function elephantLoss(loss:number,owner:number|undefined){
 return Math.ceil(loss*(house(owner).elephant?.damageTaken??1))
}

// Shared by workers and rival builders. Integer progress keeps save files stable.
export function buildingWork(owner:House,tick:number){
  return owner.buildInterval && tick%owner.buildInterval===0 ? 2 : 1
}
