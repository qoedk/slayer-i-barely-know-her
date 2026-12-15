import { start, step, type Order, type State } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { settings } from '../src/data/harbour'
import { complete } from '../src/sim/settlement'
import { fighter } from '../src/sim/battle'
import { sq } from '../src/sim/terrain'
export function orders(s: State, opening: string): Order[] {
  const n = s.tick / settings.tick,
    w = s.war,
    a: Order[] = []
  if (!Number.isInteger(n)) return a
  if (!n) a.push({ type: 'place', kind: 'barracks', ids: [4, 5], target: { x: 19, z: -5 } })
  if (n === 14)
    a.push({ type: 'gather', resource: 'grain', ids: [4, 5] }, { type: 'gather', resource: 'ore', ids: [3] })
  if (n % 4 === 0) {
    if (!s.sites.some((v) => v.kind === 'barracks'))
      a.push({ type: 'place', kind: 'barracks', ids: [4, 5], target: { x: 19, z: -5 }, append: false })
    const b = s.sites.find((v) => v.kind === 'barracks' && complete(v))
    if (b)
      a.push({
        type: 'enlist',
        kind: s.stock.ore >= 5 && w.army.length % 3 === 2 ? 'seer' : 'guard',
        site: b.id,
      })
    if (
      opening !== 'rush' &&
      s.stock.timber >= 35 &&
      s.stock.ore >= 10 &&
      !s.sites.some((v) => v.kind === 'tower')
    )
      a.push(
        { type: 'place', kind: 'tower', ids: [2], target: { x: 24, z: -6 } },
        { type: 'gather', resource: 'timber', ids: [2], append: true },
      )
    if (n >= 160 && !s.court.era && opening !== 'rush')
      a.push({ type: 'court', decree: { action: 'advance' } })
    if (s.court.era && s.hallLevel === 1) a.push({ type: 'court', decree: { action: 'hall', north: false } })
    if (opening === 'expand') {
      if (n === 24)
        a.push(
          { type: 'gather', ids: [0], resource: 'timber' },
          { type: 'gather', ids: [1], resource: 'grain' },
        )
      if (n >= 112 && s.stock.timber >= 30 && s.sites.filter((v) => v.kind === 'barracks').length < 2) {
        a.push(
          { type: 'place', kind: 'barracks', ids: [0], target: { x: 33, z: -12 } },
          { type: 'gather', ids: [0], resource: 'timber', append: true },
        )
      }
      const second = s.sites.find((v) => v.kind === 'barracks' && complete(v) && v.id !== b?.id)
      if (second) a.push({ type: 'enlist', kind: 'seer', site: second.id })
    }
    if ((opening === 'reserve' || opening === 'expand') && s.court.era) {
      const library = s.sites.find(v => v.kind === 'library')
      if (!library) {
        a.push(
          { type: 'place', kind: 'library', ids: [0], target: { x: 24, z: -12 } },
          { type: 'gather', ids: [0], resource: 'timber', append: true },
        )
      } else if (complete(library)) {
        for (const study of ['guard', 'seer'] as const)
          if (!s.court.studied.includes(study))
            a.push({ type: 'court', decree: { action: 'research', study, library: library.id } })
      }
      if (w.army.some((u) => u.target)) a.push({ type: 'court', decree: { action: 'cast', power: 'rally' } })
    }
    const ids = w.army.filter((u) => u.action === 'hold' && !u.path.length).map((u) => u.id)
    if (opening === 'expand') {
      if (ids.length < 17 || !s.court.era) return a
      ids.splice(0, 4)
    }
    if (opening === 'reserve' && n < 260) return a
    if (opening === 'reserve' && ids.length >= 10) ids.splice(0, 2)
    if (ids.length >= 8 && opening !== 'defend' && n >= (opening === 'rush' ? 100 : 200)) {
      const t = s.realm.towns[0]!
      if (s.captured && t.hp) a.push({ type: 'march', ids, target: { x: t.x, z: t.z } })
      else if (!s.captured) a.push({ type: 'assault', ids })
    }
  }
  return a
}
export function finished(s: State) {
  return !s.war.homeHP || (s.captured && s.realm.towns.every((t) => t.ally || !t.hp))
}
export function run(seed: number, temper: number, opening: string) {
  const s = start({ ...standard, seed, temper, mode: 2 })
  let cap = 0,
    ally = 0,
    rival = 0,
    peak = 0,
    raid = 0
  const timer = performance.now()
  while (s.tick < settings.tick * 1800 && !finished(s)) {
    step(s, orders(s, opening))
    const now = Math.ceil(s.tick / settings.tick)
    if (s.captured && !cap) cap = now
    if (!s.realm.towns[1]!.hp && !ally) ally = now
    if (!s.realm.towns[0]!.hp && !rival) rival = now
    if (!raid && s.war.guards.some((g) => g.raid)) raid = now
    peak = Math.max(peak, s.war.army.length)
  }
  return {
    seed,
    temper,
    opening,
    raid,
    peak,
    cap,
    ally,
    rival,
    era: s.court.era,
    hall: s.hallLevel,
    hilda: s.war.town.level,
    hildaAge: s.war.town.era,
    hp: s.war.homeHP,
    end: s.tick / settings.tick,
    result: !s.war.homeHP ? 'lost' : finished(s) ? 'won' : opening === 'defend' ? 'held' : 'stalled',
    ms: Math.round(performance.now() - timer),
  }
}
if (typeof process !== 'undefined' && process.argv[1]?.endsWith('teams.ts')) {
  for (const seed of [981, 42, 317])
    for (const temper of [1, 2, 3])
      for (const opening of ['rush', 'fortify', 'defend', 'reserve', 'expand'])
        console.log(JSON.stringify(run(seed, temper, opening)))
  const s = start({ ...standard, mode: 2, temper: 2, seed: 981 })
  for (let i = 0; i < 180; i++)
    s.war.army.push(fighter('guard', s.war.next++, { x: 13 + (i % 15), z: -2 - Math.floor(i / 15) }))
  const begin = performance.now()
  for (let n = 0; n < 6000; n++) step(s)
  console.log(
    JSON.stringify({
      stress: performance.now() - begin,
      army: s.war.army.length,
      near: s.war.army.filter((a) => sq(a.position, s.position) < 400).length,
    }),
  )
}
