import { change, freight } from './accounts'
import { economy, resources, crops, plans, sources, type Resource, type Stock } from '../data/settlement'
import { wildResources } from '../data/battle'
import { campaign as c } from '../data/expansion'
import { clearings, cell, sq } from './terrain'
import type { State } from './harbour'
import type { Point } from '../data/harbour'

export function supplied(stock: Stock, kind: Resource) {
  return stock[kind] >= economy.reserve[kind]
}
export function purchase(stock: Stock, cost: Partial<Stock>, reason: string) {
  if (
    resources.some((k) => !Number.isFinite(cost[k] ?? 0) || (cost[k] ?? 0) < 0 || stock[k] < (cost[k] ?? 0))
  )
    return false
  for (const k of resources) change(stock, k, -(cost[k] ?? 0), reason)
  return true
}
export function purchaseCrop(stock: Stock, tick: number) {
  return purchase(stock, plans.farm.cost, 'build:farm')
    ? tick + plans.farm.seconds * settings.tick
    : undefined
}
export function unlockCrops(stock: Stock) {
  return purchase(stock, { grain: crops.automation }, 'automation')
}
export function buyGoods(stock: Stock, wallet: { gold: number }, kind: Resource) {
  if (wallet.gold < economy.market.gold) return false
  change(wallet, 'gold', -economy.market.gold, 'market:buy')
  change(stock, kind, economy.market.buy, 'market:buy')
  return true
}
export function sell(stock: Stock, wallet: { gold: number }, kind: Resource, price: number = economy.market.gold) {
  if (stock[kind] < economy.market.sell) return false
  change(stock, kind, -economy.market.sell, 'market:sell')
  change(wallet, 'gold', price, 'market:sell')
  return true
}
export function deposit(
  stock: Stock,
  wallet: { gold: number; stone: number },
  kind: Resource,
  amount: number,
  bonus = 0,
) {
  freight(stock, kind, -amount, 'delivery')
  change(stock, kind, amount, 'delivery')
  change(stock, kind, bonus, 'store')
  if (kind === 'ore') bankOre(wallet, amount)
}
const kinds: Resource[] = ['ore', 'timber', 'grain', 'ore', 'timber']
export function bankOre(stock: { gold: number; stone: number }, amount: number) {
  change(stock, 'gold', Math.ceil(amount / 3), 'ore')
  change(stock, 'stone', Math.ceil(amount / 2), 'ore')
}
export function deposits() {
  return [
    ...sources,
    ...wildResources,
    ...clearings.map((p, i) => ({ ...p, kind: kinds[i % kinds.length]! })),
  ].map((p) => ({
    ...p,
    amount: p.kind === 'ore' ? c.ore : p.kind === 'timber' ? c.wood : crops.yield,
    recover: 0,
  }))
}
export type Deposit = ReturnType<typeof deposits>[number]
export function closest(
  s: State,
  p: Point,
  kind: Resource,
  rival = false,
  reach = Infinity,
  known?: readonly number[],
) {
  let best: Deposit | undefined,
    distance = reach === Infinity ? Infinity : reach * reach + 1e-9
  for (const node of s.nodes) {
    if (known && !known.includes(cell(node))) continue
    if (node.kind !== kind || !node.amount || (!rival && !s.chart[cell(node)])) continue
    const d = sq(node, p)
    if (d < distance) {
      distance = d
      best = node
    }
  }
  return best
}
export function harvest(v: Deposit, n: number, tick: number) {
  const yieldSize = Math.min(v.amount, n)
  v.amount -= yieldSize
  if (!v.amount && v.kind === 'timber') v.recover = tick + c.regrow * settings.tick
  return yieldSize
}
import { settings } from '../data/harbour'
