import { votes, type Story, type Ending } from '../data/stories'
import { factionSlug, factions } from '../data/dynasty'
export type Run = {
  story: Story
  seed: number
  hero: number
  friend: number
  rival: number
  owner: 'Yrsa' | 'Autumn' | 'Both'
  orders: string
}
export function valid(r: Run) {
  return (
    r &&
    (r.story === 'byoc' || r.story === 'takeover') &&
    typeof r.orders === 'string' &&
    /^[AB]*$/.test(r.orders) &&
    r.orders.length <= votes[r.story].length + 1 &&
    Number.isInteger(r.seed) &&
    r.seed > 0 &&
    r.seed <= 999999 &&
    [r.hero, r.friend, r.rival].every((i) => factions.some((f) => f === i)) &&
    new Set([r.hero, r.friend, r.rival]).size === 3 &&
    ['Both', 'Yrsa', 'Autumn'].includes(r.owner)
  )
}
export function resolve(r: Run) {
  if (!valid(r)) throw Error()
  const table = votes[r.story],
    n = Math.min(r.orders.length, table.length),
    pageant = r.story === 'takeover'
  const support = table.slice(0, n).map(([a, b], i) => (r.orders[i] === 'A' ? a : b))
  function most(list: typeof support) {
    const counts = list.map((x) => list.filter((y) => y === x).length)
    return list[counts.indexOf(Math.max(...counts))]
  }
  const hostess = pageant && n >= 3 ? most(support.slice(0, 3)) : undefined
  const shah = factionSlug('persia')!,
    sari = factionSlug('india')!,
    neighbour = factionSlug(r.owner === 'Autumn' ? 'woodland' : 'vikings')!
  const out = hostess === 'Shah' ? shah : sari,
    contender = out === shah ? sari : shah
  const ending = n === table.length ? (most(support.slice(pageant ? 3 : 0)) as Ending) : undefined
  const player = pageant
    ? [
        shah,
        sari,
        neighbour,
        out,
        contender,
        neighbour,
        sari,
        shah,
        neighbour,
        contender,
        shah,
        ending === 'Judges' ? contender : ending === 'Crowd' ? out : neighbour,
      ][n]!
    : r.hero
  const enemy = pageant ? (player === sari ? shah : sari) : n >= 5 ? r.friend : r.rival
  return {
    player,
    enemy,
    hostess,
    ending,
    n,
    support,
    id: ending ?? r.story + (n + 1),
    done: r.orders.length > n,
    contender,
    out,
    neighbour,
  }
}
