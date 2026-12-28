import { minimumTraining, rankCost, ranks, type Troop } from '../data/battle'
import { allows, type House } from '../data/dynasty'
import { recruits, requires, rules } from '../data/expansion'
import { resources, type Stock } from '../data/settlement'
import { change } from './accounts'
import { mana } from './dynasty'
import { purchase } from './resources'
import { complete, type Site } from './settlement'

export function troopError(site: Site, kind: Troop, owner: House, era: number, aether: number) {
  if (!complete(site) || !recruits[site.kind]?.includes(kind)) return 'incomplete'
  if ((requires[kind] ?? 0) > era) return 'age'
  if (!allows(owner, kind)) return 'incomplete'
  if (aether < mana(kind)) return 'aether'
}

export function unitShortage(stock: Stock, kind: Troop, owner: House) {
  const cost = rankCost(kind, owner.siegeDiscount)
  return resources.find((k) => stock[k] < cost[k])
}

export function payTroop(stock: Stock, path: { aether: number }, kind: Troop, owner: House) {
  if (path.aether < mana(kind) || !purchase(stock, rankCost(kind, owner.siegeDiscount), 'train:' + kind))
    return false
  change(path, 'aether', -mana(kind), 'unit')
  return true
}

export function trainingRate(kind: Troop, site: Site) {
  return Math.min(ranks[kind].seconds / minimumTraining, 1 + ((site.level ?? 1) - 1) * rules.production)
}
