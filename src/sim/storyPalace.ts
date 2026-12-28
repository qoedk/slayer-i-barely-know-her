import { region } from '../data/realm'
import { factionSlug } from '../data/dynasty'
import { field, palace as p, operations as op, type Mark } from '../data/stories'
import { locationOf as at } from '../data/storyMaps'
import type { Point } from '../data/harbour'
import type { State } from './harbour'
import { route } from './paths'
import { landowner, type Run } from './stories'
import type { Battle } from './storyBattle'
import { closeTo, ranksAt } from './storyEvents'

const sari = factionSlug('india')!,
  shah = factionSlug('persia')!
export type Siege = {
  stair: boolean
  loads: number
  escort: number[]
  advance: number[]
  perimeter: number[]
  vanguard: number[]
  arrived: number[]
  entered?: number
  sent?: number
}
export function palaceAssault(s: State, b: Battle, r: Run) {
  b.entry = r.orders[0] === 'A' ? 'rose' : 'jewels'
  const stair = r.orders[7] === 'A'
  const rose = b.entry === 'rose'
  const start = at(b.entry)
  const troop = rose
    ? ranksAt(s, start, p.charge, sari, 'horse', true)
    : [
        ...ranksAt(s, start, op.escort, sari, 'elephant', true),
        ...ranksAt(s, { x: start.x, z: start.z - region.unit }, p.charge - op.escort, sari, 'foot', true),
      ]
  const perimeter = ranksAt(s, at('perimeter'), stair ? op.guard : p.pickets, sari, 'foot', true)
  const archers = ranksAt(s, at('throne'), p.ward, sari, 'bows', true)
  b.siege = {
    stair,
    loads: 0,
    escort: [],
    advance: troop.map((u) => u.id),
    perimeter: perimeter.map((u) => u.id),
    vanguard: archers.map((u) => u.id),
    arrived: [],
  }
  b.control!.keys = sari
  b.control!.perimeter = sari
  b.control![b.entry] = sari
  b.control![stair ? 'supply' : 'cover'] = stair ? shah : landowner(r, 'gate')
}
// A single company is already on the map when the chapter opens. Send it
// through the entrance won at lunch. An early interception stays effective.
export function unlock(s: State, b: Battle, r: Run, mark: 'supply' | 'cover') {
  const siege = b.siege!
  const way = at(mark)
  const support = siege.stair
    ? ranksAt(s, way, p.valets, shah, 'foot')
    : ranksAt(s, way, op.escort, landowner(r, 'gate'), 'bows')
  siege.escort = support.map((u) => u.id)
  b.assists.push(mark)
  siege.sent = s.tick
  const path = b.entry === 'rose' ? p.escapeRose : p.escapeJewel
  for (const u of s.war.guards) {
    if (!u.hp || !siege.advance.includes(u.id)) continue
    let from: Point = u.position
    u.path = []
    for (const via of path) {
      u.path.push(...route(from, via, s.sites))
      from = via
    }
    u.home = { ...from }
  }
}
export function palaceGate(b: Battle) {
  const siege = b.siege!
  b.warning = 'throne'
  b.caution = b.entry
  b.reserve = [...siege.advance]
  b.sent = siege.sent
}
export function occupation(s: State, b: Battle, mark: Mark) {
  const siege = b.siege!
  if (!s.war.yrsa.hp) b.lost = 'shah'
  const atDoor =
    !s.aboard &&
    closeTo(s.position, at(mark), field.radius) &&
    (mark !== 'perimeter' || s.position.x > p.gate.x)
  b.flags[0] = !!b.flags[0] && atDoor
  if (mark === 'supply' && b.flags[0] && b.held + 1 > siege.loads * p.relay && (b.held + 1) % p.relay === 0) {
    siege.loads++
    s.stock.grain += p.grain
    s.stock.timber += p.timber
    s.stock.ore += p.ore
  }
  if (mark !== 'throne') return atDoor
  const target = at('throne')
  if (atDoor) siege.entered ??= s.tick
  for (const g of s.war.guards) {
    if (!siege.entered || !g.hp || !siege.advance.includes(g.id)) continue
    if (closeTo(g.position, target, field.radius) && !siege.arrived.includes(g.id)) siege.arrived.push(g.id)
    if (g.home.x === target.x && g.home.z === target.z) continue
    const mustering = g.path.at(-1) ?? g.position
    g.home = { ...target }
    g.path.push(...route(mustering, target, s.sites))
  }
  if (b.held && !b.flags[0]) b.turns = (b.turns ?? 0) + 1
  b.bar = b.flags[0] ? b.held + 1 : 0
  return b.flags[0]
}
