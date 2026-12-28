import { dynasty, house } from '../data/dynasty'
import {
  armourCosts,
  elite,
  hallUpgrades,
  requires,
  research,
  rites,
  siegeStudies,
  tech,
  upgrades,
  type ProjectCost,
  type Study,
} from '../data/expansion'
import { settings } from '../data/harbour'
import type { Plan } from '../data/settlement'
import type { Project } from './court'
import { complete, type Site } from './settlement'

// Researchers on either side use the same prerequisites, quote and clock.
// Only queue management and the decision of what to buy belong to the controller.
export type Academy = {
  sites: Site[]
  level: number
  levels: Partial<Record<Plan, number>>
  era: number
  tech: number[]
  siege: number
  studied: Study[]
  armour: number
  melee: number
  archery: number
}

export function readyForRite(sites: Site[], era: number) {
  const rite = rites[era]
  if (rite?.needs.every((k) => sites.some((v) => v.kind === k && complete(v)))) return rite
}

export function projectPrice(c: Academy, d: Project): ProjectCost | undefined {
  switch (d.action) {
    case 'improve':
      return (d.kind === 'hall' ? hallUpgrades : upgrades)[d.level - 2]
    case 'melee':
    case 'archery':
    case 'armour':
      return armourCosts[c[d.action] ?? 0]
    case 'branch':
      return { grain: 0, timber: 0, ore: 0 }
    case 'engines':
      return { grain: 0, timber: 0, ore: dynasty.siegeCost * (1 + c.siege) }
    case 'ram':
    case 'catapult':
    case 'research':
      return tech
  }
}

export function projectTicks(owner: number | undefined, d: Project) {
  const seconds =
    d.action === 'improve' && d.kind === 'hall'
      ? rites[d.level - 2]!.seconds
      : 'library' in d
        ? (house(owner).studySeconds ?? research.seconds)
        : research.seconds
  return seconds * settings.tick
}

export function forge(c: Academy, site?: number, tier = c.armour ?? 0) {
  return c.sites.find(
    (v) =>
      (site === undefined || v.id === site) &&
      v.kind === 'forge' &&
      complete(v) &&
      (v.level ?? 1) >= Math.min(tier + 1, elite.forge),
  )
}

export function projectError(c: Academy, d: Project) {
  const built = (kind: Plan, id?: number) =>
    c.sites.some((v) => (id === undefined || v.id === id) && v.kind === kind && complete(v))
  if ('library' in d && !built('library', d.library)) return 'missing'
  switch (d.action) {
    case 'hall':
    case 'upgrade':
      return 'missing'
    case 'improve': {
      if (d.kind !== 'hall' && !built(d.kind)) return 'missing'
      const level = d.kind === 'hall' ? c.level : (c.levels[d.kind] ?? 1)
      if (level >= 3) return 'max'
      if (d.level !== level + 1) return 'done'
      if (level > c.era) return 'age'
      break
    }
    case 'melee':
    case 'archery':
    case 'armour': {
      const tier = c[d.action] ?? 0
      if (!armourCosts[tier]) return 'max'
      if (!forge(c, d.site, tier)) return 'missing'
      if (c.era < Math.min(tier + 1, elite.forge)) return 'age'
      break
    }
    case 'branch': {
      const tier = c.tech.length
      if (!Number.isInteger(d.index) || Math.floor(d.index / 2) !== tier) return 'done'
      if (tier >= c.era) return 'age'
      break
    }
    case 'engines':
      if (!built('workshop', d.site)) return 'missing'
      if (c.siege >= c.era) return 'age'
      break
    case 'ram':
    case 'catapult':
      if (c.studied.includes(d.action)) return 'done'
      if (!built('workshop', d.site)) return 'missing'
      if (c.era < (requires[d.action] ?? 1)) return 'age'
      break
    case 'research':
      if (siegeStudies.some((k) => k === d.study)) return 'missing'
      if (c.studied.includes(d.study)) return 'done'
      if (
        c.era <
        Math.max(
          1,
          d.study === 'worker' || d.study === 'boat' || d.study === 'queen' ? 1 : (requires[d.study] ?? 1),
        )
      )
        return 'age'
  }
}

export function upgradeSites(sites: Site[], kind: Plan, level: number) {
  for (const v of sites) {
    if (v.kind !== kind) continue
    v.level = Math.max(v.level ?? 1, level)
    if (v.fleet) v.fleet.waters = undefined
  }
}
