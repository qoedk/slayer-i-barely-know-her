import { battle, melee, ranks } from '../data/battle'
import { settings, type Point } from '../data/harbour'
import { campaignRules } from '../data/saga'
import type { Fighter } from './battle'
import type { State } from './harbour'
import { engine, handsAt, pointOf, sitesAt, standing, type Court } from './operations'
import { landing, route, walk } from './paths'
import { marchSpeed } from './march'
import { sq } from './terrain'
import type { MatchTrace } from './trace'

// Damage to the main rival uses the same keys as a player attack. Frontier towns
// have one exposed building and independent workers, keyed by their stable town index.
export const buildingKey = (town: number) => -8000 - town
const handKey = (town: number, index: number) => -9000 - town * campaignRules.frontier.deposits.length - index
export function resolveHands(s: State, damage: Map<number, number>) {
  for (const [id, town] of s.realm.towns.entries())
    for (const [index, hand] of town.hands.entries()) {
      const loss = damage.get(handKey(id, index))
      if (!loss || hand.down) continue
      hand.hp = (hand.hp ?? melee.villagerHP) - loss
      if (hand.hp > 0) continue
      hand.hp = undefined
      hand.down = s.tick + melee.handReturn * settings.tick
      hand.position = { x: town.x, z: town.z }
      hand.path = []
      hand.load = hand.wait = 0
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
  const move = () => {
    walk(u.position, u.path, marchSpeed(s, u, friendly) / settings.tick)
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
    if (target >= 0)
      return attack(workers[target]!.position, court === 'main' ? -6000 - target : handKey(court, target))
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
