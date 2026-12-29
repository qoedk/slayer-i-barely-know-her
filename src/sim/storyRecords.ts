import { houses, factionSlug } from '../data/dynasty'
import { flight, flying } from '../data/flight'
import { region } from '../data/realm'
import { hopefuls, panel } from '../data/storyGuests'
import { ranks } from '../data/battle'
import { campaignRules } from '../data/saga'
import {
  type Story,
  recordLimits as size,
  field,
  banks,
  fleet,
  operations as op,
  pools,
  silver,
  interview,
  evening,
  palace,
  reception,
  foundation as fair,
  departure,
  postHouse as post,
  breakout,
  choreography as cue,
} from '../data/stories'
import { district, locations, locationOf, properties, type Mark } from '../data/storyMaps'
import {
  type Run,
  valid,
  resolve,
  decisionIds,
  chapterKey,
  jointCommand,
  landowner,
  setupFor,
} from './stories'
import { processionRoles } from './storyEvents'
import { alongside, lockArrival } from './storyBarge'
import { lineEnd } from './storyReception'
import { plan, beforeOrder, afterOrder, limit } from './storyPlan'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import { settings as cfg, type Point } from '../data/harbour'
import { length as cells, sq } from './terrain'
import { complete } from './settlement'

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
function validAssault(s: State, b: Battle, r: Run) {
  const x = b.siege
  if (!x) return b.scenario !== 'takeover11'
  if (b.scenario !== 'takeover11' || !s.war.yrsa.hp) return false
  const stair = r.orders[7] === 'A'
  const first = stair ? 'supply' : 'cover'
  const entry = r.orders[0] === 'A' ? 'rose' : 'jewels'
  const shah = factionSlug('persia')!,
    sari = factionSlug('india')!
  const aid = stair ? shah : landowner(r, 'gate')
  const loads = stair ? palace.stair / palace.relay : 0
  if (
    x.stair !== stair ||
    b.entry !== entry ||
    b.control?.[first] !== aid ||
    b.control[entry] !== sari ||
    b.control.keys !== sari ||
    b.control.throne !== (b.phase === 3 ? shah : sari) ||
    b.control.perimeter !== (b.phase >= 2 ? shah : sari) ||
    !within(x.loads, loads) ||
    (b.phase ? x.loads !== loads : stair && x.loads < Math.floor(b.held / palace.relay)) ||
    b.phase > 0 !== b.assists.includes(first) ||
    b.phase > 0 !== (x.sent !== undefined) ||
    (x.sent !== undefined && !within(x.sent, s.tick)) ||
    (x.entered !== undefined &&
      (b.phase < 2 ||
        !within(x.entered, s.tick) ||
        x.entered <= x.sent! ||
        x.entered + (b.bar ?? 0) > s.tick + 1)) ||
    ((b.turns || b.bar) && !x.entered) ||
    b.bar !== (b.phase === 3 ? field.hold : b.phase === 2 && b.wave ? b.held : undefined) ||
    (b.phase &&
      b.wave &&
      (b.warning !== 'throne' ||
        b.caution !== entry ||
        b.sent !== x.sent ||
        b.reserve?.join('/') !== x.advance.join('/'))) ||
    !ids(x.escort) ||
    x.escort.length !== (b.phase ? (stair ? palace.valets : op.escort) : 0) ||
    !ids(x.advance) ||
    x.advance.length !== palace.charge ||
    !ids(x.perimeter) ||
    x.perimeter.length !== (stair ? op.guard : palace.pickets) ||
    !ids(x.vanguard) ||
    x.vanguard.length !== palace.ward ||
    !ids(x.arrived) ||
    x.arrived.some((id) => !x.advance.includes(id) || !x.entered)
  )
    return false
  const enemy = [...x.perimeter, ...x.advance, ...x.vanguard]
  return (
    ids([...x.escort, ...enemy]) &&
    [...x.escort, ...enemy].every((id) => id > 0 && id < s.war.next) &&
    s.war.guards.every((u) => !x.escort.includes(u.id) && (!enemy.includes(u.id) || u.court === sari)) &&
    s.war.army.every((u) => !enemy.includes(u.id) && (!x.escort.includes(u.id) || u.court === aid))
  )
}
function validBreakout(s: State, b: Battle, r: Run) {
  const x = b.breakout
  if (x === undefined) {
    if (b.scenario !== 'byoc6') return true
    // Original five-stop saves have no prison ownership, gates or timer.
    // A damaged new save with its prison record removed is not a legacy save.
    const rescued = b.heldSites.filter((m) => m === 'admirals' || m === 'cavalry')
    const support = b.heldSites.filter(
      (m) => m === 'tables' || m === 'seal' || m === 'orchestra' || m === rescued[0],
    )
    const entered = b.phase + Number(b.wave)
    const entry =
      entered >= 2 && r.orders[0] === 'A' ? 'orchestra' : entered && r.orders[4] === 'B' ? 'seal' : undefined
    return (
      b.control === undefined &&
      b.deadline === undefined &&
      b.entry === entry &&
      b.released.join('/') === rescued.join('/') &&
      b.assists.join('/') === support.join('/') &&
      !s.realm.works.some((w) => w.service)
    )
  }
  const cover = r.orders[4] === 'A',
    gallery = r.orders[0] === 'B',
    naval = b.pending === 'A'
  const freed = b.phase >= 3,
    opened = b.phase >= 4,
    saved = b.phase >= 5
  const queue = naval ? ['admirals', 'cavalry'] : ['cavalry', 'admirals']
  const assists = [
    ...(cover ? ['tables'] : b.phase ? ['seal'] : []),
    ...(!gallery && b.phase >= 2 ? ['orchestra'] : []),
    ...(freed ? [queue[0]] : []),
  ]
  const guardPosts: Partial<Record<Mark, Point>> = breakout.guardPosts
  const mark = plan(r, b.pending, b).stages[b.phase]?.targets[0]
  if (
    b.scenario !== 'byoc6' ||
    !s.war.yrsa.hp ||
    b.entry !== (cover ? 'tables' : 'seal') ||
    b.released.join('/') !== queue.slice(0, saved ? 2 : freed ? 1 : 0).join('/') ||
    b.assists.join('/') !== assists.join('/') ||
    b.control?.admirals !== (b.released.includes('admirals') ? r.rival : r.friend) ||
    b.control.cavalry !== (b.released.includes('cavalry') ? r.hero : r.friend) ||
    b.control.gallery !== (gallery ? (b.phase >= 2 ? r.hero : r.friend) : undefined) ||
    b.control.turnGuns !== (freed && naval ? (opened ? r.hero : r.friend) : undefined) ||
    b.control.stableCourt !== (freed && !naval ? (opened ? r.hero : r.friend) : undefined) ||
    (x.follow !== undefined &&
      (!point(x.follow) ||
        !mark ||
        !guardPosts[mark] ||
        sq(x.follow, guardPosts[mark]!) !== 0 ||
        !b.elapsed)) ||
    [x.freed, x.opened, x.saved, x.sunk].some((n) => n !== undefined && (!within(n, s.tick) || !n)) ||
    !!x.freed !== freed ||
    !!x.opened !== opened ||
    !!x.saved !== saved ||
    (opened && x.opened! <= x.freed!) ||
    (saved && (x.saved! <= x.opened! || x.saved! > x.freed! + breakout.capture)) ||
    b.deadline !== (freed && !saved ? x.freed! + breakout.capture : undefined) ||
    (b.deadline !== undefined && s.tick > b.deadline) ||
    !within(x.danger, breakout.loose - 1) ||
    (x.danger ? !b.cargo.some((c) => c.id === undefined && c.source === x.risk) : x.risk !== undefined) ||
    !ids(x.cover) ||
    x.cover.length !== (cover ? breakout.guard : 0) ||
    !ids(x.relief) ||
    x.relief.length !== (freed ? breakout.relief : 0) ||
    !ids([...x.relief, ...x.cover]) ||
    [...x.relief, ...x.cover].some(
      (id) => !id || id >= s.war.next || s.war.guards.some((u) => u.id === id),
    ) ||
    s.war.army.some(
      (u) =>
        (x.cover.includes(u.id) && (u.court !== r.rival || u.kind !== 'archer')) ||
        (x.relief.includes(u.id) &&
          (naval ? u.court !== r.rival || u.kind !== 'archer' : u.court !== r.hero || u.role !== 2)),
    ) ||
    (b.phase === 6
      ? !x.arrived ||
        !ids(x.arrived) ||
        x.arrived.length !== 2 ||
        x.arrived.some(
          (id) =>
            !s.war.army.some(
              (u) => u.hp && u.id === id && sq(u.position, locationOf('quay')) <= field.arrival ** 2,
            ),
        )
      : x.arrived !== undefined)
  )
    return false
  const works = s.realm.works.filter((w) => w.service)
  let count = 0
  for (const stable of [false, true]) {
    if (stable ? !freed || naval : !gallery) continue
    const gate = stable ? breakout.gate : breakout.gallery
    const start = stable ? breakout.west : breakout.north,
      stop = stable ? breakout.east : breakout.south
    for (let i: number = start; i <= stop; i += region.unit) {
      count++
      const position = stable ? { x: i, z: gate.z } : { x: gate.x, z: i }
      const door = sq(position, gate) === 0
      const w = works.find((a) => sq(a, position) === 0)
      if (
        !w ||
        !w.hp ||
        w.kind !== (door ? 'gate' : 'wall') ||
        !!w.rival === (door && (stable ? opened : b.phase >= 2))
      )
        return false
    }
  }
  if (
    works.length !== count ||
    !within(x.shots, s.tick) ||
    !!x.shots !== !!x.shot ||
    x.shot?.tick !== b.salvo
  )
    return false
  if (!freed || !naval) return !x.shots && x.sunk === undefined && x.cutter === undefined
  const ship = s.war.town.ships.find((v) => v.id === x.cutter)
  if (
    !x.cutter ||
    !within(x.cutter, s.war.next - 1) ||
    !!ship?.hp === !!x.sunk ||
    (ship && (ship.kind !== cue.warship || ship.court !== r.friend)) ||
    (opened && (!x.sunk || x.sunk > x.opened!)) ||
    (x.sunk && x.sunk <= x.freed!)
  )
    return false
  const shot = x.shot
  return (
    !shot ||
    (point(shot.from) &&
      point(shot.to) &&
      sq(shot.from, locationOf('turnGuns')) === 0 &&
      within(shot.tick, x.sunk ?? s.tick) &&
      shot.tick > x.freed! + (x.shots - 1) * breakout.salvo &&
      (shot.hit === undefined
        ? (x.sunk ?? s.tick) - shot.tick < breakout.flight
        : typeof shot.hit === 'boolean' && s.tick - shot.tick >= breakout.flight))
  )
}
function validPost(s: State, b: Battle, r: Run) {
  const x = b.postHouse
  if (!x) return b.scenario !== 'byoc3'
  const marine = r.orders[1] === 'A',
    entered = marine ? 1 : 2
  const first = b.phase < entered,
    carrying = b.phase === entered + 2
  if (
    b.scenario !== 'byoc3' ||
    b.entry !== (marine ? 'towline' : 'siege') ||
    !ids(x.engines) ||
    !ids(x.archers) ||
    !within(x.hits, s.tick * post.engines) ||
    !!x.hits !== !!x.shot ||
    (x.shot && (!point(x.shot.from) || !point(x.shot.to) || !within(x.shot.tick, s.tick))) ||
    !within(x.danger, post.unattended - 1) ||
    (x.danger
      ? !carrying || !b.cargo.some((c) => c.id === undefined && c.source === x.risk)
      : x.risk !== undefined) ||
    [x.entered, x.opened, x.found, x.rescued].some((t) => t !== undefined && (!within(t, s.tick) || !t)) ||
    !!x.entered === first ||
    !!x.found !== b.phase > entered ||
    !!x.rescued !== b.phase > entered + 1 ||
    (x.found && x.found <= x.entered!) ||
    (x.rescued && (x.rescued <= x.found! || x.rescued > x.entered! + op.fire)) ||
    b.deadline !== (first || x.rescued ? undefined : x.entered! + op.fire) ||
    (b.deadline !== undefined && s.tick > b.deadline) ||
    (b.phase === entered + 3
      ? !x.arrived || !ids(x.arrived) || x.arrived.length !== 2
      : x.arrived !== undefined)
  )
    return false
  if (marine) {
    const tug = s.realm.ships.find((v) => v.id === b.flagship),
      barge = s.realm.ships.find((v) => v.id === x.boat)
    if (
      x.engines.length ||
      x.opened !== undefined ||
      b.control?.yardGate !== undefined ||
      x.archers.length !== (!s.tick ? 0 : post.archers) ||
      !b.flagship ||
      !x.boat ||
      b.crewIds?.length !== post.guard + post.marines ||
      !ids([...b.crewIds, ...x.archers, b.flagship, x.boat]) ||
      [...b.crewIds, ...x.archers, b.flagship, x.boat].some((n) => !n || n >= s.war.next) ||
      s.war.guards.some(
        (u) =>
          b.crewIds!.includes(u.id) ||
          (x.archers.includes(u.id) && (u.court !== r.rival || u.kind !== 'archer')),
      ) ||
      (tug && (tug.kind !== cue.warship || tug.court !== r.friend)) ||
      (barge && (barge.kind !== cue.raft || barge.court !== r.hero)) ||
      b.assists.includes('marine') === first
    )
      return false
    if (!first)
      return x.wake === undefined && x.hulls === undefined && b.landed?.join('/') === b.crewIds.join('/')
    return (
      !!tug?.hp &&
      !!barge?.hp &&
      !b.landed &&
      !barge.path.length &&
      !tug.drop &&
      !barge.drop &&
      !tug.crew.length &&
      !barge.crew.length &&
      !!barge.queen &&
      !tug.queen &&
      s.aboard === barge.id &&
      sq(s.position, barge) === 0 &&
      !!x.wake &&
      path(x.wake) &&
      sq(x.wake.at(-1) ?? barge, tug) === 0 &&
      x.hulls?.length === 2 &&
      x.hulls[0] === tug.hp &&
      x.hulls[1] === barge.hp &&
      tug.army.length === post.marines &&
      barge.army.length === post.guard &&
      tug.army.every((u) => u.court === r.friend) &&
      barge.army.every((u) => u.court === r.hero) &&
      [...tug.army, ...barge.army].every((u, i) => u.id === b.crewIds![i] && u.hp > 0)
    )
  }
  const works = s.realm.works.filter((w) => w.service)
  const gate = works.find((w) => w.kind === 'gate')
  if (
    !gate ||
    x.boat !== undefined ||
    x.wake !== undefined ||
    x.hulls !== undefined ||
    b.flagship !== undefined ||
    b.crewIds ||
    b.landed ||
    x.archers.length ||
    x.engines.length !== post.engines ||
    x.engines.some((n) => !n || n >= s.war.next) ||
    s.war.guards.some((u) => x.engines.includes(u.id)) ||
    s.war.army.some((u) => x.engines.includes(u.id) && (u.kind !== 'catapult' || u.court !== r.hero)) ||
    (!x.opened && !s.war.army.some((u) => x.engines.includes(u.id) && u.hp > 0)) ||
    (!b.phase && x.hits) ||
    (x.opened ? !x.hits || (x.entered && x.opened > x.entered) : !first) ||
    b.control?.yardGate !== (x.opened ? r.hero : r.rival) ||
    !!gate.rival === !!x.opened ||
    !gate.hp ||
    !within(gate.hp, campaignRules.workHP.gate) ||
    (x.opened && gate.hp !== 1) ||
    (!x.hits && gate.hp !== campaignRules.workHP.gate) ||
    works.length !== (post.south - post.north) / region.unit + 1
  )
    return false
  for (let z: number = post.north; z <= post.south; z += region.unit) {
    const w = works.find((w) => w.x === post.gate.x && w.z === z)
    if (
      !w ||
      w.access !== undefined ||
      (z === post.gate.z ? w !== gate : !w.rival || w.kind !== 'wall' || w.hp !== campaignRules.workHP.wall)
    )
      return false
  }
  return true
}
function validDeparture(s: State, b: Battle, r: Run) {
  const d = b.departure
  if (!d) return b.scenario !== 'byoc2'
  const ship = s.realm.ships.find((v) => v.id === b.flagship)
  const aboard = b.phase >= 2
  const launched = b.phase > 2 || (b.phase === 2 && !!b.elapsed)
  if (
    b.scenario !== 'byoc2' ||
    !ship?.hp ||
    ship.court !== r.hero ||
    ship.kind !== cue.raft ||
    ship.drop ||
    ship.crew.length ||
    !ids(d.letters) ||
    !ids(d.relief) ||
    !within(d.shots, s.tick) ||
    d.next <= s.tick ||
    !within(d.next, s.tick + departure.grace) ||
    [d.board, d.launch, d.sailed].some((n) => n !== undefined && (!n || !within(n, s.tick))) ||
    !!d.shots !== !!d.shell ||
    !!d.shots !== !!b.salvo ||
    (d.shell &&
      (!point(d.shell.from) ||
        !point(d.shell.to) ||
        d.shell.tick !== b.salvo ||
        !within(d.shell.tick, s.tick) ||
        s.tick - d.shell.tick >= departure.flight !== (typeof d.shell.hit === 'boolean'))) ||
    aboard !== !!d.board ||
    launched !== !!d.launch ||
    (d.sailed && !launched) ||
    aboard !== !!ship.queen ||
    aboard !== (s.aboard === ship.id)
  )
    return false
  if (aboard) {
    if (
      !b.crewIds ||
      b.crewIds.length < departure.minGuard ||
      b.crewIds.length > departure.party ||
      ship.army.map((u) => u.id).join('/') !== b.crewIds.join('/')
    )
      return false
  } else if (ship.army.length || b.crewIds) return false
  if (!launched)
    return !d.letters.length && !d.relief.length && !d.post && !b.control?.hillFort && !b.control?.riverGate
  const post = b.pending === 'A' ? 'riverGate' : 'hillFort'
  return (
    d.post === post &&
    b.control?.[post] === r.friend &&
    d.board! < d.launch! &&
    d.relief.length === departure.relief &&
    !s.war.army.some((u) => d.relief.includes(u.id) && u.court !== r.friend) &&
    !s.war.guards.some((u) => d.relief.includes(u.id)) &&
    d.letters.length === departure.channels.length &&
    !d.letters.includes(ship.id) &&
    ids([...d.letters, ...d.relief, ...b.crewIds!, ship.id]) &&
    d.letters.every((id, i) =>
      s.realm.ships.some(
        (v) =>
          v.id === id &&
          v.hp > 0 &&
          v.court === r.friend &&
          v.kind === cue.raft &&
          !v.queen &&
          !v.army.length &&
          !v.crew.length &&
          !v.drop &&
          (!d.sailed || (!v.path.length && sq(v, departure.channels[i]!.to) === 0)),
      ),
    ) &&
    (!d.sailed || d.sailed >= d.launch!) &&
    (!(b.held || b.phase > 2) || !!d.sailed)
  )
}
function validRiver(s: State, b: Battle, r: Run) {
  const c = b.river
  if (!c) return b.scenario !== 'takeover9'
  if (b.scenario !== 'takeover9') return false
  const water = r.owner !== 'Autumn',
    joint = r.owner === 'Both'
  const beach = joint ? 0 : 1,
    build = beach + 1,
    last = build + 1
  const queen = landowner(r, 'wharf')
  const elapsed = [c.under, c.sentry, c.ashore, c.horn, c.cleared, c.called]
  if (
    b.entry !== (water ? 'ferry' : 'hedge') ||
    !ids(c.builders) ||
    c.builders.length !== banks.settlers ||
    c.builders.some((id, i) => id !== i) ||
    !ids(c.relief) ||
    c.relief.length !== banks.detachment ||
    !ids(c.riders) ||
    c.riders.length !== banks.charge ||
    !ids([...c.riders, ...c.relief, ...(b.crewIds ?? [])]) ||
    [...c.riders, ...c.relief, ...(b.crewIds ?? [])].some((id) => !id || id >= s.war.next) ||
    elapsed.some((t) => t !== undefined && (!t || !within(t, s.tick))) ||
    !within(c.vacated, banks.empty - 1) ||
    (c.vacated && b.phase !== last) ||
    (c.sentry && !joint) ||
    (c.waiting !== undefined && typeof c.waiting !== 'boolean') ||
    (c.waiting && (!joint || c.under || b.phase !== 0)) ||
    (joint && c.under && (!c.sentry || c.sentry > c.under)) ||
    (b.phase < last && (c.horn || c.cleared || c.called)) ||
    (b.phase === last &&
      b.wave &&
      (b.caution !== 'mirror' ||
        b.warning !== 'crossing' ||
        b.reserve?.join('/') !== c.riders.join('/') ||
        b.sent !== c.horn ||
        b.elapsed >= banks.drums !== !!c.horn ||
        (b.held && !c.cleared))) ||
    (c.cleared &&
      (!c.horn || c.horn > c.cleared || s.war.guards.some((g) => g.hp && c.riders.includes(g.id)))) ||
    (b.phase > last && (!c.cleared || b.control?.crossing !== landowner(r, 'crossing'))) ||
    s.war.guards.some(
      (u) => c.relief.includes(u.id) || (c.riders.includes(u.id) && u.court !== factionSlug('amazons')),
    ) ||
    s.war.army.some((u) => c.riders.includes(u.id) || (c.relief.includes(u.id) && u.court !== queen))
  )
    return false
  for (const key of ['wharf', 'mine', 'outpost'] as const) {
    const owner = landowner(r, key)
    const lot = s.sites.find((v) => v.id === b.works?.[key])
    if (key === 'outpost' && b.phase < last && b.works?.outpost === undefined) continue
    if (
      !lot ||
      lot.kind !== properties[key].kind ||
      (lot.court ?? s.realm.setup.faction) !== owner ||
      (key === 'outpost' && b.phase < build) ||
      ((key !== 'outpost' || b.phase >= last) && (!complete(lot) || b.control?.[key] !== owner))
    )
      return false
  }
  if (!water)
    return (
      b.flagship === undefined &&
      !b.landed &&
      !b.crewIds &&
      !c.under &&
      !c.ashore &&
      (!b.phase || b.control?.hedge === queen) &&
      (b.phase < build || b.control?.gap === queen)
    )
  const ship = s.realm.ships.find((v) => v.id === b.flagship)
  if (
    !b.flagship ||
    b.crewIds?.length !== banks.escort ||
    (ship && ship.court !== queen) ||
    (b.phase < beach && (c.under || c.ashore)) ||
    (b.phase >= build &&
      (!b.landed || b.control?.lookout !== queen || (joint && b.control?.toll !== landowner(r, 'toll'))))
  )
    return false
  if (!b.landed)
    return (
      !c.ashore &&
      !!ship?.hp &&
      !!ship.queen &&
      s.aboard === ship.id &&
      ship.crew.join('/') === c.builders.join('/') &&
      c.builders.every((i) => s.workers[i]?.aboard === ship.id) &&
      ship.army.map((u) => u.id).join('/') === b.crewIds.join('/') &&
      ship.army.every((u) => u.court === queen)
    )
  return (
    !!c.under &&
    !!c.ashore &&
    c.under <= c.ashore &&
    (!joint || (!!c.sentry && c.sentry <= c.ashore)) &&
    b.crewIds.join('/') === b.landed.join('/')
  )
}
function validRescue(s: State, b: Battle, r: Run) {
  const first = b.scenario === 'byoc1'
  if (!first && !(b.scenario === 'Pact' && b.phase >= 3)) return !b.roll?.length && !b.jetty
  const ship = s.realm.ships.find((v) => v.id === b.flagship)
  if (
    !ship?.hp ||
    ship.court !== (first ? r.friend : r.hero) ||
    ship.kind !== (first ? cue.warship : cue.raft) ||
    !b.jetty ||
    sq(b.jetty, district.berth) !== 0 ||
    !b.roll ||
    (b.rescue !== undefined && (!b.rescue || b.rescue > s.tick)) ||
    (b.roll.length && !b.rescue) ||
    (b.phase >= (first ? 2 : 4) && b.roll.length !== fleet.passengers)
  )
    return false
  if (first) {
    // The first saves predate the rival's second ship and the timed volley.
    const roles = b.parade.map((v) => v.role)
    if (roles.at(-1) === 'rival') roles.pop()
    if (roles.join('/') !== (b.phase === 0 ? 'thief' : '')) return false
    if (b.salvo !== undefined && (!b.rescue || b.salvo < b.rescue || b.salvo > s.tick)) return false
  }
  // The next worker can reach the ship between boarding beats. In that
  // case the crew leads the recorded roll by exactly one passenger.
  return (
    ship.crew.length >= b.roll.length &&
    ship.crew.length <= Math.min(b.roll.length + 1, fleet.passengers) &&
    ship.crew.every((id, i) => id === i && s.workers[id]?.aboard === ship.id)
  )
}

// A committed approach has its own party and an earned benefit. The
// reinforcement warning starts only on entering the last fight. Finishing
// clears the running timer, but preserves the posts and the passenger list.
function validMasts(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'Courts') return true
  const entered = b.phase + Number(b.wave)
  const marines = r.orders[6] === 'A'
  const naval = b.pending === 'A'
  const attack = b.phase === 1 && b.wave
  const won = b.mode === 'won'
  const posts = ['first', 'second', 'third'] as const
  if (
    b.assists.includes('marine') !== marines ||
    b.assists.includes('rival') !== (!naval && b.phase > 0) ||
    b.assists.includes('first') !== (!naval && (!!b.sent || won)) ||
    b.recalled !== (!marines && entered >= 2 ? 'first' : undefined) ||
    posts.some((m) => b.control?.[m] !== (won ? r.hero : undefined)) ||
    b.flags.some((held, i) => held && b.contested?.[i]) ||
    (b.held && (!b.started || !b.flags.every(Boolean))) ||
    b.warning !== (attack ? 'first' : undefined) ||
    (!attack && (b.sent !== undefined || b.counter !== undefined)) ||
    (b.salvo !== undefined && (!naval || (!won && (!b.sent || b.salvo < b.sent)) || b.salvo > s.tick))
  )
    return false
  if (naval && entered) {
    // The ship must reach the firing lane. It can sail away or fall in
    // the counterattack without invalidating the troops' progress.
    const ship = s.realm.ships.find((v) => v.id === b.flagship)
    if (
      !b.flagship ||
      b.flagship >= s.war.next ||
      (!b.phase && !ship?.hp) ||
      (ship && (ship.kind !== cue.warship || ship.court !== r.rival))
    )
      return false
  } else if (b.flagship !== undefined) return false
  if (!attack) return true
  if (b.caution !== 'orchard') return false
  return validColumn(s, b, cue.counter)
}
function validColumn(
  s: State,
  b: Battle,
  strength: number,
  diverted: readonly number[] = [],
  ticks: number = op.counterTime,
) {
  if (b.sent === undefined)
    return !!b.counter && b.counter <= ticks && !b.started && !b.held && !b.reserve?.length
  return (
    b.sent >= s.tick - b.elapsed + ticks &&
    b.sent <= s.tick &&
    b.counter === 0 &&
    b.reserve?.length === strength &&
    b.reserve.every((id) => b.posted?.includes(id)) &&
    (!b.held || !s.war.guards.some((g) => g.hp && b.reserve!.includes(g.id) && !diverted.includes(g.id)))
  )
}

// The return shot belongs to the friend's ship in the closing film.
// The player's transport only arrives after the prison or boom is clear.
// Two separate columns can contest the landing, one on each visit.
function validPact(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'Pact') return true
  const marines = r.orders[6] === 'A'
  const signals = b.phase === 1
  const boarding = b.phase === 3
  const counter = (signals || boarding) && b.wave
  const owner = b.phase >= 2 ? r.hero : undefined
  const colours = b.cargo[0]
  if (
    b.assists.includes('marine') !== marines ||
    b.recalled !== (!marines && (b.phase || b.wave) ? 'yard' : undefined) ||
    b.control?.recall !== owner ||
    b.control?.landing !== owner ||
    b.flags.some((held, i) => held && b.contested?.[i]) ||
    (b.held && (!b.started || !b.flags.every(Boolean))) ||
    (signals &&
      b.held &&
      (colours?.id === undefined || sq(colours.at, locationOf('recall')) > field.arrival ** 2)) ||
    (b.phase < 3 && (b.flagship !== undefined || b.roll !== undefined || b.rescue !== undefined)) ||
    (boarding && b.held && b.roll?.length !== fleet.passengers) ||
    (b.exposed && (!boarding || b.exposed > b.elapsed || b.exposed >= op.pressure || !b.contested?.[0])) ||
    b.warning !== (counter ? 'landing' : undefined) ||
    (!counter && (b.counter !== undefined || b.sent !== undefined))
  )
    return false
  if (!counter) return true
  if (b.caution !== (boarding && b.pending === 'A' ? 'prison' : 'bridge')) return false
  return validColumn(s, b, op.waveSize)
}

// The last three votes decide who owns the road, which guard received
// the fan and how the palace opens. The fan can change hands in combat.
// Check the original guard separately from the current carrier.
function validRoad(s: State, b: Battle, r: Run) {
  const { out, contender } = resolve(r)
  const heralds = r.orders[8] === 'A',
    fan = r.orders[9] === 'A' ? 'fan' : 'escort',
    balcony = r.orders[10] === 'A'
  const gate = landowner(r, 'gate')
  const shah = factionSlug('persia')!
  const sari = factionSlug('india')!
  if (
    b.scheme !== fan ||
    b.control?.throne !== shah ||
    b.control?.keys !== (b.scenario === 'Judges' && b.phase >= 4 ? contender : sari) ||
    b.control?.gate !== (balcony ? shah : gate) ||
    b.control?.reverse !== (balcony ? undefined : gate) ||
    b.control?.balcony !== (balcony ? out : undefined) ||
    b.assists.includes('heralds') !== (heralds && b.phase > 0) ||
    b.assists.includes(fan) !== b.phase >= 2 ||
    b.assists.includes(fan === 'fan' ? 'escort' : 'fan') ||
    b.assists.includes('balcony') !== (b.phase >= 3 && balcony) ||
    b.assists.includes('reverse') !== (b.phase >= 3 && !balcony) ||
    b.flags.some((q, i) => q && b.contested?.[i]) ||
    (b.held && (!b.started || !b.flags.every(Boolean)))
  )
    return false
  for (const key of ['wharf', 'mine', 'outpost', 'crossing'] as const) {
    if (b.control?.[key] !== landowner(r, key)) return false
    if (key === 'crossing') continue
    const id = b.works?.[key]
    const building = s.sites.find((v) => v.id === id)
    // Buildings can be destroyed while the deed survives.
    if (
      id === undefined ||
      id >= s.nextSite ||
      (building && (building.court !== landowner(r, key) || building.kind !== properties[key].kind))
    )
      return false
  }
  if (!heralds && b.phase >= 1) {
    if (
      !b.block ||
      b.block > s.tick + op.block ||
      (b.phase === 1 && b.block !== s.tick - b.elapsed + op.block) ||
      b.pursuers?.length !== op.guards ||
      !b.crossed ||
      b.crossed.some((id) => !b.pursuers!.includes(id)) ||
      (s.tick < b.block && b.crossed.length)
    )
      return false
  } else if (b.block !== undefined || b.pursuers || b.crossed) return false
  const post =
    b.wave && b.phase === 0 && heralds
      ? 'heralds'
      : b.wave && b.phase === 2 && !balcony
        ? 'reverse'
        : undefined
  if (post) {
    const file = b.delegation
    if (
      !file ||
      file.post !== post ||
      file.ids.length !== (post === 'heralds' ? op.escort : op.guard) ||
      (file.returning && (!file.moving || post !== 'reverse'))
    )
      return false
  } else if (b.delegation) return false
  const reversed = !balcony && (b.phase >= 3 || !!b.delegation?.returning)
  if (reversed ? !b.reversedAt || b.reversedAt > s.tick : b.reversedAt !== undefined) return false
  if (b.phase >= 2) {
    if (b.bearerGuard?.length !== op.escort) return false
    for (const guard of s.war.army.filter((u) => b.bearerGuard!.includes(u.id))) {
      if (
        guard.court !== (fan === 'fan' ? contender : out) ||
        guard.kind !== 'guard' ||
        (guard.role === 2) !== (fan === 'escort')
      )
        return false
    }
  } else if (b.bearerGuard) return false
  return b.cargo.every((c) => {
    if (c.id === undefined) return true
    const unit = s.war.army.find((u) => u.id === c.id)
    return !!unit?.hp && !unit.tower && !flying(unit.kind) && sq(unit.position, c.at) <= 1e-6
  })
}
// The wharf changes hands on the ground, independently of the deed.
// Only Yrsa brings a ship. Its passengers can fight or fall after landing.
function validWharf(s: State, b: Battle, r: Run) {
  const river = r.owner !== 'Autumn' && (b.phase > 3 || (b.phase === 3 && b.wave))
  if (!river) return b.flagship === undefined && !b.crewIds && !b.landed
  if (
    !b.flagship ||
    b.crewIds?.length !== op.guards ||
    !ids([...b.crewIds, b.flagship]) ||
    [...b.crewIds, b.flagship].some((id) => !id || id >= s.war.next)
  )
    return false
  const ship = s.realm.ships.find((v) => v.id === b.flagship)
  if (ship && (ship.kind !== cue.warship || ship.court !== factionSlug('vikings'))) return false
  if (b.landed) return b.landed.join('/') === b.crewIds.join('/')
  return (
    b.phase === 3 && !b.started && !!ship?.hp && ship.army.map((u) => u.id).join('/') === b.crewIds.join('/')
  )
}

function validStreet(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'Street') return true
  if (!validRoad(s, b, r) || !validWharf(s, b, r)) return false
  const posts = b.phase === 3 && b.wave
  const arch = b.phase === 6 && b.wave
  const won = b.mode === 'won'
  const bells = b.pending === 'A'
  const roles = bells ? ['elephants', 'carpet'] : ['carpet', 'elephants']
  const arrived = b.parade.filter((p) => p.arrived).length
  const waiting = b.parade.filter((p) => p.waiting).length
  const joined = b.alignedAt !== undefined
  const beam = locationOf('arch')
  const target = joined ? beam : district.street.junction
  const second = b.parade[1]
  if (
    b.parade.length !== Math.min(2, Math.max(0, b.phase - 4)) ||
    (b.phase === 5 && b.parade[0]?.start !== s.tick - b.elapsed) ||
    (b.phase === 6 && second?.start !== s.tick - b.elapsed + op.feed) ||
    (joined && ((!arch && !won) || !second || b.alignedAt! < second.start || b.alignedAt! > s.tick)) ||
    (!joined && arrived) ||
    (joined && waiting) ||
    waiting > 1 ||
    (waiting && !arch) ||
    (arch ? b.progress !== arrived : b.progress !== undefined) ||
    ((won || (arch && b.started)) && arrived !== 2) ||
    (arch && b.held && b.cargo.some((c) => c.id === undefined || sq(c.at, beam) > field.arrival ** 2))
  )
    return false
  for (const [i, p] of b.parade.entries()) {
    const previous = b.parade[i - 1]
    if (
      p.role !== roles[i] ||
      p.pause !== undefined ||
      p.danger >= cue.escortDanger ||
      p.start > s.tick + (i ? op.feed : 0) ||
      (previous && p.start <= previous.start + op.feed) ||
      !p.path.length !== (p.arrived || !!p.waiting) ||
      sq(p.path.at(-1) ?? p.at, target) > field.arrival ** 2 ||
      (p.waiting && p.start > s.tick)
    )
      return false
  }
  // Older saves left the timer on after both columns arrived. They are
  // safe to resume and the next tick retires that obsolete timer.
  const apart = !!waiting || arrived === 1
  if (
    b.late === undefined
      ? apart
      : (!apart && arrived !== 2) || b.late > s.tick || (apart && s.tick - b.late >= cue.processionTimeout)
  )
    return false
  if (b.otherLane !== (posts ? 'orchardGate' : undefined)) return false
  if (!posts && !arch) return !b.warning && b.sent === undefined && b.counter === undefined
  if (b.caution !== 'gate' || b.warning !== (posts ? 'outpost' : 'arch')) return false
  const strength = posts ? op.waveSize + op.patrol : bells ? op.waveSize : op.patrol
  return validColumn(s, b, strength, [], op.counterTime + (arch && bells ? cue.delay : 0))
}

function validCrowd(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'Crowd') return true
  if (!validRoad(s, b, r)) return false
  // Each successful pickup starts one real party. The two stands
  // continue independently even after the player has chosen the rescue.
  const roles = ['west', 'east', b.pending === 'A' ? 'band' : 'children']
  const square = locationOf('square')
  const active = b.phase === 7 && b.wave
  const won = b.mode === 'won'
  if (
    b.parade.length !== Math.min(3, Math.max(0, b.phase - 4)) ||
    b.parade.some((p, i) => {
      const previous = b.parade[i - 1]
      return (
        p.role !== roles[i] ||
        p.start > s.tick ||
        (previous && p.start <= previous.start) ||
        p.danger >= cue.escortDanger ||
        p.waiting ||
        p.pause !== undefined ||
        p.arrived !== !p.path.length ||
        (p.arrived && sq(p.at, square) > field.arrival ** 2)
      )
    })
  )
    return false
  const count = b.parade.filter((p) => p.arrived).length
  if (
    (active ? b.progress !== count : b.progress !== undefined) ||
    (((b.held && active) || won) && count !== 3)
  )
    return false
  const brass = b.pending === 'A'
  if (brass && (b.sent || won)) {
    if (b.distracted?.length !== op.waveSize - 1 || b.distracted.some((id, i) => b.reserve?.[i + 1] !== id))
      return false
  } else if (b.distracted !== undefined) return false
  if (!active) return !b.warning && b.sent === undefined && b.counter === undefined
  if (b.held && b.cargo.some((c) => c.id === undefined || sq(c.at, square) > field.arrival ** 2)) return false
  return (
    b.warning === 'square' &&
    b.caution === (brass ? 'brass' : 'left') &&
    validColumn(s, b, op.waveSize, b.distracted)
  )
}

function validJudges(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'Judges') return true
  if (!validRoad(s, b, r)) return false
  const stair = resolve(r).hostess === 'Sari'
  const keys = stair && b.phase === 3 && b.wave
  const wall = b.pending === 'A' && (b.phase > 4 || b.wave)
  const score = b.phase === 5 && b.wave
  if (
    b.parade.length !== Number(keys) ||
    (keys &&
      (b.parade[0]?.role !== 'keybearer' ||
        b.deadline !== s.tick - b.elapsed + 1 + op.lockUp ||
        s.tick > b.deadline!)) ||
    (!keys && b.deadline !== undefined) ||
    (wall ? b.shieldWall?.length !== op.guard : b.shieldWall !== undefined) ||
    b.assists.includes('ballroom') !== wall ||
    (b.phase < 4 && b.turns !== undefined) ||
    (b.phase === 4 && (b.turns ?? 0) > b.elapsed) ||
    ((b.phase > 4 || (b.phase === 4 && b.held)) && (b.turns ?? 0) < (wall ? op.turn : op.drawers)) ||
    b.otherLane !== (score ? 'cover' : undefined)
  )
    return false
  if (score) {
    const atScore = locationOf('score')
    const here = b.cargo.filter((c) => c.id !== undefined && sq(c.at, atScore) <= field.arrival ** 2)
    if (
      b.progress !== here.filter((c) => c.guest !== undefined).length ||
      (b.held && here.length !== b.cargo.length)
    )
      return false
  }
  const alert =
    b.wave && b.phase === 3 && !stair
      ? 'guards'
      : b.wave && b.phase === 4 && wall
        ? 'ballroom'
        : score
          ? 'score'
          : undefined
  if (b.warning !== alert) return false
  if (!alert) return b.sent === undefined && b.counter === undefined
  return (
    b.caution === (alert === 'score' ? 'keeper' : alert === 'ballroom' ? 'bird' : 'perimeter') &&
    validColumn(s, b, score ? op.patrol + 2 : op.waveSize)
  )
}

function validCrown(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'Crown') return true
  const entered = b.phase + Number(b.wave)
  const marines = r.orders[6] === 'A'
  const attack = b.phase === 2 && b.wave
  const landing = entered > 0 && b.pending === 'A'
  if (
    b.assists.includes('marine') !== marines ||
    b.assists.includes('coffin') !== (landing && b.phase > 0) ||
    b.assists.includes('colours') !== (b.pending === 'B' && b.phase > 0) ||
    b.recalled !== (!marines && entered >= 2 ? 'tower' : undefined) ||
    b.control?.tower !== (b.phase >= 2 ? r.hero : undefined) ||
    b.control?.palace !== (b.mode === 'won' ? r.hero : undefined) ||
    b.flags.some((held, i) => held && b.contested?.[i]) ||
    (b.held && (!b.started || !b.flags.every(Boolean))) ||
    b.warning !== (attack ? 'palace' : undefined) ||
    (!attack && (b.sent !== undefined || b.counter !== undefined)) ||
    (attack &&
      (b.caution !== 'hall' ||
        (b.sent === undefined
          ? b.counter !== 1 || b.held || b.reserve?.length
          : b.sent <= s.tick - b.elapsed ||
            b.sent > s.tick ||
            b.counter !== 0 ||
            b.reserve?.length !== cue.counter ||
            !b.reserve.every((id) => b.posted?.includes(id)))))
  )
    return false
  if (!landing) return !b.flagship && !b.crewIds && !b.landed
  if (!b.flagship || b.crewIds?.length !== op.guard) return false
  // After landing the player can use the boat freely. A casualty on land
  // does not change the record of who came through the water gate.
  if (b.landed) return b.landed.join('/') === b.crewIds.join('/')
  const ship = s.realm.ships.find((v) => v.id === b.flagship)
  return (
    !b.phase &&
    !b.held &&
    !!ship?.hp &&
    ship.kind === cue.raft &&
    ship.court === r.rival &&
    ship.army.map((u) => u.id).join('/') === b.crewIds.join('/') &&
    ship.army.every((u) => u.court === r.rival && u.kind === 'guard')
  )
}

// The kitchen deadline ends when the reply bird is safe. A later
// delivery can take place after dinner and the escorts can be separated.
function validAviary(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'byoc5') return true
  const rescued = b.phase >= 3
  const entry = r.orders[3] === 'A' ? 'front' : 'stair'
  if (
    b.deadline !== (rescued ? undefined : op.fig) ||
    (!rescued && s.tick > op.fig) ||
    b.entry !== (b.phase || b.elapsed ? entry : undefined) ||
    b.parade.length ||
    b.focus ||
    b.source
  )
    return false
  const dest = locationOf(rescued ? 'postmistress' : 'bird')
  for (const c of b.cargo) {
    if (c.id === undefined) {
      if (b.held) return false
      continue
    }
    const guard = s.war.army.find((u) => u.id === c.id)
    if (!guard?.hp || guard.tower || flying(guard.kind) || sq(guard.position, c.at) > 1e-6) return false
    if (b.held && sq(c.at, dest) > field.arrival ** 2) return false
  }
  return true
}
// The final gate closes on arrival. A semaphore interception stops
// the barge before it moves on that tick, even during a lock pause.
function validLocks(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'byoc4') return true
  const barge = b.parade[0]!
  const riders = r.orders[2] === 'A'
  const last = lockArrival(cue.locks.length - 1)
  const caught = b.block !== undefined
  const time = caught ? b.block! - (riders ? 0 : 1) : s.tick
  if (
    barge.arrived ||
    barge.start ||
    barge.waiting ||
    barge.danger ||
    (caught
      ? !b.phase ||
        !b.block ||
        b.block > s.tick ||
        s.tick - b.block > op.lockHalt ||
        (riders ? b.block !== last : b.phase < 2 || b.block > last)
      : s.tick >= last) ||
    b.assists.includes('signal') !== (!riders && b.phase > 0) ||
    b.landed ||
    b.deadline !== undefined
  )
    return false
  let stopped = 0,
    turns = 0,
    pause: number | undefined
  for (let i = 0; i < cue.locks.length - 1; i++) {
    const arrival = lockArrival(i)
    if (time < arrival) break
    stopped += Math.min(op.lockPause - 1, time - arrival)
    turns++
    pause = arrival + op.lockPause
  }
  const expected = district.mouth.z - ((time - stopped) * cue.bargeSpeed) / cfg.tick
  if (
    (b.turns ?? 0) !== turns ||
    barge.pause !== pause ||
    barge.at.x !== district.river ||
    Math.abs(barge.at.z - expected) > 1e-6 ||
    barge.path.at(-1)?.z !== cue.floodgate.z ||
    barge.path.some((p, i) => {
      const step = (barge.path[i - 1] ?? barge.at).z - p.z
      return p.x !== district.river || step < 0 || step > region.unit
    })
  )
    return false
  if (!b.phase) return b.flagship === undefined && !b.crewIds && !caught
  const launch = s.realm.ships.find((v) => v.id === b.flagship)
  const ready = launch?.army.length === op.passageCrew
  const alongsideRequired =
    b.heldSites.includes(riders ? 'lock' : 'hawser') ||
    (!!b.held && b.phase === (riders ? 1 : 2)) ||
    (caught && !riders)
  if (
    !launch ||
    !launch.id ||
    launch.hp <= 0 ||
    launch.court !== (riders ? r.rival : r.friend) ||
    launch.kind !== cue.raft ||
    launch.queen ||
    launch.drop ||
    launch.crew.length ||
    s.aboard === launch.id ||
    launch.x !== district.launchLane ||
    launch.path.some((p) => p.x !== district.launchLane) ||
    ((riders || b.phase === 1) &&
      (launch.path.length || launch.z !== (riders ? cue.lastLock.z : district.moorings.z))) ||
    launch.army.length > op.passageCrew ||
    launch.army.length !== (b.crewIds?.length ?? 0) ||
    launch.army.some((u, i) => !u.hp || u.id !== b.crewIds?.[i]) ||
    (!riders && (b.phase >= 2 || b.held) && !ready) ||
    (alongsideRequired && (!alongside(s, b) || launch.path.length)) ||
    (b.reserve?.length &&
      (b.reserve.length !== op.waveSize ||
        b.reserve.some((n) => !n || n >= s.war.next || n === launch.id || b.crewIds?.includes(n))))
  )
    return false
  return true
}
// The gate, six prisoners and the one paid site all belong to this return
// to the capital. The roll at the quay is a separate chapter's manifest.
function validHome(s: State, b: Battle, r: Run) {
  if (b.scenario !== 'byoc7') return !s.workers.some((w) => w.captive) && b.saved === undefined
  const rescued = b.heldSites.includes('workers')
  const jailed = r.orders[0] === 'A' && !rescued
  const rebuilt = b.heldSites.includes('barracks')
  const count = b.saved?.length ?? 0
  const plot = b.works?.barracks
  const building = s.sites.find((v) => v.id === plot)
  if (
    b.control?.hall !== (b.heldSites.includes('hall') ? r.hero : r.friend) ||
    b.roll?.length ||
    b.assists.includes('workers') !== rescued ||
    b.assists.includes('barracks') !== rebuilt ||
    b.assists.includes('ovens') !== b.heldSites.includes('ovens') ||
    s.workers.some((w) =>
      jailed && w.id < fleet.passengers
        ? w.captive !== true || w.aboard !== undefined || w.hp === 0
        : !!w.captive,
    )
  )
    return false
  if (!rescued) return b.saved === undefined && plot === undefined
  if (
    b.saved?.some((i) => i >= fleet.passengers) ||
    (b.progress !== undefined && b.progress !== count) ||
    (plot !== undefined && (count !== fleet.passengers || plot >= s.nextSite)) ||
    (building && building.kind !== 'barracks') ||
    (rebuilt && (plot === undefined || (building && !complete(building))))
  )
    return false
  // The player can cancel the work or demolish a finished barracks.
  // A stale site reference alone does not invalidate their checkpoint.
  return true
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
    !['brief', 'play', 'order', 'reveal', 'pledge', 'won'].includes(b.mode) ||
    (b.pending !== undefined && !['A', 'B'].includes(b.pending)) ||
    !within(b.frame ?? 0, size.frame) ||
    !within(b.elapsed, size.steps) ||
    !within(b.held, field.hold) ||
    b.held > b.elapsed ||
    b.lost !== undefined
  )
    return false
  const { stages, decision } = plan(r, b.pending, b)
  // A retry can reopen the cordon before the confirmed third party is
  // collected. Keep that choice through both stands, never on the road.
  const cordon = b.scenario === 'Crowd' && b.mode === 'play' && b.phase >= 3
  if (!within(b.phase, stages.length) || (b.pending && b.phase < decision && !cordon)) return false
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
  } else if (b.mode === 'pledge') {
    if (!b.pending || b.phase !== decision || b.elapsed || !afterOrder.includes(b.scenario)) return false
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
  if (
    !Array.isArray(b.cargo) ||
    b.cargo.length !== manifest.length ||
    !ids(b.cargo.flatMap((c) => (c.id === undefined ? [] : [c.id]))) ||
    b.cargo.some((c, i) => {
      const { source, rank } = manifest[i]!
      return (
        c.source !== source ||
        c.guest !== (source === 'ballroom' || source === 'chute' ? panel[rank] : undefined)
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
      b.flagship,
      b.block,
      b.bar,
      b.turns,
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
  if ([b.focus, b.partner, b.handoff, b.jetty].some((p) => p !== undefined && !point(p))) return false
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
    !Array.isArray(s.war.town.ships) ||
    !s.realm.ships.every((v) => v.crew.every((i) => i < s.workers.length && s.workers[i]!.aboard === v.id)) ||
    !Array.isArray(s.war.guards) ||
    !Array.isArray(s.war.army)
  )
    return false
  const vessels = [...s.realm.ships, ...s.war.town.ships]
  if (
    vessels.length > size.maxShips ||
    !ids(vessels.map((v) => v.id)) ||
    !vessels.every(
      (v) =>
        point(v) &&
        path(v.path) &&
        ids(v.crew) &&
        (v.drop === undefined || point(v.drop)) &&
        (v.grounds === undefined || point(v.grounds)) &&
        (v.court === undefined || court(v.court)) &&
        within(v.kind, campaignRules.ships.length - 1) &&
        Number.isFinite(v.hp) &&
        Array.isArray(v.army),
    )
  )
    return false
  const surface = [...s.war.guards, ...s.war.army, ...vessels.flatMap((v) => v.army)]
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
  if (
    !validRescue(s, b, r) ||
    !validCrown(s, b, r) ||
    !validMasts(s, b, r) ||
    !validPact(s, b, r) ||
    !validJudges(s, b, r) ||
    !validCrowd(s, b, r) ||
    !validStreet(s, b, r) ||
    !validLocks(s, b, r) ||
    !validAviary(s, b, r) ||
    !validHome(s, b, r) ||
    !validAssault(s, b, r) ||
    !validRiver(s, b, r) ||
    !validDeparture(s, b, r) ||
    !validPost(s, b, r) ||
    !validBreakout(s, b, r)
  )
    return false
  if (b.navy === 0 || (b.navy !== undefined) !== (b.scenario === 'takeover8')) return false
  if (b.navy || b.scenario === 'takeover11') {
    const open = !b.navy || b.phase === 4
    const owner = factionSlug(open ? 'persia' : 'india')
    const wall = s.realm.works.filter((w) => w.service)
    if (wall.length !== (evening.south - evening.north) / region.unit + 1 || b.control?.gate !== owner)
      return false
    for (let z: number = evening.north; z <= evening.south; z += region.unit) {
      const door = z === evening.gate
      const w = wall.find((a) => a.x === evening.wall && a.z === z)
      if (
        !w ||
        w.kind !== (door ? 'gate' : 'wall') ||
        w.hp !== campaignRules.workHP[w.kind] ||
        !!w.rival !== (door ? !open : true) ||
        w.access !== undefined
      )
        return false
    }
    if (b.navy) {
      const air = s.war.army.find((u) => u.id === b.navy)
      const flying = b.phase === 2 && !b.landed
      if (
        !s.war.yrsa.hp ||
        (air && (air.kind !== 'airlift' || air.court !== factionSlug('persia'))) ||
        (!b.landed && !air?.hp) ||
        (s.aboard === b.navy) !== flying ||
        b.phase >= 2 !== !!b.crewIds ||
        (b.phase < 2 && b.landed) ||
        (b.phase > 2 && !b.landed) ||
        (b.phase < 2 && air?.passengers?.length) ||
        (b.phase === 2 && b.held && !b.landed)
      )
        return false
      if (b.crewIds) {
        if (
          b.crewIds.length < evening.escort ||
          b.crewIds.length > flight.capacity ||
          b.crewIds.includes(b.navy) ||
          (b.landed &&
            (b.landed.join('/') !== b.crewIds.join('/') ||
              !s.war.army.some((u) => u.hp && b.landed!.includes(u.id)))) ||
          (flying &&
            (!air ||
              sq(s.position, air.position) !== 0 ||
              s.path.length ||
              air.passengers?.map((u) => u.id).join('/') !== b.crewIds.join('/') ||
              !air.passengers?.every(
                (u) => u.role === 2 && u.court === air.court && u.kind !== 'scout' && u.hp > 0,
              )))
        )
          return false
      }
    }
  }
  if (b.scenario === 'takeover1') {
    const [party, herd] = b.parade
    const lock = b.pending === 'B'
    if (
      !s.war.army.some((u) => u.id === b.lead && u.kind === 'warden' && u.hp) ||
      b.parade.length !== 2 ||
      party?.role !== 'guests' ||
      herd?.role !== 'elephants' ||
      b.deadline !== (b.phase === 2 ? undefined : reception.admission) ||
      (herd.waiting && (!lock || b.reversedAt !== undefined || herd.arrived)) ||
      (b.reversedAt !== undefined && (!within(b.reversedAt, s.tick) || (lock && !b.phase))) ||
      ((b.elapsed || b.phase) && b.control?.[lock ? 'rose' : 'jewels'] !== factionSlug('india')) ||
      (b.phase === 2 &&
        (!party.arrived ||
          !herd.arrived ||
          b.reversedAt === undefined ||
          b.control?.[lock ? 'jewels' : 'rose'] !== factionSlug('persia')))
    )
      return false
  }
  if ((b.scenario === 'takeover2') !== !!b.train) return false
  if (b.train) {
    const gems = r.orders[0] === 'A'
    if (
      !s.war.army.some((u) => u.id === b.lead && u.kind === 'berserker' && u.hp) ||
      b.entry !== (gems ? 'jewels' : 'band') ||
      b.deadline !== (b.phase ? undefined : cue.processionTimeout) ||
      (b.phase === 1 && gems && b.cargo[0]?.id !== b.lead) ||
      b.parade.length !== (gems || !b.phase ? 0 : 1) ||
      b.parade.some((p) => p.role !== 'band' || (b.phase > 1 && !p.arrived)) ||
      !Array.isArray(b.train) ||
      b.train.length !== Math.floor(cue.animals / 2) ||
      b.train.some(
        (row, i) =>
          !within(row.danger, reception.trapped - 1) ||
          typeof row.walking !== 'boolean' ||
          !Number.isFinite(row.distance) ||
          row.distance < -i * reception.interval ||
          row.distance > lineEnd(i) + 1e-6 ||
          (i > 0 && b.train![i - 1]!.distance - row.distance < reception.interval - 1e-6) ||
          (b.phase > 1 && row.distance < lineEnd(i) - 1e-6),
      )
    )
      return false
  }
  const f = b.foundation
  if ((b.scenario === 'takeover4') !== !!f) return false
  if (f) {
    const lane = r.orders[2] === 'A'
    const player = resolve(r).player
    const roof = b.pending === 'A' ? 'stand' : 'build'
    const client = roof === 'stand' ? player : landowner(r, roof)
    const given = !!b.pending && (b.wave || b.phase > 2)
    const hall = s.sites.find((v) => v.id === b.works?.settle)
    const oven = s.sites.find((v) => v.id === b.works?.kitchen)
    const property = s.sites.find((v) => v.id === b.works?.[roof])
    const cargo = b.parade[0]
    if (
      s.court.era < fair.era ||
      f.source !== (lane ? 'timber' : 'haul') ||
      b.parade.length !== Number(!!b.phase) ||
      (cargo && cargo.role !== (lane ? 'firewood' : 'elephants')) ||
      !!cargo?.arrived !== !!f.delivered ||
      (f.delivered !== undefined &&
        (!within(f.delivered, s.tick) || !f.delivered || sq(cargo!.at, fair.unload) > 1e-6)) ||
      b.assists.includes(f.source) !== !!f.delivered ||
      (b.phase && b.control?.[f.source] !== player) ||
      (b.phase > 1 && (!hall || !complete(hall) || !f.repelled)) ||
      !!hall !== (b.works?.settle !== undefined) ||
      (hall &&
        (!f.delivered || hall.kind !== 'hall' || hall.court !== player || b.control?.settle !== player)) ||
      (b.works?.kitchen !== undefined && (!lane || !f.delivered)) ||
      (oven && (oven.court !== player || oven.kind !== 'store' || !complete(oven))) ||
      !within(f.meals, lane && f.delivered ? Math.floor((s.tick - f.delivered) / fair.interval) : 0) ||
      (given ? b.control?.[roof] !== client : b.works?.stand !== undefined || b.works?.build !== undefined) ||
      b.works?.[roof === 'stand' ? 'build' : 'stand'] !== undefined ||
      (property && (property.court !== client || property.kind !== (roof === 'stand' ? 'house' : 'yard'))) ||
      (b.phase === 3 && !f.safe) ||
      !ids(f.raid) ||
      !ids(f.riders) ||
      !ids([...f.raid, ...f.riders]) ||
      f.raid.length !== (hall ? hopefuls.length : 0) ||
      f.riders.length !== (property && complete(property) ? fair.riders : 0) ||
      (f.repelled !== undefined &&
        (!f.raid.length || !within(f.repelled, s.tick) || f.repelled <= f.delivered!)) ||
      (f.safe !== undefined && (!f.riders.length || !within(f.safe, s.tick) || f.safe <= f.repelled!)) ||
      (b.phase === 2 && b.elapsed >= fair.roof && !f.riders.length) ||
      [...f.raid, ...f.riders].some((id, i) => {
        const u = s.war.guards.find((g) => g.id === id)
        const target = i < hopefuls.length ? hall : property
        const goal = u?.operation?.objective
        return (
          id >= s.war.next ||
          s.war.army.some((g) => g.id === id) ||
          (u &&
            (u.court !== (hopefuls[i] ?? factionSlug('amazons')) ||
              (u.raid && (goal?.kind !== 'siege' || goal.site !== target?.id))))
        )
      })
    )
      return false
  }
  const team = b.interview
  if ((b.scenario === 'takeover7') !== !!team) return false
  if (team) {
    const atPost = r.orders[5] === 'B' && (b.phase === 3 || (b.phase === 2 && b.wave))
    if (
      !ids(team.watch) ||
      team.watch.length !== (atPost ? interview.posts.length * op.patrol : 0) ||
      atPost !== b.assists.includes('docks') ||
      team.watch.some((id) => {
        const u = s.war.army.find((g) => g.id === id)
        return (u && u.court !== landowner(r, 'wharf')) || s.war.guards.some((g) => g.id === id)
      }) ||
      (b.phase === 3
        ? !team.arrived ||
          !ids(team.arrived) ||
          team.arrived.length !== 2 ||
          !team.arrived.every((id) => s.war.army.some((u) => u.hp && u.id === id))
        : team.arrived !== undefined)
    )
      return false
    for (const key of ['witness', 'bag'] as const) {
      if (!within(team[key], Math.min(b.elapsed, interview.seizure - 1))) return false
      const item = b.cargo.find((c) => c.source === key)
      if (team[key] && (!item || item.id !== undefined)) return false
      if (
        item?.id !== undefined &&
        !s.war.army.some((u) => u.hp && u.id === item.id && sq(u.position, item.at) === 0)
      )
        return false
    }
  }
  const convoy = b.convoy
  if ((b.scenario === 'takeover6') !== !!convoy) return false
  if (convoy) {
    const bay = b.control?.wharf,
      mine = b.control?.mine,
      opposition = factionSlug('china')
    if (
      bay === undefined ||
      mine === undefined ||
      (bay !== landowner(r, 'wharf') && bay !== opposition) ||
      (mine !== landowner(r, 'mine') && mine !== opposition) ||
      [convoy.seized, convoy.retaken, convoy.released, convoy.uncovered].some(
        (v) => typeof v !== 'boolean',
      ) ||
      (b.phase >= 2 && !convoy.seized) ||
      (convoy.retaken && !convoy.seized) ||
      (convoy.uncovered && (!convoy.released || r.orders[4] !== 'B')) ||
      (convoy.turned !== undefined &&
        (!ids(convoy.turned) || convoy.turned.length !== silver.trap || !b.assists.includes('copse'))) ||
      !Array.isArray(convoy.carts) ||
      convoy.carts.length !== silver.bays.length ||
      convoy.carts.some(
        (c, i) =>
          !point(c.at) ||
          !path(c.path) ||
          sq(c.path.at(-1) ?? c.at, silver.bays[i]!) !== 0 ||
          (b.phase > 0 && (!convoy.released || c.path.length > 0)),
      )
    )
      return false
    if (r.owner === 'Autumn') {
      if (b.flagship !== undefined || b.landed || b.crewIds) return false
    } else {
      const boat = s.realm.ships.find((v) => v.id === b.flagship)
      if (
        b.flagship === undefined ||
        b.crewIds?.length !== silver.party ||
        (b.phase <= 1 && (!boat?.hp || boat.court !== landowner(r, 'wharf'))) ||
        (!b.landed && (b.phase > 1 || !b.crewIds.every((id) => boat?.army.some((u) => u.id === id)))) ||
        (b.landed && (!b.phase || !b.landed.length || !b.landed.every((id) => b.crewIds!.includes(id))))
      )
        return false
    }
    if (b.phase === stages.length) {
      for (const mark of ['wharf', 'mine'] as const) {
        const owner = landowner(r, mark)
        const lot = s.sites.find((v) => v.id === b.works?.[mark])
        if (
          !lot ||
          lot.kind !== properties[mark].kind ||
          !complete(lot) ||
          (lot.court ?? a.faction) !== owner ||
          b.control?.[mark] !== owner
        )
          return false
      }
    }
  }
  const sea = b.pools
  if ((b.scenario === 'takeover5') !== !!sea) return false
  if (sea) {
    const ship = s.realm.ships.find((v) => v.id === b.flagship)
    const attack = b.phase > 1 || (b.phase === 1 && b.elapsed > 0)
    const chain = attack && r.orders[3] === 'A'
    if (
      !ship ||
      ship.hp <= 0 ||
      ship.court !== setup.faction ||
      !point(sea.pavilion) ||
      !ids(sea.guard) ||
      !ids(sea.riders) ||
      sea.riders.length !== pools.mounted ||
      sea.guard.length !== (b.phase && r.orders[1] === 'A' ? op.guard : 0) ||
      typeof sea.stopped !== 'boolean' ||
      (sea.stopped && !sea.guard.length) ||
      typeof sea.timber !== 'boolean' ||
      (sea.timber && (!attack || chain)) ||
      attack !== (sea.enemy !== undefined) ||
      (attack && !within(sea.enemy!, size.steps)) ||
      typeof sea.rescued !== 'boolean' ||
      (sea.rescued && !chain) ||
      (b.phase > 1 && chain && !sea.rescued) ||
      chain !== (sea.raft !== undefined) ||
      (chain && !within(sea.raft!, size.steps)) ||
      !ids(sea.stranded) ||
      sea.stranded.length !== (chain ? pools.landingParty : 0) ||
      (chain &&
        !sea.rescued &&
        !sea.stranded.every((id) =>
          s.realm.ships.some((v) => v.id === sea.raft && v.army.some((u) => u.id === id)),
        )) ||
      b.crewIds?.length !== pools.landingParty ||
      !ids([...sea.riders, ...sea.guard, ...sea.stranded, ...b.crewIds]) ||
      (!b.landed && !b.crewIds.every((id) => ship.army.some((u) => u.id === id))) ||
      (b.landed &&
        (b.pending !== 'B' || !b.landed.length || !b.landed.every((id) => b.crewIds!.includes(id)))) ||
      !within(sea.garden, op.blockadeHp - 1) ||
      !within(sea.damage, op.blockadeHp - 1) ||
      (b.pending === 'A' && b.phase >= 3) !== (sea.wake !== undefined) ||
      (sea.wake === undefined
        ? sq(sea.pavilion, pools.pavilion) !== 0
        : !path(sea.wake) || !sea.wake.length || sq(sea.wake.at(-1)!, ship) !== 0) ||
      (sea.last !== undefined &&
        (!point(sea.last.from) ||
          !point(sea.last.to) ||
          !within(sea.last.tick, s.tick) ||
          !['timber', 'ship', 'garden', 'judges', 'seats'].includes(sea.last.hit)))
    )
      return false
    // At first contact the ship can be one docking radius off its marker.
    // Once under way the cable can shorten, but cannot grow. A detached
    // trail must not be able to move the pavilion across the board on load.
    if (sea.wake) {
      let total = 0,
        prev = sea.pavilion
      for (const p of sea.wake) {
        total += Math.sqrt(sq(prev, p))
        prev = p
      }
      if (total > pools.cable + campaignRules.dock + 1e-6) return false
    }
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
      !!x.retry.battle.breakout !== !!x.battle.breakout ||
      x.retry.battle.pending !== x.battle.pending)
  )
    throw Error()
  return x
}
