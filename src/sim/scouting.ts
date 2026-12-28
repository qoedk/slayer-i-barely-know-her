import {intelligence} from '../data/modes'
import {meadow} from '../data/settlement'
import {opponents,pointOf,side,type Court} from './operations'
import {flying} from '../data/flight'
import { change } from './accounts'
import { campaign } from '../data/expansion'
import { campaignRules as c } from '../data/saga'
import { east, north, rules, prizes } from '../data/expansion'
import { battle } from '../data/battle'
import type { State } from './harbour'
import type { Fighter, War } from './battle'
import { settings as cfg, type Point } from '../data/harbour'
import { homeX, homeZ, caches, posts, region as r } from '../data/realm'
import { complete, type Settlement } from './settlement'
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
// The remembered cells belong to one court. Do not copy the human chart or its discoveries.
export function rideFrontier(s: State, rider: Fighter, court: { explored: number[] }) {
  const map = new Uint8Array(length)
  for (const i of court.explored) map[i] = 255
  reveal(map, rider.position, battle.scoutSight)
  court.explored = []
  for (let i = 0; i < map.length; i++) if (map[i]) court.explored.push(i)
  if (rider.path.length || rider.explore === false) return
  // Starting districts are public. Only a fresh sighting supplies an objective.
  if(s.realm.setup.battle==='strategic'){
    const source:Court=s.war.guards.includes(rider)?'main':s.realm.towns.findIndex(t=>t.army.includes(rider))
    if(source!=='main' && source<0)return
    const points:Point[]=opponents(s,source).map(c=>pointOf(s,c))
    if(side(s,source)!=='player')points.unshift(meadow.drop)
    const cycle=Math.floor(s.tick/(cfg.tick*intelligence.revisit))
    const target=points[cycle%points.length]
    if(target&&sq(target,rider.position)>battle.scoutSight**2){
      rider.path=route(rider.position,target,s.sites)
      if(rider.path.length)return
    }
  }
  const goal = seek(rider.position, (i) => !map[i])
  rider.explore = !!goal
  rider.path = route(rider.position, goal ?? rider.home, s.sites)
}
export const claimed = (s: ReturnType<typeof expedition>, index: number) =>
  s.forts[index]!.progress / (cfg.tick * r.capture)
export function scout(s: World) {
  const party = [...(!s.aboard && s.war.yrsa.hp ? [s] : []), ...s.workers.filter((v) => !v.aboard)]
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
    for (const w of s.workers) if (!w.aboard) reveal(s.chart, w.position, r.workerSight, s.memory)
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
