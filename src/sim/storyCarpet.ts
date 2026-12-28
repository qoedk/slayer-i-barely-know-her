import { factionSlug } from '../data/dynasty'
import { flight } from '../data/flight'
import { region } from '../data/realm'
import { campaignRules } from '../data/saga'
import { evening, field, operations as op, type Mark } from '../data/stories'
import { locationOf as at } from '../data/storyMaps'
import { airTransfer, dropZone } from './airlift'
import type { Fighter } from './battle'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import { closeTo, screen, soldier } from './storyEvents'
import { resolve, type Run } from './stories'

const shah = factionSlug('persia')!,
  sari = factionSlug('india')!
export const royalLift = (s: State, b: Battle) =>
  s.war.army.find((u) => u.kind === 'airlift' && u.id === b.navy && u.hp > 0)

export function palaceWall(s: State, b: Battle, open: boolean) {
  for (let z: number = evening.north; z <= evening.south; z += region.unit) {
    const kind = z === evening.gate ? 'gate' : 'wall'
    s.realm.works.push({
      kind,
      hp: campaignRules.workHP[kind],
      rival: !(open && kind === 'gate'),
      service: true,
      x: evening.wall,
      z,
    })
  }
  ;(b.control ??= {}).gate = open ? shah : sari
  if (!open) b.navy = soldier(s, at('checkpoint'), 'airlift', shah).id
}

export function admissions(s: State, b: Battle, r: Run) {
  const hostess = resolve(r).hostess === 'Sari'
  const first = screen(s, b, evening.picket, evening.picket, op.guards, sari)
  const rear = screen(s, b, evening.site, at('checkpoint'), op.guards, sari, hostess ? 'horse' : 'foot')
  if (hostess) first.push(...screen(s, b, at('switchback'), at('switchback'), op.guards, sari))
  b.guards = [...first, ...rear].map((u) => u.id)
}
export function boardingParty(s: State, b: Battle) {
  const air = royalLift(s, b)
  return s.war.army.filter(
    (u) =>
      u.hp &&
      u.role === 2 &&
      u.kind !== 'scout' &&
      !u.tower &&
      !u.board &&
      !!air &&
      closeTo(u.position, air.position, flight.radius),
  )
}
export function garden(s: State) {
  const p = at('carpet')
  for (const [dx, dz] of evening.alternate) {
    const landing = dropZone(s, { position: { x: p.x + dx, z: p.z + dz }, path: [] })
    if (landing && closeTo(landing, p, evening.garden)) return landing
  }
}
// The same hull stays selected throughout the crossing. An interrupted or
// obstructed flight still has its passengers, so the player can try again.
export function crossing(s: State, b: Battle, mark: Mark, here: Fighter[][]) {
  const air = royalLift(s, b)
  if (!s.war.yrsa.hp) b.lost = 'shah'
  if (mark === 'ridge' || mark === 'checkpoint') {
    if (!air) b.lost = 'column'
    if (s.war.army.filter((u) => u.hp && u.role === 2 && u.kind !== 'scout').length < evening.escort)
      b.lost = 'guard'
    const ready =
      !s.aboard &&
      (mark === 'ridge'
        ? !!here[0]!.some((u) => u.role === 2) && closeTo(s.position, at(mark), field.radius)
        : !!air &&
          closeTo(s.position, air.position, flight.radius) &&
          boardingParty(s, b).length >= evening.escort)
    b.flags[0] = !!b.flags[0] && ready
    if (mark === 'checkpoint') b.flags[1] = !!b.flags[1] && here[1]!.some((u) => u.role === 2)
    return ready
  }
  if (!b.landed) {
    if (!air || !air.passengers?.length || s.aboard !== air.id) {
      b.lost = 'column'
      return false
    }
    s.position = { ...air.position }
    s.war.yrsa.position = { ...air.position }
    const target = dropZone(s, air)
    b.flags[0] = false
    if (!target || !closeTo(target, at('carpet'), evening.garden)) return false
    const party = air.passengers.map((u) => u.id)
    airTransfer(s, [air.id], true)
    if (air.passengers?.length) return false
    b.landed = party
    s.position = { ...target }
    s.war.yrsa.position = { ...target }
    s.aboard = undefined
    return false
  }
  const survivors = s.war.army.filter((u) => u.hp && b.landed!.includes(u.id))
  if (!survivors.length) b.lost = 'guard'
  const inside = (p: State['position']) => p.x > evening.wall && closeTo(p, at(mark), evening.approach)
  b.flags[0] = !!b.flags[0] && inside(s.position) && survivors.some((u) => inside(u.position))
  return b.flags[0]
}
export function embark(s: State, b: Battle) {
  const v = royalLift(s, b)!
  airTransfer(s, [v.id, ...boardingParty(s, b).map((u) => u.id)], false)
  b.crewIds = v.passengers?.map((u) => u.id)
  if (!b.crewIds || b.crewIds.length < evening.escort) {
    b.lost = 'guard'
    return
  }
  s.path = []
  s.escort = []
  s.waypoints = []
  s.war.yrsa.board = undefined
  s.position = { ...v.position }
  s.war.yrsa.position = { ...v.position }
  s.aboard = v.id
}
export function openGate(s: State, b: Battle) {
  const gate = s.realm.works.find((w) => w.service && w.kind === 'gate')
  if (gate) gate.rival = false
  b.control!.gate = shah
}
