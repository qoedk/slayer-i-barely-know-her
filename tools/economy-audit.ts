import { mkdirSync, writeFileSync } from 'node:fs'
import { deepStrictEqual, ok } from 'node:assert'
import { homeX, homeZ } from '../src/data/realm'
import { snapPlot, placement } from '../src/sim/settlement'
import { start, step } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { auditEconomy, type Entry } from '../src/economy-audit'
import { settings } from '../src/data/harbour'
import { resources } from '../src/data/settlement'
import { factions } from '../src/data/dynasty'
import { snapshot, decode } from '../src/match'

const dir = 'output/phase-c/audit'
mkdirSync(dir, { recursive: true })
const seconds = Number(process.argv[2] ?? 900)
for (const rival of factions) {
  if (process.argv[3] && rival !== Number(process.argv[3])) continue
  const mode = rival % 3,
    temper = rival + 1 > 3 ? 3 : rival + 1
  const setup = { ...standard, mode, temper, rival, faction: rival, seed: 981 + rival, terrain: 6, starts: 2 }
  let s = start(setup)
  s.war.homeHP = 1e9
  const entries: Entry[] = []
  const observe = () => auditEconomy(s, (e) => entries.push(e))
  let read = observe()
  const opening = read()
  for (const a of Object.values(opening)) deepStrictEqual(a.stock.opening, opening.player!.stock.opening)
  function check() {
    const books = read()
    for (const [owner, accounts] of Object.entries(books)) {
      for (const [name, b] of Object.entries(accounts))
        for (const [unit, value] of Object.entries(b.closing)) {
          const difference = b.difference[unit as keyof typeof b.difference]
          ok(
            value >= 0 && Number.isFinite(value) && difference === 0,
            JSON.stringify({ setup, tick: s.tick, owner, name, unit, value, difference, b }),
          )
        }
    }
    return structuredClone(books)
  }
  const target = Array.from({ length: 400 }, (_, i) =>
    snapPlot({ x: homeX() + 12 + (i % 20), z: homeZ() - Math.floor(i / 20) }, 'house', s),
  ).find((p) => !placement(s, p, 'house'))
  ok(target)
  step(s, [{ type: 'place', kind: 'house', ids: [4], target }])
  ok(s.sites[0], 'opening house rejected')
  step(s, [
    { type: 'cancel', site: s.sites[0].id },
    ...resources.map((resource, i) => ({ type: 'gather' as const, resource, ids: [i, i + 3] })),
  ])
  ok(entries.some((e) => e.reason === 'refund:construction'))
  const segments = []
  for (let i = 1; i <= seconds * settings.tick; i++) {
    step(s)
    if (i % settings.tick === 0) {
      const result = check()
      if (i === Math.floor(seconds / 2) * settings.tick) {
        segments.push(result)
        s = decode(snapshot(s, 'audit')).state
        read = observe()
        for (const [owner, a] of Object.entries(read()))
          for (const k of ['stock', 'cargo'] as const)
            deepStrictEqual(a[k].opening, result[owner]![k].closing)
      }
    }
  }
  segments.push(check())
  const file = dir + '/' + rival + '-' + seconds
  writeFileSync(
    file + '.json',
    JSON.stringify(
      {
        setup,
        seconds,
        protectedPlayerHall: true,
        final: {
          rivalHall: s.war.town.hall,
          era: s.war.town.era,
          outposts: s.realm.towns.filter((t) => t.outpost).length,
          fish: s.war.town.fishDelivered,
        },
        segments,
      },
      null,
      2,
    ),
  )
  writeFileSync(file + '.jsonl', entries.map((e) => JSON.stringify(e)).join('\n') + '\n')
  console.log({
    hall: s.war.town.hall,
    built: s.war.town.built,
    sites: s.war.town.sites.map((v) => v.kind),
    razed: s.war.razed,
    rival,
    mode,
    temper,
    seconds,
    entries: entries.length,
    outposts: s.realm.towns.filter((t) => t.outpost).length,
    era: s.war.town.era,
    fish: s.war.town.fishDelivered,
  })
}
