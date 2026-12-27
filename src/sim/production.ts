import type { State } from './harbour'

// Main halls use the same keys as rally points. Payloads stay with their
// existing systems so population reservations and refunds remain unchanged.
export const workplace = (site: boolean | number) => (typeof site === 'number' ? site : site ? -1 : 0)
type Task =
  | 'worker'
  | 'scout'
  | 'ship'
  | 'troop'
  | 'special'
  | 'upgrade'
  | 'armour'
  | 'engines'
  | 'ram'
  | 'catapult'
  | 'melee'
  | 'archery'
export type Production = Record<number, { order: Task[]; training: number }>
export function enqueue(s: State, id: number, task: Task) {
  const line = (s.production[id] ??= { order: [], training: 0 })
  line.order.push(task)
}
export function ready(s: State, id: number, task: Task) {
  return s.production[id]?.order[0] === task
}
export function removeTask(s: State, id: number, task: Task, index = 0) {
  const line = s.production[id]
  if (!line) return
  const i = line.order.findIndex((t) => t === task && index-- === 0)
  if (i < 0) return
  if (!i && task === 'worker') line.training = 0
  line.order.splice(i, 1)
  if (!line.order.length) delete s.production[id]
}

// Older saves tracked elapsed time only for the first villager.
export function restoreProduction(s: State & { training?: number }) {
  if (s.production) return
  s.production = {}
  for (const birth of s.births) enqueue(s, workplace(birth), 'worker')
  if (s.births.length) s.production[workplace(s.births[0]!)]!.training = s.training ?? 0
  delete s.training
  if (s.war.scouting) enqueue(s, s.war.scoutHall??0, 'scout')
  for (const site of s.sites) if (site.fleet?.build) {
    enqueue(s, site.id, 'ship')
    for (let i = 0; i < (site.fleet.waiting?.length ?? 0); i++) enqueue(s, site.id, 'ship')
  }
  for (const camp of s.war.camp) camp.queue.forEach(() => enqueue(s, camp.site, 'troop'))
  for (const job of s.realm.recruits) if (job.camp !== undefined) enqueue(s, job.camp, 'special')
  for (const job of s.court.projects) {
    if (job.action === 'hall') enqueue(s, workplace(job.north), 'upgrade')
    if ('site' in job && job.action !== 'armour') enqueue(s, job.site, job.action)
    if (job.action === 'armour') {
      job.site = s.sites.find((v) => v.kind === 'forge' && (v.level ?? 1) > s.court.armour)?.id
      if (job.site !== undefined) enqueue(s, job.site, 'armour')
    }
  }
}
