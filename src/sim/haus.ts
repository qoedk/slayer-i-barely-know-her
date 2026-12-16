import { classroom, courses, haus } from '../data/haus'
import { campaign, east } from '../data/expansion'
import { settings } from '../data/harbour'
import { plans, type Plan } from '../data/settlement'
import { fighter, type skirmish } from './battle'
import type { realm } from './realm'
import { complete, type Settlement } from './settlement'
import type { State } from './harbour'
import { decree } from './court'

export function prepareClass(
  course: 3 | 4,
  v: Settlement,
  w: ReturnType<typeof skirmish>,
  map: ReturnType<typeof realm>,
) {
  map.gold = classroom.gold
  map.stone = classroom.stone
  v.court.era = 2
  const add = (kind: Plan, point: { x: number; z: number }) =>
    v.sites.push({ ...point, kind, id: v.nextSite++, progress: plans[kind].seconds * settings.tick })
  add('house', { x: 25, z: -11 })
  add('range', east[1]!)
  if (course === 4) {
    add('store', east[0]!)
    for (let i = 0; i < classroom.squad; i++)
      w.army.push(fighter('guard', w.next++, { x: 16 + (i % 3) * 2, z: -6 - Math.floor(i / 3) * 2 }))
  }
}

export const syllabus = (s: State) => courses[s.realm.setup.tutorial ?? 1]
export const goal = (s: State) => syllabus(s)[s.lesson?.index ?? -1]
export const enrol = () => ({
  since: 0,
  pan: false,
  zoom: false,
  map: false,
  queued: false,
  traded: false,
  saved: false,
  resumed: false,
  boarded: 0,
  landed: false,
  repair: 0,
  index: 0,
  invited: false,
  launched: false,
  defended: false,
  marched: false,
  recalled: false,
  skipped: 0,
})
export type LessonOrder = { type: 'lesson'; action: 'next' | 'skip' | 'invite' | 'finish' }

export function achieved(s: State) {
  const l = s.lesson
  if (!l) return false
  const built = (kind: Plan) => s.sites.some((v) => v.kind === kind && complete(v))
  const key = goal(s)
  const army = s.war.army
  const path = s.realm.path
  switch (key) {
    case 'camera':
      return l.pan && l.zoom && l.map
    case 'queue':
      return l.queued
    case 'worker':
      return s.workers.length > 6
    case 'income':
      return (['grain', 'ore'] as const).every((k) =>
        s.workers.some((w) => w.job.type === 'gather' && w.job.resource === k),
      )
    case 'trade':
      return l.traded
    case 'save':
      return l.resumed
    case 'scout':
      return army.some((u) => u.kind === 'scout' && u.explore)
    case 'mixed':
      return army.some((u) => u.kind === 'archer' && !u.role) && army.some((u) => u.role === 2)
    case 'walls':
      return (['wall', 'gate'] as const).every((kind) => s.realm.works.some((v) => v.kind === kind))
    case 'repair':
      return s.sites.some((v) => v.id === l.repair && !v.loss)
    case 'siege':
      return army.some((u) => u.kind === 'ram')
    case 'capture':
      return s.captured
    case 'post':
      return s.forts.some((f) => f.banner)
    case 'shrine':
      return path.shrines.some((i) => s.forts[i]?.banner)
    case 'power':
      return path.skills.length > 0 && path.ready.some((n) => n > 0)
    case 'wizard':
      return army.some((u) => u.kind === 'wizard')
    case 'port':
      return s.realm.ships.some((v) => v.kind === 0)
    case 'crossing':
      return l.landed
    case 'legend':
      return s.court.era === 3
    case 'gather':
      return s.workers.some((w) => w.job.type === 'gather' && w.job.resource === 'timber')
    case 'banner':
      return s.court.era >= 1
    case 'upgrade':
      return s.sites.some((v) => v.kind === 'house' && (v.level ?? 1) > 1)
    case 'study':
      return s.court.studied.includes('worker')
    case 'guards':
      return s.war.army.filter((u) => u.kind === 'guard').length >= haus.guards
    case 'raid':
      return l.defended
    case 'sortie':
      return l.recalled
    case 'expand':
      return built('outpost') || built('hall')
    default:
      return !!key && built(key)
  }
}
export function lessonOrder(s: State, action: LessonOrder['action']) {
  const l = s.lesson
  if (!l) return
  if (action === 'finish') {
    if (l.index !== syllabus(s).length) return
    s.lesson = undefined
    return
  }
  if (l.index >= syllabus(s).length) return
  if (action === 'invite') {
    if (goal(s) !== 'raid' || l.defended || s.war.aggressive) return
    l.invited = true
    decree(s, { action: 'raids', on: true, difficulty: 1 })
    s.war.raidTimer = campaign.waves[1]! * settings.tick
    return
  }
  if (!achieved(s)) {
    if (action !== 'skip') return
    l.skipped++
  }
  l.index++
  l.since = s.tick
}
export function observeLesson(s: State) {
  const l = s.lesson!
  if (goal(s) === 'queue' && !l.queued) l.queued = s.workers.filter((w) => w.pending.length).length >= 2
  if (goal(s) === 'repair' && !s.sites.some((v) => v.id === l.repair)) {
    const tower = s.sites.find((v) => v.kind === 'tower' && complete(v))
    if (tower) {
      l.repair = tower.id
      if (!tower.loss) tower.loss = classroom.drillDamage
    }
  }
  if (goal(s) === 'crossing') {
    const ship = s.realm.ships.find((v) => v.kind === 0 && (v.queen || v.army.length || v.crew.length))
    if (ship) l.boarded = ship.id
    else if (l.boarded && s.realm.ships.some((v) => v.id === l.boarded)) l.landed = true
  }
  if (l.invited && !l.defended) {
    if (s.war.wave?.launched) l.launched = true
    if (l.launched && !s.war.wave && !s.war.guards.some((u) => u.raid) && s.war.homeHP > 0) {
      l.defended = true
      decree(s, { action: 'raids', on: false })
    }
  }
  if (goal(s) === 'sortie') {
    if (s.war.army.some((u) => u.action === 'attack')) l.marched = true
    if (l.marched && s.war.army.some((u) => u.action === 'return')) l.recalled = true
  }
}
