import { expireEquipment, finishEquipment, type Expiry } from './equipment'
import { change } from './accounts'
import { purchase } from './resources'
import { dynasty, house } from '../data/dynasty'
import { enqueue, ready, removeTask, workplace } from './production'
import { settings as cfg, type Age } from '../data/harbour'
import {
  boat,
  armourCosts,
  elite,
  type ProjectCost,
  siegeStudies,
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
import { resources, type Plan } from '../data/settlement'
import type { State } from './harbour'
import { complete } from './settlement'
import { coastalWaters, launch, fisher, berthAvailable, orderShip } from './realm'
export { boats } from './realm'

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
  | { action: 'research'; study: Study; library: number }
  | { action: 'branch'; index: number; library: number }
  | { action: 'engines'; site: number }
  | { action: 'improve'; kind: Plan; library: number; level: number }
  // Old saves may still have paid site or hall projects.
  | { action: 'upgrade'; site: number; level?: number }
  | { action: 'armour'; site?: number }
  | { action: 'melee' | 'archery' | 'ram' | 'catapult'; site: number }
  | { action: 'hall'; north: boolean; level?: number }
export function court() {
  return {
    era: 0 as Age,
    levels: {} as Partial<Record<Plan, number>>,
    armour: 0,
    forgeUntil: undefined as Expiry | undefined,
    melee: 0,
    archery: 0,
    ceremony: 0,
    projects: [] as (Project & { total: number; left: number; paid: ProjectCost })[],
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
  | { action: 'cancelStudy'; library: number; key: string }
  | { action: 'advance' }
  | {
      action: 'cancelSpecialist'
      site: number
      task: 'ram' | 'catapult' | 'engines' | 'melee' | 'archery' | 'armour'
    }
  | { action: 'cast'; power: Power }
  | { action: 'outfit'; gown: Gown }
  | { action: 'look'; patch: Partial<Look> }
  | { action: 'raids'; on: boolean; difficulty?: number }
  | { action: 'launch' | 'trade'; site: number }

export function buildingLevel(s: State, kind: Plan) {
  return kind === 'hall' ? s.hallLevel : s.court.levels[kind] ?? 1
}
export function applyLevel(s: State, kind: Plan, level: number) {
  s.court.levels[kind] = level
  if (kind === 'hall') {
    s.hallLevel = level
    if (s.captured) s.northLevel = Math.max(s.northLevel, level)
  }
  for (const v of s.sites) {
    if (v.kind !== kind) continue
    v.level = Math.max(v.level ?? 1, level)
    if (v.fleet) v.fleet.waters = undefined
  }
}
export function price(s: State, d: Decree): ProjectCost | undefined {
  switch (d.action) {
    case 'improve':
      return (d.kind === 'hall' ? hallUpgrades : upgrades)[d.level - 2]

    case 'melee':
    case 'archery':
    case 'armour':
      return armourCosts[s.court[d.action] ?? 0]
    case 'ram':
    case 'catapult':
      return tech
    case 'advance':
      return rites[s.court.era]?.cost
    case 'branch':
      return { grain: 0, timber: 0, ore: 0 }
    case 'engines':
      return { grain: 0, timber: 0, ore: dynasty.siegeCost * (1 + s.realm.path.siege) }
    case 'research':
      return tech
    case 'launch':
      return boat.cost
  }
}
function isProject(d: Decree): d is Project {
  return (
    d.action === 'ram' ||
    d.action === 'catapult' ||
    d.action === 'melee' ||
    d.action === 'archery' ||
    d.action === 'research' ||
    d.action === 'branch' ||
    d.action === 'engines' ||
    d.action === 'improve' ||
    d.action === 'upgrade' ||
    d.action === 'hall' ||
    d.action === 'armour'
  )
}
function forge(s: State, site?: number, tier = s.court.armour ?? 0) {
  return s.sites.find(
    (v) =>
      (site === undefined || v.id === site) && v.kind === 'forge' && complete(v) && (v.level ?? 1) >= Math.min(tier + 1, elite.forge),
  )
}
export function isStudy(job: Project): job is Extract<Project, { library: number }> {
  return job.action === 'research' || job.action === 'branch' || job.action === 'improve'
}
// Match a paid job, never the moving queue index. One upgrade per type
// and one research or branch choice may be outstanding across the court.
export function studyKey(job: Project) {
  if (job.action === 'research') return 'study-' + job.study
  if (job.action === 'branch') return 'branch-' + job.index
  if (job.action === 'improve') return 'upgrade-' + (job.kind === 'hall' ? 'main' : job.kind) + '-' + job.level
}
export function projectSite(job: Project) {
  if (job.action === 'hall') return workplace(job.north)
  return isStudy(job) ? job.library : job.site
}
export function projectTask(job: Project) {
  if (isStudy(job)) return undefined
  return job.action === 'hall' ? 'upgrade' : job.action
}
export function refusal(s: State, d: Decree) {
  const c = s.court
  if (isProject(d) && c.projects) {
    if (isStudy(d)) {
      if (!s.sites.some((v) => v.id === d.library && v.kind === 'library' && complete(v))) return 'missing'
      if (c.projects.filter((q) => isStudy(q) && q.library === d.library).length >= research.slots)
        return 'queueFull'
    }
    if (
      c.projects.some(
        (q) =>
          q.action === d.action &&
          (q.action === 'armour' ||
            q.action === 'melee' ||
            q.action === 'archery' ||
            q.action === 'ram' ||
            q.action === 'catapult' ||
            q.action === 'engines' ||
            q.action === 'branch' ||
            (d.action === 'research' && q.action === 'research' && q.study === d.study) ||
            (d.action === 'improve' && q.action === 'improve' && q.kind === d.kind)),
      )
    )
      return 'queued'
  }
  switch (d.action) {
    case 'hall':
    case 'upgrade':
      return 'missing'
    case 'improve': {
      if (d.kind !== 'hall' && !s.sites.some((v) => v.kind === d.kind && complete(v))) return 'missing'
      const level = buildingLevel(s, d.kind)
      if (c.projects.some((q) => q.action === 'hall' ? d.kind === 'hall'
        : q.action === 'upgrade' && s.sites.some((v) => v.id === q.site && v.kind === d.kind))) return 'queued'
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
      if (!forge(s, d.site, tier)) return 'missing'
      if (c.era < Math.min(tier + 1, elite.forge)) return 'age'
      break
    }
    case 'advance':
      if (!rites[c.era]) return 'max'
      if (c.ceremony) return 'busy'
      if (rites[c.era]!.needs.some((k) => !s.sites.some((v) => v.kind === k && complete(v)))) return 'missing'
      break
    case 'branch': {
      const tier = s.realm.path.tech.length
      if (!Number.isInteger(d.index) || Math.floor(d.index / 2) !== tier) return 'done'
      if (tier >= c.era) return 'age'
      break
    }
    case 'engines':
      if (!s.sites.some((v) => v.id === d.site && v.kind === 'workshop' && complete(v))) return 'missing'
      if (s.realm.path.siege >= c.era) return 'age'
      break
    case 'ram':
    case 'catapult':
      if (c.studied.includes(d.action)) return 'done'
      if (c.projects.some((q) => q.action === 'research' && q.study === d.action)) return 'queued'
      if (!s.sites.some((v) => v.id === d.site && v.kind === 'workshop' && complete(v))) return 'missing'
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
      break
    case 'launch':
    case 'trade': {
      const site = s.sites.find((v) => v.id === d.site)
      if (!site?.fleet || !complete(site)) return 'missing'
      if (d.action === 'launch' && !berthAvailable(s, site, fisher)) return 'full'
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
  if (cost && ((cost.gold ?? 0) > s.realm.gold || resources.some((k) => cost[k] > s.stock[k]))) return 'cost'
}
function refundProject(s: State, paid: ProjectCost) {
  for (const k of resources) change(s.stock, k, paid[k], 'refund')
  if (paid.gold) change(s.realm, 'gold', paid.gold, 'refund')
}
export function decree(s: State, d: Decree) {
  if (refusal(s, d)) return
  const c = s.court
  if (d.action === 'launch')
    return orderShip(
      s,
      s.sites.find((v) => v.id === d.site)!,
      fisher,
    )
  const cost = price(s, d)
  if (cost && !purchase(s.stock, cost, d.action)) return
  if (cost?.gold) change(s.realm, 'gold', -cost.gold, d.action)
  if (isProject(d)) {
    const seconds = d.action === 'improve' && d.kind === 'hall'
      ? rites[d.level - 2]!.seconds
      : isStudy(d) ? house(s.realm.setup.faction).studySeconds ?? research.seconds : research.seconds
    const total = seconds * cfg.tick
    const job = { ...d, total, left: total, paid: { ...cost! } }
    if (job.action === 'armour') job.site ??= forge(s)!.id
    const id = projectSite(job)
    const task = projectTask(job)
    if (task && id !== undefined) enqueue(s, id, task)
    c.projects.push(job)
    return
  }
  switch (d.action) {
    case 'cancelStudy': {
      const job = c.projects.find(q => isStudy(q) && q.library === d.library && studyKey(q) === d.key)
      if (!job) return
      c.projects.splice(c.projects.indexOf(job), 1)
      refundProject(s, job.paid)
      return
    }
    case 'cancelSpecialist': {
      const job = c.projects.find((q) => q.action === d.task && projectSite(q) === d.site)
      if (!job || !['ram', 'catapult', 'engines', 'melee', 'archery', 'armour'].includes(d.task)) return
      removeTask(s, d.site, d.task)
      c.projects.splice(c.projects.indexOf(job), 1)
      refundProject(s, job.paid)
      return
    }
    case 'advance':
      c.ceremony = rites[c.era]!.seconds * cfg.tick
      break
    case 'trade': {
      const site = s.sites.find((v) => v.id === d.site)!
      const fleet = site.fleet!
      fleet.trade = !fleet.trade
      const patches = fleet.waters ??= coastalWaters(site, site.level)
      let slot = Number(fleet.trade)
      for (const ship of s.realm.ships) {
        if (ship.kind !== fisher || ship.port !== site.id) continue
        ship.driftwood = undefined
        ship.grounds = patches[slot] ?? patches[Number(fleet.trade)] ?? patches[0]
        slot += 2
        ship.timer = 0
        if (!ship.catch) ship.path = []
      }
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
export function courtTick(s: State) {
  expireEquipment(s.court, s.tick)
  const c = s.court
  // Advance only the first paid project at each building, even on its last tick.
  const busy = new Set<number>()
  if (c.projects.length)
    c.projects = c.projects.filter((job) => {
      const id = projectSite(job)
      const site = id !== undefined && id > 0 ? s.sites.find((v) => v.id === id) : undefined
      const task = projectTask(job)
      if (
        (id !== undefined && id > 0 && !site) ||
        (id === -1 && !s.captured) ||
        (!task && (site?.kind !== 'library' || !complete(site)))
      ) {
        refundProject(s, job.paid)
        if (task && id !== undefined) removeTask(s, id, task)
        return false
      }
      if (id !== undefined) {
        if (busy.has(id)) return true
        busy.add(id)
        if (task && !ready(s, id, task)) return true
      }
      if (--job.left > 0) return true
      if (task && id !== undefined) removeTask(s, id, task)
      if (job.action === 'improve') applyLevel(s, job.kind, job.level)
      else if (job.action === 'research') c.studied.push(job.study)
      else if (job.action === 'branch') s.realm.path.tech.push(job.index)
      else if (job.action === 'engines') s.realm.path.siege++
      else if (job.action === 'ram' || job.action === 'catapult') c.studied.push(job.action)
      else if (job.action === 'armour' || job.action === 'melee' || job.action === 'archery')
        finishEquipment(c, job.action, s.tick)
      else if (job.action === 'hall' || (job.action === 'upgrade' && site)) {
        // Several paid jobs from an older save may cover the same tier.
        const kind = job.action === 'hall' ? 'hall' : site!.kind
        const current = buildingLevel(s, kind)
        const level = job.level ?? current + 1
        if (level > current && level <= 3) applyLevel(s, kind, level)
        else refundProject(s, job.paid)
      }
      return false
    })
  if (c.ceremony && !--c.ceremony) {
    c.era = (c.era + 1) as Age
    c.profile.renown += prizes.era
  }
  for (const v of s.sites) {
    const fleet = v.fleet
    if (!fleet) continue
    fleet.waters ??= coastalWaters(v, v.level)
    const tides=house(s.realm.setup.faction).tides
    if(tides && complete(v) && s.tick>0 && s.tick%(cfg.tick*tides.incomeSeconds)===0)change(s.realm, 'gold', 1, 'harbour')
    // A finished boat puts to sea as a real fishing boat. Older saves keep their abstract trips.
    if (fleet.build && ready(s, v.id, 'ship') && !--fleet.build) {
      if (launch(s, v, fleet.hull ?? fisher)) {
        removeTask(s, v.id, 'ship')
        fleet.hull = undefined
      } else fleet.build = 1 // Keep the paid hull queued until a slipway clears.
    }
    for (let i = 0; i < fleet.trips.length; i++) {
      const age = fleet.trips[i]! + 1
      if (age >= boat.trip * cfg.tick * (tides?.haul ?? 1)) {
        change(
          s.stock,
          fleet.trade ? 'timber' : 'grain',
          c.studied.includes('boat') ? boat.improved : boat.cargo,
          'legacy:fish',
        )
        fleet.trips[i] = 0
      } else fleet.trips[i] = age
    }
  }
}
