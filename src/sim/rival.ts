import { closest, harvest } from './resources'
import type { State } from './harbour'
import {
  campaign,
  rites,
  hallUpgrades,
  upgrades,
  industry,
  tech,
  research,
  rules,
  requires,
  type Study,
} from '../data/expansion'
import { sq, nearest } from './terrain'
import { route } from './paths'
import { dynasty } from '../data/dynasty'
import { active } from './dynasty'
import { district, towers, warlord } from '../data/battle'
import { battle as b, harvesters, plots } from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import { plans, economy, resources, type Resource, type Stock } from '../data/settlement'
import { complete, shortage, type Site } from './settlement'
import { walk } from './paths'

type Hand = {
  position: Point
  path: Point[]
  wait: number
  amount?: number
  node?: number
  cargo?: Resource
  hp?: number
  down?: number
}
export function rivalTown() {
  return {
    era: 0,
    aether: dynasty.start as number,
    gold: warlord.horizon.gold as number,
    level: 1,
    surveyed: [] as number[],
    project: undefined as { left: number; study?: Study; site?: number; hall?: boolean } | undefined,
    studied: [] as Study[],
    ceremony: 0,
    built: 0,
    quiet: 0,
    perimeter: [...district, ...towers].map((p, i): Site => ({
      x: p.x,
      z: p.z,
      id: 100 + i,
      progress: 9999,
      kind: i >= district.length ? 'tower' : 'house',
    })),
    stock: { ...economy.stock } as Stock,
    sites: [] as Site[],
    hands: harvesters.map(({ from, to, kind }): Hand => ({
      position: { ...from },
      path: kind === 'timber' ? [{ x: b.lane.grove, z: b.lane.z }, to] : [to],
      wait: 0,
    })),
    builder: { position: { ...b.builderStart } as Point, path: [] as Point[] },
    training: 0,
    rest: 0,
    hall: b.hallHP as number,
  }
}
export type Town = ReturnType<typeof rivalTown>
export function targets(t: Town) {
  return [...t.perimeter, ...t.sites]
}
function bringGoods(t: Town, s: State) {
  for (const [i, w] of t.hands.entries()) {
    // A fallen harvester is replaced from the hall after a delay.
    if (w.down) {
      if (w.down > s.tick) continue
      w.down = undefined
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
      t.stock[kind] += w.amount!
      w.cargo = undefined
    }
    const source = node.amount ? node : closest(s, from, kind, true)
    if (!source) continue
    w.node = s.nodes.indexOf(source)
    const goal = source === home ? nearest(to) : nearest({ x: source.x + 2, z: source.z })
    if (sq(goal, w.position) > 0.1) {
      w.path = route(w.position, goal, s.sites)
      continue
    }
    if (++w.wait >= (economy.gather + economy.gatherDelay[t.era]!) * cfg.tick) {
      w.wait = 0
      const facility = t.sites.find(
        (v) => industry[v.kind] === kind && complete(v) && sq(v, source) < campaign.radius ** 2,
      )
      const amount =
        economy.load[kind] * (facility ? economy.harvest : 1) +
        ((facility?.level ?? 1) - 1) * economy.upgradeLoad[kind] +
        (s.forts[2]!.rival ? campaign.harvest : 0) +
        (t.studied.includes('worker') ? rules.workerBonus : 0)
      w.amount = harvest(source, amount, s.tick)
      w.cargo = kind
      w.path = route(w.position, nearest(from), s.sites)
    }
  }
}
function buy(t: Town, cost: Stock) {
  if (resources.some((k) => cost[k] > t.stock[k])) return false
  for (const k of resources) t.stock[k] -= cost[k]
  return true
}
export function grow(t: Town, s: State) {
  bringGoods(t, s)
  const egypt = s.realm.setup.rival === 1
  const { monument, school } = warlord.horizon
  const opening = egypt
    ? [
        ...plots.slice(0, 2),
        { kind: 'obelisk' as const, x: b.keep.x + monument.dx, z: monument.z },
        ...plots.slice(2),
      ]
    : plots
  if (egypt && s.tick % cfg.tick === 0 && t.sites.some(active))
    t.aether = Math.min(dynasty.limit, t.aether + dynasty.monument)
  if (t.project && !--t.project.left) {
    const job = t.project
    if (job.study) t.studied.push(job.study)
    else if (job.hall) t.level++
    else {
      const site = t.sites.find((v) => v.id === job.site)
      if (site) site.level = (site.level ?? 1) + 1
    }
    t.project = undefined
  }
  if (t.ceremony && !--t.ceremony) t.era++
  if (s.war.occupation) return
  if (s.war.razed) {
    if (!s.war.aggressive || s.war.army.some((u) => sq(u.position, b.keep) < 625)) {
      t.quiet = 0
      return
    }
    t.quiet = (t.quiet ?? 0) + 1
    if (t.quiet < 60 * cfg.tick) return
    const lost = opening.slice(0, t.built).find((p) => !t.sites.some((v) => v.x === p.x && v.z === p.z))
    if (lost && t.sites.every(complete) && buy(t, plans[lost.kind].cost)) {
      t.sites.push({ ...lost, id: opening.indexOf(lost) + 1, progress: 0 })
      t.builder.path = route(t.builder.position, nearest({ x: lost.x, z: lost.z + 2 }), s.sites)
    }
  }
  if (t.built >= opening.length && s.tick % cfg.tick === 0) {
    const rite = rites[t.era],
      price = hallUpgrades[t.level - 1]
    const studies: Study[] = s.war.aggressive ? ['worker', 'guard', 'seer', 'archer', 'queen'] : ['worker']
    const left = research.seconds * cfg.tick
    const study = studies.find((kind) => !t.studied.includes(kind))
    if (!t.project && t.level <= t.era && price && buy(t, price))
      t.project = { left: rites[t.level - 1]!.seconds * cfg.tick, hall: true }
    else if (
      rite &&
      !t.ceremony &&
      rite.needs.every((k) => t.sites.some((v) => v.kind === k && complete(v))) &&
      buy(t, rite.cost)
    )
      t.ceremony = rite.seconds * cfg.tick
    else if (!t.project && t.era && study && buy(t, tech)) t.project = { left, study }
    else if (!t.project && s.war.aggressive) {
      const site = t.sites.find((v) => complete(v) && (v.level ?? 1) <= Math.min(t.era, 2))
      if (site && buy(t, upgrades[(site.level ?? 1) - 1]!)) t.project = { left, site: site.id }
    }
  }
  const builder = t.builder
  const site = t.sites.at(-1)
  if (site && !complete(site)) {
    if (builder.path.length) walk(builder.position, builder.path, economy.speed / cfg.tick)
    else site.progress++
    return
  }
  // Keep the opening index separate so rebuilding homes never skips a production building.
  if (s.war.aggressive && t.built >= opening.length && s.tick % cfg.tick === 0) {
    const houses = t.sites.filter((v) => v.kind === 'house').length
    const plot = warlord.estates.find((p) => !t.sites.some((v) => sq(v, p) < 1))
    if (plot && houses * economy.beds <= t.hands.length + s.war.guards.length && buy(t, plans.house.cost)) {
      t.sites.push({ ...plot, kind: 'house', id: 50 + warlord.estates.indexOf(plot), progress: 0 })
      builder.path = route(builder.position, nearest({ x: plot.x, z: plot.z + 2 }), s.sites)
      return
    }
  }
  const expansion: typeof plots = [
    { kind: 'mine', x: b.keep.x + 18, z: -42 },

    { kind: 'range', x: b.keep.x + 6, z: -56 },
    { kind: 'tower', x: b.keep.x + 0, z: -56 },
  ]
  if (egypt) expansion.unshift({ kind: 'sanctum', x: b.keep.x + school.dx, z: school.z })
  if (egypt) expansion.pop()
  const plan =
    opening[t.built] ?? (egypt || s.war.aggressive ? expansion[t.built - opening.length] : undefined)
  if (!plan || t.era < (requires[plan.kind] ?? 0) || shortage(t.stock, plan.kind)) return
  for (const k of resources) t.stock[k] -= plans[plan.kind].cost[k]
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
