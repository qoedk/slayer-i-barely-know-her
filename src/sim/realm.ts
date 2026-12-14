import { campaignRules as c } from '../data/saga'
import { settings as cfg, type Point } from '../data/harbour'
import { battle, ranks } from '../data/battle'
import { meadow, resources } from '../data/settlement'
import { region } from '../data/realm'
import type { State } from './harbour'
import { atlas, generate, cell, centre, nearest, sq, cols } from './terrain'
import { route, walk, landing } from './paths'
import { fighter, type Fighter } from './battle'
import { closest, harvest } from './resources'
import { beds, population, weight, complete, durability } from './settlement'
export type Structure = keyof typeof c.building
type Work = Point & { kind: Structure; hp: number }
type Ship = Point & { id: number; kind: number; hp: number; path: Point[]; army: Fighter[]; crew: number[] }
export type Setup = {
  seed: number
  mode: number
  temper: number
  personality: number
  speed: number
  patron: number
}
export const standard: Setup = { seed: 0, mode: 0, temper: 0, personality: 0, speed: 1, patron: 0 }
export function realm(setup: Setup) {
  const towns = c.camps.slice(0, setup.mode).map((p, i) => {
    const home = nearest(p)
    return {
      ...home,
      ally: setup.mode === 2 && i === 1,
      hp: 300,
      occupation: 0,
      buildings: 0,
      stock: { grain: 0, timber: 0, ore: 0 },
      army: [] as Fighter[],
      hands: resources.map((kind) => ({
        kind,
        position: { ...home },
        path: [] as Point[],
        load: 0,
        wait: 0,
      })),
      next: (c.launch[setup.temper - 1] ?? 180) * cfg.tick,
      hold: 0,
    }
  })
  return {
    setup: { ...setup },
    towns,
    gold: 15,
    stone: 35,
    favour: 0,
    works: [] as Work[],
    ships: [] as Ship[],
    patrons: [] as number[],
    formation: 0,
    stance: 0,
    truce: 0,
    flirt: 0,
    scandal: 0,
    storm: 0,
    stormEnd: 0,
    income: { grain: 0, timber: 0, ore: 0 },
    delivered: { grain: 0, timber: 0, ore: 0 },
    claims: 0,
    kills: 0,
  }
}
export type Directive = {
  type: 'realm'
  action:
    | 'build'
    | 'sail'
    | 'load'
    | 'land'
    | 'ship'
    | 'trade'
    | 'summon'
    | 'storm'
    | 'patron'
    | 'stance'
    | 'formation'
    | 'court'
    | 'speed'
    | 'train'
  index: number
  p?: Point
  q?: Point
  kind?: Structure
  crew?: number[]
  army?: number[]
}
export const cargo = (v: Ship) =>
  v.crew.length + v.army.reduce((n, u) => n + (u.myth ? 4 : weight(u.kind)), 0)
export function water(p: Point) {
  return (
    p.x >= 13 &&
    p.x <= region.east &&
    p.z >= region.north &&
    p.z <= region.south &&
    (p.z >= 10 || (p.x <= 27 && p.z >= 4) || atlas[cell(p)] === 'sea')
  )
}
function voyage(v: Point, p: Point) {
  const a = cell(v),
    b = cell(p)
  if (!water(p) || !water(centre(b))) return []
  const prev = new Int16Array(atlas.length).fill(-1),
    queue = [a]
  prev[a] = a
  for (let n = 0; n < queue.length && prev[b] === -1; n++)
    for (const d of [1, -1, cols, -cols]) {
      const j = queue[n]! + d
      if (prev[j] !== -1 || Math.abs((j % cols) - (queue[n]! % cols)) > 1 || !water(centre(j))) continue
      queue.push(j)
      prev[j] = queue[n]!
    }
  if (prev[b] === -1) return []
  const path = [p]
  for (let i = b; i !== a; i = prev[i]!) path.push(centre(i))
  return path.reverse()
}
export function direct(s: State, d: Directive) {
  const r = s.realm,
    w = s.war,
    { action, index: i, p, kind } = d,
    v = r.ships.find((a) => a.id === i)
  if (action === 'speed' && c.speed[i]) r.setup.speed = i
  if (action === 'formation') r.formation = i
  if (action === 'stance') r.stance = i
  if (action === 'trade') {
    const k = resources[i % 3]!
    if (i < 3 && s.stock[k] >= 20) {
      s.stock[k] -= 20
      r.gold += 10
    } else if (i >= 3 && r.gold >= 10) {
      r.gold -= 10
      s.stock[k] += 12
    }
  }
  if (action === 'court') {
    if (!w.town.hall) return
    if (i === 0 && r.gold >= 5) {
      r.gold -= 5
      r.flirt++
    }
    if (i === 1 && r.flirt >= 2) {
      r.flirt -= 2
      r.truce = s.tick + 90 * cfg.tick
    }
    if (i === 2 && r.truce > s.tick) {
      r.truce = 0
      r.scandal++
      const loot = Math.min(35, w.town.stock.grain)
      w.town.stock.grain -= loot
      s.stock.grain += loot
    }
  }
  if (action === 'patron' && r.patrons.length < s.court.era && !r.patrons.includes(i)) r.patrons.push(i)
  if (action === 'build' && p && kind && d.crew?.some((id) => s.workers[id] && !s.workers[id]?.aboard)) {
    const q = d.q ?? p,
      n =
        kind === 'temple' || kind === 'gate'
          ? 0
          : Math.min(40, Math.round(Math.hypot(q.x - p.x, q.z - p.z) / 2))
    for (let j = 0; j <= n; j++) {
      const t = j / (n || 1),
        a = centre(cell({ x: p.x + t * (q.x - p.x), z: p.z + t * (q.z - p.z) })),
        cost = c.building[kind]
      if (
        !s.chart[cell(a)] ||
        r.stone < cost ||
        a.x < 12 ||
        (a.z > 2 && kind !== 'bridge') ||
        r.works.some((x) => sq(x, a) < 1) ||
        [...s.sites, ...s.nodes, battle.keep].some((b) => sq(b, a) < 5)
      )
        continue
      if (
        kind === 'bridge' ? atlas[cell(a)] !== 'sea' : !['grass', 'road', 'village'].includes(atlas[cell(a)]!)
      )
        continue
      r.works.push({ ...a, kind, hp: 100 })
      r.stone -= cost
    }
  }
  if (kind === 'bridge')
    generate(
      r.setup.seed,
      r.works.filter((a) => a.kind === 'bridge'),
    )
  if (action === 'ship') {
    const port = s.sites.find((a) => a.id === d.crew?.[0] && a.fleet),
      cost = c.ships[i]
    if (!port || !cost || s.stock.timber < cost.timber || s.stock.ore < cost.ore) return
    const position = Array.from({ length: 6 }, (_, n) =>
      centre(cell({ x: port.x, z: port.z + 4 + 2 * n })),
    ).find(water)
    if (!position) return
    s.stock.timber -= cost.timber
    s.stock.ore -= cost.ore
    r.ships.push({
      ...position,
      id: w.next++,
      kind: i,
      hp: cost.hp,
      path: s.rallies[port.id] ? voyage(position, s.rallies[port.id]!) : [],
      army: [],
      crew: [],
    })
  }
  if (v && action === 'sail' && p) v.path = voyage(v, p)
  if (v && action === 'load') {
    const max = c.ships[v.kind]!.capacity
    for (const u of [...w.army])
      if (
        d.army?.includes(u.id) &&
        sq(u.position, v) <= c.landing ** 2 &&
        cargo(v) + (u.myth ? 4 : weight(u.kind)) <= max
      ) {
        v.army.push(u)
        w.army.splice(w.army.indexOf(u), 1)
      }
    for (const u of s.workers)
      if (d.crew?.includes(u.id) && !u.aboard && sq(u.position, v) <= c.landing ** 2 && cargo(v) < max) {
        u.aboard = v.id
        u.job = { type: 'idle' }
        u.pending = []
        u.path = []
        v.crew.push(u.id)
      }
  }
  if (v && action === 'land' && p) {
    const dest = landing(p, s.sites).target
    if (sq(dest, v) > c.landing ** 2 || sq(dest, p) > 6) return
    for (const u of v.army) {
      u.position = { ...dest }
      u.action = 'hold'
      u.path = []
      u.pending = []
      w.army.push(u)
    }
    for (const id of v.crew) {
      const u = s.workers[id]!
      u.position = { ...dest }
      u.aboard = undefined
    }
    v.crew = []
    v.army = []
  }
  if (
    action === 'summon' &&
    s.court.era >= 2 &&
    r.gold >= 20 &&
    r.favour >= 30 &&
    s.stock.grain >= 25 &&
    population(s) + 4 <= beds(s) &&
    w.yrsa.hp
  ) {
    r.gold -= 20
    r.favour -= 30
    s.stock.grain -= 25
    const u = fighter('berserker', w.next++, s.position)
    u.myth = true
    w.army.push(u)
  }
  if (action === 'storm' && s.court.era === 3 && r.favour >= 50 && w.yrsa.hp && s.tick >= r.storm) {
    r.favour -= 50
    r.storm = s.tick + 120 * cfg.tick
    r.stormEnd = s.tick + 12 * cfg.tick
    s.court.active.rally = s.court.active.frost = r.stormEnd
  }
  if (
    action === 'train' &&
    s.court.era &&
    r.gold >= 15 &&
    s.stock.grain >= 20 &&
    population(s) + (i === 1 ? 2 : 1) <= beds(s) &&
    s.sites.some((a) => a.kind === 'barracks' && complete(a))
  ) {
    const u = fighter(i === 1 ? 'berserker' : i === 2 ? 'archer' : 'seer', w.next++, meadow.drop)
    u.role = i + 1
    const camp = s.sites.find((a) => a.kind === 'barracks' && complete(a))!
    u.position = { x: camp.x, z: camp.z + 2 }
    if (s.rallies[camp.id]) u.path = route(u.position, s.rallies[camp.id]!, s.sites)
    r.gold -= 15
    s.stock.grain -= 20
    w.army.push(u)
  }
}
export function councilTick(s: State) {
  const r = s.realm,
    w = s.war
  if (s.tick && s.tick % (cfg.tick * 30) === 0)
    for (const k of resources) {
      r.income[k] = r.delivered[k] * 2
      r.delivered[k] = 0
    }
  if (s.tick % cfg.tick === 0) {
    const claims = s.forts.filter((f) => f.banner).length
    r.favour += Math.max(0, claims - r.claims) * 10 + Math.max(0, w.defeated - r.kills) * 2
    r.claims = claims
    r.kills = w.defeated
    if (s.tick % (cfg.tick * c.income) === 0) {
      for (const a of r.works)
        if (a.kind === 'temple')
          r.favour +=
            1 + s.workers.filter((u) => !u.aboard && sq(u.position, a) < 25 && u.job.type === 'idle').length
      if (w.yrsa.hp && s.workers.some((u) => u.job.type === 'gather' && sq(u.position, s.position) < 36))
        r.favour += 2
      if (r.setup.patron === 1) r.gold++
      if (r.patrons.includes(0)) r.stone += 3
      if (r.patrons.includes(2)) r.favour += 2
    }
    for (const u of w.army)
      if (u.role === 1) {
        const ally = w.army.find((a) => a.hp && a.hp < ranks[a.kind].hp && sq(a.position, u.position) < 49)
        if (ally) ally.hp = Math.min(ranks[ally.kind].hp, ally.hp + 6)
      }
  }
  for (const v of r.ships) {
    walk(v, v.path, c.shipSpeed / cfg.tick)
    for (const id of v.crew) {
      const u = s.workers[id]!
      u.position = { x: v.x, z: v.z }
    }
  }
  for (const t of r.towns) {
    if (!t.hp) continue
    for (const h of t.hands) {
      if (h.path.length) {
        walk(h.position, h.path, 3 / cfg.tick)
        continue
      }
      if (h.load) {
        t.stock[h.kind] += h.load
        h.load = 0
      }
      if (s.tick % cfg.tick) continue
      const source = closest(s, t, h.kind, true)
      if (!source) continue
      const where = nearest(source)
      if (sq(h.position, where) > 2) {
        h.path = route(h.position, where, s.sites)
        continue
      }
      if (++h.wait < 3) continue
      h.wait = 0
      h.load = harvest(source, 10, s.tick)
      h.path = route(h.position, t, s.sites)
    }
    if (!s.tick || s.tick % cfg.tick) continue
    if (!w.army.some((u) => sq(t, u.position) < 100) && t.buildings < 4 && t.stock.timber >= 20) {
      t.stock.timber -= 20
      t.buildings++
    }
    if (t.buildings && t.stock.grain >= 15 && t.army.length < 10) {
      const kind = t.stock.ore >= 5 ? 'seer' : 'guard'
      t.stock.grain -= ranks[kind].cost.grain
      if (kind === 'seer') t.stock.ore -= 5
      t.army.push(
        fighter(kind, w.next++, {
          x: t.x + (t.army.length % 4) - 2,
          z: t.z + 3 + Math.floor(t.army.length / 4),
        }),
      )
    }
    const near = w.army.filter((u) => sq(u.position, t) < 100)
    if (!near.length && t.occupation) {
      t.occupation = 0
      t.hp = 300
    }
    if (!t.ally && near.length) {
      const force = near.some((u) => sq(u.position, t) < 16)
      if (t.buildings) {
        t.buildings--
        t.stock.timber = 0
      } else {
        t.occupation = force ? t.occupation + 1 : 0
        t.hp = Math.max(0, 300 - t.occupation * 60)
      }
      if (!t.hp) {
        r.gold += 50
        t.army = []
      }
    }
  }
  // Frontier villages spend their own deliveries and dispatch parties on the same road network.
  for (const t of r.towns) {
    if (!t.hp) continue
    const targetTown = r.towns.find((v) => v.hp && v.ally !== t.ally)
    const enemyHall = t.ally
      ? (targetTown ?? battle.door)
      : (targetTown ?? (r.setup.mode === 1 && t.hold % 2 === 1 && w.town.hall ? battle.door : meadow.drop))
    const engaged = w.aggressive || (s.captured && r.setup.temper > 0)
    if (engaged && s.tick >= t.next && t.army.length >= 4) {
      t.next = s.tick + c.launch[Math.max(0, r.setup.temper - 1)]! * cfg.tick
      t.hold++
      for (const u of t.army.filter((a) => !a.raid).slice(0, 4)) {
        u.raid = true
        u.home = { x: enemyHall.x, z: enemyHall.z }
        u.path = route(u.position, landing(u.home, s.sites).target, s.sites)
      }
    }
    const guardGroup = t.ally ? w.guards : r.setup.mode === 1 ? [...w.guards, ...w.army] : w.army
    const opponents = [...guardGroup, ...(targetTown?.army ?? [])]
    for (const u of t.army) {
      if (u.hp <= 0) continue
      const foe = opponents.find((a) => a.hp > 0 && sq(a.position, u.position) <= 49)
      const range = ranks[u.kind].range
      const dest = foe?.position ?? u.home
      u.target = foe?.position
      u.moving = false
      if (foe && sq(foe.position, u.position) > range ** 2) {
        walk(u.position, [dest], 3 / cfg.tick)
        u.moving = true
      } else if (!foe && u.path.length) {
        walk(u.position, u.path, 3 / cfg.tick)
        u.moving = true
      }
      if (s.tick % cfg.tick || u.hp <= 0) continue
      if (foe && sq(foe.position, u.position) <= range ** 2) {
        foe.hp = Math.max(0, foe.hp - ranks[u.kind].damage)
        u.attack = s.tick
        u.aim = { ...foe.position }
      } else if (!foe && u.raid && sq(u.position, dest) < 9) {
        if (sq(dest, meadow.drop) < 4) w.homeHP = Math.max(0, w.homeHP - ranks[u.kind].damage)
        else if (sq(dest, battle.door) < 4 && w.town.hall) {
          const b = w.town.perimeter[0] ?? w.town.sites[0]
          if (b) {
            b.loss = (b.loss ?? 0) + ranks[u.kind].damage
            if (b.loss >= durability(b)) {
              w.town.perimeter = w.town.perimeter.filter((v) => v !== b)
              w.town.sites = w.town.sites.filter((v) => v !== b)
              w.razed++
            }
          }
        } else if (targetTown && sq(dest, targetTown) < 4)
          targetTown.hp = Math.max(0, targetTown.hp - ranks[u.kind].damage)
      }
      if (!t.ally) {
        for (const a of s.sites)
          if (a.kind === 'tower' && complete(a) && sq(a, u.position) < 100) u.hp -= 4 * (a.level ?? 1)
        if (s.hallLevel >= 2 && sq(meadow.hall, u.position) < 100) u.hp -= 4
        for (const ship of r.ships)
          if (sq(ship, u.position) < 100) {
            u.hp -= 4 * ((ship.kind ? 3 : 0) + ship.army.filter((a) => a.kind === 'archer').length)
            if (sq(ship, u.position) < (range + 2) ** 2) ship.hp -= ranks[u.kind].damage
          }
      }
    }
    if (s.tick && s.tick % (cfg.tick * 30) === 0)
      for (const k of resources) {
        r.income[k] = r.delivered[k] * 2
        r.delivered[k] = 0
      }
    if (s.tick % cfg.tick === 0) {
      for (const a of guardGroup) {
        const foe = t.army.find(
          (v) => v.hp > 0 && sq(v.position, a.position) < (ranks[a.kind].range + 1) ** 2,
        )
        if (foe && a.hp && a.attack <= s.tick - cfg.tick) {
          foe.hp -= ranks[a.kind].damage
          a.aim = { ...foe.position }
          a.attack = s.tick
        }
      }
      t.army = t.army.filter((u) => u.hp > 0)
      if (!t.hp) t.army = []
    }
  }
  if (r.towns.length) {
    const old = w.army.length
    w.army = w.army.filter((a) => a.hp > 0)
    w.losses += old - w.army.length
    w.guards = w.guards.filter((a) => a.hp > 0)
  }
}
