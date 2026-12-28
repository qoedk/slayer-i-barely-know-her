import { harvesters, warlord } from '../data/battle'
import { house } from '../data/dynasty'
import { readyForRite } from './advancement'
import { settings } from '../data/harbour'
import { campaignRules } from '../data/saga'
import { crops, economy, resources, type Stock } from '../data/settlement'
import type { State } from './harbour'
import { buyGoods, sell } from './resources'
import type { Town } from './rival'
import { complete } from './settlement'

const policy = warlord.development

// A plan is a spending floor, never a second wallet. A lost prerequisite
// releases it immediately so that the court can rebuild the missing site.
export function nextRite(t: Town) {
  if (!t.ceremony) return readyForRite(t.sites, t.era)
}

export function canSpare(s: State, price: Partial<Stock>) {
  const t = s.war.town
  if (s.contest || !s.war.aggressive || !t.hall) return true
  const cost = nextRite(t)?.cost
  if (!cost) return true
  return resources.every((k) => !price[k] || t.stock[k] >= price[k]! + cost[k])
}

// A farm becomes unusable if every last grain goes to replacement scouts.
// Reserve the unlock only when the starter field and the first crop run out.
function demand(s: State) {
  const t = s.war.town
  const goal = nextRite(t)?.cost
  const need = { ...policy.stock } as Stock
  if (goal) for (const k of resources) need[k] = Math.max(need[k], goal[k])
  if (
    !t.automatic &&
    !t.farmGrain &&
    !s.nodes[4]?.amount &&
    t.sites.some((v) => v.kind === 'farm' && complete(v))
  )
    need.grain = Math.max(need.grain, crops.automation)
  return need
}

// Trade one lot at a time through the ordinary market. Do not liquidate
// building reserves to chase a shortage of a few units or spend cavalry gold.
export function balanceMarket(s: State) {
  const t = s.war.town
  if (
    s.contest ||
    !s.war.aggressive ||
    s.war.difficulty < 2 ||
    s.tick % (settings.tick * policy.tradeEvery) ||
    t.built < house(s.realm.setup.rival).ai.opening.length
  )
    return false
  const need = demand(s)
  // The final few units can still block a ceremony if the source is depleted.
  const rite = nextRite(t)
  const missing = resources
    .filter((k) => t.stock[k] + economy.market.buy <= need[k] || (rite && t.stock[k] < rite.cost[k]))
    .sort((a, b) => t.stock[a] / need[a] - t.stock[b] / need[b])[0]
  if (!missing) return false
  if (t.gold < economy.market.gold + campaignRules.specialCost.gold) {
    const surplus = resources
      .filter((k) => t.stock[k] - economy.market.sell >= need[k] * policy.sellMargin)
      .sort((a, b) => t.stock[b] / need[b] - t.stock[a] / need[a])[0]
    if (!surplus || !sell(t.stock, t, surplus, house(s.realm.setup.rival).saleGold)) return false
  }
  return buyGoods(t.stock, t, missing)
}

export function roundFor(t: Town, index: number) {
  return t.hands[index]?.round ?? index % harvesters.length
}

// Keep the original three routes staffed. Reassign only an empty hand at
// the end of a shift, never a builder, a retreating worker or a load in transit.
export function assignRound(s: State, index: number) {
  const t = s.war.town
  const hand = t.hands[index]!
  // Preserve the authored opening routes on pre-waterfront saves.
  if (s.realm.setup.waterfront === undefined && !t.era) return
  if (
    s.contest ||
    !s.war.aggressive ||
    s.war.difficulty < 2 ||
    index < harvesters.length ||
    index === t.builderIndex ||
    hand.cargo ||
    hand.path.length ||
    hand.wait ||
    hand.down
  )
    return
  const need = demand(s)
  const count: Stock = { grain: 0, timber: 0, ore: 0 }
  for (const [i, h] of t.hands.entries()) {
    if (i !== index && i !== t.builderIndex && !h.down) count[harvesters[roundFor(t, i)]!.kind]++
  }
  const score = (k: keyof Stock) =>
    (policy.hands[k] * (1 + Math.max(0, 1 - t.stock[k] / need[k]))) / (1 + count[k])
  const best = resources.slice().sort((a, b) => score(b) - score(a))[0]!
  const round = harvesters.findIndex((h) => h.kind === best)
  if (round !== roundFor(t, index)) {
    hand.round = round
    hand.node = undefined
  }
}
