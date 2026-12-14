import { supplyCamps, realm, direct, councilTick, standard, type Setup, type Directive } from './realm'
import { meadow } from '../data/settlement'
import { battle } from '../data/battle'
import { targets } from './rival'
// Frostholm Hall is wider than an ordinary plot.
const keepSize = 2.3
import { generate } from './terrain'
import { decree, courtTick, type Decree } from './court'
import { battleTick, skirmish, type MilitaryOrder } from './battle'
import { expedition, scout } from './scouting'
import { harbourDay } from './life'
import { settings as cfg, type Point, type Age } from '../data/harbour'
import { landing, route, walk } from './paths'
import { settlement, economyTick, type Command } from './settlement'
export { landing } from './paths'

export type Order =
  | Directive
  | { type: 'court'; decree: Decree }
  | Command
  | MilitaryOrder
  | { type: 'assist' }
  | { type: 'stopQueen' }
  | { type: 'move'; target: Point; escort?: number[]; append?: boolean }
  | { type: 'age'; age: Age }
export function start(setup: Setup = standard) {
  generate(setup.seed, [], setup.mode)
  const war = skirmish()
  war.difficulty = setup.temper
  war.aggressive = !!setup.temper
  const map = realm(setup),
    village = settlement()
  supplyCamps(map, village.nodes)
  return {
    realm: map,
    ...village,
    war,
    ...expedition(),
    village: harbourDay(),
    tick: 0,
    escort: [] as number[],
    position: { ...cfg.spawn } as Point,
    path: [] as Point[],
    waypoints: [] as Point[],
    age: cfg.initialAge,
  }
}
export type State = ReturnType<typeof start>
export function step(s: State, orders: Order[] = []) {
  if (!s.war.homeHP) return
  courtTick(s)
  const commands: Command[] = []
  const military: MilitaryOrder[] = []
  for (const cmd of orders) {
    if (cmd.type === 'realm') {
      direct(s, cmd)
      continue
    }
    if (cmd.type === 'assist') continue
    if (cmd.type === 'court') decree(s, cmd.decree)
    else if (cmd.type === 'age') s.age = cmd.age
    else if (cmd.type === 'stopQueen') {
      s.path = []
      s.waypoints = []
      s.escort = []
    } else if (cmd.type === 'move') {
      if (!s.war.yrsa.hp) continue
      if (!Number.isFinite(cmd.target.x) || !Number.isFinite(cmd.target.z)) continue
      s.escort = cmd.escort ?? []
      if (cmd.append && (s.path.length || s.waypoints.length)) s.waypoints.push({ ...cmd.target })
      else {
        s.waypoints = []
        s.path = route(s.position, landing(cmd.target, s.sites).target, s.sites)
      }
    } else if (
      cmd.type === 'march' ||
      cmd.type === 'assault' ||
      cmd.type === 'enlist' ||
      cmd.type === 'withdraw' ||
      cmd.type === 'recall' ||
      cmd.type === 'halt' ||
      cmd.type === 'scout'
    )
      military.push(cmd)
    else commands.push(cmd)
  }
  if (!s.path.length && s.waypoints.length)
    s.path = route(s.position, landing(s.waypoints.shift()!, s.sites).target, s.sites)
  const advance = economyTick(
    s,
    commands,
    orders.some((cmd) => cmd.type === 'assist'),
  )
  if (advance) walk(s.position, s.path, cfg.speed / cfg.tick)
  councilTick(s)
  battleTick(s, military)
  // Pursuit, knockback and formation spacing can move units off the navigation grid.
  // Nobody stands inside a building, ours or Frostholm's.
  const rival = s.captured ? [] : [...targets(s.war.town), { ...battle.keep, size: keepSize }]
  if (s.sites.length || rival.length) {
    const outside = (p: Point) => {
      for (const v of [...s.sites, ...rival]) {
        const gap = 'size' in v ? v.size : meadow.clearance
        const x = p.x - v.x,
          z = p.z - v.z
        if (Math.abs(x) >= gap || Math.abs(z) >= gap) continue
        if (Math.abs(x) > Math.abs(z)) p.x = v.x + (x < 0 ? -1 : 1) * gap
        else p.z = v.z + (z < 0 ? -1 : 1) * gap
      }
    }
    outside(s.position)
    for (const a of s.war.army) outside(a.position)
    for (const a of s.war.guards) outside(a.position)
    for (const a of s.workers) if (!a.aboard && a.job.type !== 'home') outside(a.position)
    for (const town of s.realm.towns) {
      for (const a of town.army) outside(a.position)
      for (const a of town.hands) outside(a.position)
    }
  }
  scout(s)
  s.tick++
}
