import { freight } from './accounts'
import { campaignRules } from '../data/saga'
import { battle, melee, ranks } from '../data/battle'
import { settings, type Point } from '../data/harbour'
import { economy } from '../data/settlement'
import type { Fighter } from './battle'
import type { State } from './harbour'
import { engine, handsAt, pointOf, side, sitesAt, standing, type Court, type Side } from './operations'
import { landing, route, walk } from './paths'
import { travelSpeed } from './march'
import { cell, sq } from './terrain'
import { traceWall, type MatchTrace } from './trace'

// Damage to the main rival uses the same keys as a player attack. Frontier towns
// have one exposed building and independent workers, keyed by their stable town index.
export const buildingKey = (town: number) => -8000 - town
export const handKey = (town: Court, index: number) =>
  town === 'main' ? -6000 - index : -9000 - town * economy.arrivals.length - index
export const isHand = (key?: number): key is number =>
  key !== undefined && ((key <= -6000 && key > -7000) || key <= -9000)

// Troops have globally unique positive IDs. The main rival queen has her
// own fixed ID. Zero, buildings, workers and decoys use separate keys.
export const isFighterFocus = (id?: number): id is number =>
  id !== undefined && (id > 0 || id === battle.queenId)

function inView(s: State, opponent?: Fighter) {
  return opponent && opponent.hp > 0 && !opponent.hidden && s.chart[cell(opponent.position)] === 255
}

export function visibleOpponents(s: State) {
  const opposing = [s.war.hilda, ...s.war.guards]
  for (const town of s.realm.towns)
    if (!town.ally && town.hp > 0) opposing.push(...town.army)
  return opposing.filter((u) => inView(s, u))
}

export function visibleOpponent(s: State, key?: number) {
  if (!isFighterFocus(key)) return
  // Look up just the ordered unit. A whole formation can share one target.
  let opponent = key === battle.queenId ? s.war.hilda : s.war.guards.find((u) => u.id === key)
  if (!opponent)
    for (const town of s.realm.towns) {
      if (town.ally || town.hp <= 0) continue
      opponent = town.army.find((u) => u.id === key)
      if (opponent) break
    }
  if (inView(s, opponent)) return opponent
}

type Villager = { id: number; position: Point; owner: Side }
// Keep the same stable damage keys for orders, raids, walls and garrison arrows.
// A conquered settlement and a worker awaiting a replacement have no live target.
export function exposed(s: State, source: Side) {
  const targets: Villager[] = []
  if (source !== 'player' && s.war.homeHP)
    for (const v of s.workers)
      if (!v.captive && !v.aboard && v.job.type !== 'home')
        targets.push({
          id: -5000 - v.id,
          position: v.position,
          owner: 'player',
        })
  function add(court: Court) {
    const owner = side(s, court)
    if (owner === source || !standing(s, court)) return
    for (const [i, h] of handsAt(s, court).entries())
      if (!h.down) targets.push({ id: handKey(court, i), position: h.position, owner })
  }
  if (!s.captured) add('main')
  for (const i of s.realm.towns.keys()) add(i)
  return targets
}

export function visibleHand(s: State, key?: number) {
  if (!isHand(key)) return
  const offset = -9000 - key
  const town = offset < 0 ? 'main' : Math.floor(offset / economy.arrivals.length)
  if (!standing(s, town) || (town === 'main' && s.captured) || side(s, town) === 'player') return
  const index = town === 'main' ? -6000 - key : offset % economy.arrivals.length
  const worker = handsAt(s, town)[index]
  if (worker && !worker.down && s.chart[cell(worker.position)] === 255) return worker
}

export function resolveHands(s: State, damage: Map<number, number>, uncredited: Set<number>) {
  for (const [id, town] of s.realm.towns.entries())
    for (const [index, hand] of town.hands.entries()) {
      const key = handKey(id, index)
      const loss = damage.get(key)
      if (!loss || hand.down || !town.hp) continue
      hand.hp = (hand.hp ?? melee.villagerHP) - loss
      if (hand.hp > 0) continue
      hand.hp = undefined
      hand.down = s.tick + economy.training * settings.tick
      hand.position = { x: town.x, z: town.z }
      hand.path = []
      freight(town.outpost ? s.war.town.stock : town.stock, hand.kind, -hand.load, 'loss')
      hand.load = hand.wait = 0
      if (!town.ally && !uncredited.has(key)) {
        s.war.defeated++
        s.war.events.push('hand')
      }
    }
}

export function fightCourt(
  s: State,
  u: Fighter,
  court: Court,
  friendly: boolean,
  damage: Map<number, number>,
  trace?: MatchTrace,
) {
  const goal = u.operation!.objective
  u.target = undefined
  u.moving = false
  if (u.cool) u.cool--
  if (
    !u.hp ||
    !standing(s, court) ||
    (!friendly && s.court.active.frost > s.tick) ||
    ((u.slow ?? 0) > s.tick && s.tick % 2)
  )
    return
  const rank = ranks[u.kind]
  if (court === 'main') {
    const wall = s.realm.works.find((a) => a.rival && sq(a, u.position) <= (rank.range + 1) ** 2)
    if (wall) {
      if (!u.cool) {
        if (trace) traceWall(trace, wall, u, rank.damage)
        wall.hp -= rank.damage
        u.cool = rank.cooldown
        u.attack = s.tick
        u.aim = { x: wall.x, z: wall.z }
        if (wall.hp <= 0) s.realm.works = s.realm.works.filter((v) => v !== wall)
      }
      return
    }
  }
  const move = () => {
    walk(u.position, u.path, travelSpeed(s, u, friendly) / settings.tick)
    u.moving = true
  }
  function attack(p: Point, key: number, building = false) {
    u.target = { x: p.x, z: p.z }
    if (sq(u.position, p) > (rank.range + Number(building)) ** 2) {
      const tolerance = goal.kind === 'skirmish' ? rank.range : battle.sight
      if (!u.path.length || sq(u.path.at(-1)!, p) > tolerance ** 2)
        u.path = route(u.position, landing(p, s.sites).target, s.sites)
      move()
      return
    }
    if (u.cool) return
    u.aim = { ...u.target }
    u.attack = s.tick
    u.cool = rank.cooldown
    damage.set(key, (damage.get(key) ?? 0) + rank.damage)
    if (building) trace?.hit(court === 'main' ? key : 'frontier' + court, u, rank.damage)
  }
  const defenders = court === 'main' ? [...s.war.guards, s.war.hilda] : s.realm.towns[court]!.army
  const reach = goal.kind === 'skirmish' ? Math.max(battle.sight, rank.range) : rank.range
  const foe = defenders
    .filter((v) => v.hp && !v.hidden && sq(v.position, u.position) <= reach ** 2)
    .sort((a, b) => sq(a.position, u.position) - sq(b.position, u.position) || a.id - b.id)[0]
  const sites = goal.kind === 'siege' || goal.kind === 'invasion' ? sitesAt(s, court) : []
  const site =
    goal.kind === 'siege'
      ? sites.find((v) => v.id === goal.site)
      : sites.sort((a, b) => sq(a, u.position) - sq(b, u.position))[0]
  if (foe && !(site && engine(u) && sq(u.position, site) <= (rank.range + 1) ** 2))
    return attack(foe.position, foe.id)
  if (goal.kind === 'raid') {
    const workers = handsAt(s, court)
    let target = -1,
      d = melee.hunt ** 2
    for (const [i, h] of workers.entries()) {
      const gap = sq(h.position, u.position)
      if (!h.down && gap <= d) {
        target = i
        d = gap
      }
    }
    if (target >= 0) return attack(workers[target]!.position, handKey(court, target))
  }
  if (site && sq(site, u.position) <= battle.sight ** 2)
    return attack(site, court === 'main' ? -1000 - site.id : buildingKey(court), true)
  if (u.path.length) return move()
  if (goal.kind !== 'invasion') return
  const hall = pointOf(s, court)
  // After breaching the perimeter, walk to the door to start continuous occupation.
  const destination = site ?? hall
  if (sq(u.position, destination) > (site ? rank.range + 1 : campaignRules.frontier.arrival / 2) ** 2)
    u.path = route(u.position, landing(destination, s.sites).target, s.sites)
}
