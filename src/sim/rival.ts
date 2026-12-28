import { plantedCourt } from '../data/gardens'
import { completeResearch, researchRival, type Commission } from './rivalResearch'
import { assignRound, balanceMarket, roundFor } from './rivalEconomy'
import { expireEquipment, type Expiry } from './equipment'
import { change, freight } from './accounts'
import { harbourFacing, mooring, offset } from './ports'
import type { Ship } from './realm'
import { centre, passable, voyage, water } from './terrain'
import { campaignRules } from '../data/saga'
import {
  purchaseCrop,
  unlockCrops,
  sell,
  buyGoods,
  deposit,
  purchase,
  closest,
  harvest,
} from './resources'
import type { State } from './harbour'
import {
  campaign,
  hallUpgrades,
  rites,
  rules,
  requires,
  type Study,
} from '../data/expansion'
import { cell, sq, nearest } from './terrain'
import { route, overlaps } from './paths'
import { caches, posts, region } from '../data/realm'
import { dynasty, house } from '../data/dynasty'
import { flow } from './dynasty'
import { warlord, type Troop } from '../data/battle'
import { battle as b, harvesters } from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import { crops, plans, meadow, economy, type Plan, type Resource, type Stock } from '../data/settlement'
import {
  dropOff,
  gatherTicks,
  courtLoad,
  buildRate,
  complete,
  courtBeds,
  populationLimit,
  weight,
  shortage,
  repair,
  openGround,
  type Site,
} from './settlement'
import { walk } from './paths'

type Hand = {
  position: Point
  path: Point[]
  wait: number
  amount?: number
  node?: number
  round?: number
  drop?: Point & { site?: number }
  cargo?: Resource
  hp?: number
  shelterUntil?: number
  down?: number
}
export function rivalTown() {
  return {
    era: 0,
    favour: 0,
    claims: 0,
    kills: 0,
    patrons: [] as number[],
    aether: dynasty.start as number,
    gold: economy.startingGold as number,
    replacement: undefined as number | undefined,
    tech: [] as number[],
    stone: economy.startingStone as number,
    reconsider: 0,
    founding: undefined as
      { spot: Point; funding?: Stock; due: number; left?: number; blocked?: number } | undefined,
    farmGrain: crops.yield as number,
    replantAt: 0,
    automatic: false,
    ships: [] as Ship[],
    fishDelivered: 0,
    scoutReady: 0,
    scoutAfter: undefined as number | undefined,
    fortified: false,
    discovered: [] as number[],
    explored: [] as number[],
    level: 1,
    melee: 0,
    archery: 0,
    armour: 0,
    forgeUntil: undefined as Expiry | undefined,
    skills: [] as number[],
    shrines: [] as number[],
    ready: [0, 0, 0],
    haste: 0,
    shield: 0,
    landingAfter: 0,
    seaLoss: undefined as { at: number; beach: Point; count: number } | undefined,
    musterSince: undefined as number | undefined,
    surveyed: [] as number[],
    levels: {} as Partial<Record<Plan, number>>,
    siege: 0,
    project: undefined as Commission | undefined,
    parallel: [] as Commission[],
    support: [] as { site: number; kind: Troop; training: number }[],
    supportAfter: 0,
    studied: [] as Study[],
    ceremony: 0,
    built: 0,
    quiet: 0,
    capitalRaid: undefined as boolean | undefined,
    repairing: undefined as number | undefined,
    rebuildAfter: 0,
    perimeter: [] as Site[],
    stock: { ...economy.stock } as Stock,
    sites: [] as Site[],
    hands: [...harvesters, ...harvesters.slice(0, 2)]
      .map(({ from, to, kind }, index): Hand => ({
        position: { x: from.x, z: from.z + (index >= harvesters.length ? 1 : 0) },
        path: kind === 'timber' ? [{ x: b.lane.grove, z: b.lane.z }, to] : [to],
        wait: 0,
      }))
      .concat({ position: { ...b.builderStart }, path: [], wait: 0 }),
    builderIndex: 5,
    trainingSite: undefined as number | undefined,
    training: 0,
    rest: 0,
    hall: b.hallHP as number,
  }
}
export type Town = ReturnType<typeof rivalTown>
export function targets(t: Town) {
  return [...t.perimeter, ...t.sites]
}
export function rivalSpace(s: State) {
  const w = s.war,
    t = w.town
  const troops = (units: typeof w.guards) => units.reduce((n, g) => n + weight(g.kind), 0)
  const sites = [...t.sites, ...t.perimeter]
  let away = 0
  for (const a of s.realm.towns) {
    if (!a.outpost) continue
    away += troops(a.army)
    if (!a.hp) continue
    away +=
      a.hands.filter((h) => !h.down).length + Number(!!a.replacement) + (a.recruit ? weight(a.recruit) : 0)
    for (const kind of ['outpost' as const, ...campaignRules.frontier.plots.slice(0, a.buildings)])
      sites.push({ x: a.x, z: a.z, id: -1, kind, progress: Infinity })
  }
  return (
    Math.min(populationLimit(), courtBeds(sites, t.era) + Number(!!s.contest)) -
    away -
    (t.hall ? t.hands.filter((h) => !h.down).length : 0) -
    troops(w.guards) -
    t.ships.reduce((n, v) => n + troops(v.army), 0) -
    (w.recruit ? weight(w.recruit) : 0) -
    t.support.reduce((sum, job) => sum + weight(job.kind), 0) -
    Number(!!t.scoutReady) -
    Number(!!w.hireReady)
  )
}
export function grainHand(t: Town, index: number) {
  return index !== t.builderIndex && harvesters[roundFor(t, index)]!.kind === 'grain'
}
// Keep the next hire affordable before buying nonessential imports. Sell only real lots.
export function recoverFood(t: Town, s: State) {
  if (!s.war.aggressive || s.war.difficulty < 2 || s.war.hireReady || !t.hands.some((h) => h.down))
    return false
  if (t.hands.filter((h, i) => !h.down && grainHand(t, i)).length >= warlord.recovery.grainHands) return false
  if (t.stock.grain >= economy.recruit) return false
  if (t.gold < economy.market.gold) {
    const surplus = t.stock.timber >= t.stock.ore ? 'timber' : 'ore'
    if (!sell(t.stock, t, surplus, house(s.realm.setup.rival).saleGold)) return false
  }
  return buyGoods(t.stock, t, 'grain')
}
// Replacing losses can consume every grain delivery while timber piles
// up. Trade only after settling an outpost and setting aside enough timber
// for every age, both hall upgrades and the ordinary military reserve.
function supplyBanner(t: Town, s: State) {
  if (!s.war.aggressive || s.war.difficulty !== 3 || t.era || t.ceremony) return
  const allAges = rites.reduce((sum, rite) => sum + rite.cost.timber, 0)
  const hall = hallUpgrades.reduce((sum, price) => sum + price.timber, 0)
  if (t.stock.timber - economy.market.sell < allAges + hall + b.surplus.timber) return
  const rite = rites[0]!
  if (
    t.stock.grain >= rite.cost.grain ||
    t.stock.ore < rite.cost.ore ||
    !s.realm.towns.some((a) => a.outpost && a.hp && !a.ally) ||
    !rite.needs.every((kind) => t.sites.some((v) => v.kind === kind && complete(v)))
  )
    return
  if (sell(t.stock, t, 'timber', house(s.realm.setup.rival).saleGold)) buyGoods(t.stock, t, 'grain')
}

// Arrival matters even when an obstacle has cut a route short. Try the
// nearest reachable side of the workplace before waiting to try again.
function approachSite(s: State, t: Town, from: Point, site: Site) {
  const near = [
    { x: site.x, z: site.z + meadow.clearance },
    { x: site.x, z: site.z - meadow.clearance },
    { x: site.x + meadow.clearance, z: site.z },
    { x: site.x - meadow.clearance, z: site.z },
  ]
    .map(nearest)
    .sort((a, b) => sq(a, from) - sq(b, from))
  for (const p of near) {
    if (sq(site, p) > 2 * meadow.clearance ** 2 || t.sites.some((v) => sq(v, p) < meadow.clearance ** 2))
      continue
    const path = route(from, p, [...s.sites, ...t.sites])
    if (sq(path.at(-1) ?? from, p) <= 1) return { p, path }
  }
}

// Only credit a load at a valid unloading point. A razed store sends the
// hand to a surviving destination with the same cargo, even across a save.
function deliver(t: Town, s: State, w: Hand, index: number) {
  const hall = nearest(harvesters[roundFor(t, index)]!.from)
  const site = dropOff(t.sites, w.position, w.cargo)
  if (site && sq(site, w.position) < sq(hall, w.position)) {
    const approach = approachSite(s, t, w.position, site)
    if (approach) {
      w.drop = { ...approach.p, site: site.id }
      w.path = approach.path
      return
    }
  }
  w.drop = undefined
  w.path = route(w.position, hall, s.sites)
}
function bringGoods(t: Town, s: State) {
  for (const [i, w] of t.hands.entries()) {
    if (w.down || i === t.builderIndex) continue
    if (
      s.war.difficulty === 3 &&
      s.war.aggressive &&
      s.tick % cfg.tick === 0 &&
      (!w.shelterUntil || s.tick >= w.shelterUntil + warlord.recovery.retry * cfg.tick) &&
      s.war.army.some((u) => u.hp && !u.hidden && sq(u.position, w.position) <= b.sight ** 2)
    ) {
      w.path = route(w.position, nearest(b.throne), s.sites)
      w.wait = 0
      w.shelterUntil = s.tick + warlord.recovery.shelter * cfg.tick
    }
    if ((w.shelterUntil ?? 0) > s.tick) {
      walk(w.position, w.path, economy.speed / cfg.tick)
      continue
    }
    if (w.path.length) {
      walk(w.position, w.path, economy.speed / cfg.tick)
      continue
    }
    if (w.cargo) {
      const dest = w.drop ?? nearest(harvesters[roundFor(t, i)]!.from)
      const storeId = w.drop?.site
      if (
        sq(w.position, dest) > 1 ||
        (storeId !== undefined && !t.sites.some((v) => v.id === storeId && complete(v)))
      ) {
        deliver(t, s, w, i)
        continue
      }
      const store = t.sites.find(
        (v) => v.kind === 'store' && complete(v) && sq(v, w.position) <= 2 * meadow.clearance ** 2,
      )
      deposit(t.stock, t, w.cargo, w.amount!, ((store?.level ?? 1) - 1) * rules.storeBonus)
      w.cargo = w.drop = undefined
      assignRound(s, i)
    }
    const round = roundFor(t, i)
    const { from, kind, to } = harvesters[round]!
    const home = s.nodes[3 + round]!
    const node = s.nodes[w.node ?? 3 + round]!
    const farm =
      kind === 'grain' && (!home.amount || (s.war.aggressive && s.war.difficulty >= 2))
        ? t.sites.find((v) => v.kind === 'farm' && complete(v))
        : undefined
    const source =
      farm && t.farmGrain ? farm : node.amount ? node : closest(s, from, kind, true, Infinity, t.discovered)
    if (!source) {
      w.wait = 0
      if (!(s.tick % cfg.tick)) assignRound(s, i)
      continue
    }
    w.node = 'amount' in source ? s.nodes.indexOf(source) : undefined
    const goal = source === home ? nearest(to) : nearest({ x: source.x + 2, z: source.z })
    if (sq(goal, w.position) > 0.1) {
      w.path = route(w.position, goal, s.sites)
      continue
    }
    if (++w.wait >= gatherTicks(t.era, s)) {
      w.wait = 0
      const amount = courtLoad(s, kind, source, w.position, true)
      if ('amount' in source) w.amount = harvest(source, amount, s.tick)
      else {
        w.amount = Math.min(t.farmGrain, amount)
        t.farmGrain -= w.amount
      }
      freight(t.stock, kind, w.amount, 'harvest')
      w.cargo = kind
      deliver(t, s, w, i)
    }
  }
}
function found(t: Town, site: Site) {
  const level = t.levels[site.kind]
  if (level && level > 1) site.level = level
  t.sites.push(site)
}
function buy(t: Town, cost: Stock, reason: string) {
  return purchase(t.stock, cost, reason)
}
// Only inspect coast already revealed by the rider. The builder must reach the landward side.
function investAtSea(t: Town, s: State) {
  if (
    !t.era ||
    !t.explored.length ||
    shortage(t.stock, 'harbour') ||
    s.tick % (cfg.tick * campaignRules.portReview) ||
    t.sites.some((v) => v.kind === 'harbour')
  )
    return
  const sites = [...s.sites, ...t.sites, ...t.perimeter]
  const choices = t.explored
    .map(centre)
    .filter(
      (p) =>
        sq(p, b.keep) <= campaignRules.portReach ** 2 && passable(cell(p)) && !water(p) && !sq(nearest(p), p),
    )
    .sort((a, bp) => sq(a, b.keep) - sq(bp, b.keep))
  for (const p of choices) {
    const facing = harbourFacing(p, sites)
    if (facing === undefined || [...sites, ...s.nodes, ...s.realm.works].some((v) => sq(v, p) < 16)) continue
    const berth = mooring({ ...p, facing })
    if (
      !berth ||
      !t.explored.includes(cell(berth)) ||
      !campaignRules.grounds.some(([x, z]) => {
        const ground = offset(berth, facing, x!, z!)
        return water(ground) && voyage(berth, ground).length
      })
    )
      continue
    const rear = offset(p, facing, 0, -2)
    const path = route(t.hands[t.builderIndex]!.position, rear, s.sites)
    if (!path.length || sq(path.at(-1)!, rear) > 1) continue
    if (!buy(t, plans.harbour.cost, 'build:harbour')) return
    found(t, {
      ...p,
      facing,
      id: campaignRules.portId,
      kind: 'harbour',
      progress: 0,
      fleet: { trips: [], build: 0, trade: false },
    })
    t.hands[t.builderIndex]!.path = path
    return
  }
}
const policy = warlord.development

// New plots are chosen on surveyed ground. The opening and the spare
// house lots stay clear for rebuilding. Keep a lane through the courtyard.
function plotFor(t: Town, s: State, anchor: Point) {
  const { opening, expansion } = house(s.realm.setup.rival).ai
  const occupied = [
    ...s.nodes,
    ...s.sites,
    ...targets(t),
    ...s.realm.works,
    ...warlord.estates,
    ...opening,
    ...expansion,
    b.gate,
    ...posts,
    ...caches,
    region.gate,
  ]
  const staff = [
    ...t.hands.filter((h) => !h.down),
    ...s.war.guards,
    ...s.war.army,
    ...s.workers.filter((w) => !w.aboard),
    ...s.realm.towns.flatMap((q) => [...q.army, ...q.hands]),
  ]
  const options: Point[] = []
  const seen = new Set(t.explored)
  const r = warlord.industryRadius
  for (let x = b.keep.x - r; x <= b.keep.x + r; x += region.unit) {
    for (let z = b.keep.z - r; z <= b.keep.z + r; z += region.unit) {
      const p = { x, z },
        i = cell(p),
        distance = sq(p, b.keep)
      if (
        distance < warlord.industryStart ** 2 ||
        distance > r ** 2 ||
        !passable(i) ||
        sq(p, centre(i)) ||
        sq(nearest(p), p) ||
        !openGround(p) ||
        water(p)
      )
        continue
      if (
        distance > b.visibility ** 2 &&
        !seen.has(i) &&
        !t.sites.some((v) => sq(v, p) <= region.workerSight ** 2)
      )
        continue
      if (z > b.keep.z && Math.abs(x - b.keep.x) < policy.lane) continue
      if (
        occupied.some((v) => overlaps(v, p, 4)) ||
        s.realm.towns.some((q) => q.hp && sq(q, p) < 64) ||
        staff.some((v) => overlaps(v.position, p, meadow.clearance)) ||
        overlaps(s.position, p, meadow.clearance)
      )
        continue
      options.push(p)
    }
  }
  const from = t.hands[t.builderIndex]!.position
  const obstacles = [...s.sites, ...t.sites]
  for (const p of options.sort((a, b) => sq(a, anchor) - sq(b, anchor) || sq(a, from) - sq(b, from))) {
    const goal = nearest({ x: p.x, z: p.z + meadow.clearance })
    if (sq(goal, p) > 2 * meadow.clearance ** 2) continue
    const path = route(from, goal, obstacles)
    if (path.length && sq(path.at(-1)!, goal) <= 1) return { p, path }
  }
}

function investOnLand(t: Town, s: State) {
  const d = s.war.difficulty
  if (!t.era || s.tick % (cfg.tick * (d >= 2 ? policy.review : campaignRules.portReview))) return
  const types = warlord.industry.slice(0, warlord.industryLimit[d])
  if (d >= warlord.aviationDifficulty) types.splice(types.indexOf('workshop') + 1, 0, 'hangar')
  const core = types.find(
    (k) =>
      (k !== 'obelisk' || house(s.realm.setup.rival).monuments) &&
      !t.sites.some((v) => v.kind === k) &&
      t.era >= (requires[k] ?? 1) &&
      !shortage(t.stock, k),
  )
  const index = policy.plots.findIndex(
    (kind, i) =>
      i < policy.plotLimit[d]! &&
      policy.plotTier[i]! <= t.era &&
      !t.sites.some((v) => v.id === policy.plotId + i) &&
      !shortage(t.stock, kind),
  )
  const kind = core ?? policy.plots[index]
  if (!kind || (kind === 'obelisk' && !house(s.realm.setup.rival).monuments)) return
  // Additional towers cover different approaches. The second production
  // site shortens the route from the town to the existing muster point.
  const bias = kind === 'tower' ? (index < 3 ? 1 : -1) : 0
  const side = index === 0 || index === 4 ? -1 : 1
  const anchor = core
    ? b.keep
    : kind === 'tower'
      ? {
          x: b.keep.x + side * (index < 3 ? policy.lane : policy.breadth),
          z: b.keep.z + bias * policy.approach,
        }
      : b.gate
  const plot = plotFor(t, s, anchor)
  if (!plot || !buy(t, plans[kind].cost, 'build:' + kind)) return
  const id = core ? campaignRules.portId + 1 + warlord.industry.indexOf(core) : policy.plotId + index
  found(t, { ...plot.p, id, kind, progress: 0 })
  t.hands[t.builderIndex]!.path = plot.path
}

// The same builder can repair one damaged structure between construction
// orders. He must reach it and gets no free timber or instant repairs.
function mend(t: Town, s: State) {
  if (s.war.difficulty < 2 || !s.war.aggressive || s.contest) return false
  const builder = t.hands[t.builderIndex]!
  if (t.repairing === undefined && !(s.tick % (cfg.tick * policy.repairEvery))) {
    const damaged = t.sites.filter((v) => v.loss && complete(v)).sort((a, b) => b.loss! - a.loss!)[0]
    if (damaged) {
      const path = route(
        builder.position,
        nearest({ x: damaged.x, z: damaged.z + meadow.clearance }),
        s.sites,
      )
      if (sq(path.at(-1) ?? builder.position, damaged) > 2 * meadow.clearance ** 2) return false
      t.repairing = damaged.id
      builder.wait = 0
      builder.path = path
    }
  }
  if (t.repairing === undefined) return false
  const site = t.sites.find((v) => v.id === t.repairing)
  if (!site?.loss || (!site.repairPaid && t.stock.timber < campaign.repair.timber)) {
    t.repairing = undefined
    builder.wait = 0
    return false
  }
  if (builder.path.length) walk(builder.position, builder.path, economy.speed / cfg.tick)
  else if (sq(builder.position, site) > 2 * meadow.clearance ** 2 || repair(s, site, builder, true))
    t.repairing = undefined
  return true
}
// Losing a barracks or house can remove the bed needed to replace the
// builder. A surviving worker can take over construction without using a bed.
// The old slot is still empty and has to be paid for and trained as usual.
function coverConstruction(t: Town, s: State) {
  const w = s.war
  if (!t.hands[t.builderIndex]!.down || !w.aggressive || w.difficulty < 2 || w.hireReady || rivalSpace(s) > 0)
    return

  const site = t.sites.at(-1)
  const work = site && !complete(site) ? nearest({ x: site.x, z: site.z + 2 }) : undefined
  const kindAt = (index: number) => harvesters[roundFor(t, index)]!.kind
  const working = (kind: Resource) => t.hands.filter((h, i) => !h.down && kindAt(i) === kind).length
  // Prefer the same gathering round as the empty slot. In particular keep
  // the last food and timber routes open when the court needs them to rebuild.
  const protectedHand = (kind: Resource) =>
    working(kind) === 1 &&
    ((kind === 'grain' && t.stock.grain < economy.recruit) ||
      (kind === 'timber' && t.stock.timber < plans.barracks.cost.timber))
  const candidates = t.hands
    .map((hand, i) => ({ hand, i, kind: kindAt(i) }))
    .filter(
      ({ hand, kind }) =>
        !hand.down && !hand.cargo && (hand.shelterUntil ?? 0) <= s.tick && !protectedHand(kind),
    )
  const rank = (kind: Resource) =>
    kind === kindAt(t.builderIndex) ? 0 : kind === 'ore' ? 1 : kind === 'timber' ? 2 : 3
  candidates.sort((a, b) => rank(a.kind) - rank(b.kind) || a.i - b.i)
  for (const { hand, i } of candidates) {
    const path = work ? route(hand.position, work, s.sites) : []
    if (work && sq(path.at(-1) ?? hand.position, work) > 1) continue
    t.builderIndex = i
    hand.wait = 0
    hand.path = path
    hand.node = undefined
    hand.drop = undefined
    return true
  }
}

export function grow(t: Town, s: State) {
  expireEquipment(t, s.tick)
  if (!(s.tick % cfg.tick)) {
    for (const n of s.nodes) {
      if (t.discovered.includes(cell(n))) continue
      if (
        sq(n, b.keep) <= b.visibility ** 2 ||
        t.hands.some((h) => !h.down && sq(n, h.position) <= region.workerSight ** 2) ||
        t.sites.some((v) => sq(n, v) <= region.workerSight ** 2) ||
        s.war.guards.some(
          (g) => g.hp && sq(g.position, n) <= (g.kind === 'scout' ? b.scoutSight : b.sight) ** 2,
        )
      )
        t.discovered.push(cell(n))
    }
  }
  if (t.replantAt && s.tick >= t.replantAt) {
    t.farmGrain = crops.yield
    t.replantAt = 0
  }
  if (!t.farmGrain && !t.replantAt && t.sites.some((v) => v.kind === 'farm' && complete(v))) {
    // The AI uses a single farm plot. Automation and each new crop are separate purchases.
    const active = s.war.aggressive && s.war.difficulty >= 2
    if (!t.automatic && (!active || t.stock.grain >= crops.automation + warlord.development.stock.grain))
      t.automatic = unlockCrops(t.stock)
    // A court that cannot afford automation can place the same one-off
    // replant order as the player. The farm price and wait are identical.
    if (t.automatic || (active && !(s.tick % cfg.tick))) t.replantAt = purchaseCrop(t.stock, s.tick) ?? 0
  }
  bringGoods(t, s)
  const rule = house(s.realm.setup.rival)
  const { opening, expansion, peacefulExpansion } = rule.ai
  const recovering = !(s.tick % cfg.tick) && (recoverFood(t, s) || balanceMarket(s))
  // Buy one market lot at a time, keeping enough Gold for a mounted recruit.
  if (
    s.war.aggressive &&
    !(s.tick % cfg.tick) &&
    !recovering &&
    (s.war.difficulty < 2 || t.built < opening.length || s.contest) &&
    t.gold >= economy.market.gold + campaignRules.specialCost.gold
  ) {
    const next = opening[t.built] ?? expansion[t.built - opening.length]
    const demand =
      next && (requires[next.kind] ?? 0) <= t.era
        ? plans[next.kind].cost
        : !t.ceremony
          ? rites[t.era]?.cost
          : undefined
    if (demand && t.stock.ore < demand.ore) buyGoods(t.stock, t, 'ore')
  }
  if (!(s.tick % cfg.tick)) {
    const post = s.forts.findIndex((f, i) => f.rival && !t.shrines.includes(i))
    if (post >= 0 && t.stone >= dynasty.fortCost) {
      t.shrines.push(post)
      change(t, 'stone', -dynasty.fortCost, 'shrine')
    }
    const income = flow(s, true)
    change(
      t,
      'aether',
      Math.min(dynasty.limit, Math.round((t.aether + income) * 1000) / 1000) - t.aether,
      'income',
    )
  }
  completeResearch(t, s.tick)
  if (t.ceremony && !--t.ceremony) {
    t.era++
    const patron = [0, 2].find((i) => !t.patrons.includes(i))
    if (patron !== undefined && t.patrons.length < t.era) t.patrons.push(patron)
  }
  if (t.built >= opening.length && !(s.tick % cfg.tick)) {
    if (!recovering && !s.war.occupation && !s.contest) supplyBanner(t, s)
    researchRival(s)
  }
  // A destroyed plot must stay empty through the attackers' next objective check.
  const threatened = s.tick < (t.rebuildAfter ?? 0)
  if (s.war.occupation) return
  // Pause repairs only for a local raid. An outpost can fall while a
  // library continues to study and a builder works in the capital.
  if (t.capitalRaid) {
    const attackers = s.war.army.some(
      (u) => u.hp && !u.hidden && u.kind !== 'scout' && sq(u.position, b.keep) <= b.visibility ** 2,
    )
    t.quiet = attackers ? 0 : (t.quiet ?? 0) + 1
    if (t.quiet < campaignRules.frontier.capitalQuiet * cfg.tick) return
  }
  const reassigned = !threatened && coverConstruction(t, s)
  const builder = t.hands[t.builderIndex]!
  if (builder.down || t.founding) return
  const site = t.sites.at(-1)
  if (site && !complete(site)) {
    // A worker who has just changed jobs already moved or worked this tick.
    if (reassigned) return
    if (builder.path.length) walk(builder.position, builder.path, economy.speed / cfg.tick)
    else if (sq(builder.position, site) > 2 * meadow.clearance ** 2) {
      if (!(s.tick % cfg.tick)) builder.path = approachSite(s, t, builder.position, site)?.path ?? []
    } else {
      site.progress += buildRate(s, site, builder.position, true)
      if (complete(site)) {
        if (plantedCourt(house(s.realm.setup.rival).id)) site.rooted = s.tick
        if (site.kind === 'farm' && !t.farmGrain) t.farmGrain = crops.yield
      }
    }
    return
  }
  if (threatened) return
  // An independent army can destroy a paid plot without adding to the
  // player's score. An older court may have the same facility on a port lot.
  if (t.capitalRaid || (s.war.difficulty >= 2 && t.rebuildAfter)) {
    const paid = [...opening, ...expansion].slice(0, t.built)
    const index = paid.findIndex(
      (plan, i) =>
        !t.sites.some(
          (v) =>
            v.id === i + 1 ||
            (v.x === plan.x && v.z === plan.z) ||
            (v.id > campaignRules.portId && v.id < policy.plotId && v.kind === plan.kind),
        ),
    )
    if (index < 0) t.capitalRaid = false
    else if (t.repairing === undefined && s.war.aggressive && t.built <= opening.length + expansion.length) {
      const lost = paid[index]!
      if (buy(t, plans[lost.kind].cost, 'build:' + lost.kind)) {
        found(t, { ...lost, id: index + 1, progress: 0 })
        builder.path = route(builder.position, nearest({ x: lost.x, z: lost.z + 2 }), s.sites)
        return
      }
    }
  }
  // Keep the opening index separate so rebuilding homes never skips a production building.
  if (t.repairing === undefined && s.war.aggressive && t.built >= opening.length && s.tick % cfg.tick === 0) {
    const plot = warlord.estates.find(
      (p) => ![...t.sites, ...s.sites, ...s.nodes].some((v) => overlaps(v, p, 4)),
    )
    if (plot && rivalSpace(s) <= warlord.keep && buy(t, plans.house.cost, 'build:house')) {
      found(t, { ...plot, kind: 'house', id: 50 + warlord.estates.indexOf(plot), progress: 0 })
      builder.path = route(builder.position, nearest({ x: plot.x, z: plot.z + 2 }), s.sites)
      return
    }
  }
  if (mend(t, s)) return
  const plan =
    opening[t.built] ??
    (peacefulExpansion || s.war.aggressive ? expansion[t.built - opening.length] : undefined)
  if (!plan && s.war.aggressive) {
    investAtSea(t, s)
    if (t.sites.at(-1)?.kind !== 'harbour' || complete(t.sites.at(-1)!)) investOnLand(t, s)
  }
  if (!plan || t.era < (requires[plan.kind] ?? 0) || !buy(t, plans[plan.kind].cost, 'build:' + plan.kind))
    return
  t.built++
  found(t, { ...plan, id: t.built, progress: 0 })
  const goal = { x: plan.x, z: plan.z + 2 }
  const side = builder.position.x < b.keep.x ? b.lane.west : b.lane.east
  const next = plan.x < b.keep.x ? b.lane.west : b.lane.east
  const lane = { x: side, z: b.lane.z }
  const start =
    builder.position.z > b.lane.z
      ? [{ x: side, z: builder.position.z }, lane]
      : [{ x: builder.position.x, z: b.lane.z }]
  const end =
    goal.z < b.keep.z || goal.z > b.lane.z
      ? [{ x: next, z: goal.z }, goal]
      : [{ x: goal.x, z: b.lane.z }, goal]
  builder.path = [...start, { x: next, z: b.lane.z }, ...end]
}
