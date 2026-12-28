import { harvesters, warlord } from './data/battle'
import { historyLimits as limits } from './data/diagnostics'
import { hallUpgrades, rites } from './data/expansion'
import { settings } from './data/harbour'
import { campaignRules } from './data/saga'
import { plans, type Stock } from './data/settlement'
import type { Entry } from './economy-audit'
import type { Fighter } from './sim/battle'
import type { State } from './sim/harbour'
import type { Objective, Report } from './sim/operations'
import { rivalSpace } from './sim/rival'
import { roundFor } from './sim/rivalEconomy'
import type { Commission } from './sim/rivalResearch'
import { complete } from './sim/settlement'
import type { Decision, OutpostDecision } from './sim/trace'

type Activity = { tick: number; t: number; type: string } & Record<string, unknown>
const target = (o?: Objective) =>
  o && {
    court: o.court ?? 'player',
    kind: o.kind,
    site: o.kind === 'siege' ? o.site : undefined,
    x: o.at.x,
    z: o.at.z,
  }
// A gate or a stretch of wall has no site ID. Track its plot, but avoid
// generating a new event for every step taken by a moving raid target.
function changedTarget(a?: Objective, b?: Objective) {
  if (a?.kind !== b?.kind || a?.court !== b?.court) return true
  if (a?.kind === 'siege' && b?.kind === 'siege')
    return a.site !== b.site || a.at.x !== b.at.x || a.at.z !== b.at.z
  return a?.kind === 'skirmish' && b?.kind === 'skirmish' && a.post !== b.post
}
const sighting = (r?: Report) => r && { tick: r.tick, target: target(r.objective), ...r.intel }
const position = (u: Fighter) => ({ x: Math.round(u.position.x), z: Math.round(u.position.z) })
const assignment = (job: Commission) => {
  const { left, ...details } = job
  return { ...details, ticksLeft: left }
}

function development(s: State, delivered: Stock, decision?: Decision, outpostDecision?: OutpostDecision) {
  const w = s.war,
    t = w.town
  const crews = { grain: 0, timber: 0, ore: 0, builder: 0, down: 0 }
  if (t.hall)
    for (const [index, h] of t.hands.entries()) {
      if (h.down) crews.down++
      else if (index === t.builderIndex) crews.builder++
      else crews[harvesters[roundFor(t, index)]!.kind]++
    }
  const rite = t.hall ? rites[t.era] : undefined
  const shortage = (cost: Stock) => ({
    grain: Math.max(0, cost.grain - t.stock.grain),
    timber: Math.max(0, cost.timber - t.stock.timber),
    ore: Math.max(0, cost.ore - t.stock.ore),
  })
  const research = t.project ? [t.project, ...t.parallel] : []
  const hall = t.hall ? hallUpgrades[t.level - 1] : undefined
  const order = research.find((job) => job.hall)
  const libraries = t.sites.filter((v) => v.kind === 'library' && complete(v))
  const scout = w.guards.find((u) => u.kind === 'scout')
  return {
    tick: s.tick,
    decision,
    difficulty: w.difficulty,
    era: t.era,
    hallLevel: t.level,
    crews,
    delivered: { ...delivered },
    hallHP: t.hall,
    builder: t.hall && !t.hands[t.builderIndex]?.down ? t.builderIndex : undefined,
    recovery:
      t.capitalRaid || t.rebuildAfter > s.tick
        ? {
            damageTicks: Math.max(0, t.rebuildAfter - s.tick),
            quietTicksLeft: t.capitalRaid
              ? Math.max(0, campaignRules.frontier.capitalQuiet * settings.tick - t.quiet)
              : 0,
          }
        : undefined,
    exploration: t.explored.length,
    surveyed: t.surveyed.length,
    work: t.founding
      ? 'outpost'
      : t.repairing !== undefined
        ? 'repair'
        : t.sites.some((v) => !complete(v))
          ? 'construction'
          : undefined,
    stock: { ...t.stock, gold: t.gold, stone: t.stone, aether: t.aether, favour: t.favour },
    bedsFree: rivalSpace(s),
    field: w.guards.length,
    aboard: t.ships.reduce((n, v) => n + v.army.length, 0),
    outposts: s.realm.towns.filter((v) => v.outpost && v.hp).length,
    sites: t.sites.filter(complete).length,
    building: t.sites.filter((v) => !complete(v)).map((v) => ({ site: v.id, kind: v.kind })),
    founding: t.founding && { ...t.founding.spot },
    repairing: t.repairing,
    farm: t.farmGrain,
    replantAt: t.replantAt,
    nextOutpost: {
      decision: outpostDecision,
      limit: warlord.outpostLimit[w.difficulty],
      retryTick: t.reconsider > s.tick ? t.reconsider : undefined,
      shortage: outpostDecision === 'shortage' ? shortage(plans.outpost.cost) : undefined,
    },
    nextAge:
      rite &&
      (t.ceremony
        ? { era: t.era + 1, ticksLeft: t.ceremony }
        : {
            era: t.era + 1,
            missing: rite.needs.filter((k) => !t.sites.some((v) => v.kind === k && complete(v))),
            shortage: shortage(rite.cost),
          }),
    nextHall:
      hall &&
      (order
        ? { level: t.level + 1, ticksLeft: order.left }
        : {
            level: t.level + 1,
            missingAge: t.era < t.level ? t.level : undefined,
            libraries: libraries.length,
            freeLibraries: libraries.filter((v) => !research.some((job) => job.producer === v.id)).length,
            shortage: shortage(hall),
          }),
    levels: { ...t.levels },
    studies: [...t.studied],
    branches: [...t.tech],
    siege: t.siege,
    forge: { armour: t.armour, melee: t.melee, archery: t.archery },
    research: research.map(assignment),
    training: [
      ...(w.recruit ? [{ site: t.trainingSite, kind: w.recruit, training: t.training }] : []),
      ...t.support.map((job) => ({ ...job })),
    ],
    workerDue: w.hireReady,
    scoutDue: t.scoutReady,
    scoutRetry: t.scoutAfter,
    scout: scout && { id: scout.id, ...position(scout), evading: (scout.detourUntil ?? 0) > s.tick },
    reports: t.hall ? [w.report, ...Object.values(w.reports ?? {})].filter(Boolean).map(sighting) : [],
    frontier: s.realm.towns.flatMap((v, town) =>
      !v.outpost || !v.hp
        ? []
        : [
            {
              town,
              workers: v.hands.filter((h) => !h.down).length,
              buildings: v.buildings,
              building: v.building && { ...v.building },
              training: v.recruit,
              army: v.army.length,
              sent: v.army.filter((u) => u.operation).length,
              patrol: v.army.filter((u) => u.explore).length,
              sighting: !t.hall ? sighting(v.report) : undefined,
            },
          ],
    ),
    attack: w.wave && { launched: w.wave.launched, ids: [...w.wave.ids], target: target(w.wave.objective) },
  }
}

export type RivalSnapshot = ReturnType<typeof development>

// An observer of real decisions and payments. No orders, randomness or save data.
// Keep the opening and a rolling tail. Totals include even the discarded rows.
export function rivalActivity(s: State) {
  const w = s.war,
    t = w.town
  const delivered = { grain: 0, timber: 0, ore: 0 }
  let reason: Decision | undefined = t.hall ? undefined : 'capitalLost'
  let expansion: OutpostDecision | undefined = t.hall ? undefined : 'capitalLost'
  let lastTick = s.tick
  const log = {
    version: 1,
    counts: {} as Record<string, number>,
    omitted: 0,
    decisionTicks: {} as Partial<Record<Decision, number>>,
    events: [] as Activity[],
    latest: development(s, delivered, reason, expansion),
  }
  function emit(type: string, detail: Record<string, unknown> = {}, tick = s.tick) {
    log.counts[type] = (log.counts[type] ?? 0) + 1
    if (log.events.length >= limits.rivalActivity) {
      log.events.splice(limits.rivalOpening, 1)
      log.omitted++
    }
    log.events.push({ tick, t: tick / settings.tick, type, ...detail })
  }
  function outpost(next: OutpostDecision) {
    if (expansion === next) return
    expansion = next
    emit('outpostDecision', { reason: next, retryTick: t.reconsider > s.tick ? t.reconsider : undefined })
  }
  function decision(next: Decision) {
    if (reason === next) return
    reason = next
    emit('decision', { reason, difficulty: w.difficulty, field: w.guards.length })
  }

  // Group all currencies of a purchase, including both sides of each market
  // exchange. Routine income and cargo already have separate economy ledgers.
  const payments = new Map<
    string,
    { tick: number; owner: string; reason: string; delta: Record<string, number> }
  >()
  function entry(e: Entry) {
    if (e.cargo || (e.owner !== 'rival' && !e.owner.startsWith('independent-'))) return
    if (
      e.owner === 'rival' &&
      (e.reason === 'delivery' || e.reason === 'fish' || e.reason === 'store') &&
      (e.unit === 'grain' || e.unit === 'timber' || e.unit === 'ore')
    )
      delivered[e.unit] += e.amount
    if (e.amount > 0 && !e.reason.startsWith('market:') && !e.reason.startsWith('refund:')) return
    const key = e.tick + '/' + e.owner + '/' + e.reason
    let row = payments.get(key)
    if (!row) {
      row = { tick: e.tick, owner: e.owner, reason: e.reason, delta: {} }
      payments.set(key, row)
    }
    row.delta[e.unit] = (row.delta[e.unit] ?? 0) + e.amount
  }
  function flush() {
    for (const row of payments.values()) emit('transaction', row, row.tick)
    payments.clear()
  }

  let era = t.era,
    ageing = !!t.ceremony,
    level = t.level,
    founding = t.founding,
    repairing = t.repairing
  const jobs = new Set(t.project ? [t.project, ...t.parallel] : [])
  const hands = t.hands.map((h) => !h.down)
  const roles = t.hands.map((_, i) => roundFor(t, i))
  let builder = t.builderIndex
  let replant = t.replantAt
  function progress() {
    if (replant !== t.replantAt) {
      if (t.replantAt) emit('replant', { due: t.replantAt, automatic: t.automatic })
      replant = t.replantAt
    }
    if (t.builderIndex !== builder) {
      builder = t.builderIndex
      emit('reassigned', { index: builder, from: harvesters[roundFor(t, builder)]!.kind, to: 'builder' })
    }
    for (let i = 0; i < t.hands.length; i++) {
      const working = !t.hands[i]!.down
      const role = roundFor(t, i)
      if (working && hands[i] && i !== t.builderIndex && role !== roles[i]) {
        emit('reassigned', { index: i, from: harvesters[roles[i]!]!.kind, to: harvesters[role]!.kind })
      }
      roles[i] = role
      if (working === hands[i]) continue
      emit(working ? 'workerReady' : 'workerLost', {
        index: i,
        job: i === t.builderIndex ? 'builder' : harvesters[role]!.kind,
      })
      hands[i] = working
    }
    if (t.era !== era) emit('age', { era: (era = t.era) })
    if (t.ceremony && !ageing) emit('ageStarted', { era: t.era + 1, ticksLeft: t.ceremony })
    ageing = !!t.ceremony
    if (t.level !== level) emit('hall', { level: (level = t.level) })
    if (t.founding !== founding) {
      if (t.founding) emit('outpostStarted', { ...t.founding.spot })
      founding = t.founding
    }
    if (t.repairing !== repairing) {
      if (t.repairing !== undefined) emit('repair', { site: t.repairing })
      repairing = t.repairing
    }
    for (const job of jobs)
      if (t.project !== job && !t.parallel.includes(job)) {
        emit(job.left > 0 ? 'researchCancelled' : 'researched', assignment(job))
        jobs.delete(job)
      }
    const start = (job: Commission) => {
      if (jobs.has(job)) return
      emit('researchStarted', assignment(job))
      jobs.add(job)
    }
    if (t.project) start(t.project)
    for (const job of t.parallel) start(job)
  }

  let wave = w.wave,
    launched = wave?.launched,
    goal = wave?.objective
  let ship = t.ships.find((v) => v.landing),
    aboard = !!ship?.army.length
  const holds = s.realm.towns.map((a) => a.hold)
  const patrolling = s.realm.towns.map((a) => a.outpost && a.army.some((u) => u.explore))
  let evasive: number | undefined
  let seen = w.report?.objective
  let contact = w.contact
  const vessels = new Map(t.ships.map((v) => [v.id, v.kind]))
  function operations() {
    if (!contact && w.contact) emit('firstContact')
    contact = w.contact
    const next = w.wave
    if (wave !== next && wave) emit('attackEnded', { reason, target: target(goal) })
    if (next) {
      const o = next.objective
      if (wave !== next || launched !== next.launched || changedTarget(goal, o)) {
        const type =
          wave !== next || launched !== next.launched ? (next.launched ? 'attack' : 'muster') : 'retarget'
        emit(type, {
          wave: w.waveCount,
          ids: [...next.ids],
          target: target(o),
          report: sighting(o?.court === undefined ? w.report : w.reports?.[o.court]),
        })
      }
    }
    wave = next
    launched = next?.launched
    goal = next?.objective
    const vessel = t.ships.find((v) => v.landing)
    if (ship && ship !== vessel && t.ships.includes(ship)) emit('crossingEnded', { ship: ship.id })
    for (const v of t.ships)
      if (!vessels.has(v.id)) {
        emit('shipReady', { ship: v.id, kind: v.kind, port: v.port })
        vessels.set(v.id, v.kind)
      }
    if (vessels.size !== t.ships.length)
      for (const [id, kind] of vessels) {
        if (t.ships.some((v) => v.id === id)) continue
        emit(t.hall ? 'sunk' : 'shipLostOnCapture', { ship: id, kind })
        vessels.delete(id)
      }
    if (vessel?.landing && (ship !== vessel || aboard !== !!vessel.army.length))
      emit(vessel.army.length ? 'embarked' : 'boarding', {
        ship: vessel.id,
        ids: [...vessel.landing.party],
        beach: { ...vessel.landing.beach },
        target: target(vessel.landing.objective),
      })
    ship = vessel
    aboard = !!ship?.army.length
    for (const [town, a] of s.realm.towns.entries()) {
      if (!a.ally && a.hold > (holds[town] ?? 0)) {
        const sent = a.army.filter((u) => u.operation)
        emit('townAttack', {
          town,
          outpost: a.outpost,
          ids: sent.map((u) => u.id),
          target: target(sent[0]?.operation?.objective),
        })
      }
      holds[town] = a.hold
      if (a.outpost && !t.hall && s.tick % settings.tick === 1) {
        const ids = a.army.filter((u) => u.explore).map((u) => u.id)
        if (ids.length && !patrolling[town]) emit('patrol', { town, ids })
        patrolling[town] = !!ids.length
      }
    }
    // The survey runs at the beginning of the tick. Record a change of
    // target, not a fresh copy of the same view every second.
    if ((s.tick - 1) % settings.tick) return
    const o = w.report?.objective
    if (changedTarget(seen, o)) {
      if (o) emit('sighting', { report: sighting(w.report) })
      else emit('sightingExpired', { target: target(seen) })
    }
    seen = o
    const scout = w.guards.find((u) => u.kind === 'scout' && (u.detourUntil ?? 0) > s.tick)
    if (scout && scout.id !== evasive) emit('scoutEvaded', { id: scout.id, ...position(scout) })
    evasive = scout?.id
  }

  function refresh() {
    flush()
    log.latest = development(s, delivered, reason, expansion)
    return log.latest
  }
  function observe() {
    if (!t.hall) {
      decision('capitalLost')
      outpost('capitalLost')
    }
    // Use simulated ticks, never frame time. Multiple checks in one tick
    // charge only the final state. A reload starts a fresh interval.
    if (reason && s.tick > lastTick)
      log.decisionTicks[reason] = (log.decisionTicks[reason] ?? 0) + s.tick - lastTick
    lastTick = s.tick
    flush()
    progress()
    operations()
  }
  return { log, entry, decision, outpost, observe, refresh, emit }
}
