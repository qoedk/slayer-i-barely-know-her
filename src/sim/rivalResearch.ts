import { settings } from '../data/harbour'
import { battle, warlord } from '../data/battle'
import { house } from '../data/dynasty'
import { forgeTracks, type Study } from '../data/expansion'
import { resources, type Plan } from '../data/settlement'
import { change } from './accounts'
import { projectError, projectPrice, projectTicks, upgradeSites } from './advancement'
import type { Project } from './court'
import { finishEquipment } from './equipment'
import type { State } from './harbour'
import { purchase } from './resources'
import type { Town } from './rival'
import { nextRite } from './rivalEconomy'
import { complete } from './settlement'

// Keep the first job and the original fields readable in pre-parallel saves.
// Each further job must own a different, completed producer.
export type Commission = {
  left: number
  producer?: number
  study?: Study
  branch?: number
  track?: (typeof forgeTracks)[number]
  engines?: boolean
  kind?: Plan
  level?: number
  hall?: boolean
  site?: number
}
export function studying(t: Town, id: number) {
  return (
    t.project?.producer === id ||
    t.project?.site === id ||
    t.parallel.some((job) => job.producer === id || job.site === id)
  )
}
export function loseProducer(t: Town, id: number) {
  t.parallel = t.parallel.filter((job) => job.producer !== id && job.site !== id)
  if (t.project?.producer === id || t.project?.site === id) t.project = t.parallel.shift()
}

export function completeResearch(t: Town, tick: number) {
  if (!t.project) return
  const unfinished = (job: Commission) => {
    if (job.producer !== undefined && !t.sites.some((v) => v.id === job.producer)) return false
    if (--job.left > 0) return true
    if (job.branch !== undefined) t.tech.push(job.branch)
    else if (job.track) finishEquipment(t, job.track, tick)
    else if (job.study) t.studied.push(job.study)
    else if (job.engines) t.siege++
    else if (job.hall) t.level = job.level ?? t.level + 1
    else {
      // A paid, older single-site job still completes. Keep the highest tier
      // when the same building is replaced, just like a player's old save.
      const site = job.site === undefined ? undefined : t.sites.find((v) => v.id === job.site)
      const kind = job.kind ?? site?.kind
      if (kind) {
        const level = job.level ?? (site?.level ?? 1) + 1
        t.levels[kind] = Math.max(level, t.levels[kind] ?? 1)
        upgradeSites(t.sites, kind, level)
        upgradeSites(t.perimeter, kind, level)
      }
    }
    return false
  }
  const active = unfinished(t.project)
  if (t.parallel.length) t.parallel = t.parallel.filter(unfinished)
  if (!active) t.project = t.parallel.shift()
}

function fund(s: State, order: Project, project: Omit<Commission, 'left' | 'producer'>) {
  const t = s.war.town
  const producer = 'library' in order ? order.library : 'site' in order ? order.site : undefined
  if (
    producer === undefined ||
    projectError(t, order) ||
    studying(t, producer) ||
    t.trainingSite === producer ||
    t.support.some((q) => q.site === producer)
  )
    return false
  const price = projectPrice(t, order)
  if (!price) return false
  if (
    price.gold &&
    (!s.war.aggressive ||
      s.war.difficulty < 2 ||
      t.gold < price.gold ||
      resources.some((k) => t.stock[k] - price[k] < battle.reserveStock[k]))
  )
    return false
  const reason = project.track ? 'forge:' + project.track : project.hall ? 'hall' : order.action
  if (!purchase(t.stock, price, reason)) return false
  if (price.gold) change(t, 'gold', -price.gold, reason)
  const job = { ...project, producer, left: projectTicks(s.realm.setup.rival, order) }
  if (t.project) t.parallel.push(job)
  else t.project = job
  return true
}

export function researchRival(s: State) {
  const w = s.war,
    t = w.town
  const rite = nextRite(t)
  if (rite && purchase(t.stock, rite.cost, 'advance')) t.ceremony = rite.seconds * settings.tick
  if (!t.era) return
  const building = (kind: Plan) => t.sites.find((v) => v.kind === kind && complete(v))?.id
  const library = building('library')
  if (library !== undefined && !studying(t, library)) {
    const improve = (kind: Plan) => {
      const level = (kind === 'hall' ? t.level : (t.levels[kind] ?? 1)) + 1
      return fund(s, { action: 'improve', library, kind, level }, { kind, level, hall: kind === 'hall' })
    }
    const study = (kind: Study) => fund(s, { action: 'research', library, study: kind }, { study: kind })
    const branch = [
      house(s.realm.setup.rival).monuments ? 1 : 0,
      building('range') ? 3 : 2,
      house(s.realm.setup.rival).monuments ? 5 : 4,
    ][t.tech.length]
    if (branch !== undefined && fund(s, { action: 'branch', library, index: branch }, { branch })) {
      // A free branch choice still uses a full study period.
    } else if (!study('worker') && !improve('hall') && w.aggressive) {
      const priorities = warlord.development.improve
      if (!priorities.some(improve) && !warlord.development.study.some(study))
        t.sites.some((v) => complete(v) && improve(v.kind))
    }
  }
  const forge = building('forge')
  if (forge !== undefined && !studying(t, forge)) {
    for (const track of [...forgeTracks].sort((a, b) => t[a] - t[b]))
      if (fund(s, { action: track, site: forge }, { track })) break
  }
  const shop = building('workshop')
  if (
    shop !== undefined &&
    w.aggressive &&
    w.difficulty >= 2 &&
    !s.contest &&
    !studying(t, shop) &&
    w.guards.some((g) => g.kind === 'ram' || g.kind === 'catapult')
  ) {
    if (fund(s, { action: 'engines', site: shop }, { engines: true })) return
    for (const kind of ['catapult', 'ram'] as const)
      if (fund(s, { action: kind, site: shop }, { study: kind })) break
  }
}
