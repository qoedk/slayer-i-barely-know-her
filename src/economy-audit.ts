import { watchAccount, type Currency } from './sim/accounts'
import { resources } from './data/settlement'
import type { State } from './sim/harbour'

const currencies = [...resources, 'gold', 'stone', 'aether', 'favour'] as const
const zero = () => ({ grain: 0, timber: 0, ore: 0, gold: 0, stone: 0, aether: 0, favour: 0 })
type Totals = ReturnType<typeof zero>
export type Entry = {
  tick: number
  owner: string
  unit: Currency
  amount: number
  reason: string
  cargo: boolean
}
const round = (n: number) => Math.round(n * 1000) / 1000
function book(opening: Totals) {
  return {
    opening,
    income: zero(),
    spent: zero(),
    closing: { ...opening },
    difference: zero(),
    byReason: {} as Record<string, Partial<Totals>>,
    entries: 0,
  }
}
type Book = ReturnType<typeof book>
export function auditEconomy(s: State, write?: (entry: Entry) => void) {
  const main = s.war.town
  const books: Record<string, { stock: Book; cargo: Book }> = {}
  const checks: (() => void)[] = []
  function account(owner: string, wallets: object[], stock: () => Totals, cargo: () => Totals) {
    const b = (books[owner] = { stock: book(stock()), cargo: book(cargo()) })
    for (const wallet of wallets)
      watchAccount(wallet, (unit, amount, reason, inTransit) => {
        const ledger = inTransit ? b.cargo : b.stock
        const totals = amount > 0 ? ledger.income : ledger.spent
        totals[unit] = round(totals[unit] + Math.abs(amount))
        const row = (ledger.byReason[reason] ??= {})
        row[unit] = round((row[unit] ?? 0) + amount)
        ledger.entries++
        write?.({ tick: s.tick, owner, unit, amount: round(amount), reason, cargo: inTransit })
      })
    checks.push(() => {
      for (const [ledger, closing] of [
        [b.stock, stock()],
        [b.cargo, cargo()],
      ] as const) {
        ledger.closing = closing
        for (const k of currencies)
          ledger.difference[k] = round(closing[k] - ledger.opening[k] - ledger.income[k] + ledger.spent[k])
      }
    })
  }
  const holds = (ships: State['realm']['ships']) => {
    const sums = zero()
    for (const v of ships) sums[v.freight ?? 'grain'] += v.catch ?? 0
    return sums
  }
  account(
    'player',
    [s.stock, s.realm, s.realm.path],
    () => ({
      ...s.stock,
      gold: s.realm.gold,
      stone: s.realm.stone,
      favour: s.realm.favour,
      aether: s.realm.path.aether,
    }),
    () => {
      const held = holds(s.realm.ships)
      for (const w of s.workers) {
        if (w.cargo) held[w.cargo.kind] += w.cargo.amount
        if (w.held) for (const k of resources) held[k] += w.held[k] ?? 0
      }
      return held
    },
  )
  account(
    'rival',
    [main.stock, main],
    () => ({ ...main.stock, gold: main.gold, stone: main.stone, aether: main.aether, favour: main.favour }),
    () => {
      const held = holds(main.ships)
      for (const h of main.hands) if (h.cargo) held[h.cargo] += h.amount ?? 0
      for (const t of s.realm.towns) if (t.outpost) for (const h of t.hands) held[h.kind] += h.load
      return held
    },
  )
  for (const [index, t] of s.realm.towns.entries()) {
    if (t.outpost) continue
    account(
      (t.ally ? 'ally' : 'independent') + '-' + index,
      [t.stock, t],
      () => ({ ...zero(), ...t.stock, gold: t.gold, stone: t.stone, aether: t.aether, favour: t.favour }),
      () => {
        const held = zero()
        for (const h of t.hands) held[h.kind] += h.load
        return held
      },
    )
  }
  return () => {
    for (const check of checks) check()
    return books
  }
}
