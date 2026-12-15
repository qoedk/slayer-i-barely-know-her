import { settings as cfg, type Age } from '../data/harbour'
import {
  boat,
  armourCosts,
  gowns,
  prizes,
  requires,
  rites,
  spells,
  tech,
  research,
  hallUpgrades,
  upgrades,
  type Power,
  type Study,
  type wigs,
  type styles,
} from '../data/expansion'
import { resources, type Stock } from '../data/settlement'
import type { State } from './harbour'
import { complete, type Site } from './settlement'
import { launch, fisher } from './realm'

export type Gown = keyof typeof gowns
export type Look = {
  name: string
  pronouns: 'she' | 'he' | 'they'
  wig: (typeof wigs)[number]
  beard: boolean
  style: (typeof styles)[number]
}
export type Profile = Look & { renown: number; owned: Gown[]; gown: Gown }
export type Project =
  | { action: 'research'; study: Study }
  | { action: 'upgrade'; site: number }
  | { action: 'armour' }
  | { action: 'hall'; north: boolean }
export function court() {
  return {
    era: 0 as Age,
    armour: 0,
    ceremony: 0,
    projects: [] as (Project & { total:number; left: number; paid: Stock })[],
    studied: [] as Study[],
    profile: {
      name: '',
      pronouns: 'she',
      wig: 'copper',
      beard: true,
      style: 'host',
      renown: 0,
      owned: ['fjord'],
      gown: 'fjord',
    } as Profile,
    active: { rally: 0, return: 0, frost: 0 },
    ready: { rally: 0, return: 0, frost: 0 },
  }
}
export type Decree =
  | Project
  | { action: 'advance' }
  | { action: 'cast'; power: Power }
  | { action: 'outfit'; gown: Gown }
  | { action: 'look'; patch: Partial<Look> }
  | { action: 'raids'; on: boolean; difficulty?: number }
  | { action: 'launch' | 'trade'; site: number }

export function price(s: State, d: Decree): Stock | undefined {
  switch (d.action) {
    case 'hall':
      return hallUpgrades[(d.north ? s.northLevel : s.hallLevel) - 1]

    case 'armour':
      return armourCosts[s.court.armour ?? 0]
    case 'advance':
      return rites[s.court.era]?.cost
    case 'research':
      return tech
    case 'upgrade':
      return upgrades[(s.sites.find((v) => v.id === d.site)?.level ?? 1) - 1]
    case 'launch':
      return boat.cost
  }
}
function isProject(d: Decree): d is Project {
  return d.action === 'research' || d.action === 'upgrade' || d.action === 'hall' || d.action === 'armour'
}
export function refusal(s: State, d: Decree) {
  const c = s.court
  if (isProject(d) && c.projects) {
    if (c.projects.length >= research.slots) return 'queueFull'
    if (
      c.projects.some(
        (q) =>
          q.action === d.action &&
          (q.action === 'armour' ||
            (d.action === 'research' && q.action === 'research' && q.study === d.study) ||
            (d.action === 'hall' && q.action === 'hall' && q.north === d.north) ||
            (d.action === 'upgrade' && q.action === 'upgrade' && q.site === d.site)),
      )
    )
      return 'queued'
  }
  switch (d.action) {
    case 'hall': {
      const level = d.north ? s.northLevel : s.hallLevel
      if (d.north && !s.captured) return 'missing'
      if (level === 3) return 'max'
      if (level > c.era) return 'age'
      break
    }

    case 'armour': {
      const tier = c.armour ?? 0
      if (!armourCosts[tier]) return 'max'
      if (!s.sites.some((v) => v.kind === 'forge' && complete(v) && (v.level ?? 1) > tier)) return 'missing'
      if (c.era <= tier) return 'age'
      break
    }
    case 'advance':
      if (!rites[c.era]) return 'max'
      if (c.ceremony) return 'busy'
      if (rites[c.era]!.needs.some(k => !s.sites.some(v => v.kind === k && complete(v)))) return 'missing'
      break
    case 'research':
      if (c.studied.includes(d.study)) return 'done'
      if (
        c.era <
        Math.max(
          1,
          d.study === 'worker' || d.study === 'boat' || d.study === 'queen' ? 1 : (requires[d.study] ?? 1),
        )
      )
        return 'age'
      break
    case 'upgrade':
    case 'launch':
    case 'trade': {
      const site = s.sites.find((v) => v.id === d.site)
      if (!site || !complete(site)) return 'missing'
      const level = site.level ?? 1
      if (d.action === 'upgrade') {
        if (!upgrades[level - 1]) return 'max'
        if (level > c.era) return 'age'
      } else {
        if (!site.fleet) return 'missing'
        if (d.action === 'launch' && (site.fleet.build || boats(s, site) >= level)) return 'full'
      }
      break
    }
    case 'outfit':
      if (!c.profile.owned.includes(d.gown) && c.profile.renown < gowns[d.gown]) return 'points'
      break
    case 'cast':
      if (!s.war.yrsa.hp || s.aboard) return 'rest'
      if (c.era < spells[d.power].era) return 'age'
      if (c.ready[d.power] > s.tick) return 'cool'
      break
    case 'raids':
      if (!s.war.town.hall) return 'done'
      break
  }
  const cost = price(s, d)
  if (cost && resources.some((k) => cost[k] > s.stock[k])) return 'cost'
}
export function decree(s: State, d: Decree) {
  if (refusal(s, d)) return
  const c = s.court
  const cost = price(s, d)
  if (cost) for (const k of resources) s.stock[k] -= cost[k]
  if (isProject(d)) {
    const site = d.action === 'upgrade' ? s.sites.find((v) => v.id === d.site) : undefined
    const level =
      d.action === 'hall'
        ? d.north
          ? s.northLevel
          : s.hallLevel
        : site?.kind === 'hall'
          ? (site.level ?? 1)
          : 0
    const total = (level ? rites[level - 1]!.seconds : research.seconds) * cfg.tick
    c.projects.push({ ...d, total, left: total, paid: { ...cost! } })
    return
  }
  switch (d.action) {
    case 'advance':
      c.ceremony = rites[c.era]!.seconds * cfg.tick
      break
    case 'launch':
    case 'trade': {
      const site = s.sites.find((v) => v.id === d.site)!
      if (d.action === 'launch') site.fleet!.build = boat.seconds * cfg.tick
      else site.fleet!.trade = !site.fleet!.trade
      break
    }
    case 'outfit':
      if (!c.profile.owned.includes(d.gown)) {
        c.profile.renown -= gowns[d.gown]
        c.profile.owned.push(d.gown)
      }
      c.profile.gown = d.gown
      break
    case 'look':
      Object.assign(c.profile, d.patch)
      break
    case 'cast': {
      const spell = spells[d.power]
      c.ready[d.power] = s.tick + spell.cooldown * cfg.tick * (s.forts[3]!.banner ? 0.75 : 1)
      c.active[d.power] = s.tick + spell.duration * cfg.tick
      if (d.power === 'return') {
        s.war.yrsa.board = undefined
        s.position = { ...cfg.spawn }
        s.path = []
        s.waypoints = []
        s.escort = []
      }
      break
    }
    case 'raids':
      s.war.difficulty = d.on ? (d.difficulty ?? 1) : 0
      s.realm.setup.temper = s.war.difficulty
      if (s.war.aggressive !== d.on) {
        s.war.aggressive = d.on
        s.war.raidTimer = 0
      }
      break
  }
}
// Fishing boats working from a harbour, counting any from an older save.
export const boats = (s: State, site: Site) =>
  site.fleet!.trips.length + s.realm.ships.filter((v) => v.kind === fisher && v.port === site.id).length
export function courtTick(s: State) {
  const c = s.court
  const job = c.projects?.[0]
  if (job) {
    const site = job.action === 'upgrade' ? s.sites.find((v) => v.id === job.site) : undefined
    if ((job.action === 'upgrade' && !site) || (job.action === 'hall' && job.north && !s.captured)) {
      for (const k of resources) s.stock[k] += job.paid[k]
      c.projects.shift()
    } else if (!--job.left) {
      c.projects.shift()
      if (job.action === 'research') c.studied.push(job.study)
      else if (job.action === 'armour') c.armour = (c.armour ?? 0) + 1
      else if (job.action === 'hall') {
        if (job.north) s.northLevel++
        else s.hallLevel++
      } else if (site) site.level = (site.level ?? 1) + 1
    }
  }
  if (c.ceremony && !--c.ceremony) {
    c.era = (c.era + 1) as Age
    c.profile.renown += prizes.era
  }
  for (const v of s.sites) {
    const fleet = v.fleet
    if (!fleet) continue
    // A finished boat puts to sea as a real fishing boat. Older saves keep their abstract trips.
    if (fleet.build && !--fleet.build) {
      if (launch(s, v, fleet.hull ?? fisher)) fleet.hull = undefined
      else fleet.build = 1 // Keep the paid hull queued until a slipway clears.
    }
    for (let i = 0; i < fleet.trips.length; i++) {
      const age = fleet.trips[i]! + 1
      if (age >= boat.trip * cfg.tick) {
        s.stock[fleet.trade ? 'timber' : 'grain'] += c.studied.includes('boat') ? boat.improved : boat.cargo
        fleet.trips[i] = 0
      } else fleet.trips[i] = age
    }
  }
}
