import { flight, flying } from '../data/flight'
import { region, homeTerritory } from '../data/realm'
import type { Point } from '../data/harbour'
import type { State } from './harbour'
import type { Fighter } from './battle'
import { weight } from './settlement'
import { stop } from './watch'
import { clear } from './paths'
import { cell, centre, passable, sq, water } from './terrain'

export function flightPoint(p: Point) {
  return {
    x: Math.min(region.east, Math.max(region.west, p.x)),
    z: Math.min(region.south, Math.max(region.north, p.z)),
  }
}
export function loadSize(u: Fighter) {
  return u.passengers?.reduce((n, v) => n + weight(v.kind), 0) ?? 0
}
export function dropZone(s: State, u: Pick<Fighter, 'position' | 'path'>) {
  const p = u.position
  if (water(p) || u.path.length) return
  const q = homeTerritory(p) ? { ...p } : centre(cell(p))
  if (homeTerritory(p) ? !clear(q, s.sites) : !passable(cell(q))) return
  if (s.realm.works.some((v) => (v.kind === 'wall' || v.kind === 'gate') && sq(v, q) < flight.landing ** 2))
    return
  if ([...s.sites, ...s.war.town.sites, ...s.war.town.perimeter].some((v) => sq(v, q) < flight.landing ** 2))
    return
  return q
}
export function airTransfer(s: State, ids: number[], unload: boolean) {
  const army = s.war.army
  const selected = army.some((v) => !flying(v.kind) && ids.includes(v.id))
  for (const ship of army.filter((v) => v.kind === 'airlift' && v.hp && ids.includes(v.id))) {
    if (unload) {
      const p = dropZone(s, ship)
      if (!p) continue
      for (const v of ship.passengers ?? []) {
        v.position = { ...p }
        v.home = { ...p }
        army.push(v)
      }
      delete ship.passengers
      continue
    }
    if (ship.path.length) continue
    const eligible = army.filter(
      (v) =>
        !flying(v.kind) &&
        v.hp &&
        !v.myth &&
        !v.board &&
        !v.tower &&
        (s.contest || v.kind !== 'scout') &&
        v.kind !== 'queen' &&
        (!selected || ids.includes(v.id)) &&
        sq(v.position, ship.position) <= flight.radius ** 2,
    )
    eligible.sort((a, b) => sq(a.position, ship.position) - sq(b.position, ship.position) || a.id - b.id)
    for (const v of eligible) {
      if (loadSize(ship) + weight(v.kind) > flight.capacity) continue
      stop(v)
      v.snatch = undefined
      v.hidden = false
      v.still = 0
      ;(ship.passengers ??= []).push(v)
      army.splice(army.indexOf(v), 1)
    }
  }
}
