import { sources, type Resource } from '../data/settlement'
import { wildResources } from '../data/battle'
import { campaign as c } from '../data/expansion'
import { clearings, cell, sq } from './terrain'
import type { State } from './harbour'
import type { Point } from '../data/harbour'

const kinds: Resource[] = ['ore', 'timber', 'grain', 'ore', 'timber']
export function deposits() {
  return [
    ...sources,
    ...wildResources,
    ...clearings.map((p, i) => ({ ...p, kind: kinds[i % kinds.length]! })),
  ].map((p) => ({ ...p, amount: p.kind === 'ore' ? c.ore : p.kind === 'timber' ? c.wood : 1, recover: 0 }))
}
export type Deposit = ReturnType<typeof deposits>[number]
export function closest(s: State, p: Point, kind: Resource, rival = false) {
  return s.nodes
    .filter((v) => v.kind === kind && v.amount && (rival || s.chart[cell(v)]))
    .sort((a, b) => sq(a, p) - sq(b, p))[0]
}
export function harvest(v: Deposit, n: number, tick: number) {
  if (v.kind === 'grain') return n
  const yieldSize = Math.min(v.amount, n)
  v.amount -= yieldSize
  if (!v.amount && v.kind === 'timber') v.recover = tick + c.regrow * settings.tick
  return yieldSize
}
import { settings } from '../data/harbour'
