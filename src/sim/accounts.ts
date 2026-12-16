import type { Resource } from '../data/settlement'

export type Currency = Resource | 'gold' | 'stone' | 'aether' | 'favour'
export type Posting = (unit: Currency, amount: number, reason: string, cargo: boolean) => void
// Optional observers live outside the save. Booking never depends on a recorder.
const observers = new WeakMap<object, Posting>()
export function watchAccount(wallet: object, receive: Posting) {
  observers.set(wallet, receive)
}
export function change<K extends Currency>(
  wallet: Record<K, number>,
  unit: K,
  amount: number,
  reason: string,
) {
  if (!amount) return
  wallet[unit] += amount
  observers.get(wallet)?.(unit, amount, reason, false)
}
export function freight(wallet: object, unit: Resource, amount: number, reason: string) {
  if (amount) observers.get(wallet)?.(unit, amount, reason, true)
}
