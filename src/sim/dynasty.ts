import { change } from './accounts'
import { dynasty as d, house } from '../data/dynasty'
import { settings as cfg, type Point } from '../data/harbour'
import type { State } from './harbour'
import { complete, durability, type Site } from './settlement'
import { sq } from './terrain'
import { ranks, type Troop } from '../data/battle'
import type { Fighter } from './battle'
export const dynastyState = () => ({
  aether: d.start,
  skills: [] as number[],
  tech: [] as number[],
  ready: [0, 0, 0],
  shield: 0,
  haste: 0,
  fort: 0,
  siege: 0,
  shrines: [] as number[],
})
export const faction = (s: State) => house(s.realm.setup.faction)
export const active = (v: Site) =>
  v.kind === 'obelisk' && complete(v) && (v.loss ?? 0) <= durability(v) * d.threshold
export const radiant = (s: State, p: Point, rival = false) =>
  (rival ? house(s.realm.setup.rival) : faction(s)).monuments &&
  (rival ? s.war.town.sites : s.sites).some((v) => active(v) && sq(v, p) <= d.radius ** 2)
export const magic = (kind: string) => ['mage', 'wizard', 'witch', 'warlock', 'solar'].includes(kind)
export const mana = (kind: Troop) => (magic(kind) ? 10 : 0)
export const has = (s: State, i: number) => s.realm.path.tech[Math.floor(i / 2)] === i
export function flow(s: State, rival = false) {
  const p = rival ? s.war.town : s.realm.path
  return (
    (p.shrines.filter((i) => (rival ? s.forts[i]?.rival : s.forts[i]?.banner)).length * d.shrine +
      (rival ? s.war.town.sites : s.sites)
        .filter(active)
        .reduce((n, v) => n + d.monument * (1 + ((v.level ?? 1) - 1) / 10), 0)) *
    (p.tech[2] === 5 ? d.bonus : 1)
  )
}
export function schoolTick(s: State) {
  const p = s.realm.path
  if (s.war.aggressive && s.war.town.hall && s.war.hilda.hp) rivalPowers(s)
  change(p, 'aether', Math.min(d.limit, Math.round((p.aether + flow(s)) * 1000) / 1000) - p.aether, 'income')
  for (const a of s.war.army)
    if (a.kind === 'witch' && a.hp) {
      const ally = [...s.war.army, s.war.yrsa]
        .filter(
          (u) => u.hp && u.hp < ranks[u.kind].hp && sq(u.position, a.position) <= ranks.witch.range ** 2,
        )
        .sort((a, b) => a.hp - b.hp)[0]
      if (ally) ally.hp = Math.min(ranks[ally.kind].hp, ally.hp + d.medic)
    }
}
export function spellHit(s: State, u: Fighter, v: Fighter) {
  const until = s.tick + d.curse * cfg.tick
  if (v.kind === 'warden') return
  if (u.kind === 'mage') v.slow = until
  if (u.kind === 'warlock') v.hex = until
  if (u.kind === 'solar') v.burning = until
}
function rivalPowers(s: State) {
  const town = s.war.town
  const queen = s.war.hilda
  const army = [queen, ...s.war.guards]
  const nearby = [
    ...s.war.army,
    ...(!s.aboard ? [s.war.yrsa] : []),
    ...s.realm.towns.filter((t) => t.ally || (s.realm.setup.mode === 1 && !t.outpost)).flatMap((t) => t.army),
  ].filter((u) => u.hp && !u.hidden && sq(u.position, queen.position) <= d.pulse ** 2)
  const wounded = army.filter((u) => u.hp && u.hp <= ranks[u.kind].hp - d.heal)
  const local = wounded.filter((u) => sq(u.position, queen.position) <= d.pulse ** 2)
  const rule = house(s.realm.setup.rival)
  const plan = [
    rule.regroup || rule.forestSpeed ? 1 : 0,
    rule.escort || nearby.length ? 3 : 2,
    rule.monuments ? 4 : 5,
  ]
  while (town.skills.length < town.level) town.skills.push(plan[town.skills.length]!)
  // Never spend a defensive power on an empty field or a hidden unit.
  for (const i of town.skills) {
    const tier = Math.floor(i / 2)
    if (town.ready[tier]! > s.tick || town.aether < d.blessing[i]!) continue
    const engaged = s.war.guards.some((g) => g.raid && g.attack >= s.tick - cfg.tick)
    if (i === 0 && local.length) {
      for (const u of local) u.hp = Math.min(ranks[u.kind].hp, u.hp + d.heal)
    } else if (i === 1 && s.war.wave?.launched && s.war.guards.some((g) => g.raid && g.path.length)) {
      town.haste = s.tick + d.shield * cfg.tick
    } else if (i === 2 && (engaged || nearby.length)) {
      town.shield = s.tick + d.shield * cfg.tick
    } else if (i === 3 && nearby.length) {
      for (const u of nearby) u.hex = s.tick + d.shield * cfg.tick
    } else if (i === 4 && nearby.length) {
      for (const u of nearby) u.burning = s.tick + d.curse * cfg.tick
    } else if (i === 5 && wounded.length >= d.aiBudget) {
      for (const u of army) if (u.hp) u.hp = ranks[u.kind].hp
    } else continue
    change(town, 'aether', -d.blessing[i]!, 'blessing')
    town.ready[tier] = s.tick + d.rest[tier]! * cfg.tick
    break
  }
}
export function pathOrder(s: State, action: string, i: number) {
  const r = s.realm,
    p = r.path,
    tier = Math.floor(i / 2)
  if (!Number.isInteger(i) || i < 0) return
  if (action === 'shrine' && s.forts[i]?.banner && !p.shrines.includes(i) && r.stone >= d.fortCost) {
    change(r, 'stone', -d.fortCost, 'shrine')
    p.shrines.push(i)
  }
  if (action === 'fortify' && p.fort < s.court.era && r.stone >= d.fortCost * (1 + p.fort)) {
    change(r, 'stone', -(d.fortCost * (1 + p.fort++)), 'fort')
    for (const v of r.works) if (!v.rival && (v.kind === 'wall' || v.kind === 'gate')) v.hp += d.upgradeHP
  }
  if (i >= d.blessing.length) return
  if (action === 'skill' && tier === p.skills.length && tier < s.hallLevel) p.skills.push(i)
  if (
    action !== 'invoke' ||
    p.skills[tier] !== i ||
    s.aboard ||
    !s.war.yrsa.hp ||
    p.ready[tier]! > s.tick ||
    p.aether < d.blessing[i]!
  )
    return
  change(p, 'aether', -d.blessing[i]!, 'blessing')
  p.ready[tier] = s.tick + d.rest[tier]! * cfg.tick
  const targets = [s.war.yrsa, ...s.war.army]
  const hostile = [s.war.hilda, ...s.war.guards, ...r.towns.filter((t) => !t.ally).flatMap((t) => t.army)]
  if (i === 0)
    for (const u of targets) {
      if (u.hp && sq(u.position, s.position) <= d.pulse ** 2) u.hp = Math.min(ranks[u.kind].hp, u.hp + d.heal)
    }
  if (i === 1) p.haste = s.tick + d.shield * cfg.tick
  if (i === 2) p.shield = s.tick + d.shield * cfg.tick
  if (i === 3)
    for (const u of hostile)
      if (sq(u.position, s.position) <= d.pulse ** 2) u.hex = s.tick + d.shield * cfg.tick
  if (i === 4)
    for (const u of hostile)
      if (sq(u.position, s.position) <= d.pulse ** 2 || radiant(s, u.position))
        u.burning = s.tick + d.curse * cfg.tick
  if (i === 5) for (const u of targets) if (u.hp) u.hp = ranks[u.kind].hp
}
