import { houses, factionSlug } from '../data/dynasty'
import { ranks } from '../data/battle'
import { campaignRules } from '../data/saga'
import { type Story, recordLimits as size, field, fleet } from '../data/stories'
import { locations, type Mark } from '../data/storyMaps'
import { type Run, valid, resolve, decisionIds, chapterKey, jointCommand, setupFor } from './stories'
import { processionRoles } from './storyEvents'
import { plan, beforeOrder, limit } from './storyPlan'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import type { Point } from '../data/harbour'
import { length as cells } from './terrain'

export type Checkpoint = { battle: Battle; world: string }
export type RecordBook = {
  version: 1
  revision: string
  run: Run
  history: Run[]
  battle?: Battle
  world?: string
  retry?: Checkpoint
  ledger?: string[]
  cast?: string[]
}
// While a closing shot is on screen the recorded win is already irrevocable.
// Reconstruct only its *presentation* perspective from the previous prefix.
export const onStage = (x: RecordBook): Run =>
  x.battle?.mode === 'won' ? { ...x.run, orders: x.run.orders.slice(0, -1) } : x.run
export const castIds = (r: Run) => [r.hero, r.friend, r.rival].map((i) => houses[i]!.slug)
export function archiveKey(r: Run) {
  const x = resolve(r)
  return [x.ending, r.orders.at(-1), ...(r.story === 'takeover' ? [x.hostess, r.owner] : castIds(r))].join(
    '/',
  )
}
export function archive(history: Run[], r: Run) {
  if (!resolve(r).done) return history
  const key = archiveKey(r)
  const updated = [...history.filter((h) => archiveKey(h) !== key), r]
  if (updated.length <= size.history) return updated
  // A full book may retire an older casting of a scene, never the only
  // copy of a discovered ending or the only example of its second tactic.
  const newest = new Map<string, number>()
  for (const [i, h] of updated.entries()) newest.set(resolve(h).id + h.orders.at(-1), i)
  const keep = new Set(newest.values())
  updated.splice(
    updated.findIndex((_, i) => !keep.has(i)),
    1,
  )
  return updated
}
const within = (i: number, n: number) => Number.isSafeInteger(i) && i >= 0 && i <= n
const point = (p: Point) => !!p && Number.isFinite(p.x) && Number.isFinite(p.z)
const path = (a: Point[]) => Array.isArray(a) && a.length <= size.paths && a.every(point)
const ids = (a: number[]) =>
  Array.isArray(a) &&
  a.length <= size.allies &&
  a.every((n) => within(n, Number.MAX_SAFE_INTEGER)) &&
  new Set(a).size === a.length
const flags = (a: boolean[]) => Array.isArray(a) && a.length <= 3 && a.every((v) => typeof v === 'boolean')
const marks = (a: string[]) =>
  Array.isArray(a) && a.length <= Object.keys(locations).length && a.every((m) => Object.hasOwn(locations, m))

export function validCheckpoint(r: Run, b: Battle, world: string, committed?: Run) {
  try {
    return inspectCheckpoint(r, b, world, committed)
  } catch {
    // Both the envelope and the nested world are untrusted local storage.
    return false
  }
}
const court = (n: number) => Number.isSafeInteger(n) && !!houses[n]
function assignments(a: unknown, accept: (v: number) => boolean) {
  if (a === undefined) return true
  return (
    !!a &&
    typeof a === 'object' &&
    !Array.isArray(a) &&
    Object.entries(a).every(([k, n]) => Object.hasOwn(locations, k) && typeof n === 'number' && accept(n))
  )
}
function inspectCheckpoint(r: Run, b: Battle, world: string, committed?: Run) {
  if (
    !b ||
    typeof world !== 'string' ||
    world.length > size.characters ||
    !valid(r) ||
    resolve(r).done ||
    b.key !== chapterKey(r) ||
    b.scenario !== resolve(r).id ||
    !['brief', 'play', 'order', 'reveal', 'won'].includes(b.mode) ||
    (b.pending !== undefined && !['A', 'B'].includes(b.pending)) ||
    !within(b.frame ?? 0, size.frame) ||
    !within(b.elapsed, size.steps) ||
    !within(b.held, field.hold) ||
    b.held > b.elapsed ||
    b.lost !== undefined
  )
    return false
  const { stages, decision } = plan(r, b.pending)
  if (!within(b.phase, stages.length) || (b.pending && b.phase < decision)) return false
  const command = jointCommand(b.scenario, r.owner, b.phase)
  if (
    b.activeCourt !== command?.activeCourt ||
    (b.shift ?? false) !== !!command?.shift ||
    (b.simultaneous ?? false) !== !!command?.simultaneous
  )
    return false
  if (b.mode === 'won') {
    if (!committed || !b.pending || b.phase !== stages.length || r.orders + b.pending !== committed.orders)
      return false
  } else if (b.mode === 'brief') {
    if (b.phase || b.pending || b.elapsed) return false
  } else if (b.mode === 'order' || b.mode === 'reveal') {
    if (
      b.pending ||
      b.phase !== decision ||
      b.elapsed ||
      (b.mode === 'reveal' && !beforeOrder.includes(b.scenario))
    )
      return false
  } else {
    const stage = stages[b.phase]
    if (
      !stage ||
      b.elapsed >= limit(stage, b.scenario) ||
      b.held >= stage.ticks ||
      (b.pending === undefined && b.phase >= decision)
    )
      return false
  }
  // Derive the manifest from acquisitions and deliveries, including the
  // fan that stays with the party while its three judges are collected.
  const manifest: { source: Mark; rank: number }[] = []
  for (const stage of stages.slice(0, b.phase)) {
    if (stage.deliver) manifest.length = 0
    for (let i = 0; i < (stage.pick ?? 0); i++) manifest.push({ source: stage.targets[0]!, rank: i })
  }
  const guests = [factionSlug('egypt'), factionSlug('japan'), factionSlug('france')]
  if (
    !Array.isArray(b.cargo) ||
    b.cargo.length !== manifest.length ||
    !ids(b.cargo.flatMap((c) => (c.id === undefined ? [] : [c.id]))) ||
    b.cargo.some((c, i) => {
      const { source, rank } = manifest[i]!
      return (
        c.source !== source ||
        c.guest !== (source === 'ballroom' || source === 'chute' ? guests[rank] : undefined)
      )
    })
  )
    return false
  if (
    [
      b.lead,
      b.deadline,
      b.salvo,
      b.navy,
      b.late,
      b.reversedAt,
      b.alignedAt,
      b.covered,
      b.flagship,
      b.block,
      b.bar,
      b.turns,
      b.damages,
      b.exposed,
      b.sent,
      b.counter,
      b.rescue,
      b.progress,
    ].some((n) => n !== undefined && !within(n, size.steps)) ||
    [b.caution, b.entry, b.scheme, b.otherLane, b.source, b.warning, b.recalled].some(
      (m) => m !== undefined && (typeof m !== 'string' || !Object.hasOwn(locations, m)),
    ) ||
    [b.started, b.shift, b.simultaneous].some((v) => v !== undefined && typeof v !== 'boolean') ||
    !assignments(b.control, court) ||
    !assignments(b.works, (n) => within(n, size.steps)) ||
    (b.engineer !== undefined &&
      (!Object.hasOwn(locations, b.engineer.plot) || !within(b.engineer.started, size.steps))) ||
    b.wave !== b.elapsed > 0 ||
    b.flags.length !== (b.elapsed ? stages[b.phase]!.targets.length : 0) ||
    (b.contested?.length ?? 0) !== b.flags.length
  )
    return false
  if (
    (b.approach !== undefined && !path(b.approach)) ||
    !Array.isArray(b.parade) ||
    (b.scenario === 'byoc4' && (b.parade.length !== 1 || b.parade[0]?.role !== 'barge')) ||
    b.parade.length > size.allies ||
    !b.parade.every(
      (q) =>
        processionRoles.includes(q.role) &&
        typeof q.arrived === 'boolean' &&
        (q.waiting === undefined || typeof q.waiting === 'boolean') &&
        (q.pause === undefined || within(q.pause, size.steps)) &&
        point(q.at) &&
        (q.trail === undefined || path(q.trail)) &&
        path(q.path) &&
        within(q.start, size.steps) &&
        within(q.danger, size.steps),
    ) ||
    !b.cargo.every(
      (v, i) =>
        point(v.at) &&
        i === v.serial &&
        Object.hasOwn(locations, v.source) &&
        (v.id === undefined || Number.isSafeInteger(v.id)),
    ) ||
    !marks(b.heldSites) ||
    !marks(b.assists) ||
    !marks(b.released) ||
    !flags(b.flags) ||
    (b.contested !== undefined && !flags(b.contested)) ||
    typeof b.wave !== 'boolean'
  )
    return false
  const held = [...new Set(stages.slice(0, b.phase).flatMap((a) => a.targets))]
  if (held.join('/') !== b.heldSites.join('/')) return false
  if (
    b.roll !== undefined &&
    (!ids(b.roll) || b.roll.length > fleet.passengers || !b.roll.every((v, i) => v === i))
  )
    return false
  if (
    [
      b.saved,
      b.posted,
      b.reserve,
      b.crewIds,
      b.guards,
      b.landed,
      b.signed,
      b.bearerGuard,
      b.shieldWall,
      b.distracted,
      b.pursuers,
      b.crossed,
    ].some((a) => a !== undefined && !ids(a))
  )
    return false
  if (
    b.delegation !== undefined &&
    (!['heralds', 'reverse'].includes(b.delegation.post) ||
      !ids(b.delegation.ids) ||
      (b.delegation.moving !== undefined && typeof b.delegation.moving !== 'boolean') ||
      typeof b.delegation.returning !== 'boolean')
  )
    return false
  if ([b.focus, b.partner, b.handoff, b.jetty, b.shipGoal].some((p) => p !== undefined && !point(p)))
    return false
  const s = (JSON.parse(world) as { state: State }).state
  const setup = setupFor(r),
    a = s.realm.setup
  if (
    !within(s.tick, size.steps) ||
    s.tick < b.elapsed ||
    a.theatre !== setup.theatre ||
    a.seed !== setup.seed ||
    a.starts !== setup.starts ||
    a.terrain !== setup.terrain ||
    a.faction !== setup.faction ||
    a.rival !== setup.rival ||
    a.temper !== setup.temper ||
    a.personality !== setup.personality ||
    a.port !== setup.faction ||
    a.waterfront !== 1 ||
    a.battle !== setup.battle ||
    !within(a.speed, campaignRules.speed.length - 1) ||
    a.mode !== setup.mode ||
    a.tutorial ||
    s.lesson ||
    s.contest ||
    !s.court.profile ||
    !Array.isArray(s.chart) ||
    s.chart.length !== cells ||
    !Array.isArray(s.memory) ||
    s.memory.length !== cells ||
    !s.war.town ||
    !s.war.homeHP ||
    !point(s.position) ||
    !path(s.path) ||
    !path(s.waypoints) ||
    !Array.isArray(s.sites) ||
    !Array.isArray(s.workers) ||
    s.workers.length < fleet.passengers ||
    s.workers.length > size.allies ||
    !s.workers.every((w, i) => w.id === i && point(w.position) && path(w.path) && w.job?.type) ||
    !Array.isArray(s.realm.ships) ||
    s.realm.ships.length > size.maxShips ||
    !ids(s.realm.ships.map((v) => v.id)) ||
    !s.realm.ships.every(
      (v) =>
        point(v) &&
        path(v.path) &&
        ids(v.crew) &&
        v.crew.every((i) => i < s.workers.length && s.workers[i]!.aboard === v.id) &&
        (v.court === undefined || court(v.court)) &&
        within(v.kind, campaignRules.ships.length - 1) &&
        Number.isFinite(v.hp) &&
        Array.isArray(v.army),
    ) ||
    !Array.isArray(s.war.guards) ||
    !Array.isArray(s.war.army)
  )
    return false
  const surface = [...s.war.guards, ...s.war.army, ...s.realm.ships.flatMap((v) => v.army)]
  const troops = [...surface, ...surface.flatMap((u) => u.passengers ?? [])]
  if (
    troops.length > size.allies ||
    !troops.every(
      (u) =>
        point(u.position) &&
        path(u.path) &&
        Number.isSafeInteger(u.id) &&
        Object.hasOwn(ranks, u.kind) &&
        Number.isFinite(u.hp) &&
        (u.court === undefined || court(u.court)),
    ) ||
    new Set(troops.map((u) => u.id)).size !== troops.length
  )
    return false
  if (b.roll?.length) {
    const ship = s.realm.ships.find((v) => v.id === b.flagship)
    if (!ship || !b.roll.every((id) => ship.crew.includes(id) && s.workers[id]!.aboard === ship.id))
      return false
  }
  return true
}
export function readRecord(raw: string, story: Story): RecordBook {
  if (!raw || raw.length > size.characters) throw Error()
  const x = JSON.parse(raw) as RecordBook
  if (
    x.version !== 1 ||
    typeof x.revision !== 'string' ||
    !x.revision ||
    x.revision.length > size.token ||
    !valid(x.run) ||
    x.run.story !== story ||
    !Array.isArray(x.history) ||
    x.history.length > size.history ||
    !x.history.every((h) => valid(h) && h.story === story && resolve(h).done) ||
    new Set(x.history.map(archiveKey)).size !== x.history.length ||
    (x.world === undefined) !== (x.battle === undefined) ||
    (x.cast !== undefined && JSON.stringify(x.cast) !== JSON.stringify(castIds(x.run))) ||
    (x.ledger !== undefined && JSON.stringify(x.ledger) !== JSON.stringify(decisionIds(x.run)))
  )
    throw Error()
  const playing = onStage(x)
  if (x.battle !== undefined && !validCheckpoint(playing, x.battle, x.world!, x.run)) throw Error()
  if (
    x.retry !== undefined &&
    (!x.battle ||
      x.battle.mode === 'won' ||
      x.retry.battle.mode !== 'play' ||
      !validCheckpoint(playing, x.retry.battle, x.retry.world) ||
      x.retry.battle.phase > x.battle.phase ||
      x.retry.battle.pending !== x.battle.pending)
  )
    throw Error()
  return x
}
