import { ranks } from '../data/battle'
import { campaignRules as rules } from '../data/saga'
import { region } from '../data/realm'
import type { State } from './harbour'
import type { Fighter } from './battle'
import { landing, route } from './paths'
import { complete, type Site } from './settlement'
import { sq } from './terrain'

export function stop(u: Fighter) {
  u.pending = []
  u.path = []
  u.action = 'hold'
  u.sieging = u.moving = false
  u.foe = u.focus = u.alert = u.board = u.tower = undefined
  u.target = u.station = u.detourGoal = undefined
  u.file = u.detour = u.patrol = undefined
}

export function stand(u: Fighter) {
  if (u.kind === 'scout') return
  stop(u)
  u.station = { ...u.position }
}

export function assignWatch(s: State, tower: Site, ids: number[]) {
  if (tower.kind !== 'tower' || !complete(tower)) return
  let spaces =
    rules.garrison.capacity -
    (tower.garrison?.length ?? 0) -
    s.war.army.filter((u) => u.tower === tower.id).length
  const door = landing(tower, s.sites).target
  for (const u of s.war.army) {
    if (spaces <= 0) break
    if (!ids.includes(u.id) || !u.hp || u.kind !== 'archer' || u.tower === tower.id) continue
    const path = route(u.position, door, s.sites)
    if (sq(path.at(-1) ?? u.position, tower) > rules.garrison.reach ** 2) continue
    stop(u)
    u.tower = tower.id
    u.path = path
    u.action = 'move'
    spaces--
  }
}

export function enterWatch(s: State) {
  if (!s.war.army.some((u) => u.tower !== undefined)) return
  for (const u of [...s.war.army]) {
    if (u.tower === undefined || !u.hp) continue
    const tower = s.sites.find((v) => v.id === u.tower && v.kind === 'tower' && complete(v))
    if (!tower || (tower.garrison?.length ?? 0) >= rules.garrison.capacity) {
      stop(u)
      continue
    }
    if (sq(u.position, tower) > rules.garrison.reach ** 2) {
      if (!u.path.length) stop(u)
      continue
    }
    stop(u)
    u.position = { x: tower.x, z: tower.z }
    tower.garrison ??= []
    tower.garrison.push(u)
    s.war.army.splice(s.war.army.indexOf(u), 1)
  }
}

export function releaseWatch(s: State, tower: Site, destroyed = false) {
  for (const u of s.war.army) if (u.tower === tower.id) stop(u)
  for (const [i, u] of (tower.garrison ?? []).entries()) {
    const gap = region.unit
    const exit = { x: tower.x + (i % 2 ? gap : -gap), z: tower.z + (i < 2 ? gap : -gap) }
    u.position = landing(exit, s.sites).target
    if (destroyed) u.hp = Math.min(u.hp, Math.ceil(ranks[u.kind].hp * rules.garrison.survival))
    s.war.army.push(u)
  }
  delete tower.garrison
}
