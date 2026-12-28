import { plantedCourt } from '../data/gardens'
import { expireEquipment, finishEquipment, type Expiry } from './equipment'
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
  armourCosts,
  elite,
  forgeTracks,
  rites,
  hallUpgrades,
  upgrades,
  tech,
  research,
  rules,
  requires,
  type Study,
} from '../data/expansion'
import { seek, cell, sq, nearest } from './terrain'
import { route } from './paths'
import { dynasty, house } from '../data/dynasty'
import { flow } from './dynasty'
import { warlord } from '../data/battle'
import { battle as b, harvesters } from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import { crops, plans, meadow, economy, resources, type Resource, type Stock } from '../data/settlement'
import {
  gatherTicks,
  courtLoad,
  buildRate,
  complete,
  courtBeds,
  populationLimit,
  weight,
  shortage,
  type Site,
} from './settlement'
import { walk } from './paths'

type Hand = {
  position: Point
  path: Point[]
  wait: number
  amount?: number
  node?: number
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
    founding: undefined as { spot: Point; funding?: Stock; due: number } | undefined,
    farmGrain: crops.yield as number,
    replantAt: 0,
    automatic: false,
    ships: [] as Ship[],
    fishDelivered: 0,
    scoutReady: 0,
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
    project: undefined as
      | {
          left: number
          study?: Study
          site?: number
          hall?: boolean
          branch?: number
          producer?: number
          track?: (typeof forgeTracks)[number]
        }
      | undefined,
    studied: [] as Study[],
    ceremony: 0,
    built: 0,
    quiet: 0,
    capitalRaid: undefined as boolean | undefined,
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
    Number(!!t.scoutReady) -
    Number(!!w.hireReady)
  )
}
export function grainHand(t: Town, index: number) {
  return index !== t.builderIndex && harvesters[index % harvesters.length]!.kind === 'grain'
}
// Keep the next hire affordable before buying nonessential imports. Sell only real lots.
export function recoverFood(t: Town, s: State) {
  if (!s.war.aggressive || s.war.difficulty !== 3 || s.war.hireReady || !t.hands.some((h) => h.down))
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
    // Extra harvesters hired later share the three original rounds.
    const round = i % harvesters.length
    const { from, kind, to } = harvesters[round]!
    const home = s.nodes[3 + round]!
    const node = s.nodes[w.node ?? 3 + round]!
    if (w.cargo) {
      if (sq(w.position, nearest(from)) > 1) {
        w.path = route(w.position, nearest(from), s.sites)
        continue
      }
      const store = t.sites.find(
        (v) => v.kind === 'store' && complete(v) && sq(v, w.position) <= 2 * meadow.clearance ** 2,
      )
      deposit(t.stock, t, kind, w.amount!, ((store?.level ?? 1) - 1) * rules.storeBonus)
      w.cargo = undefined
    }
    const farm =
      kind === 'grain' && !home.amount ? t.sites.find((v) => v.kind === 'farm' && complete(v)) : undefined
    if (farm && !t.farmGrain && !t.replantAt) {
      // The AI uses a single farm plot. Automation and each new crop are separate purchases.
      if (!t.automatic) t.automatic = unlockCrops(t.stock)
      if (t.automatic) t.replantAt = purchaseCrop(t.stock, s.tick) ?? 0
    }
    const source =
      farm && t.farmGrain ? farm : node.amount ? node : closest(s, from, kind, true, Infinity, t.discovered)
    if (!source) continue
    w.node = 'amount' in source ? s.nodes.indexOf(source) : undefined
    const goal = source === home ? nearest(to) : nearest({ x: source.x + 2, z: source.z })
    if (sq(goal, w.position) > 0.1) {
      w.path = route(w.position, goal, s.sites)
      continue
    }
    if (++w.wait >= gatherTicks(t.era)) {
      w.wait = 0
      const amount = courtLoad(s, kind, source, w.position, true)
      if ('amount' in source) w.amount = harvest(source, amount, s.tick)
      else {
        w.amount = Math.min(t.farmGrain, amount)
        t.farmGrain -= w.amount
      }
      freight(t.stock, kind, w.amount, 'harvest')
      w.cargo = kind
      w.path = route(w.position, nearest(from), s.sites)
    }
  }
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
    t.sites.push({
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
function investOnLand(t: Town, s: State) {
  if (!t.era || s.tick % (cfg.tick * campaignRules.portReview)) return
  const types = warlord.industry.slice(0, warlord.industryLimit[s.war.difficulty])
  if (s.war.difficulty >= warlord.aviationDifficulty) {
    types.splice(types.indexOf('workshop') + 1, 0, 'hangar')
  }
  const kind = types.find((k) => !t.sites.some((v) => v.kind === k) && t.era >= (requires[k] ?? 1) && !shortage(t.stock, k))
  if (!kind) return
  const occupied = [...s.nodes, ...s.sites, ...targets(t), ...s.realm.works, ...warlord.estates, b.gate]
  const p = seek(b.keep, (i) => {
    const point = centre(i)
    return (
      sq(point, b.keep) >= warlord.industryStart ** 2 &&
      sq(point, b.keep) <= warlord.industryRadius ** 2 &&
      !water(point) &&
      !occupied.some((v) => sq(v, point) < 25)
    )
  })
  if (!p) return
  const goal = nearest({ x: p.x, z: p.z + 2 })
  const path = route(t.hands[t.builderIndex]!.position, goal, s.sites)
  if (!path.length || sq(path.at(-1)!, goal) > 1 || !buy(t, plans[kind].cost, 'build:' + kind)) return
  t.sites.push({ ...p, id: campaignRules.portId + 1 + warlord.industry.indexOf(kind), kind, progress: 0 })
  t.hands[t.builderIndex]!.path = path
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
  const kindAt = (index: number) => harvesters[index % harvesters.length]!.kind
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
  bringGoods(t, s)
  const rule = house(s.realm.setup.rival)
  const { opening, expansion, peacefulExpansion } = rule.ai
  const recovering = !(s.tick % cfg.tick) && recoverFood(t, s)
  // Buy one market lot at a time, keeping enough Gold for a mounted recruit.
  if (
    s.war.aggressive &&
    !(s.tick % cfg.tick) &&
    !recovering &&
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
  if (t.project && !--t.project.left) {
    const job = t.project
    if (job.producer !== undefined && !t.sites.some((v) => v.id === job.producer && complete(v))) {
      /* Lost production. */
    } else if (job.branch !== undefined) t.tech.push(job.branch)
    else if (job.track) finishEquipment(t, job.track, s.tick)
    else if (job.study) t.studied.push(job.study)
    else if (job.hall) t.level++
    else {
      const site = t.sites.find((v) => v.id === job.site)
      if (site) site.level = (site.level ?? 1) + 1
    }
    t.project = undefined
  }
  if (t.ceremony && !--t.ceremony) {
    t.era++
    const patron = [0, 2].find((i) => !t.patrons.includes(i))
    if (patron !== undefined && t.patrons.length < t.era) t.patrons.push(patron)
  }
  // A destroyed plot must stay empty through the attackers' next objective check.
  const threatened = s.tick < (t.rebuildAfter ?? 0)
  if (s.war.occupation) return
  // The demolition score also includes outposts and independent courts.
  // Their losses must not put an intact capital under siege.
  if (s.war.difficulty >= 2 ? t.capitalRaid : s.war.razed) {
    if (!s.war.aggressive || s.war.army.some((u) => !u.hidden && sq(u.position, b.keep) < 625)) {
      t.quiet = 0
      return
    }
    t.quiet = (t.quiet ?? 0) + 1
    if (t.quiet < campaignRules.frontier.capitalQuiet * cfg.tick) return
  }
  const reassigned = !threatened && coverConstruction(t, s)
  // The player's demolition score excludes other courts' sieges. Use
  // the existing siege timer as evidence too, and only restore paid plots.
  // Losing a later range must not lock a court out of its last age.
  const recover =
    s.war.aggressive && s.war.difficulty >= 2 && t.built > 0 && t.built <= opening.length + expansion.length
  if (
    (s.war.razed || (recover && t.rebuildAfter > 0)) &&
    !t.founding &&
    !t.hands[t.builderIndex]!.down &&
    !threatened &&
    t.sites.every(complete)
  ) {
    const paid = recover ? t.built : Math.min(t.built, opening.length)
    let missing = false
    for (let i = 0; i < paid; i++) {
      const lost = opening[i] ?? expansion[i - opening.length]!
      // An older game may already have paid for the same facility on a
      // different industrial plot. Leave both its job and its site alone.
      if (
        t.sites.some(
          (v) =>
            v.id === i + 1 ||
            (v.x === lost.x && v.z === lost.z) ||
            (v.id > campaignRules.portId && v.kind === lost.kind),
        )
      )
        continue
      missing = true
      if (buy(t, plans[lost.kind].cost, 'build:' + lost.kind)) {
        t.sites.push({ ...lost, id: i + 1, progress: 0 })
        const builder = t.hands[t.builderIndex]!
        builder.path = route(builder.position, nearest({ x: lost.x, z: lost.z + 2 }), s.sites)
      }
      break
    }
    // A returning party can still interrupt the repair. Once the planned
    // buildings are back, a passer-by cannot stall every later project.
    if (!missing && t.capitalRaid) t.capitalRaid = false
  }
  if (t.built >= opening.length && s.tick % cfg.tick === 0) {
    if (!recovering) supplyBanner(t, s)
    const rite = rites[t.era],
      price = hallUpgrades[t.level - 1]
    const studies: Study[] = s.war.aggressive ? ['worker', 'guard', 'seer', 'archer', 'queen'] : ['worker']
    const left = research.seconds * cfg.tick
    const library = t.sites.find((v) => v.kind === 'library' && complete(v))
    const forge = t.sites.find((v) => v.kind === 'forge' && complete(v))
    const track =
      forge &&
      forgeTracks.filter((k) => {
        const cost = armourCosts[t[k]]
        if (!cost || Math.min(t[k] + 1, elite.forge) > Math.min(forge.level ?? 1, t.era)) return false
        if (!cost.gold) return true
        return s.war.aggressive && s.war.difficulty >= 2 && t.gold >= cost.gold &&
          resources.every(r => t.stock[r] - cost[r] >= b.reserveStock[r])
      }).sort((a, b) => t[a] - t[b])[0]
    const study =
      library &&
      studies.find(
        (kind) =>
          !t.studied.includes(kind) &&
          (kind === 'worker' || kind === 'queen' || kind === 'boat' || (requires[kind] ?? 1) <= t.era),
      )
    if (!t.project && library && !t.tech.length && t.era)
      t.project = { left, branch: s.realm.setup.rival === 1 ? 1 : 0, producer: library.id }
    else if (
      !t.project &&
      !s.war.hireReady &&
      !t.scoutReady &&
      t.level <= t.era &&
      price &&
      buy(t, price, 'hall')
    )
      t.project = { left: rites[t.level - 1]!.seconds * cfg.tick, hall: true }
    else if (
      rite &&
      !t.ceremony &&
      rite.needs.every((k) => t.sites.some((v) => v.kind === k && complete(v))) &&
      buy(t, rite.cost, 'advance')
    )
      t.ceremony = rite.seconds * cfg.tick
    else if (!t.project && track && buy(t, armourCosts[t[track]]!, 'forge:' + track)) {
      change(t, 'gold', -(armourCosts[t[track]]!.gold ?? 0), 'forge:' + track)
      t.project = { left, track, producer: forge!.id }
    } else if (!t.project && t.era && study && buy(t, tech, 'research'))
      t.project = { left: (rule.studySeconds ?? research.seconds) * cfg.tick, study, producer: library!.id }
    else if (!t.project && s.war.aggressive) {
      const site = t.sites.find(
        (v) =>
          complete(v) && v.id !== t.trainingSite && !v.fleet?.build && (v.level ?? 1) <= Math.min(t.era, 2),
      )
      if (site && buy(t, upgrades[(site.level ?? 1) - 1]!, 'upgrade')) t.project = { left, site: site.id }
    }
  }
  const builder = t.hands[t.builderIndex]!
  if (builder.down || t.founding) return
  const site = t.sites.at(-1)
  if (site && !complete(site)) {
    // The new builder has already spent this tick gathering or walking.
    if (reassigned) return
    if (builder.path.length) walk(builder.position, builder.path, economy.speed / cfg.tick)
    else {
      site.progress += buildRate(s, site, builder.position, true)
      if (complete(site)) {
        if (plantedCourt(house(s.realm.setup.rival).id)) site.rooted = s.tick
        if (site.kind === 'farm' && !t.farmGrain) t.farmGrain = crops.yield
      }
    }
    return
  }
  if (threatened) return
  // Keep the opening index separate so rebuilding homes never skips a production building.
  if (s.war.aggressive && t.built >= opening.length && s.tick % cfg.tick === 0) {
    const plot = warlord.estates.find((p) => !t.sites.some((v) => sq(v, p) < 1))
    if (plot && rivalSpace(s) <= warlord.keep && buy(t, plans.house.cost, 'build:house')) {
      t.sites.push({ ...plot, kind: 'house', id: 50 + warlord.estates.indexOf(plot), progress: 0 })
      builder.path = route(builder.position, nearest({ x: plot.x, z: plot.z + 2 }), s.sites)
      return
    }
  }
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
  t.sites.push({ ...plan, id: t.built, progress: 0 })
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
