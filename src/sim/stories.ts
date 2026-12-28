import {
  chapterIds,
  maps,
  recordLimits,
  staging,
  votes,
  type Story,
  type Ending,
  type Scenario,
  type Mark,
} from '../data/stories'
import { factionSlug, factions, type Faction } from '../data/dynasty'
export type Run = {
  story: Story
  seed: number
  token?: string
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
    (r.token === undefined ||
      (typeof r.token === 'string' &&
        r.token.length <= recordLimits.token &&
        /^[a-zA-Z0-9_-]+$/.test(r.token))) &&
    typeof r.orders === 'string' &&
    /^[AB]*$/.test(r.orders) &&
    r.orders.length <= votes[r.story].length + 1 &&
    Number.isInteger(r.seed) &&
    r.seed > 0 &&
    r.seed <= staging.seedMax &&
    [r.hero, r.friend, r.rival].every((i) => factions.some((f) => f === i)) &&
    new Set([r.hero, r.friend, r.rival]).size === 3 &&
    ['Both', 'Yrsa', 'Autumn'].includes(r.owner)
  )
}
export function landowner(r: Run, site: Mark) {
  const river =
    r.owner === 'Yrsa' ||
    (r.owner === 'Both' &&
      (site === 'wharf' || site === 'crossing' || site === 'ferry' || site === 'lookout'))
  return factionSlug(river ? 'vikings' : 'woodland')!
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
  const id = ending ?? chapterIds[r.story][n]!
  const enemy = pageant
    ? id === 'takeover5'
      ? factionSlug('atlantis')!
      : id === 'takeover6'
        ? factionSlug('china')!
        : id === 'takeover10' || id === 'Judges'
          ? factionSlug('amazons')!
          : player === sari
            ? shah
            : sari
    : n >= 5
      ? r.friend
      : r.rival
  return {
    player,
    enemy,
    hostess,
    ending,
    n,
    support,
    id,
    done: r.orders.length > n,
    contender,
    out,
    neighbour,
  }
}

export function setupFor(r: Run): import('./realm').Setup {
  const { id, player, enemy } = resolve(r),
    theatre = id === 'takeover5' && r.orders[1] === 'B' ? 'culvert' : maps[id]
  return {
    seed: r.seed,
    terrain: staging.terrain[theatre],
    theatre,
    starts: staging.placement,
    mode: 0,
    temper: staging.temper,
    personality: 0,
    speed: 1,
    patron: 0,
    faction: player as Faction,
    rival: enemy as Faction,
  }
}
// Joint ownership changes the command at a specific boundary. Both a new
// phase and a restored checkpoint must put the same woman in command.
export function jointCommand(id: Scenario, owner: Run['owner'], phase: number) {
  if (owner !== 'Both' || !['takeover3', 'takeover6', 'takeover9', 'Street'].includes(id)) return
  const shift =
    id === 'Street' ? (phase > 0 && phase < 4) || phase >= 5 : phase >= (id === 'takeover9' ? 1 : 2)
  const simultaneous =
    (id === 'takeover6' && phase === 3) ||
    (id === 'takeover9' && (phase === 0 || phase === 2)) ||
    (id === 'Street' && (phase === 3 || phase === 6))
  return { activeCourt: factionSlug(shift ? 'woodland' : 'vikings')!, shift, simultaneous }
}
export const chapterKey = (r: Run) =>
  [r.token ?? '', r.seed, r.story, r.hero, r.friend, r.rival, r.owner, r.orders, resolve(r).id].join('.')

export function decisionIds(r: Run) {
  return Array.from(r.orders, (choice, i) => {
    const prefix = { ...r, orders: r.orders.slice(0, i) }
    const { id } = resolve(prefix)
    return [r.story, String(i + 1).padStart(2, '0'), id, choice].join('.')
  })
}
