import { settings } from './data/harbour'
import { ranks } from './data/battle'
import { rites } from './data/expansion'
import { resources } from './data/settlement'
import type { State, Order } from './sim/harbour'
import { crews, complete, durability, population, beds, type Site } from './sim/settlement'
import { targets } from './sim/rival'

// A play log watches the simulation from outside and never changes it. It
// records what happened in real matches, so balance can be judged from play
// instead of guesswork: how fast buildings fall, which units die, where time
// is lost. Logs stay in this browser until the player downloads them.
const key = 'ravenfjord.playlog.1'
const keep = 10,
  maxEvents = 4000,
  every = 30
type Sample = {
  t: number
  era: number
  stock: Record<string, number>
  population: number
  beds: number
  army: number
  guards: number
  idle: number
  crews: Record<string, number>
  sites: number
  rivalSites: number
  homeHP: number
  rivalHall: number
  rivalEra?: number
  researchCount?: number
}
type Event = { t: number; type: string } & Record<string, string | number | boolean>
export type PlayLog = {
  version: 1
  id: number
  started: string
  updated: string
  setup: Record<string, number>
  result: string
  seconds: number
  idleSeconds: number
  samples: Sample[]
  events: Event[]
}
type Wound = { kind: string; first: number; last: number; hits: number; loss: number; max: number }
function load(): PlayLog[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as PlayLog[]) : []
  } catch {
    return []
  }
}
export function recorder(s: State) {
  const log: PlayLog = {
    version: 1,
    id: Date.now(),
    started: new Date().toISOString(),
    updated: new Date().toISOString(),
    setup: { ...s.realm.setup },
    result: '',
    seconds: 0,
    idleSeconds: 0,
    samples: [],
    events: [],
  }
  const seconds = () => Math.round((10 * s.tick) / settings.tick) / 10
  const push = (type: string, detail: Record<string, string | number | boolean> = {}) => {
    if (log.events.length < maxEvents) log.events.push({ t: seconds(), type, ...detail })
  }
  const ours = new Map<number, Wound>(),
    theirs = new Map<number, Wound>()
  const born = new Map<number, { kind: string; role: number; t: number; side: string }>()
  const placed = new Map<number, number>()
  let events = s.war.events.length,
    notices = s.notices.length,
    era = s.court.era,
    hall = s.hallLevel,
    lastSave = 0
  function wounds(list: Site[], book: Map<number, Wound>, side: string) {
    const live = new Set<number>()
    for (const v of list) {
      live.add(v.id)
      const loss = v.loss ?? 0
      const w = book.get(v.id)
      if (!w) {
        if (loss)
          book.set(v.id, { kind: v.kind, first: s.tick, last: s.tick, hits: 1, loss, max: durability(v) })
        continue
      }
      if (loss > w.loss) {
        w.hits++
        w.last = s.tick
      }
      if (loss < w.loss) w.first = s.tick
      w.loss = loss
      if (!loss) book.delete(v.id)
    }
    for (const [id, w] of book) {
      if (live.has(id)) continue
      book.delete(id)
      // A building that vanished soon after a hit was razed, not dismantled.
      if (s.tick - w.last <= settings.tick * 2)
        push('razed', {
          side,
          kind: w.kind,
          hits: w.hits,
          seconds: Math.round((10 * (w.last - w.first)) / settings.tick) / 10,
          hp: w.max,
        })
    }
  }
  function units() {
    const live = new Set<number>()
    const all = [
      ...s.war.army.map((u) => ({ u, side: 'ours' })),
      ...s.realm.ships.flatMap((v) => v.army.map((u) => ({ u, side: 'ours' }))),
      ...s.war.guards.map((u) => ({ u, side: 'theirs' })),
      ...s.realm.towns.flatMap((t) => t.army.map((u) => ({ u, side: t.ally ? 'ally' : 'rival' }))),
    ]
    for (const { u, side } of all) {
      live.add(u.id)
      if (!born.has(u.id)) {
        born.set(u.id, { kind: u.kind, role: u.role ?? 0, t: s.tick, side })
        if (side === 'ours') push('trained', { kind: u.kind, role: u.role ?? 0 })
      }
    }
    for (const [id, b] of born) {
      if (live.has(id)) continue
      born.delete(id)
      push('fallen', {
        side: b.side,
        kind: b.kind,
        role: b.role,
        lived: Math.round((s.tick - b.t) / settings.tick),
      })
    }
  }
  function sample() {
    const w = s.war
    log.samples.push({
      t: seconds(),
      era: s.court.era,
      stock: { ...s.stock, gold: s.realm.gold, stone: s.realm.stone, favour: s.realm.favour },
      population: population(s),
      beds: beds(s),
      army: w.army.length,
      guards: w.guards.length,
      idle: s.workers.filter((v) => !v.aboard && v.job.type === 'idle').length,
      crews: crews(s),
      sites: s.sites.filter(complete).length,
      rivalSites: targets(w.town).length,
      homeHP: w.homeHP,
      rivalHall: w.town.hall,
      rivalEra: w.town.era,
      researchCount: s.court.studied.length,
    })
  }
  function save() {
    log.updated = new Date().toISOString()
    log.seconds = seconds()
    try {
      const logs = load().filter((l) => l.id !== log.id)
      logs.push(log)
      localStorage.setItem(key, JSON.stringify(logs.slice(-keep)))
    } catch {
      // A full store must never interrupt play.
    }
  }
  // Compare command ticks only. Simultaneous deliveries can offset a purchase,
  // so these are net stock changes, never an estimate of gross expenditure.
  const balances = () => ({
    ...s.stock,
    gold: s.realm.gold,
    stone: s.realm.stone,
    favour: s.realm.favour,
    aether: s.realm.path.aether,
  })
  let ageStart = seconds(),
    funded = false,
    eligible = false,
    ceremony = s.court.ceremony
  let studied = s.court.studied.length
  function observe(result: string, orders: Order[] = [], before?: ReturnType<typeof balances>) {
    log.seconds = seconds()
    if (before && orders.length) {
      const after = balances()
      const delta: Record<string, number> = {}
      for (const k of Object.keys(after) as (keyof typeof after)[])
        if (after[k] !== before[k]) delta[k] = after[k] - before[k]
      if (Object.keys(delta).length)
        push('orderBalance', {
          orders: orders
            .map((o) =>
              o.type === 'court'
                ? o.decree.action === 'research'
                  ? o.decree.study
                  : o.decree.action
                : o.type === 'realm'
                  ? o.action
                  : 'kind' in o
                    ? o.kind
                    : o.type,
            )
            .join(','),
          ...delta,
          grainLeft: after.grain,
          timberLeft: after.timber,
          oreLeft: after.ore,
        })
    }
    while (studied < s.court.studied.length) push('learned', { study: s.court.studied[studied++]! })
    if (s.court.era !== era) {
      push('age', { era: (era = s.court.era), elapsed: seconds() - ageStart, ...s.stock })
      ageStart = seconds()
      funded = eligible = false
    }
    const rite = rites[era]
    if (rite && !ceremony) {
      const started = !!s.court.ceremony
      const affordable = started || resources.every((k) => s.stock[k] >= rite.cost[k])
      const elapsed = Math.round((seconds() - ageStart) * 10) / 10
      if (!funded && affordable) {
        funded = true
        push('ageFunded', { era: era + 1, elapsed, ...(started && before ? before : s.stock) })
      }
      if (
        !eligible &&
        affordable &&
        (started || rite.needs.every((k) => s.sites.some((v) => v.kind === k && complete(v))))
      ) {
        eligible = true
        push('ageReady', { era: era + 1, elapsed })
      }
      if (started) push('ageStarted', { era: era + 1, elapsed, ...s.stock })
    }
    ceremony = s.court.ceremony
    const w = s.war
    while (events < w.events.length) push('war', { what: w.events[events++]! })
    while (notices < s.notices.length) {
      const n = s.notices[notices++]!
      push('coast', { what: n.type, index: n.index })
    }
    if (s.hallLevel !== hall) push('hall', { level: (hall = s.hallLevel) })
    for (const v of s.sites) {
      if (!placed.has(v.id)) placed.set(v.id, complete(v) ? -1 : s.tick)
      const at = placed.get(v.id)!
      if (at >= 0 && complete(v)) {
        placed.set(v.id, -1)
        push('built', { kind: v.kind, seconds: Math.round((s.tick - at) / settings.tick) })
      }
    }
    wounds(s.sites, ours, 'ours')
    if (!s.captured) wounds(targets(w.town), theirs, 'theirs')
    units()
    if (s.tick % settings.tick === 0)
      log.idleSeconds += s.workers.filter((v) => !v.aboard && v.job.type === 'idle').length
    if (s.tick % (settings.tick * every) === 0) sample()
    if (result && !log.result) {
      log.result = result
      push('result', { result })
      sample()
      save()
    } else if (Date.now() - lastSave > 30000) {
      lastSave = Date.now()
      save()
    }
  }
  active = log
  return { observe, save, log, balances }
}
let active: PlayLog | undefined
export const activeLog = () => active
const mean = (list: number[]) =>
  list.length ? Math.round((10 * list.reduce((a, b) => a + b, 0)) / list.length) / 10 : 0
// Plain findings from one match, worded for a quick read in the pause menu.
export function insights(log: PlayLog) {
  const razed = (side: string) => log.events.filter((e) => e.type === 'razed' && e.side === side)
  const fell = (side: string) => log.events.filter((e) => e.type === 'fallen' && e.side === side)
  const ours = razed('ours'),
    theirs = razed('theirs')
  const raid = log.events.find((e) => e.type === 'war' && e.what === 'raid')
  const villagers = log.events.filter((e) => e.type === 'war' && e.what === 'villager').length
  const last = log.samples.at(-1)
  const workerSeconds = log.samples.reduce((n, x) => n + (x.population - x.army) * every, 0)
  const byKind: Record<string, number> = {}
  for (const e of fell('ours')) byKind[String(e.kind)] = (byKind[String(e.kind)] ?? 0) + 1
  return {
    minutes: Math.round(log.seconds / 6) / 10,
    result: log.result || 'in progress',
    firstRaid: raid ? raid.t : -1,
    ourBuildingsRazed: ours.length,
    hitsToRazeOurs: mean(ours.map((e) => Number(e.hits))),
    secondsToRazeOurs: mean(ours.map((e) => Number(e.seconds))),
    theirBuildingsRazed: theirs.length,
    hitsToRazeTheirs: mean(theirs.map((e) => Number(e.hits))),
    secondsToRazeTheirs: mean(theirs.map((e) => Number(e.seconds))),
    troopsLost: fell('ours').length,
    troopsLostByKind: byKind,
    enemiesDefeated: fell('theirs').length + fell('rival').length,
    villagersLost: villagers,
    idlePercent: workerSeconds ? Math.round((100 * log.idleSeconds) / workerSeconds) : 0,
    fundedSeconds: log.events.filter((e) => e.type === 'ageFunded').map((e) => Number(e.elapsed)),
    readySeconds: log.events.filter((e) => e.type === 'ageReady').map((e) => Number(e.elapsed)),
    ages: log.events.filter((e) => e.type === 'age').map((e) => e.t),
    finalStock: last?.stock ?? {},
  }
}
export function playLogs() {
  return load()
}
export function download() {
  const logs = load().filter((l) => l.id !== active?.id)
  if (active) logs.push(active)
  const body = JSON.stringify(
    {
      exported: new Date().toISOString(),
      ranks,
      matches: logs.map((l) => ({ insights: insights(l), ...l })),
    },
    null,
    1,
  )
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'application/json' }))
  a.download = 'ravenfjord-playlog-' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
