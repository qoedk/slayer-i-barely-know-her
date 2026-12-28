import { filePrefix } from './i18n/title'
import {battleType} from './data/modes'
import {format} from './i18n/modes'
import { historyLimits as limits } from './data/diagnostics'
import type { MatchTrace, StructureTarget } from './sim/trace'
import type { history } from './monitor'
import { settings } from './data/harbour'
import { ranks } from './data/battle'
import { rites } from './data/expansion'
import { resources } from './data/settlement'
import type { State, Order } from './sim/harbour'
import { crews, complete, population, beds, type Site } from './sim/settlement'
import { targets } from './sim/rival'
import { rivalActivity, type RivalSnapshot } from './rivalActivity'
import type { Fighter } from './sim/battle'

// A play log watches the simulation from outside and never changes it. It
// records what happened in real matches, so balance can be judged from play
// instead of guesswork: how fast buildings fall, which units die, where time
// is lost. Logs stay in this browser until the player downloads them.
const key = 'ravenfjord.playlog.1'
const { matches: keep, events: maxEvents, sampleSeconds: every } = limits
type Hit = { source: string; id: number; amount: number }
type Damage = StructureTarget & {
  tick: number
  before: number
  after: number
  max?: number
  hits: Hit[]
}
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
  rivalActivity?: RivalSnapshot
  rivalEconomy?: {
    stock: Record<string, number>
    workers: number
    buildings: string[]
    ships: number[]
    fishDelivered: number
    knownDeposits: number
    scouting: boolean
  }
  crops?: { remaining: number; automatic: boolean; replanting: boolean }[]
  researchCount?: number
  difficulty?: number
  towns?: {
    town: number
    hp: number
    buildings: number
    army: number
    workers: number
    damage: number
    stock?: Record<string, number>
    sharedWithRival?: boolean
    scouting?: boolean
  }[]
}
type Event = { t: number; type: string } & Record<string, string | number | boolean>
import { auditEconomy } from './economy-audit'
export type PlayLog = {
  rivalActivity?: ReturnType<typeof rivalActivity>['log']
  economy?: ReturnType<ReturnType<typeof auditEconomy>>
  version: 1 | 2
  build?: string
  startTick?: number
  difficulty?: number
  finalStock?: Record<string, number>
  performance?: ReturnType<typeof history>
  damage?: Damage[]
  omittedEvents?: number
  omittedDamage?: number
  id: number
  started: string
  updated: string
  setup: import('./sim/realm').Setup
  battleName?:string
  result: string
  seconds: number
  idleSeconds: number
  samples: Sample[]
  events: Event[]
}
function matchNumber() {
  const words = crypto.getRandomValues(new Uint32Array(2))
  return (words[0]! & 0xfffff) * 0x100000000 + words[1]!
}
function load(): PlayLog[] {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as PlayLog[]) : []
  } catch {
    return []
  }
}
export function recorder(s: State, performanceHistory?: typeof history, build?: string) {
  const activity = rivalActivity(s)
  const economy = auditEconomy(s, activity.entry)
  const log: PlayLog = {
    version: 2,
    rivalActivity: activity.log,
    build,
    startTick: s.tick,
    difficulty: s.war.difficulty,
    damage: [],
    omittedEvents: 0,
    omittedDamage: 0,
    // The short text report can be shared publicly. Give each play session
    // an independent numeric ID without encoding the player's wall clock.
    id: matchNumber(),
    started: new Date().toISOString(),
    updated: new Date().toISOString(),
    setup: { ...s.realm.setup, battle:battleType(s.realm.setup) },
    battleName:format.title[battleType(s.realm.setup)],
    result: '',
    seconds: 0,
    idleSeconds: 0,
    samples: [],
    events: [],
  }
  const seconds = () => Math.round((10 * s.tick) / settings.tick) / 10
  const push = (type: string, detail: Record<string, string | number | boolean> = {}) => {
    if (log.events.length >= maxEvents) {
      // Prefer milestones over routine transactions in unusually long matches.
      log.omittedEvents!++
      if (type === 'orderBalance') return
      const i = log.events.findIndex((e) => e.type === 'orderBalance')
      log.events.splice(i < 0 ? 0 : i, 1)
    }
    log.events.push({ t: seconds(), tick: s.tick, type, ...detail })
  }
  const pending = new Map<number | string, Hit[]>()
  const wounds = new Map<string, { first: number; hits: number; damage: number }>()
  const targetKey = (v: StructureTarget) => [v.side, v.town, v.id].join('/')
  const trace: MatchTrace = {
    decision: activity.decision,
    outpost: activity.outpost,
    disband({ crew, army, boats }) {
      if (!crew.length && !army.length && !boats.length) return
      for (const id of army) born.delete(id)
      push('disbanded', { crew: crew.length, army: army.length, boats: boats.length })
    },
    difficulty(from, to) {
      activity.emit('difficulty', { from, to })
      log.difficulty = to
      push('difficulty', { from, to })
    },
    dismantle({ id, kind, x, z }) {
      wounds.delete(targetKey({ side: 'ours', id, kind, x, z }))
      push('dismantled', { side: 'ours', id, kind, x, z })
    },
    hit(key, source, amount) {
      const hits = pending.get(key) ?? []
      hits.push({ source: source.kind, id: source.id, amount })
      pending.set(key, hits)
    },
    resolve(key, target, before, after, max) {
      const hits = pending.get(key) ?? []
      pending.delete(key)
      const id = targetKey(target)
      const wound = wounds.get(id) ?? { first: s.tick, hits: 0, damage: 0 }
      wound.hits += hits.length
      wound.damage += before - after
      wounds.set(id, wound)
      const rows = log.damage!
      if (rows.length === limits.damageRows) {
        rows.shift()
        log.omittedDamage!++
      }
      rows.push({ ...target, tick: s.tick, before, after, max, hits })
      if (after === 0) {
        if (target.side === 'theirs') activity.emit('razed', { ...target })
        wounds.delete(id)
        push('razed', {
          ...target,
          hits: wound.hits,
          damage: wound.damage,
          hp: max ?? wound.damage,
          firstTick: wound.first,
          seconds: (s.tick - wound.first) / settings.tick,
        })
      }
    },
  }
  const towns: { buildings: number; hp: number; occupying: boolean }[] = []
  let occupying = !!s.war.occupation
  function settlements(initial = false) {
    for (const [town, t] of s.realm.towns.entries()) {
      const old = towns[town]
      const side = t.ally ? 'ally' : 'rival'
      if (!old || old.buildings !== t.buildings || !!old.hp !== !!t.hp || old.occupying !== !!t.occupation) {
        const action = !old
          ? initial
            ? 'present'
            : 'founded'
          : !t.hp
            ? 'captured'
            : old.buildings !== t.buildings
              ? old.buildings < t.buildings
                ? 'built'
                : 'razed'
              : t.occupation
                ? 'occupation'
                : 'repelled'
        if (!initial && !t.ally)
          activity.emit('town', { town, action, x: t.x, z: t.z, outpost: t.outpost, buildings: t.buildings })
        push('town', {
          town,
          action,
          side,
          faction: (t.ally ? s.realm.setup.faction : s.realm.setup.rival) ?? 0,
          x: t.x,
          z: t.z,
          outpost: t.outpost,
          buildings: t.buildings,
          hp: t.hp,
          army: t.army.length,
          workers: t.hands.filter((h) => !h.down).length,
        })
      }
      towns[town] = { buildings: t.buildings, hp: t.hp, occupying: !!t.occupation }
    }
    if (occupying !== !!s.war.occupation || (occupying && !s.war.town.hall && !captured)) {
      occupying = !!s.war.occupation
      push('capital', { action: s.captured ? 'captured' : occupying ? 'occupation' : 'repelled' })
    }
    captured = s.captured
  }
  // A rival can rebuild on the same plot with the same numeric site ID.
  const construction = new WeakMap<Site, boolean>()
  for (const site of s.war.town.sites) construction.set(site, complete(site))
  function rivalConstruction() {
    for (const site of s.war.town.sites) {
      const was = construction.get(site)
      const done = complete(site)
      if (done === was) continue
      construction.set(site, done)
      activity.emit(done ? 'built' : 'foundation', { id: site.id, kind: site.kind, x: site.x, z: site.z })
      push(done ? 'built' : 'foundation', {
        side: 'theirs',
        id: site.id,
        kind: site.kind,
        x: site.x,
        z: site.z,
      })
    }
  }
  let captured = s.captured
  settlements(true)
  const born = new Map<number, { u: Fighter; t: number; side: string; town?: number }>()
  const placed = new Map<number, number>()
  let events = s.war.events.length,
    notices = s.notices.length,
    era = s.court.era,
    hall = s.hallLevel,
    lastSave = 0
  // Embarking, garrisoning and reloading a match are not casualties or fresh recruits.
  const live = new Set<number>()
  function units(initial = false) {
    live.clear()
    function roster(group: Fighter[], side: string, town?: number) {
      for (const u of group) {
        live.add(u.id)
        if (u.passengers) roster(u.passengers, side, town)
        if (born.has(u.id)) continue
        born.set(u.id, { u, t: s.tick, side, town })
        if (initial) continue
        if (side === 'ours') push('trained', { id: u.id, kind: u.kind, role: u.role ?? 0 })
        else if (side !== 'ally')
          activity.emit('trained', { id: u.id, kind: u.kind, role: u.role ?? 0, town })
      }
    }
    roster(s.war.army, 'ours')
    for (const site of s.sites) if (site.garrison) roster(site.garrison, 'ours')
    for (const ship of s.realm.ships) roster(ship.army, 'ours')
    roster(s.war.guards, 'theirs')
    for (const ship of s.war.town.ships) roster(ship.army, 'theirs')
    for (const [town, a] of s.realm.towns.entries()) roster(a.army, a.ally ? 'ally' : 'rival', town)
    for (const [id, b] of born) {
      if (live.has(id)) continue
      born.delete(id)
      const details = {
        id,
        side: b.side,
        kind: b.u.kind,
        role: b.u.role ?? 0,
        x: Math.round(b.u.position.x),
        z: Math.round(b.u.position.z),
        lived: Math.round((s.tick - b.t) / settings.tick),
      }
      push('fallen', details)
      if (b.side === 'theirs' || b.side === 'rival') activity.emit('fallen', { ...details, town: b.town })
    }
  }
  units(true)
  function sample() {
    log.economy = economy()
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
      difficulty: w.difficulty,
      towns: s.realm.towns.map((t, town) => ({
        town,
        hp: t.hp,
        buildings: t.buildings,
        army: t.army.length,
        workers: t.hands.filter((h) => !h.down).length,
        damage: t.damage ?? 0,
        stock: t.outpost
          ? undefined
          : { ...t.stock, gold: t.gold, stone: t.stone, favour: t.favour, aether: t.aether },
        sharedWithRival: t.outpost,
        scouting: t.army.some((g) => g.kind === 'scout'),
      })),
      homeHP: w.homeHP,
      rivalHall: w.town.hall,
      rivalEra: w.town.era,
      rivalActivity: activity.refresh(),
      rivalEconomy: {
        stock: {
          ...w.town.stock,
          gold: w.town.gold,
          stone: w.town.stone,
          aether: w.town.aether,
          favour: w.town.favour,
        },
        workers: w.town.hall ? w.town.hands.filter((h) => !h.down).length : 0,
        buildings: w.town.sites.filter(complete).map((v) => v.kind),
        ships: w.town.ships.map((v) => v.kind),
        fishDelivered: w.town.fishDelivered,
        knownDeposits: w.town.discovered.length,
        scouting: w.guards.some((g) => g.kind === 'scout'),
      },
      crops: Object.values(s.plots).map((p) => ({
        remaining: p.amount,
        automatic: !!p.automatic,
        replanting: !!p.due,
      })),
      researchCount: s.court.studied.length,
    })
  }
  function refresh() {
    activity.refresh()
    log.economy = economy()
    log.updated = new Date().toISOString()
    log.seconds = seconds()
    log.performance = performanceHistory?.()
    log.finalStock = balances()
  }
  function save() {
    refresh()
    try {
      const logs = load().filter((l) => l.id !== log.id)
      logs.push(log)
      for (let count = Math.min(keep, logs.length); count; count--) {
        try {
          localStorage.setItem(key, JSON.stringify(logs.slice(-count)))
          return
        } catch {
          // Retry with less history. A failed write leaves existing logs intact.
        }
      }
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
      if (!v.loss && wounds.size && wounds.delete('ours//' + v.id))
        push('repaired', { id: v.id, kind: v.kind, side: 'ours' })
      if (!placed.has(v.id)) placed.set(v.id, complete(v) ? -1 : s.tick)
      const at = placed.get(v.id)!
      if (at >= 0 && complete(v)) {
        placed.set(v.id, -1)
        push('built', {
          side: 'ours',
          id: v.id,
          x: v.x,
          z: v.z,
          kind: v.kind,
          seconds: Math.round((s.tick - at) / settings.tick),
        })
      }
    }
    pending.clear()
    if (log.difficulty !== w.difficulty) trace.difficulty(log.difficulty!, w.difficulty)
    activity.observe()
    settlements()
    rivalConstruction()
    units()
    if (s.tick % settings.tick === 0)
      log.idleSeconds += s.workers.filter((v) => !v.aboard && v.job.type === 'idle').length
    if (s.tick % (settings.tick * every) === 0) sample()
    if (result && !log.result) {
      log.result = result
      push('result', { result })
      if (log.samples.at(-1)?.t !== seconds()) sample()
      save()
    } else if (Date.now() - lastSave > 30000) {
      lastSave = Date.now()
      save()
    }
  }
  active = log
  refreshActive = refresh
  return { observe, save, log, balances, trace }
}
let refreshActive: (() => void) | undefined
let active: PlayLog | undefined
export const activeLog = () => active
const mean = (list: number[]) =>
  list.length ? Math.round((10 * list.reduce((a, b) => a + b, 0)) / list.length) / 10 : 0
// Plain findings from one match, worded for a quick read in the pause menu.
export function insights(log: PlayLog) {
  const razed = (side: string) =>
    log.events.filter(
      (e) => e.type === 'razed' && (e.side === side || e.side === (side === 'ours' ? 'ally' : 'rival')),
    )
  const fell = (side: string) => log.events.filter((e) => e.type === 'fallen' && e.side === side)
  const ours = razed('ours'),
    theirs = razed('theirs')
  const raid = log.events.find((e) => e.type === 'war' && e.what === 'raid')
  const villagers = log.events.filter((e) => e.type === 'war' && e.what === 'villager').length
  const last = log.samples.at(-1)
  const rival = log.economy?.rival?.stock
  const scouts = Math.abs(rival?.byReason?.['train:scout']?.grain ?? 0)
  const workerSeconds = log.samples.reduce((n, x) => n + (x.population - x.army) * every, 0)
  const byKind: Record<string, number> = {}
  for (const e of fell('ours')) byKind[String(e.kind)] = (byKind[String(e.kind)] ?? 0) + 1
  return {
    rivalScoutGrain: rival && scouts,
    rivalScoutSharePercent: rival?.spent?.grain ? Math.round((100 * scouts) / rival.spent.grain) : undefined,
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
    finalStock: log.finalStock ?? last?.stock ?? {},
  }
}
export function playLogs() {
  return load()
}
export function download() {
  refreshActive?.()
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
  a.download = filePrefix + '-Playlog-' + new Date().toISOString().slice(0, 10) + '.json'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
