import { prizes, recruits, requires, rules } from '../data/expansion'
import type { State } from './harbour'
import { battle as b, ranks, defences, sentrySpots, inCourt, type Troop } from '../data/battle'
import { settings as cfg, type Point } from '../data/harbour'
import { resources, meadow, type Stock } from '../data/settlement'
import { homeTerritory, region } from '../data/realm'
import { complete, type Site } from './settlement'
import { clear, landing, route, walk } from './paths'
import { sq } from './terrain'
import { rivalTown, grow } from './rival'

type Rank = Troop | 'queen'
type Manoeuvre = { action: 'move' | 'return' | 'attack'; target: Point; focus?: number }
export type Fighter = {
  raid?: boolean
  pending: Manoeuvre[]
  id: number
  kind: Rank
  position: Point
  path: Point[]
  hp: number
  cool: number
  action: 'move' | 'return' | 'hold' | 'attack'
  home: Point
  focus?: number
  target?: Point
  struck: number
  attack: number
  aim: Point
  moving: boolean
}
export type MilitaryOrder =
  | { type: 'enlist'; site: number; kind: Troop }
  | { type: 'withdraw'; site: number }
  | { type: 'march'; append?: boolean; ids: number[]; target: Point }
  | { type: 'assault'; append?: boolean; ids: number[]; focus?: number }
  | { type: 'recall'; append?: boolean; ids: number[] }
  | { type: 'halt'; ids: number[] }
export type Barracks = { site: number; queue: Troop[]; time: number }
export type WarEvent =
  'raid' | 'defeat' | 'arrived' | 'contact' | 'fallen' | 'victory' | 'queenFalls' | 'queenBack' | 'routed'
function fighter(kind: Rank, id: number, p: Point): Fighter {
  return {
    id,
    kind,
    position: { ...p },
    home: { ...p },
    pending: [],
    path: [],
    hp: ranks[kind].hp,
    cool: 0,
    action: 'hold',
    struck: -cfg.tick,
    attack: -cfg.tick,
    aim: { ...p },
    moving: false,
  }
}
export function skirmish() {
  return {
    aggressive: false,
    raidTimer: 0,
    homeHP: rules.homeHP as number,
    town: rivalTown(),
    camp: [] as Barracks[],
    army: [] as Fighter[],
    guards: [] as Fighter[],
    hilda: fighter('queen', b.queenId, b.throne),
    yrsa: fighter('queen', b.yrsaId, cfg.spawn),
    next: 1,
    events: [] as WarEvent[],
    contact: false,
    defeatedAt: -1,
    lastHit: -cfg.tick,
    hildaReturn: 0,
    yrsaReturn: 0,
    losses: 0,
    defeated: 0,
    reinforcements: 0,
  }
}
export type War = ReturnType<typeof skirmish>
type World = State
const close = (a: Point, p: Point, r: number) => sq(a, p) <= r * r
const valid = (p: Point) => Number.isFinite(p.x) && Number.isFinite(p.z)
export const capacity = (s: World) =>
  Math.min(b.limit, s.sites.filter((v) => recruits[v.kind] && complete(v)).length * b.capacity)
export const reserved = (war: War) => war.army.length + war.camp.reduce((n, c) => n + c.queue.length, 0)
export function trainError(s: World, site: number, kind: Troop) {
  const camp = s.war.camp.find((c) => c.site === site)
  const siteData = s.sites.find((v) => v.id === site)
  if (!camp || !siteData || !recruits[siteData.kind]?.includes(kind)) return 'incomplete'
  if ((requires[kind] ?? 0) > s.court.era) return 'age'
  if (camp.queue.length >= b.queue) return 'busy'
  if (reserved(s.war) >= capacity(s)) return 'limit'
  return resources.find((k) => s.stock[k] < ranks[kind].cost[k])
}
function pay(stock: Stock, kind: Troop, direction = -1) {
  for (const k of resources) stock[k] += direction * ranks[kind].cost[k]
}
function spawn(s: World, camp: Barracks, site: Site) {
  const kind = camp.queue[0]
  if (!kind) return
  camp.time += 1 + ((site.level ?? 1) - 1) * rules.production
  if (camp.time < cfg.tick * ranks[kind].seconds) return
  camp.queue.shift()
  camp.time = 0
  const p = { x: site.x, z: site.z + meadow.clearance }
  const a = fighter(kind, s.war.next++, p)
  s.war.army.push(a)
  // Reserve the closest unoccupied spot on the training yard.
  const places: Point[] = []
  for (let row = 1; row <= b.yardRows; row++) {
    for (let i = 0; i < b.yardWidth; i++) {
      const q = { x: p.x + (i - (b.yardWidth - 1) * 0.5) * b.yardGap, z: p.z + row * b.yardGap }
      if (clear(q, s.sites)) places.push(q)
    }
  }
  for (let d = -1; d <= 1; d += 0.5) {
    for (const dir of [-1, 1]) {
      places.push({ x: p.x + d * 2, z: site.z + dir * 2 }, { x: p.x + dir * 2, z: site.z + d * 2 })
    }
  }
  const score = (q: Point) =>
    sq(p, q) +
    (q.z <= p.z ? 100 : 0) +
    s.war.army.filter((u) => u !== a && close(u.path.at(-1) ?? u.position, q, b.gap)).length * 1000
  const spots = homeTerritory(site) ? places : places.map((q) => landing(q, s.sites).target)
  const dest = spots.sort((x, y) => score(x) - score(y))[0]!
  a.path = route(a.position, dest, s.sites)
  a.home = dest
  s.war.events.push('arrived')
}
function command(s: World, cmd: MilitaryOrder) {
  const war = s.war
  if (cmd.type === 'enlist' || cmd.type === 'withdraw') {
    const c = war.camp.find((v) => v.site === cmd.site)
    if (!c) return
    if (cmd.type === 'enlist') {
      if (trainError(s, cmd.site, cmd.kind)) return
      pay(s.stock, cmd.kind)
      c.queue.push(cmd.kind)
    } else {
      const k = c.queue.pop()
      if (k) pay(s.stock, k, 1)
      if (!c.queue.length) c.time = 0
    }
    return
  }
  if (cmd.type === 'march' && !valid(cmd.target)) return
  const group = war.army.filter((u) => cmd.ids.includes(u.id))
  for (const [i, a] of group.entries()) {
    if (cmd.type === 'halt') {
      a.pending = []
      nextManoeuvre(s, a)
      continue
    }
    const action = cmd.type === 'assault' ? 'attack' : cmd.type === 'recall' ? 'return' : 'move'
    const goal = cmd.type === 'march' ? cmd.target : b.homeRally
    const cols = Math.min(group.length, b.formation)
    const gap = homeTerritory(goal) ? b.spacing : region.unit
    const target =
      action === 'attack'
        ? { x: b.gate.x + region.unit * ((i % 3) - 1), z: b.gate.z }
        : {
            x: goal.x + Math.round((i % cols) - (cols - 1) / 2) * gap,
            z: goal.z + Math.floor(i / cols) * gap,
          }
    const append = cmd.append && (a.path.length || a.action === 'attack')
    if (!append) a.pending = []
    a.pending.push({ action, target, focus: cmd.type === 'assault' ? cmd.focus : undefined })
    if (!append) nextManoeuvre(s, a)
  }
}
function nextManoeuvre(s: World, a: Fighter) {
  a.target = undefined
  a.focus = undefined
  a.path = []
  a.action = 'hold'
  while (a.pending.length) {
    const job = a.pending.shift()!
    if (job.action === 'attack' && !s.war.town.hall) continue
    a.action = job.action
    a.focus = job.focus
    if (job.action === 'attack' && inCourt(a.position)) break
    a.path = route(a.position, landing(job.target, s.sites).target, s.sites)
    if (a.path.length) break
    a.action = 'hold'
  }
}
function defend(s: World) {
  const war = s.war,
    t = war.town
  const hall = t.sites.find((v) => v.kind === 'barracks' && complete(v))
  if (!hall || war.guards.length >= b.guardLimit) return
  if (t.rest > 0) {
    t.rest--
    return
  }
  const kind = defences[war.reinforcements % defences.length]!
  if (!t.training) {
    if (resources.some((k) => t.stock[k] < ranks[kind].cost[k])) return
    pay(t.stock, kind)
  }
  if (++t.training >= ranks[kind].seconds * cfg.tick) {
    const u = fighter(kind, war.next++, b.rivalSpawn)
    u.home = sentrySpots.find((p) => war.guards.every((g) => sq(g.home, p) > 0))!
    war.guards.push(u)
    war.reinforcements++
    t.training = 0
    t.rest = cfg.tick * (war.contact ? b.defenceDelay : b.recruitDelay)
  }
}

function raids(s: World) {
  const w = s.war
  if (!w.aggressive) {
    for (const u of w.guards)
      if (u.raid) {
        u.raid = false
        u.path = route(u.position, landing(u.home, s.sites).target, s.sites)
      }
    return
  }
  w.raidTimer++
  if (
    w.raidTimer < rules.raidSeconds * cfg.tick ||
    w.guards.length < b.guardLimit ||
    w.guards.some((u) => u.raid)
  )
    return
  w.raidTimer = 0
  for (const u of w.guards.slice(0, rules.wave)) {
    u.raid = true
    u.path = route(u.position, meadow.drop, s.sites)
  }
  w.events.push('raid')
}
function approach(u: Fighter, p: Point, range: number) {
  const gap = Math.sqrt(sq(u.position, p))
  if (gap <= range) return
  const step = Math.min(gap - range, ranks[u.kind].speed / cfg.tick) / gap
  u.position.x += (p.x - u.position.x) * step
  u.position.z += (p.z - u.position.z) * step
  u.moving = true
}
function faceOff(s: World, u: Fighter, enemies: Fighter[], attacker: boolean, damage: Map<number, number>) {
  const w = s.war
  u.moving = false
  u.target = undefined
  if (u.cool > 0) u.cool--
  if (u.hp <= 0 || (!attacker && s.court.active.frost > s.tick)) return
  if (!attacker && !u.raid && u.path.length) {
    walk(u.position, u.path, ranks[u.kind].speed / cfg.tick)
    u.moving = true
    return
  }
  const queen = u.kind === 'queen'
  if (!w.town.hall && u.action === 'attack') {
    u.action = 'hold'
    u.path = []
  }
  const march = attacker && !queen && u.path.length > 0
  if (march && (u.action !== 'attack' || !inCourt(u.position))) {
    walk(u.position, u.path, ranks[u.kind].speed / cfg.tick)
    u.moving = true
    if (!u.path.length && u.action !== 'attack') nextManoeuvre(s, u)
    return
  }
  if (attacker && (!inCourt(u.position) || !w.town.hall) && !w.guards.some((v) => v.raid)) return
  const assault = attacker && u.action === 'attack' && inCourt(u.position)
  if (assault && u.path.length) u.path = []
  const rank = ranks[u.kind]
  let enemy: Fighter | undefined,
    distance = Infinity
  for (const v of enemies) {
    if (v.hp <= 0) continue
    if (!u.raid && !v.raid && (!inCourt(v.position) || (attacker && !inCourt(u.position)))) continue

    if ((u.raid || v.raid) && !close(v.position, u.position, rank.range)) continue
    const d = sq(u.position, v.position)
    if (!attacker && !u.raid && !close(v.position, b.clash, b.alarm) && !v.target) continue
    if (attacker && !assault && d > rank.range ** 2) continue
    if (assault && v.id === u.focus) {
      enemy = v
      break
    }
    if (d < distance) {
      enemy = v
      distance = d
    }
  }
  if (u.raid && !enemy && u.path.length) {
    walk(u.position, u.path, rank.speed / cfg.tick)
    u.moving = true
    return
  }
  const hitHome = u.raid && !enemy
  const hitHall = assault && (!enemy || u.focus === b.hallId)
  const target = hitHome ? meadow.drop : hitHall ? b.door : enemy?.position
  if (!target || w.town.hall <= 0) {
    if (!attacker && w.town.hall > 0) approach(u, u.home, 0.12)
    return
  }
  u.target = { ...target }
  if (!close(u.position, target, rank.range)) {
    if (!queen) {
      approach(u, target, rank.range * 0.9)
      if (!attacker && !close(u.position, b.clash, b.pursuit)) approach(u, u.home, 0)
    }
    return
  }
  if (u.cool) return
  u.attack = s.tick
  u.aim = { ...target }
  u.cool = rank.cooldown
  const id = hitHome ? rules.homeId : hitHall ? b.hallId : enemy!.id
  let amount: number = rank.damage
  if (attacker) {
    if (s.court.studied.includes(u.kind)) amount *= rules.research
    if (queen && s.court.profile.style === 'warrior') amount *= rules.warrior
    if (s.court.active.rally > s.tick) amount *= rules.rally
    if (hitHall && u.kind === 'catapult') amount *= rules.siege
  }
  damage.set(id, (damage.get(id) ?? 0) + Math.round(amount))
  if (!w.contact) {
    w.contact = true
    w.events.push('contact')
  }
}

function spread(group: Fighter[]) {
  for (const [i, a] of group.entries()) {
    if (!inCourt(a.position) || a.kind === 'queen' || a.hp <= 0) continue
    for (const v of group) {
      if (a === v || v.hp <= 0) continue
      const d = Math.sqrt(sq(a.position, v.position))
      if (d >= b.gap) continue
      const dx = d ? (a.position.x - v.position.x) / d : i % 2 ? 1 : -1
      const dz = d ? (a.position.z - v.position.z) / d : 0.25
      const n = (b.gap - d) * 0.46
      const p = { x: a.position.x + n * dx, z: a.position.z + n * dz }
      if (inCourt(p)) a.position = p
    }
  }
}
function combat(s: World) {
  const w = s.war
  w.yrsa.position = { ...s.position }
  if (w.town.hall > 0 && w.hildaReturn > 0 && !--w.hildaReturn) {
    w.hilda.hp = ranks.queen.hp
    w.events.push('queenBack')
  }
  if (w.yrsaReturn > 0 && !--w.yrsaReturn) w.yrsa.hp = ranks.queen.hp
  const allies = [w.yrsa, ...w.army],
    rivals = [w.hilda, ...w.guards]
  const damage = new Map<number, number>()
  for (const u of allies) faceOff(s, u, rivals, true, damage)
  for (const u of rivals) faceOff(s, u, allies, false, damage)
  if (w.town.hall <= 0) {
    for (const u of allies)
      if (u.hp > 0 && s.tick % cfg.tick === 0) u.hp = Math.min(ranks[u.kind].hp, u.hp + b.recovery)
    return
  }
  const group = [...allies, ...rivals]
  if (allies.some((u) => inCourt(u.position))) spread(group)
  // Resolve a whole tick together, so iteration order cannot prevent a reply.
  for (const u of group) {
    const loss = damage.get(u.id)
    if (!loss) {
      if (u.hp > 0 && s.tick - u.struck > b.recovery * cfg.tick && s.tick % cfg.tick === 0)
        u.hp = Math.min(ranks[u.kind].hp, u.hp + b.recovery)
      continue
    }
    u.struck = s.tick
    u.hp = Math.max(0, u.hp - loss)
    if (u.hp) continue
    u.target = undefined
    if (u === w.hilda) {
      w.hildaReturn = b.queenReturn * cfg.tick
      w.events.push('fallen')
    } else if (u === w.yrsa) {
      w.yrsaReturn = b.queenReturn * cfg.tick
      s.path = []
      s.waypoints = []
      s.escort = []
      s.position = { ...cfg.spawn }
      w.yrsa.position = { ...s.position }
      w.events.push('queenFalls')
    }
  }
  const before = w.army.length
  w.army = w.army.filter((u) => u.hp)
  w.losses += before - w.army.length
  if (before && !w.army.length) w.events.push('routed')
  const count = w.guards.length
  w.guards = w.guards.filter((u) => u.hp)
  w.defeated += count - w.guards.length
  s.court.profile.renown += (count - w.guards.length) * prizes.guard
  if (damage.has(rules.homeId)) {
    w.homeHP = Math.max(0, w.homeHP - damage.get(rules.homeId)!)
    if (!w.homeHP) {
      w.events.push('defeat')
      return
    }
  }
  if (damage.has(b.hallId)) {
    w.lastHit = s.tick
    w.town.hall = Math.max(0, w.town.hall - damage.get(b.hallId)!)
    if (!w.town.hall) {
      w.defeatedAt = s.tick
      s.captured = true
      s.court.profile.renown += prizes.hall
      for (const site of w.town.sites) if (complete(site)) s.sites.push({ ...site, id: s.nextSite++ })
      w.town.sites = []
      w.aggressive = false
      w.events.push('victory')
      w.guards = []
      w.hildaReturn = 0
      w.town.training = 0
      w.hilda.hp = 0
      for (const u of w.army) if (u.action === 'attack') nextManoeuvre(s, u)
    }
  }
}
export function battleTick(s: World, commands: MilitaryOrder[]) {
  const w = s.war
  for (const site of s.sites) {
    if (!recruits[site.kind] || !complete(site)) continue
    if (!w.camp.some((c) => c.site === site.id)) w.camp.push({ site: site.id, queue: [], time: 0 })
  }
  for (const cmd of commands) command(s, cmd)
  for (const c of w.camp)
    spawn(
      s,
      c,
      s.sites.find((v) => v.id === c.site)!,
    )
  if (w.town.hall > 0) {
    grow(w.town)
    defend(s)
    raids(s)
  }
  combat(s)
}
