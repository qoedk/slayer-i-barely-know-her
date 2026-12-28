import { battle as b, defences, rankCost, ranks, sentrySpots, warlord, type Troop } from '../data/battle'
import { dynasty as dyn, house } from '../data/dynasty'
import { flying } from '../data/flight'
import { settings as cfg, type Point } from '../data/harbour'
import { campaignRules as c } from '../data/saga'
import { economy, meadow, resources } from '../data/settlement'
import { change } from './accounts'
import { flightPoint } from './airlift'
import { fighter } from './battle'
import { magic } from './dynasty'
import type { State } from './harbour'
import { engine, fresh } from './operations'
import { landing, route } from './paths'
import { payTroop, trainingRate, troopError, unitShortage } from './recruitment'
import { sell } from './resources'
import { grainHand, rivalSpace } from './rival'
import { canSpare } from './rivalEconomy'
import { studying } from './rivalResearch'
import { complete, weight, type Site } from './settlement'
import { cell, passable, sq } from './terrain'

const policy = warlord.development
const close = (a: Point, p: Point, r: number) => sq(a, p) <= r * r
function witnesses(s: State) {
  return s.war.army.filter(
    (a) =>
      a.hp &&
      !a.hidden &&
      (close(a.position, b.keep, b.visibility) ||
        s.war.guards.some((g) => close(a.position, g.position, g.kind === 'scout' ? b.scoutSight : b.sight))),
  )
}
// Hilda's standing army may grow with the match, up to her temper's ceiling.
export function mobilising(s: State) {
  const w = s.war
  return (
    w.difficulty === 2 &&
    w.contact &&
    w.town.era === 3 &&
    resources.every((k) => w.town.stock[k] >= b.surplus[k])
  )
}
export function armyCap(s: State) {
  const d = s.war.difficulty
  if (!d || (s.lesson && s.realm.setup.tutorial === 3)) return b.guardLimit
  const minutes = s.tick / (60 * cfg.tick)
  if (d === 3 && s.war.town.era >= 2)
    return Math.min(
      warlord.campaignPush.cap,
      Math.floor(warlord.armyBase[d]! + warlord.campaignPush.growth * minutes),
    )
  return Math.min(
    mobilising(s) ? b.surplusArmy : warlord.armyMax[d]!,
    Math.floor(warlord.armyBase[d]! + warlord.armyGrowth[d]! * minutes),
  )
}
// A free place to stand in Frostholm's courtyard for a recruit beyond the sentry posts.
function quarters(s: State) {
  const c = b.courtyard,
    taken = s.war.guards.map((u) => u.post ?? u.home)
  for (let z = c.south - 2; z >= c.north + 2; z -= 1.6)
    for (let x = c.west + 1; x <= c.east - 1; x += 1.6) {
      const p = { x, z }
      if (Math.abs(x - b.keep.x) < b.keepSize + 1.5 && Math.abs(z - b.keep.z) < b.keepSize + 1.5) continue
      if (!passable(cell(p)) || taken.some((q) => close(q, p, 1.2))) continue
      return p
    }
  return { ...b.clash }
}

// A scout may report a counter, never a hidden or out-of-sight army.
function preferences(s: State, fighters: number) {
  const w = s.war,
    t = w.town,
    d = w.difficulty
  const ai = house(s.realm.setup.rival).ai
  const roster = d ? ai.roster[Math.min(t.era, ai.roster.length - 1)]! : defences
  const choices: Troop[] = []
  const has = (kind: Troop) =>
    w.guards.some((g) => g.kind === kind) || w.recruit === kind || t.support.some((q) => q.kind === kind)
  if (t.era) for (const kind of ai.priorities) if (!has(kind)) choices.push(kind)
  if (d >= warlord.aviationDifficulty && t.era >= 2 && fighters >= warlord.keep)
    for (const kind of ['airbow', 'bomber'] as const) if (!has(kind)) choices.push(kind)

  const reports = [w.report, ...Object.values(w.reports ?? {})]
  const siege =
    s.realm.setup.battle === 'strategic'
      ? reports.some((r) => fresh(s, r) && r.intel.fortified)
      : w.report?.objective.kind === 'siege'
  const engines =
    w.guards.filter(engine).length +
    Number(w.recruit === 'ram' || w.recruit === 'catapult') +
    t.support.filter((q) => q.kind === 'ram' || q.kind === 'catapult').length
  const push = warlord.campaignPush
  if (siege && !engines) choices.push('ram')
  if (
    fighters >= warlord.keep &&
    engines < (siege ? policy.engineLimit[d]! : push.engines) &&
    (siege || (d === 3 && t.era >= 2) || mobilising(s))
  )
    choices.push('catapult')
  const seen = d ? witnesses(s) : []
  if (seen.filter((a) => magic(a.kind)).length >= dyn.aiBudget) choices.push('warden')
  if (seen.some(engine)) choices.push('seer')
  if (
    seen.some((a) => flying(a.kind)) ||
    (((d === 3 && t.era >= 2) || mobilising(s)) &&
      w.guards.filter((g) => g.kind === 'archer').length < fighters * push.ranged)
  )
    choices.push('archer')
  choices.push(roster[w.reinforcements % roster.length]!, 'guard', 'archer', 'seer')
  return choices
}

function startTraining(s: State, fighters: number, extra: boolean) {
  const w = s.war,
    t = w.town,
    owner = house(s.realm.setup.rival)
  const space = rivalSpace(s)
  if (space < 1) return
  const free = t.sites.filter(
    (v) =>
      complete(v) && v.id !== t.trainingSite && !t.support.some((q) => q.site === v.id) && !studying(t, v.id),
  )
  const reserve =
    !s.contest &&
    w.difficulty >= 2 &&
    !w.occupation &&
    fighters >= policy.fieldReserve &&
    s.tick >= t.rebuildAfter
  const recovery = w.difficulty === 3 && !w.hireReady && t.hands.some((h, i) => h.down && grainHand(t, i))
  for (const kind of preferences(s, fighters)) {
    if (space < weight(kind)) continue
    const mounted = kind === 'chariot' && owner.mount === kind
    const producer = free.find((v) =>
      mounted ? t.era && v.kind === 'barracks' : !troopError(v, kind, owner, t.era, t.aether),
    )
    if (!producer) continue
    const price = mounted ? c.specialCost : rankCost(kind, owner.siegeDiscount)
    if (recovery && t.stock.grain < economy.recruit + price.grain) continue
    if ((extra || reserve) && !canSpare(s, price)) continue
    if (mounted) {
      if (t.stock.grain < c.specialCost.grain) continue
      if (t.gold < c.specialCost.gold) {
        if (!(s.tick % cfg.tick)) sell(t.stock, t, 'timber', owner.saleGold)
        return
      }
      change(t, 'gold', -c.specialCost.gold, 'special')
      change(t.stock, 'grain', -c.specialCost.grain, 'special')
    } else if (unitShortage(t.stock, kind, owner) || !payTroop(t.stock, t, kind, owner)) continue
    return { site: producer.id, kind, training: 0 }
  }
}

function train(s: State, kind: Troop, site: Site, elapsed: number) {
  const w = s.war
  const mounted = kind === 'chariot' && house(s.realm.setup.rival).mount === kind
  const done = elapsed + (mounted ? 1 : trainingRate(kind, site))
  if (done < (mounted ? c.musterSeconds : ranks[kind].seconds) * cfg.tick) return done
  const p = landing({ x: site.x, z: site.z + meadow.clearance }, s.sites).target
  const u = fighter(kind, w.next++, p)
  if (mounted) u.role = 2
  u.home = sentrySpots.find((p) => w.guards.every((g) => sq(g.post ?? g.home, p) > 0)) ?? quarters(s)
  u.path = flying(kind) ? [flightPoint(u.home)] : route(u.position, u.home, s.sites)
  w.guards.push(u)
  w.reinforcements++
  return 0
}

export function defend(s: State) {
  const w = s.war,
    t = w.town,
    d = w.difficulty
  // A paid job stays with its original building. Old saves without a
  // workplace may bind once, including aircraft paid for before Airfields.
  if (w.recruit && t.trainingSite === undefined) {
    const owner = house(s.realm.setup.rival)
    const kind = w.recruit
    t.trainingSite = t.sites.find(
      (v) =>
        complete(v) &&
        (kind === 'chariot' && owner.mount === kind
          ? v.kind === 'barracks'
          : !troopError(v, kind, owner, t.era, Infinity)),
    )?.id
  }
  if (w.recruit && !t.sites.some((v) => v.id === t.trainingSite && complete(v))) {
    w.recruit = t.trainingSite = undefined
    t.training = 0
  }
  const ai = house(s.realm.setup.rival).ai
  const cap = armyCap(s) - (ai.priorities.length && !t.era ? warlord.keep : 0)
  const fighters = w.guards.filter((g) => g.kind !== 'scout').length
  const places = cap - fighters - t.support.length
  if (t.rest > 0) t.rest--
  else if (!w.recruit && places > 0 && t.sites.some((v) => complete(v) && v.kind === 'barracks')) {
    const job = startTraining(s, fighters, false)
    if (job) {
      w.recruit = job.kind
      t.trainingSite = job.site
    }
  }
  if (
    w.aggressive &&
    !s.contest &&
    t.support.length < policy.additionalSites[d]! &&
    t.era >= policy.secondLine[d]! &&
    s.tick >= t.supportAfter &&
    !(s.tick % cfg.tick) &&
    places > Number(!!w.recruit) &&
    t.built >= ai.opening.length
  ) {
    const job = startTraining(s, fighters, true)
    if (job) {
      t.support.push(job)
      t.supportAfter = s.tick + policy.supportDelay[d]! * cfg.tick
    }
  }
  // Difficulty can delay issuing a new order. Never slow, accelerate or
  // erase an existing order when a player changes the difficulty mid-match.
  if (t.support.length)
    t.support = t.support.filter((job) => {
      const v = t.sites.find((v) => v.id === job.site && complete(v))
      if (!v) return false
      job.training = train(s, job.kind, v, job.training)
      return job.training > 0
    })
  if (!w.recruit || t.trainingSite === undefined || studying(t, t.trainingSite)) return
  const site = t.sites.find((v) => v.id === t.trainingSite)!
  t.training = train(s, w.recruit, site, t.training)
  if (t.training) return
  w.recruit = t.trainingSite = undefined
  const funded = t.era === 3 && resources.every((k) => t.stock[k] >= b.reserveStock[k])
  const delay = mobilising(s) ? b.surplusDelay : funded ? b.fundedDelay[d]! : b.defenceDelay
  t.rest = d === 3 && t.era >= 2 ? 0 : cfg.tick * (w.contact ? delay : b.recruitDelay)
}
