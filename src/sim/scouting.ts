import {intelligence} from '../data/modes'
import {meadow} from '../data/settlement'
import {fresh,opponents,pointOf,side,sitesAt,type Court} from './operations'
import {flying} from '../data/flight'
import { change } from './accounts'
import { campaign } from '../data/expansion'
import { campaignRules as c } from '../data/saga'
import { east, north, rules, prizes } from '../data/expansion'
import { battle, ranks } from '../data/battle'
import type { State } from './harbour'
import type { Fighter, War } from './battle'
import { settings as cfg, type Point } from '../data/harbour'
import { homeX, homeZ, caches, posts, region as r } from '../data/realm'
import { canOrderWorker, complete, type Settlement } from './settlement'
import { seek, cols, rows, length, cell, sq, centre, journey, nearest } from './terrain'
import { walk, route } from './paths'

type Notice = { type: 'found' | 'captured' | 'retreat' | 'cache' | 'lost'; index: number }
// A scripted target can stay marked in the mist. Its garrison still needs
// a scout. Use the same rule for its model, life bar, hit test and map dot.
export function visibleOpponent(s: State, u: Fighter) {
  return !u.hidden && ((!s.contest && !s.realm.setup.theatre) || s.chart[cell(u.position)] === 255)
}
export function expedition() {
  const chart = new Uint8Array(length)
  for (let i = 0; i < length; i++) {
    const p = centre(i)
    if (p.x >= homeX() - 17 && p.x <= homeX() + 31 && p.z >= homeZ() - 22 && p.z <= homeZ() + 12)
      chart[i] = 100
  }
  for (const p of east) reveal(chart, p, 6)
  reveal(chart, battle.camera, battle.visibility)
  reveal(chart, r.home, r.watch)
  reveal(chart, r.meadow, r.watch)
  return {
    chart,
    memory: chart.slice(),
    taken: caches.map(() => false),
    forts: posts.map((p, i) => ({
      banner: false,
      known: false,
      rival: false,
      hostile: 0,
      progress: 0,
      danger: 0,
      guard: { x: p.x - 4, z: p.z + 4 } as Point,
      path: [] as Point[],
      corner: i,
    })),
    notices: [] as Notice[],
  }
}
type World = Settlement &
  ReturnType<typeof expedition> & {
    realm: import('./harbour').State['realm']
    aboard?: number
    war: War
    tick: number
    position: Point
    path: Point[]
    waypoints: Point[]
  }
function reveal(chart: Uint8Array, p: Point, radius: number, memory?: Uint8Array) {
  const key = cell(p),
    row = Math.floor(key / cols),
    col = key % cols,
    d = Math.ceil(radius / r.unit)
  for (let z = Math.max(0, row - d); z <= Math.min(rows - 1, row + d); z++)
    for (let x = Math.max(0, col - d); x <= Math.min(cols - 1, col + d); x++) {
      const i = z * cols + x
      if (chart[i] === 255) continue
      if ((r.west + x * r.unit - p.x) ** 2 + (r.north + z * r.unit - p.z) ** 2 <= radius ** 2) {
        chart[i] = 255
        if (memory) memory[i] = 100
      }
    }
}
// One review per second. Turn away before the next stride takes a scout
// inside a visible tower's range. Prefer a sideways view over a blind retreat.
function skirtDefences(s: State, rider: Fighter, source: Court, roofs: Point[]) {
  const pos = rider.position,
    policy = intelligence.scout
  const threats: Point[] = []
  const seen = (p: Point) => sq(p, pos) <= battle.scoutSight ** 2
  const fighters = (army: Fighter[]) => {
    for (const u of army)
      if (u.hp && !u.hidden && u.kind !== 'scout' && seen(u.position)) threats.push(u.position)
  }
  if (side(s, source) !== 'player') {
    for (const site of s.sites)
      if ((site.kind === 'tower' || site.kind === 'hall') && complete(site) && seen(site)) threats.push(site)
    for (const wall of s.realm.works) if (!wall.rival && wall.arrows && seen(wall)) threats.push(wall)
    if (s.hallLevel > 1 && seen(meadow.hall)) threats.push(meadow.hall)
    if (!s.aboard && s.war.yrsa.hp && seen(s.position)) threats.push(s.position)
    fighters(s.war.army)
  }
  for (const id of opponents(s, source)) {
    const army = id === 'main' ? s.war.guards : s.realm.towns[id]!.army
    fighters(army)
    for (const v of sitesAt(s, id)) if (v.kind === 'tower' && seen(v)) threats.push(v)
  }
  if (!threats.length) return false
  const clearance = (p: Point) => Math.min(...threats.map((q) => sq(q, p)))
  // Routes can bend back through a defended lane. Check the first stride
  // on the actual path as well as the destination.
  const next = (path: Point[]) => {
    const p = { ...pos }
    walk(p, path.slice(), ranks.scout.speed)
    return clearance(p)
  }
  const now = clearance(pos)
  if (rider.path.length && next(rider.path) >= Math.min(policy.safeDistance ** 2, now + 1)) return true
  const directions = policy.directions
  const first = (rider.id + Math.floor(s.tick / (cfg.tick * intelligence.revisit))) % directions.length
  const obstacle: Point[] = [...s.sites.filter(seen), ...roofs]
  // The nearest unexplored cell may be straight behind this danger.
  // Route around the sighting now instead of alternating between that
  // same cell and a retreat. Do not query the enemy's position later.
  const objectives: Point[] = opponents(s, source).map((c) => pointOf(s, c))
  if (side(s, source) !== 'player') objectives.unshift(meadow.drop)
  const target = objectives[Math.floor(s.tick / (cfg.tick * intelligence.revisit)) % objectives.length]
  if (target && sq(pos, target) > battle.scoutSight ** 2 && now >= policy.escape ** 2) {
    const near = threats.sort((a, b) => sq(a, pos) - sq(b, pos))[0]!
    const barrier: Point[] = []
    for (let x = -policy.safeDistance; x <= policy.safeDistance; x += r.unit)
      for (let z = -policy.safeDistance; z <= policy.safeDistance; z += r.unit) {
        const p = centre(cell({ x: near.x + x, z: near.z + z }))
        if (sq(p, near) < policy.safeDistance ** 2 && sq(p, pos) > r.unit ** 2) barrier.push(p)
      }
    const obstacles = [...obstacle, ...barrier]
    let flank = route(pos, nearest(target), obstacles)
    // The safe approach can end on this bank of an inlet, still outside
    // sight. Instead of bouncing between adjacent cells, take the public
    // coastal road. The next actual stride must still clear the danger.
    const end = flank.at(-1)
    if (
      target === meadow.drop &&
      end &&
      sq(end, target) > battle.scoutSight ** 2 &&
      sq(pos, end) <= ranks.scout.speed ** 2
    )
      flank = route(pos, target, obstacles)
    if (flank.length && next(flank) >= Math.min(policy.safeDistance ** 2, now)) {
      rider.path = flank
      rider.detourUntil = s.tick + policy.detour * cfg.tick
      return true
    }
  }
  let score = -Infinity
  let best: Point[] | undefined
  for (let i = 0; i < directions.length; i++) {
    const [x, z] = directions[(i + first) % directions.length]!
    const scale = policy.escape / Math.sqrt(x * x + z * z)
    const goal = nearest({ x: pos.x + x * scale, z: pos.z + z * scale })
    if (sq(goal, pos) < r.unit ** 2) continue
    const path = route(pos, goal, obstacle)
    if (!path.length) continue
    const after = next(path)
    const safety = Math.min(after, clearance(path.at(-1)!))
    if (safety <= Math.min(now, policy.safeDistance ** 2)) continue
    const value =
      Math.min(safety, policy.safeDistance ** 2) - Math.abs(clearance(goal) - policy.safeDistance ** 2) / 4
    if (value > score) {
      score = value
      best = path
    }
  }
  rider.path = best ?? route(pos, rider.home, obstacle)
  rider.detourUntil = s.tick + policy.detour * cfg.tick
  return true
}

// The remembered cells belong to one court. Do not copy the human chart or its discoveries.
export function rideFrontier(s: State, rider: Fighter, court: { explored: number[] }) {
  const map = new Uint8Array(length)
  for (const i of court.explored) map[i] = 255
  reveal(map, rider.position, battle.scoutSight)
  court.explored = []
  for (let i = 0; i < map.length; i++) if (map[i]) court.explored.push(i)
  const strategic = s.realm.setup.battle === 'strategic'
  const source: Court = s.war.guards.includes(rider)
    ? 'main'
    : s.realm.towns.findIndex((t) => t.army.includes(rider))
  if (source !== 'main' && source < 0) return
  let roofs: Point[] = []
  if (strategic && s.war.difficulty >= 2) {
    // A tower can go up over a waypoint after a scout has left. Recheck
    // only the visible stretch, and never drop another unit's order.
    const point = rider.path[0]
    if (point && sq(point, rider.position) <= battle.scoutSight ** 2) {
      const t = s.war.town
      const covers = (v: Point) =>
        Math.abs(point.x - v.x) < meadow.clearance &&
        Math.abs(point.z - v.z) < meadow.clearance &&
        sq(v, rider.position) <= battle.scoutSight ** 2
      if (t.sites.some(covers) || t.perimeter.some(covers) || s.sites.some(covers)) {
        roofs = [...t.sites, ...t.perimeter].filter((v) => sq(v, rider.position) <= battle.scoutSight ** 2)
        rider.path = []
        rider.detourUntil = undefined
      }
    }
    if (skirtDefences(s, rider, source, roofs)) return
  }
  if (rider.path.length || (!strategic && rider.explore === false)) return
  const known = [...s.sites.filter((v) => map[cell(v)]), ...roofs]
  // Starting districts are public. Only a fresh sighting supplies an objective.
  const intel = source === 'main' ? s.war.report : s.realm.towns[source]!.report
  const survey =
    strategic &&
    s.war.difficulty >= 2 &&
    fresh(s, intel) &&
    s.tick - intel.tick < intelligence.revisit * cfg.tick
  if (strategic && !survey && (rider.detourUntil ?? 0) <= s.tick) {
    const points: Point[] = opponents(s, source).map((c) => pointOf(s, c))
    if (side(s, source) !== 'player') points.unshift(meadow.drop)
    const cycle = Math.floor(s.tick / (cfg.tick * intelligence.revisit))
    const target = points[cycle % points.length]
    if (target && sq(target, rider.position) > battle.scoutSight ** 2) {
      rider.path = route(rider.position, target, known)
      if (rider.path.length) return
    }
  }
  const goal = seek(rider.position, (i) => !map[i])
  rider.explore = !!goal
  rider.path = route(rider.position, goal ?? rider.home, known)
}
export const claimed = (s: ReturnType<typeof expedition>, index: number) =>
  s.forts[index]!.progress / (cfg.tick * r.capture)
export function scout(s: World) {
  const party = [...(!s.aboard && s.war.yrsa.hp ? [s] : []), ...s.workers.filter(canOrderWorker)]
  if (s.tick % r.cadence === 0) {
    // Copy remembered terrain and permanent sight in one pass. Stamping
    // only mobile vision avoids scanning the entire region for changes.
    if (s.war.defeatedAt >= 0 && s.war.defeatedAt > s.tick - r.cadence)
      for (const p of north) reveal(s.memory, p, 7)
    s.chart.set(s.memory)
    if (!s.aboard)
      reveal(s.chart, s.position, r.sight + (s.court.profile.style === 'seer' ? rules.vision : 0), s.memory)
    for (const site of s.sites) {
      const extra = site.kind === 'tower' && complete(site) ? (site.lookout ?? 0) * c.lookout.sight : 0
      reveal(s.chart, site, r.workerSight + extra, s.memory)
    }
    for (const wall of s.realm.works)
      if (!wall.rival && wall.hp > 0 && (wall.kind === 'wall' || wall.kind === 'gate')) {
        const radius = wall.arrows ? c.rampartSight.turret : c.rampartSight.wall
        reveal(s.chart, wall, radius + (wall.lookout ?? 0) * c.lookout.sight, s.memory)
      }
    for (const [i, f] of s.forts.entries()) if (f.banner) reveal(s.chart, posts[i]!, r.watch, s.memory)
    for (const u of s.war.army)
      reveal(
        s.chart,
        u.position,
        u.kind === 'scout' ? battle.scoutSight : u.role === 3 ? battle.sight * 2 : battle.sight,
        s.memory,
      )
    for (const town of s.realm.towns)
      if (town.ally && town.hp) {
        reveal(s.chart, town, r.watch, s.memory)
        for (const unit of town.army) reveal(s.chart, unit.position, battle.sight, s.memory)
      }
    for (const v of s.realm.ships) reveal(s.chart, v, c.shipSight, s.memory)
    for (const w of s.workers) if (canOrderWorker(w)) reveal(s.chart, w.position, r.workerSight, s.memory)
    for (const [i, p] of caches.entries()) {
      if (s.taken[i]) continue
      const near = (u: { position: { x: number; z: number } }) => sq(u.position, p) <= r.guard ** 2
      const t = s.war.town
      const court = s.realm.towns.find((a) => a.hp && a.hands.some((h) => !h.down && near(h)))
      const stock = party.some(near)
        ? s.stock
        : t.hall && ((s.war.hilda.hp && near(s.war.hilda)) || t.hands.some((h) => !h.down && near(h)))
          ? t.stock
          : court?.outpost
            ? t.stock
            : court?.stock
      if (!stock) continue
      s.taken[i] = true
      change(stock, p.kind, p.amount, 'cache')
      if (stock === s.stock) s.notices.push({ type: 'cache', index: i })
    }
  }
  for (const [i, p] of posts.entries()) {
    const f = s.forts[i]!
    if (i === 1 && s.tick % (15 * cfg.tick) === 0) {
      const stock = f.banner ? s.stock : f.rival ? s.war.town.stock : undefined
      if (stock) change(stock, 'grain', campaign.postTax, 'post')
    }
    const nearby = (u: { position: Point }) => sq(u.position, p) <= r.rally ** 2
    const crowd = party.filter(nearby)
    const troops = s.war.army.filter((u) => u.hp > 0 && !flying(u.kind) && nearby(u))
    const defenders = s.war.guards.filter((u) => u.hp > 0 && !flying(u.kind) && nearby(u))
    const rivalCount =
      defenders.length +
      (s.war.town.hall
        ? Number(!!s.war.hilda.hp && nearby(s.war.hilda)) +
          s.war.town.hands.filter((h) => !h.down && nearby(h)).length
        : 0)
    const playerCount = crowd.length + troops.length
    if (!f.rival && rivalCount >= r.holders && !playerCount) {
      if (++f.hostile >= cfg.tick * r.capture) {
        f.rival = true
        f.banner = false
        f.progress = 0
        f.hostile = 0
        change(s.war.town.stock, 'timber', r.tribute, 'tribute')
        s.notices.push({ type: 'lost', index: i })
      }
    } else f.hostile = 0
    if (f.banner) continue
    if (!f.known && s.chart[cell(p)] === 255) {
      f.known = true
      s.notices.push({ type: 'found', index: i })
    }
    if (playerCount >= r.holders && !rivalCount) {
      f.danger = 0
      if (++f.progress >= cfg.tick * r.capture) {
        f.banner = true
        f.rival = false
        s.court.profile.renown += prizes.post
        reveal(s.chart, p, r.watch, s.memory)
        change(s.stock, 'timber', r.tribute, 'tribute')
        s.notices.push({ type: 'captured', index: i })
      }
    } else f.progress = 0
    // Troops stand their ground. Only an unarmed party is driven off.
    const chase = troops.length ? undefined : crowd[0]
    if (chase) {
      if (s.tick % cfg.tick === 0) f.path = journey(f.guard, chase.position)
    } else if (!f.path.length) {
      f.corner = (f.corner + 1) % 4
      f.path = journey(f.guard, {
        x: p.x + (f.corner < 2 ? -4 : 4),
        z: p.z + (f.corner === 1 || f.corner === 2 ? 4 : -4),
      })
    }
    walk(f.guard, f.path, r.patrolSpeed / cfg.tick)
    if (!chase || f.progress || sq(f.guard, chase.position) > r.guard ** 2) {
      f.danger = 0
      continue
    }
    if (++f.danger < r.retreat * cfg.tick) continue
    // A patrol breaks up an unsupported party. Units fall back along the
    // road, so retreat never teleports them across the fjord.
    for (const u of crowd) {
      u.path = route(u.position, nearest(r.gate), s.sites)
      if ('job' in u) {
        u.job = { type: 'walk', target: r.gate }
        u.pending = []
      } else u.waypoints = []
    }
    f.danger = 0
    s.notices.push({ type: 'retreat', index: i })
  }
}
