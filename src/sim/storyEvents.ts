import { fleet, plots, offsets, type Mark } from '../data/stories'
import { campaignRules } from '../data/saga'
import { homeX, homeZ, homeTerritory } from '../data/realm'
import type { State } from './harbour'
import type { Point } from '../data/harbour'
import { offshore, water, voyage, sq } from './terrain'
import { landing } from './paths'
import { direct, type Ship } from './realm'
import { complete, placement, snapPlot, settlementCommand } from './settlement'
import type { Run } from './stories'

export type Events = {
  flagship?: number
  jetty?: Point
  roll?: number[]
  works?: Partial<Record<Mark, number>>
  lost?: boolean
}
export function flagship(s: State, r: Run, e: Events) {
  const jetty = offshore({ x: homeX() + fleet.search, z: homeZ() }, fleet.search)
  if (!jetty) return
  const lane = offsets
    .map((dx) => ({ x: jetty.x + dx, z: jetty.z + fleet.return }))
    .find((p) => water(p) && voyage(p, jetty).length)
  const v: Ship = {
    ...(lane ?? jetty),
    id: s.war.next++,
    kind: 1,
    hp: campaignRules.ships[1]!.hp,
    path: lane ? voyage(lane, jetty) : [],
    crew: [],
    army: [],
    court: r.friend,
  }
  s.realm.ships.push(v)
  e.flagship = v.id
  e.jetty = jetty
  e.roll = []
  const shore = landing(jetty, s.sites).target
  for (const u of s.workers.slice(0, fleet.passengers))
    u.position = { ...shore, x: shore.x + (u.id % fleet.formation) * 0.3 }
}
export function rescue(s: State, e: Events) {
  const v = s.realm.ships.find((a) => a.id === e.flagship)
  if (!v || !e.jetty || !e.roll) {
    e.lost = true
    return false
  }
  if (e.roll.length === fleet.passengers) return true
  if (sq(v, e.jetty) > campaignRules.dock ** 2) {
    if (!v.path.length) v.path = voyage(v, e.jetty)
    return false
  }
  if (s.tick % fleet.boarding) return false
  const worker = s.workers.find((a) => a.id === e.roll!.length)
  if (!worker) {
    e.lost = true
    return false
  }
  if (!v.crew.includes(worker.id)) {
    if (sq(worker.position, v) > campaignRules.landing ** 2) {
      direct(s, { type: 'realm', action: 'board', index: v.id, crew: [worker.id] })
    } else direct(s, { type: 'realm', action: 'load', index: v.id, crew: [worker.id] })
  }
  if (v.crew.includes(worker.id)) {
    if (!e.roll.length) v.hp = Math.max(1, v.hp - fleet.shot)
    e.roll.push(worker.id)
  }
  return e.roll.length === fleet.passengers
}
export function found(s: State, e: Events, key: Mark, p: Point) {
  if (!(key in plots)) return true
  const kind = plots[key as keyof typeof plots]
  const works = (e.works ??= {})
  const site = s.sites.find((a) => a.id === works[key])
  if (site && complete(site)) return true
  if (s.tick % fleet.boarding) return false
  const ids = s.workers.filter((w) => !w.aboard).map((w) => w.id)
  if (site) {
    if (!s.workers.some((w) => w.job.type === 'build' && w.job.site === site.id))
      settlementCommand(s, { type: 'build', ids, site: site.id })
    return false
  }
  for (const x of offsets)
    for (const z of offsets) {
      const target = snapPlot({ x: p.x + x, z: p.z + z }, kind, s)
      if (!homeTerritory(target) || target.x < homeX() + fleet.reach || placement(s, target, kind)) continue
      const id = s.nextSite
      settlementCommand(s, { type: 'place', kind, target, ids })
      if (s.nextSite !== id) works[key] = id
      return false
    }
  return false
}
