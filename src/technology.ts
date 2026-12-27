import { allows, dynasty, house } from './data/dynasty'
import {
  armourCosts,
  forgeTracks,
  hallUpgrades,
  recruits,
  requires,
  research,
  rules,
  rites,
  studies,
  tech,
  upgrades,
  elite,
} from './data/expansion'
import { minimumTraining, ranks, type Troop } from './data/battle'
import { settings } from './data/harbour'
import { economy, groups, plans, resources, type Plan } from './data/settlement'
import type { CommandIcon } from './data/voxels'
import { buildingLevel, projectSite, projectTask, refusal, type Project } from './sim/court'
import { recruitError, complete, type Site } from './sim/settlement'
import { scoutError, trainError } from './sim/battle'
import { mana } from './sim/dynasty'
import type { State } from './sim/harbour'
import { treeText as tx } from './i18n/tree'
import { text as t, forgeEffect, listCost, studyNames } from './i18n/court'
import { ui } from './i18n/strategy'
import { dynastyText as lore } from './i18n/dynasty'
import { warText as war, price } from './i18n/battle'
import { courtFor } from './i18n/registry'
import { en } from './i18n/en'
import { saga } from './i18n/saga'

export const sections = [
  'ages',
  'library',
  'choices',
  'forge',
  'workshop',
  'paths',
  'buildings',
  'upgrades',
  'training',
] as const
type Section = (typeof sections)[number]
type Entry = {
  id: string
  section: Section
  age: number
  title: string
  icon: CommandIcon
  portrait?: string
  effect: string
  cost: string
  seconds: number
  kind?: Plan
  needs?: string[]
  alternative?: string
  done?: boolean
  excluded?: boolean
  reason?: string
  job?: State['court']['projects'][number]
  order?: (id: number) => Project
  troop?: Troop
}
export type Technology = Entry & {
  status: 'completed' | 'excluded' | 'locked' | 'available' | 'working' | 'queued'
  label: string
  sites: Site[]
  reasons: Map<number, string>
}
export const clock = (ticks: number) => Math.ceil(ticks / settings.tick) + 's'
export function jobName(q: Project) {
  switch (q.action) {
    case 'branch':
      return lore.branches[q.index]!
    case 'research':
      return studyNames[q.study]
    case 'engines':
      return lore.engines
    case 'improve':
      return t.upgrade + ' · ' + ui[q.kind] + ' ' + en.numbers[q.level - 1]
    case 'upgrade':
    case 'hall':
      return t.upgrade
    case 'ram':
    case 'catapult':
      return t.study + ' ' + war[q.action]
    default:
      return ui[q.action]
  }
}
// Studies and building upgrades share a Reading Room queue. Other producers can have units ahead of a project.
export function queue(s: State, id: number) {
  const jobs = s.court.projects.filter((q) => projectSite(q) === id)
  const line = s.production[id]?.order ?? []
  const camp = s.war.camp.find((c) => c.site === id)
  let troop = 0
  const items = line.map((task, position) => {
    const job = jobs.find((q) => projectTask(q) === task)
    const unit = task === 'troop' ? camp?.queue[troop++] : undefined
    const name = job
      ? jobName(job)
      : unit
        ? war[unit]
        : task === 'worker'
          ? t.worker
          : task === 'ship'
            ? tx.ship
            : task === 'scout'
              ? tx.scout
              : tx.special
    const ticks = position
      ? undefined
      : (job?.left ??
        (unit && camp
          ? (ranks[unit].seconds * settings.tick - camp.time) /
            trainingRate(unit, s.sites.find((v) => v.id === id)?.level ?? 1)
          : task === 'worker'
            ? economy.training * settings.tick - s.production[id]!.training
            : task === 'scout'
              ? s.war.scouting
              : task === 'ship'
                ? s.sites.find((v) => v.id === id)?.fleet?.build
                : undefined))
    return { name, job, ticks }
  })
  if (jobs.some((q) => !projectTask(q)))
    return jobs.map((job) => ({ name: jobName(job), job, ticks: job.left }))
  return items
}
export function trainingRate(kind: Troop, level: number) {
  return Math.min(ranks[kind].seconds / minimumTraining, 1 + (level - 1) * rules.production)
}
export function trainingSeconds(kind: Troop, level: number) {
  return Math.ceil(ranks[kind].seconds / trainingRate(kind, level))
}
export function technologies(s: State): Technology[] {
  const c = s.court,
    path = s.realm.path,
    pack = courtFor(s.realm.setup.faction),
    rule = house(s.realm.setup.faction)
  const entries: Entry[] = []
  const built = (kind: Plan) => s.sites.some((v) => v.kind === kind && complete(v))
  const buildId = (k: Plan) => 'build-' + k
  const ageId = (age: number) => 'age-' + age
  const levelId = (k: string, l: number) => 'upgrade-' + k + '-' + l
  const missing = (k: Plan) => tx.lockedBy + ' ' + ui[k]
  const req = (k: Plan) => requires[k] ?? 0
  const tier = (i: number) => en.numbers[i - 1]
  const add = (e: Entry) => entries.push(e)

  add({
    cost: tx.noCost,
    seconds: 0,
    id: ageId(0),
    section: 'ages',
    age: 0,
    title: en.ages[0]!,
    effect: t.chapters[0]!,
    icon: 'crown',
    done: true,
  })
  rites.forEach((rite, i) => {
    const absent = rite.needs.filter((k) => !built(k))
    const error = refusal(s, { action: 'advance' })
    add({
      id: ageId(i + 1),
      section: 'ages',
      age: i + 1,
      title: en.ages[i + 1]!,
      icon: 'crown',
      effect: t.chapters[i + 1]!,
      cost: listCost(rite.cost),
      seconds: rite.seconds,
      done: c.era > i,
      needs: [ageId(i), ...rite.needs.map(buildId)],
      reason:
        c.era < i
          ? tx.lockedBy + ' ' + en.ages[i]
          : absent.length
            ? missing(absent[0]!)
            : error
              ? t.error[error]
              : undefined,
    })
  })
  for (const study of studies) {
    if (!allows(rule, study)) continue
    const basic = study === 'worker' || study === 'boat' || study === 'queen'
    const siege = study === 'ram' || study === 'catapult'
    const kind = siege ? 'workshop' : 'library'
    add({
      id: 'study-' + study,
      section: kind,
      age: basic ? 1 : Math.max(1, requires[study] ?? 1),
      title: studyNames[study],
      icon: kind,
      portrait: study,
      kind,
      effect: basic ? t.perk[study] : t.perk.combat,
      cost: listCost(tech),
      seconds: siege ? research.seconds : (rule.studySeconds ?? research.seconds),
      done: c.studied.includes(study),
      job: c.projects.find((q) =>
        q.action === 'research' ? q.study === study : siege && q.action === study,
      ),
      order: (id) => (siege ? { action: study, site: id } : { action: 'research', study, library: id }),
    })
  }
  for (const royal of [false, true]) {
    const names = royal ? pack.powers : lore.branches,
      picks = royal ? path.skills : path.tech
    const prefix = royal ? 'power-' : 'branch-'
    names.forEach((name, index) => {
      const i = Math.floor(index / 2),
        other = index ^ 1,
        age = royal ? i : i + 1
      const pending = c.projects.find((q) => q.action === 'branch' && q.index === index)
      const previous = picks[i - 1]
      const needs = !i
        ? []
        : previous === undefined
          ? [prefix + (i * 2 - 2), prefix + (i * 2 - 1)]
          : [prefix + previous]
      if (royal && i) needs.push(levelId('main', i + 1))
      add({
        id: prefix + index,
        section: royal ? 'paths' : 'choices',
        age,
        title: name.split(' · ')[0]!,
        icon: royal ? 'arcane' : 'library',
        effect: royal
          ? lore.effects[index] + ' · ' + lore.cooldown + ' ' + dynasty.rest[i] + 's'
          : name.split(' · ').slice(1).join(' · '),
        cost: royal ? dynasty.blessing[index] + ' ' + lore.aether + ' ' + tx.casting : tx.noCost,
        seconds: royal ? 0 : (rule.studySeconds ?? research.seconds),
        done: picks[i] === index,
        excluded: picks[i] === other,
        alternative: prefix + other,
        needs,
        reason:
          picks.length < i
            ? royal
              ? tx.previous
              : ui.previous
            : royal && s.hallLevel <= i
              ? lore.required + ' ' + (i + 1)
              : undefined,
        ...(!royal
          ? {
              kind: 'library' as const,
              job: pending,
              order: (library: number) => ({ action: 'branch' as const, index, library }),
            }
          : {}),
      })
    })
  }
  for (const action of [...forgeTracks, 'engines'] as const) {
    const engine = action === 'engines',
      kind = engine ? 'workshop' : 'forge'
    const owned = engine ? path.siege : (c[action] ?? 0)
    const costs = engine ? armourCosts.slice(0, elite.forge) : armourCosts
    costs.forEach((cost, i) => {
      const required = Math.min(i + 1, elite.forge)
      const n = i + 1
      const effect = engine
        ? tx.engine + ' · +' + (dynasty.bonus / 5) * 100 + '%'
        : forgeEffect(action, n)
      add({
        id: action + n,
        section: kind,
        age: Math.max(req(kind), required),
        title: (engine ? lore.engines : ui[action]) + ' ' + tier(n),
        kind,
        icon: kind,
        effect,
        cost: engine ? dynasty.siegeCost * n + ' ' + ui.ore : listCost(cost),
        seconds: research.seconds,
        done: owned >= n,
        job: owned === i ? c.projects.find((q) => q.action === action) : undefined,
        order: (site) => ({ action, site }),
        needs: i ? [action + i, ...(engine ? [] : [levelId('forge', required)])] : [],
        reason:
          owned < i
            ? tx.lockedBy + ' ' + (engine ? lore.engines : ui[action]) + ' ' + tier(i)
            : !engine &&
                built(kind) &&
                !s.sites.some((v) => v.kind === kind && complete(v) && (v.level ?? 1) >= required)
              ? missing(kind) + ' ' + tier(required)
              : undefined,
      })
    })
  }
  for (const [i, cost] of hallUpgrades.entries()) {
    const n = i + 2
    add({
      id: levelId('main', n),
      section: 'upgrades',
      age: i + 1,
      title: tx.main + ' ' + tier(n),
      icon: 'hall',
      kind: 'library',
      effect: (i ? saga.fortify : saga.arrows) + ' · ' + lore.skills + ' ' + tier(n),
      cost: listCost(cost),
      seconds: rites[i]!.seconds,
      done: s.hallLevel >= n,
      needs: i ? [levelId('main', n - 1)] : [],
      reason: s.hallLevel < n - 1 ? lore.required + ' ' + (n - 1) : undefined,
      order: (library) => ({ action: 'improve', library, kind: 'hall', level: n }),
      job: c.projects.find((q) => q.action === 'improve' && q.kind === 'hall' && q.level === n),
    })
  }
  const workerError = recruitError(s)
  add({
    id: 'train-worker',
    section: 'training',
    age: 0,
    title: t.worker,
    icon: 'idle',
    effect: ui.jobs,
    cost: economy.recruit + ' ' + ui.grain,
    seconds: economy.training,
    reason: workerError && ui.error[workerError],
  })
  const scout = scoutError(s)
  add({
    id: 'train-scout',
    section: 'training',
    age: 0,
    title: war.scout,
    icon: 'mount',
    portrait: 'scout',
    effect: war.troopTip.scout,
    cost: price('scout'),
    seconds: ranks.scout.seconds,
    reason:
      scout === 'busy'
        ? war.error.riding
        : scout === 'limit'
          ? war.error.limit
          : scout
            ? t.error.cost
            : undefined,
  })
  for (const kind of groups.flat()) {
    if (kind === 'obelisk' && !rule.monuments) continue
    const plan = plans[kind]
    add({
      id: buildId(kind),
      section: 'buildings',
      age: req(kind),
      title: ui[kind],
      icon: kind,
      kind,
      effect: ui.benefit[kind],
      cost: listCost(plan.cost),
      seconds: plan.seconds,
      done: built(kind),
      reason: resources.some((k) => s.stock[k] < plan.cost[k]) ? t.error.cost : undefined,
    })
    if (kind !== 'hall') upgrades.forEach((cost, i) => {
      const n = i + 2
      const done = buildingLevel(s, kind) >= n
      const effect =
        kind === 'tower'
          ? ui.tier[n - 1]!
          : t.benefit[kind in t.benefit ? (kind as keyof typeof t.benefit) : 'camp']
      add({
        id: levelId(kind, n),
        section: 'upgrades',
        age: Math.max(req(kind), i + 1),
        title: ui[kind] + ' ' + tier(n),
        icon: kind,
        kind: 'library',
        effect: effect + ' · ' + tx.local,
        cost: listCost(cost),
        seconds: rule.studySeconds ?? research.seconds,
        needs: [buildId(kind), ...(i ? [levelId(kind, n - 1)] : [])],
        done,
        reason: !built(kind) ? missing(kind) : buildingLevel(s, kind) < n - 1 ? lore.required + ' ' + (n - 1) : undefined,
        order: (library) => ({ action: 'improve', library, kind, level: n }),
        job: c.projects.find((q) => q.action === 'improve' && q.kind === kind && q.level === n),
      })
    })
    for (const unit of recruits[kind] ?? []) {
      if (!allows(rule, unit)) continue
      add({
        id: 'train-' + unit,
        section: 'training',
        age: Math.max(req(kind), requires[unit] ?? 0),
        title: war[unit],
        icon: kind,
        kind,
        portrait: unit,
        troop: unit,
        effect: war.troopTip[unit],
        cost: price(unit, rule.siegeDiscount) + (mana(unit) ? ' · ' + mana(unit) + ' ' + lore.aether : ''),
        seconds: trainingSeconds(unit, 1),
      })
    }
  }
  return entries.map((e) => {
    const sites = e.kind ? s.sites.filter((v) => v.kind === e.kind) : []
    const reasons = new Map<number, string>()
    let reason = e.reason
    const need = e.section === 'ages' ? e.age - 1 : e.age
    if (need > c.era) reason = tx.lockedBy + ' ' + en.ages[need]
    if (e.kind && e.section !== 'buildings' && !built(e.kind)) reason = missing(e.kind)
    if (e.order || e.troop) {
      for (const id of e.kind ? sites.map((v) => v.id) : [0]) {
        const v = sites.find((v) => v.id === id)
        const err = e.order && refusal(s, e.order(id))
        const train = e.troop && trainError(s, id, e.troop)
        const msg =
          v && !complete(v)
            ? tx.busy
                : err
                  ? t.error[err]
                  : train
                    ? train === 'grain' || train === 'ore' || train === 'timber'
                      ? t.error.cost
                      : war.error[train]
                    : undefined
        if (msg) reasons.set(id, msg)
      }
      if (reasons.size === (e.kind ? sites.length : 1))
        reason ??= Array.from(reasons.values()).find((r) => r !== tx.completed)
    }
    const job = e.job,
      id = job && projectSite(job)
    const pos = id === undefined ? 0 : queue(s, id).findIndex((item) => item.job === job)
    const building = e.section === 'buildings' && !e.done && sites.length > 0
    const ceremony = e.section === 'ages' && e.age === c.era + 1 && c.ceremony
    const status = e.done
      ? 'completed'
      : e.excluded
        ? 'excluded'
        : pos > 0
          ? 'queued'
          : job || ceremony || building
            ? 'working'
            : reason
              ? 'locked'
              : 'available'
    const label =
      status === 'queued'
        ? ui.queued + ' · ' + (pos + 1)
        : status === 'working'
          ? building
            ? tx.busy
            : tx.working + ' · ' + clock(job?.left || c.ceremony)
          : tx[status]
    const needs = [
      ...(e.section !== 'ages' && e.age ? [ageId(e.age)] : []),
      ...(e.kind && e.section !== 'buildings' ? [buildId(e.kind)] : []),
      ...(e.needs ?? []).filter((id) => !e.kind || id !== buildId(e.kind)),
    ]
    return { ...e, reason, needs, sites, reasons, label, status }
  })
}
