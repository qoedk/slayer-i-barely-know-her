import { house } from '../data/dynasty'
import { ranks } from '../data/battle'
import { shadows as rule } from '../data/shinobi'
import { settings as cfg, type Point } from '../data/harbour'
import type { State } from './harbour'
import type { Fighter } from './battle'
import { complete } from './settlement'
import { sq } from './terrain'

export type Screen = Point & { until: number; hits: number }
export type Ruse = { ready: number; tower?: Screen }
export const ruse = (): Ruse => ({ ready: 0 })
export function shinobi(s: State, u: Fighter, rival = false) {
  return (
    u.kind === 'seer' && u.role !== 1 && !!house(rival ? s.realm.setup.rival : s.realm.setup.faction).shinobi
  )
}
function scoutSees(army: Fighter[], p: Point) {
  return army.some(
    (v) =>
      v.hp > 0 && (v.kind === 'scout' || v.role === 3 || v.survey) && sq(v.position, p) <= rule.scout ** 2,
  )
}
export function deploy(s: State, u: Fighter, rival: boolean) {
  const side = rival ? s.war.enemyRuse : s.war.ruse
  if (!u.hp || !shinobi(s, u, rival) || side.ready > s.tick) return
  side.ready = s.tick + rule.rest * cfg.tick
  side.tower = { ...u.position, hits: rule.hits, until: s.tick + rule.duration * cfg.tick }
}
export function screens(s: State) {
  const w = s.war
  for (const rival of [false, true]) {
    const side = rival ? w.enemyRuse : w.ruse
    const foes = rival ? w.army : w.guards
    if (side.tower && (side.tower.until <= s.tick || scoutSees(foes, side.tower))) side.tower = undefined
    if (
      rival &&
      side.ready <= s.tick &&
      w.difficulty &&
      s.court.active.frost <= s.tick &&
      house(s.realm.setup.rival).shinobi
    ) {
      const agent = w.guards.find(
        (u) =>
          shinobi(s, u, true) &&
          foes.some((v) => v.hp && !v.hidden && sq(v.position, u.position) <= rule.deploy ** 2) &&
          !scoutSees(foes, u.position),
      )
      if (agent) deploy(s, agent, true)
    }
  }
}
// A paper lookout has no collision, sight, housing or capture weight. Each fooled
// attacker spends a real attack cooldown, including the shot that tears it down.
export function fooled(s: State, u: Fighter, ours: boolean) {
  const side = ours ? s.war.enemyRuse : s.war.ruse
  const p = side.tower
  if (
    !p ||
    u.cool ||
    u.kind === 'scout' ||
    u.kind === 'queen' ||
    u.kind === 'ram' ||
    u.kind === 'catapult' ||
    u.role === 3
  )
    return false
  const rank = ranks[u.kind]
  if (sq(u.position, p) > (rank.range + 1) ** 2) return false
  u.attack = s.tick
  u.cool = rank.cooldown
  u.aim = u.target = { x: p.x, z: p.z }
  if (!--p.hits) side.tower = undefined
  return true
}
// Resolve concealment after movement, contact and knockback. Both armies then
// choose targets from the same visibility snapshot on the next tick.
export function conceal(s: State) {
  const w = s.war
  for (const rival of [false, true]) {
    if (!house(rival ? s.realm.setup.rival : s.realm.setup.faction).shinobi) continue
    const army = rival ? w.guards : w.army
    const foes = rival ? w.army : w.guards
    const queen = rival ? w.yrsa : w.hilda
    const sites = rival ? s.sites : w.town.sites
    for (const u of army) {
      if (!shinobi(s, u, rival)) continue
      const p = u.position
      const close = (v: Fighter) => v.hp > 0 && sq(v.position, p) <= rule.detection ** 2
      const exposed =
        u.moving ||
        u.path.length ||
        u.attack === s.tick ||
        u.struck === s.tick ||
        u.board !== undefined ||
        (u.burning ?? -1) >= s.tick ||
        w.crown?.carrier === u.id ||
        (u.restAt && sq(u.restAt, p) > 0) ||
        (!(rival && s.aboard) && close(queen)) ||
        foes.some(close) ||
        scoutSees(foes, p) ||
        s.realm.towns.some((t) => t.ally === rival && t.army.some(close)) ||
        sites.some((v) => v.kind === 'tower' && complete(v) && sq(v, p) <= rule.tower ** 2) ||
        (!rival && w.town.perimeter.some((v) => v.kind === 'tower' && sq(v, p) <= rule.tower ** 2))
      if (exposed) {
        u.restAt = undefined
        u.still = 0
        u.hidden = false
      } else {
        u.restAt ??= { ...p }
        u.still = Math.min((u.still ?? 0) + 1, rule.still * cfg.tick)
        u.hidden = u.still >= rule.still * cfg.tick
      }
    }
  }
}
