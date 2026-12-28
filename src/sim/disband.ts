import { resources } from '../data/settlement'
import { freight } from './accounts'
import { carrying } from './crowns'
import type { State } from './harbour'
import { balanceBoats, cargo, fisher } from './realm'

export type UnitSelection = { crew: number[]; army: number[]; boats: number[] }
export type DisbandOrder = UnitSelection & { type: 'disband' }

// Never trust the counts in a panel. Look up living members of the player's
// field groups both when drawing the confirmation and when applying its order.
export function disbandPlan(s: State, selected: UnitSelection) {
  const order: DisbandOrder = { type: 'disband', crew: [], army: [], boats: [] }
  const crew = new Set(selected.crew)
  const army = new Set(selected.army)
  const boats = new Set(selected.boats)
  const boarding = new Set<number>()
  // Chapter objectives keep references to carriers, rescue parties and
  // chartered vessels between phases, including when a party changes hands.
  const scripted = !!s.realm.setup.theatre
  let protectedCount = 0
  let goods = 0
  if (s.war.yrsa.board !== undefined) boarding.add(s.war.yrsa.board)
  for (const w of s.workers) {
    if (w.aboard === -1) continue
    if (w.board !== undefined) boarding.add(w.board)
    if (!crew.has(w.id)) continue
    if (scripted || w.captive || w.aboard !== undefined || w.board !== undefined) {
      protectedCount++
      continue
    }
    order.crew.push(w.id)
    goods += w.cargo?.amount ?? 0
    for (const k of resources) goods += w.held?.[k] ?? 0
  }
  for (const u of s.war.army) {
    if (u.hp <= 0) continue
    if (u.board !== undefined) boarding.add(u.board)
    if (!army.has(u.id)) continue
    if (scripted || u.kind === 'queen' || u.board !== undefined || u.passengers?.length || carrying(s, u.id)) {
      protectedCount++
      continue
    }
    order.army.push(u.id)
  }
  for (const v of s.realm.ships) {
    if (v.hp <= 0 || !boats.has(v.id)) continue
    if (scripted || cargo(v) || s.aboard === v.id || boarding.has(v.id)) {
      protectedCount++
      continue
    }
    order.boats.push(v.id)
    goods += v.catch ?? 0
  }
  const count = order.crew.length + order.army.length + order.boats.length
  return { order, count, protectedCount, goods }
}

export function disband(s: State, selected: DisbandOrder) {
  const { order } = disbandPlan(s, selected)
  for (const id of order.crew) {
    const w = s.workers[id]!
    if (w.cargo) freight(s.stock, w.cargo.kind, -w.cargo.amount, 'disband')
    for (const k of resources) if (w.held?.[k]) freight(s.stock, k, -w.held[k]!, 'disband')
    // Worker slots are stable. Recruitment can reuse the same slot and
    // waterfront resident without inheriting the old job or goods.
    w.aboard = -1
    w.struck = w.alert = w.foe = w.swing = w.hp = undefined
    w.job = { type: 'idle' }
    w.pending = []
    w.path = []
    w.cargo = w.held = w.destination = undefined
  }
  if (order.crew.length) s.escort = s.escort.filter((id) => !order.crew.includes(id))
  if (order.army.length) s.war.army = s.war.army.filter((u) => !order.army.includes(u.id))
  if (!order.boats.length) return order
  const docks = new Set<number>()
  s.realm.ships = s.realm.ships.filter((v) => {
    if (!order.boats.includes(v.id)) return true
    if (v.catch) freight(s.stock, v.freight ?? 'grain', -v.catch, 'disband')
    if (v.kind === fisher && v.port !== undefined) docks.add(v.port)
    return false
  })
  for (const site of s.sites) if (docks.has(site.id)) balanceBoats(s, site)
  return order
}
