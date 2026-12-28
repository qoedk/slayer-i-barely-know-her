import { field, operations as op, choreography as cue, type Mark } from '../data/stories'
import { district, locationOf as at } from '../data/storyMaps'
import type { State } from './harbour'
import type { Point } from '../data/harbour'
import { militaryCommand, type Fighter } from './battle'
import type { Battle } from './storyBattle'
import { resolve, type Run } from './stories'
import { closeTo, ranksAt, screen } from './storyEvents'
import { route } from './paths'

// For the public procession issue normal movement orders to a separate file
// of riders. They join the player's command after the passage is complete.
function proceed(s: State, u: Fighter, p: Point) {
  if (!u.sortie) {
    // Release Stand Ground exactly as a manual march does, including
    // the previous orders and the post acquired during the wait.
    militaryCommand(s, { type: 'march', ids: [u.id], target: p })
    return
  }
  u.home = { ...p }
  u.path = route(u.position, p, s.sites)
  u.action = 'move'
  u.pending = []
}
export function paradeGuard(s: State, b: Battle, post: 'heralds' | 'reverse', court: number) {
  const clear = post === 'heralds'
  const origin = clear ? district.street.west : district.street.approach
  const riders = ranksAt(s, origin, clear ? op.escort : op.guard, court, 'horse')
  b.delegation = { post, ids: riders.map((u) => u.id), returning: false }
}
export function passGuard(s: State, b: Battle) {
  const file = b.delegation
  if (!file) return true
  const company = s.war.army.filter((u) => u.hp && file.ids.includes(u.id))
  if (!company.length) {
    b.lost = 'column'
    return false
  }
  const reverse = file.post === 'reverse'
  const goal = reverse ? (file.returning ? district.street.approach : at('reverse')) : district.street.east
  if (!file.moving) {
    // Let the player clear the approach before signalling the escort.
    // Otherwise an early patrol could kill the whole file off camera.
    if (!b.flags[0]) return false
    file.moving = true
    for (const u of company) proceed(s, u, goal)
    return false
  }
  const together = company.some((u) => closeTo(u.position, goal, field.radius))
  if (!together) {
    if (s.tick % cue.tempo === 0) {
      for (const u of company)
        if (!u.path.length && !closeTo(u.position, goal, field.radius)) proceed(s, u, goal)
    }
    return false
  }
  if (reverse && !file.returning) {
    if (!b.flags[0]) return false
    // The road owner turns the head of the file back towards the town.
    b.reversedAt = s.tick
    file.returning = true
    for (const u of company) proceed(s, u, district.street.approach)
    return false
  }
  return true
}
export function blockade(s: State, b: Battle) {
  // The pursuers are on the opposite bank to the lawful bearer of the
  // fan. The market buys ten seconds, even after the player changes posts.
  const heralds = b.scheme === 'fan'
  const origin = heralds ? district.street.west : district.street.turn
  b.block = s.tick + op.block
  b.pursuers = screen(s, b, origin, origin, op.guards).map((u) => u.id)
  b.crossed = []
}
export function pursuit(s: State, b: Battle) {
  if (!b.pursuers || !b.crossed || !b.block || s.tick < b.block) return
  const bridge = at('crossing')
  const goal = at(b.scheme === 'fan' ? 'fan' : 'escort')
  for (const g of s.war.guards) {
    if (!b.pursuers.includes(g.id) || !g.hp) continue
    const across = b.crossed.includes(g.id)
    if (across) continue
    if (closeTo(g.position, bridge, field.radius)) {
      b.crossed.push(g.id)
      proceed(s, g, goal)
    } else if (s.tick === b.block || (!g.path.length && s.tick % cue.tempo === 0)) proceed(s, g, bridge)
  }
}
export function takeFan(s: State, b: Battle, r: Run, mark: Mark) {
  const { out, contender } = resolve(r)
  const royal = mark === 'escort'
  const escort = ranksAt(s, at(mark), op.escort, royal ? out : contender, royal ? 'horse' : 'foot')
  b.bearerGuard = escort.map((u) => u.id)
  const fan = b.cargo.find((c) => c.source === mark)!
  fan.id = escort[0]!.id
  fan.at = { ...escort[0]!.position }
  b.assists.push(mark)
}
