import { dynasty as d, houses } from '../data/dynasty'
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
export const faction = (s: State) => houses[s.realm.setup.faction ?? 0]
export const active = (v: Site) =>
  v.kind === 'obelisk' && complete(v) && (v.loss ?? 0) <= durability(v) * d.threshold
export const radiant = (s: State, p: Point) =>
  faction(s).monuments && s.sites.some((v) => active(v) && sq(v, p) <= d.radius ** 2)
export const magic = (kind: string) => ['mage', 'wizard', 'witch', 'warlock', 'solar'].includes(kind)
export const mana = (kind: Troop) => (magic(kind) ? 10 : 0)
export const has = (s: State, i: number) => s.realm.path.tech[Math.floor(i / 2)] === i
export function flow(s: State) {
  const p = s.realm.path
  return (
    (p.shrines.filter((i) => s.forts[i]?.banner).length * d.shrine +
      s.sites.filter(active).reduce((n, v) => n + d.monument * (1 + ((v.level ?? 1) - 1) / 10), 0)) *
    (has(s, 5) ? d.bonus : 1)
  )
}
export function schoolTick(s: State) {
  const p = s.realm.path
  p.aether = Math.min(d.limit, Math.round((p.aether + flow(s)) * 1000) / 1000)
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
export function pathOrder(s: State, action: string, i: number) {
  const r = s.realm,
    p = r.path,
    tier = Math.floor(i / 2)
  if (!Number.isInteger(i) || i < 0) return
  if (action === 'shrine' && s.forts[i]?.banner && !p.shrines.includes(i) && r.stone >= d.fortCost) {
    r.stone -= d.fortCost
    p.shrines.push(i)
  }
  if (action === 'fortify' && p.fort < s.court.era && r.stone >= d.fortCost * (1 + p.fort)) {
    r.stone -= d.fortCost * (1 + p.fort++)
    for (const v of r.works) if (v.kind === 'wall' || v.kind === 'gate') v.hp += d.upgradeHP
  }
  if (
    action === 'engines' &&
    p.siege < s.court.era &&
    s.stock.ore >= d.siegeCost * (1 + p.siege) &&
    s.sites.some((v) => v.kind === 'workshop' && complete(v))
  )
    s.stock.ore -= d.siegeCost * (1 + p.siege++)
  if (i >= d.blessing.length) return
  if (action === 'skill' && tier === p.skills.length && tier < s.hallLevel) p.skills.push(i)
  if (action === 'branch' && tier === p.tech.length && tier < s.court.era) p.tech.push(i)
  if (
    action !== 'invoke' ||
    p.skills[tier] !== i ||
    s.aboard || !s.war.yrsa.hp ||
    p.ready[tier]! > s.tick ||
    p.aether < d.blessing[i]!
  )
    return
  p.aether -= d.blessing[i]!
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
