// bun tools/fortified-trials.ts [switch|medium|hard] [seconds] [--earliest] [--play-log] [--home-guard]
// A scripted economic opening and two forward tower lines on the December 28
// map. The exports contain purchases and completions, not movement orders.
// No starting grants, revealed map, edited saves or access to hidden enemies.
import { start, step, type Order, type State } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { settings } from '../src/data/harbour'
import { meadow, plans, resources, type Plan } from '../src/data/settlement'
import { rites, hallUpgrades } from '../src/data/expansion'
import { auditEconomy } from '../src/economy-audit'
import { ranks } from '../src/data/battle'
import { recorder, insights } from '../src/telemetry'
import { sq } from '../src/sim/terrain'
import { beds, complete, placement, population, shortage, plotKey } from '../src/sim/settlement'
import type { MatchTrace } from '../src/sim/trace'
const hz = settings.tick
const switchAt = 32492
const plots: [number, Plan, number, number][] = [
  [27, 'house', 29.5, -31],
  [61, 'yard', 30, -35],
  [97, 'barracks', 39, -38],
  [170, 'mine', 34, -38.5],
  [225, 'house', 33.5, -31],
  [240, 'harbour', 33, -26.5],
  [246, 'harbour', 26.5, -26.5],
  [262, 'store', 25.5, -31.5],
  [280, 'library', 39, -28],
  [285, 'range', 41, -32],
  [300, 'sanctum', 43, -28],
  [311, 'forge', 43, -24],
  [375, 'farm', 23, -4],
  [405, 'house', 15, -12],
  [430, 'yard', 9, 0],
  [460, 'store', 19, -4],
  [480, 'mine', 39, -12],
  [760, 'house', 15, -8],
  [775, 'house', 11, -8],
  [790, 'house', 7, -8],
  [805, 'house', 7, -12],
  [820, 'house', 11, -12],
  [1080, 'hall', 35, 0],
  [1100, 'hangar', 45, -8],
  [1120, 'library', 33, -6],
  [1140, 'workshop', 51, -14],
  [1160, 'farm', 23, -8],
  [1180, 'farm', 27, -4],
]
const lines = [
  [
    [57, -46],
    [57, -42],
    [53, -46],
    [45, -48],
    [49, -48],
    [49, -52],
    [45, -52],
    [41, -48],
    [57, -50],
    [61, -50],
    [53, -50],
  ],
  [
    [75, -12],
    [75, -8],
    [71, -8],
    [71, -12],
    [67, -12],
    [67, -8],
    [67, -4],
    [71, -4],
    [67, -16],
    [63, -14],
    [63, -10],
    [63, -6],
  ],
]
for (const [j, line] of lines.entries())
  for (const [i, [x, z]] of line.entries()) plots.push([(j ? 910 : 515) + i * 12, 'tower', x!, z!])
plots.sort((a, b) => a[0] - b[0])
// Match the usual tower line for the first five minutes. Thereafter use
// Defend hall on up to twelve trained troops every 20 seconds. They still
// have to travel, fight and be replaced through ordinary paid recruitment.
const reserveCount = 12
function opening(s: State, earliest: boolean, homeGuard: boolean) {
  const built = new Set<number>()
  let scout = -1
  return (time: number) => {
    const orders: Order[] = []
    const { war: w, workers } = s
    const site = (kind: Plan) => s.sites.find((v) => v.kind === kind && complete(v))
    const ready = workers.filter((v) => !v.aboard && v.job.type !== 'build' && v.job.type !== 'walk')
    const free = beds(s) - population(s)
    if (time >= 41 && workers.length + s.queue < (time < 400 ? 10 : 18) && s.queue < 4 && free > 0)
      orders.push({ type: 'train' })
    const rider = w.army.find((v) => v.kind === 'scout')
    if (!rider && time >= 51 && free > 0 && !w.scouting && time < 1000) orders.push({ type: 'scout' })
    if (rider && rider.id !== scout) {
      scout = rider.id
      orders.push({ type: 'explore', ids: [scout] })
    }
    const barracks = site('barracks'),
      range = site('range'),
      library = site('library')
    const army = w.army.filter((v) => v.kind !== 'scout')
    if (free > 0 && army.length < (time < 300 ? 13 : time < 650 ? 28 : 55)) {
      for (const v of [barracks, range]) {
        if (!v || (w.camp.find((c) => c.site === v.id)?.queue.length ?? 0) >= 3) continue
        orders.push({
          type: 'enlist',
          site: v.id,
          kind: v === range ? 'archer' : army.length % 3 === 2 && s.stock.ore >= 5 ? 'seer' : 'guard',
        })
      }
    }
    // The usual schedule deliberately waits. The pace check instead tries
    // both upgrades at the first opportunity with the same military orders.
    const rite = rites[s.court.era]
    const canAge = earliest
      ? rite && rite.needs.every(site) && resources.every((k) => s.stock[k] >= rite.cost[k])
      : time >= ([218, 592, 698][s.court.era] ?? Infinity)
    if (!s.court.ceremony && canAge) orders.push({ type: 'court', decree: { action: 'advance' } })
    if (library && !s.court.projects.length) {
      if (!s.court.studied.includes('worker'))
        orders.push({ type: 'court', decree: { action: 'research', library: library.id, study: 'worker' } })
      else if (time > 650 && site('tower') && (site('tower')!.level ?? 1) < 3)
        orders.push({
          type: 'court',
          decree: {
            action: 'improve',
            kind: 'tower',
            level: (site('tower')!.level ?? 1) + 1,
            library: library.id,
          },
        })
      else if (
        s.hallLevel < 3 &&
        (earliest
          ? s.court.era >= s.hallLevel &&
            resources.every((k) => s.stock[k] >= hallUpgrades[s.hallLevel - 1]![k])
          : time >= (s.hallLevel === 1 ? 1500 : 2050))
      )
        orders.push({
          type: 'court',
          decree: { action: 'improve', kind: 'hall', level: s.hallLevel + 1, library: library.id },
        })
    }
    const farm = site('farm')
    if (farm && s.plots[plotKey(farm)]?.amount === 0 && time % 5 === 0)
      orders.push({ type: 'replant', site: farm.id })
    // Scout the desired district first. The normal placement and spending checks still apply.
    const crew = ready.at(-1)
    if (crew && !workers.some((v) => v.job.type === 'build' || v.job.type === 'walk')) {
      for (const [i, [due, kind, x, z]] of plots.entries()) {
        if (time < due || built.has(i)) continue
        const target = { x, z }
        if (s.sites.some((v) => sq(v, target) < 1)) {
          built.add(i)
          continue
        }
        if (shortage(s.stock, kind)) continue
        const reason = placement(s, target, kind)
        if (reason === 'unexplored' && time % 5 === 0) {
          orders.push({ type: 'go', ids: [crew.id], target })
          break
        }
        if (reason) continue
        orders.push({ type: 'place', kind, ids: [crew.id], target })
        break
      }
    }
    for (const u of ready) {
      if (orders.some((o) => (o.type === 'place' || o.type === 'go') && o.ids.includes(u.id))) continue
      if (u.job.type !== 'idle' && u.job.type !== 'home') continue
      const resource = (
        [
          'grain',
          'grain',
          'grain',
          'grain',
          'grain',
          'timber',
          'timber',
          'timber',
          'ore',
          'ore',
          'ore',
          'grain',
          'grain',
          'timber',
          'ore',
          'ore',
          'grain',
          'grain',
        ] as const
      )[u.id % 18]!
      orders.push({
        type: 'gather',
        resource,
        ids: [u.id],
        farm: resource === 'grain' ? farm?.id : undefined,
      })
    }
    if (time % 20 === 0 && army.length) {
      const centre = time < 425 ? { x: 30, z: -32 } : time < 920 ? { x: 51, z: -46 } : { x: 63, z: -32 }
      const atHome = homeGuard && time >= 300 ? reserveCount : 0
      const reserve = army
        .slice(0, atHome)
        .filter((a) => !a.path.length && !a.target && sq(a.position, meadow.drop) > 4 ** 2)
        .map((a) => a.id)
      if (reserve.length) orders.push({ type: 'march', ids: reserve, target: { ...meadow.drop } })
      const ids = army
        .filter(
          (a, i) =>
            i >= atHome && !a.path.length && !a.target && i % 3 !== 0 && sq(a.position, centre) > 12 ** 2,
        )
        .map((a) => a.id)
      if (ids.length) orders.push({ type: 'march', ids, target: centre })
    }
    return orders
  }
}
// Sample the survivors after combat. Use the same tick as the damage row
// recorded inside step. A soldier in the field can be a long way from home.
function doorway(s: State) {
  const troops = s.war.army.filter((u) => u.kind !== 'scout' && u.hp)
  const towers = s.sites.filter((v) => v.kind === 'tower' && complete(v))
  return {
    tick: s.tick - 1,
    level: s.hallLevel,
    troops: troops.length,
    nearDoor: troops.filter((u) => sq(u.position, meadow.drop) <= 8 ** 2).length,
    towers: towers.length,
    nearestTower: towers.length ? Math.sqrt(Math.min(...towers.map((v) => sq(v, meadow.drop)))) : null,
  }
}

function trial(level: string, cutoff: number, earliest: boolean, log: boolean, homeGuard: boolean) {
  const setup = {
    ...standard,
    seed: 141162,
    starts: 2,
    waterfront: 1 as const,
    faction: 19 as const,
    rival: 16 as const,
    terrain: 8,
    battle: 'strategic' as const,
    temper: level === 'switch' ? 1 : level === 'medium' ? 2 : 3,
  }
  const s = start(setup),
    w = s.war,
    t = w.town,
    order = opening(s, earliest, homeGuard),
    recording = log ? recorder(s, undefined, 'scripted-tower-opening') : undefined
  // There can be only one account observer per wallet. Use the recorder's
  // own audit when exporting, then compare the summary against a plain run.
  const read = recording
    ? () => {
        recording.save()
        return recording.log.economy!
      }
    : auditEconomy(s)
  const ages: number[] = [],
    ours: number[] = [],
    funded: number[] = [],
    hall: number[] = [],
    waves: unknown[] = [],
    snapshots: unknown[] = []
  // The price alone can be in reach long before the player has a library,
  // the next age, or the previous hall level. Keep all three clocks.
  const hallPrice: number[] = [],
    hallStarted: number[] = [],
    hallComplete: number[] = []
  const eligible: number[] = [],
    ageStarted: number[] = [],
    rivalAgeStarted: number[] = []
  let damage = 0,
    razed = 0,
    lastHit = 0,
    firstHit = 0,
    firstContact = 0,
    after = 0,
    scouts = 0,
    firstLaunch = 0
  let maxTowers = 0
  const towers = new Set<number>()
  const hallHits: ReturnType<typeof doorway>[] = []
  const trace: MatchTrace = {
    difficulty() {},
    hit() {},
    dismantle() {},
    ...recording?.trace,
    resolve(key, target, before, end, max) {
      recording?.trace.resolve(key, target, before, end, max)
      if (target.side !== 'ours' || before <= end) return
      firstHit ||= s.tick / hz
      damage += before - end
      lastHit = s.tick / hz
      if (!end) razed++
      if (s.tick >= switchAt) after += before - end
    },
  }
  const won = () => !t.hall && !s.realm.towns.some((town) => town.hp && !town.ally)
  while (s.tick < cutoff * hz && w.homeHP > 0 && !won()) {
    const commands = s.tick % hz === 0 ? order(s.tick / hz) : []
    if (level === 'switch' && s.tick === switchAt)
      commands.push({ type: 'court', decree: { action: 'raids', on: true, difficulty: 3 } })
    const rider = w.guards.find((u) => u.kind === 'scout')
    const launched = w.wave?.launched
    const balance = commands.length ? recording?.balances() : undefined
    const home = w.homeHP
    step(s, commands, trace)
    if (recording && w.homeHP < home) hallHits.push(doorway(s))
    recording?.observe(!w.homeHP ? 'defeat' : won() ? 'victory' : '', commands, balance)
    const time = s.tick / hz
    if (rider && !rider.hp) scouts++
    if (w.contact && !firstContact) firstContact = time
    if (w.wave?.launched && !launched) {
      firstLaunch ||= time
      waves.push([time, w.wave.objective?.kind, w.wave.size])
    }
    if (t.era > ages.length) ages.push(time)
    if (t.ceremony) rivalAgeStarted[t.era] ??= time
    if (s.court.ceremony) ageStarted[s.court.era] ??= time
    if (s.hallLevel > 1) hallComplete[s.hallLevel - 2] ??= time
    for (const job of s.court.projects)
      if (job.action === 'improve' && job.kind === 'hall') hallStarted[job.level - 2] ??= time
    for (const [tier, cost] of hallUpgrades.entries())
      if (hallPrice[tier] === undefined && resources.every((k) => s.stock[k] >= cost[k]))
        hallPrice[tier] = time
    if (s.court.era > ours.length) ours.push(time)
    const rite = rites[s.court.era]
    if (rite && !s.court.ceremony && resources.every((k) => s.stock[k] >= rite.cost[k]))
      funded[s.court.era] ??= time
    if (
      rite &&
      !s.court.ceremony &&
      eligible[s.court.era] === undefined &&
      resources.every((k) => s.stock[k] >= rite.cost[k]) &&
      rite.needs.every((k) => s.sites.some((v) => v.kind === k && complete(v)))
    )
      eligible[s.court.era] = time
    const upgrade = hallUpgrades[s.hallLevel - 1]
    if (upgrade && s.court.era >= s.hallLevel && resources.every((k) => s.stock[k] >= upgrade[k]))
      hall[s.hallLevel - 1] ??= time
    if (s.tick % hz === 0) {
      const built = s.sites.filter((v) => v.kind === 'tower' && complete(v))
      maxTowers = Math.max(maxTowers, built.length)
      for (const v of built) towers.add(v.id)
    }
    if (s.tick % (300 * hz) === 0 || s.tick === switchAt || !w.homeHP || won() || s.tick === cutoff * hz) {
      snapshots.push({
        time,
        era: t.era,
        level: t.level,
        workers: t.hands.filter((h) => !h.down).length,
        sites: t.sites.filter(complete).length,
        army: w.guards.length,
        posts: s.realm.towns.filter((v) => v.outpost && v.hp).map((v) => [v.buildings, v.army.length]),
        rival: { ...t.stock },
        our: { ...s.stock },
        ours: s.sites.filter(complete).length,
        towers: s.sites.filter((v) => v.kind === 'tower' && complete(v)).length,
        armyHome: w.army.length,
        ...(homeGuard ? { nearDoor: doorway(s).nearDoor } : {}),
        home: w.homeHP,
        scouts,
        losses: w.defeated,
        kills: w.losses,
        damage,
        razed,
      })
    }
  }
  const audit = read()
  for (const book of Object.values(audit))
    for (const ledger of [book.cargo, book.stock])
      if (Object.values(ledger.difference).some((d) => Math.abs(d) > 0.001))
        throw Error(JSON.stringify(ledger.difference))
  const summary = {
    setup,
    level,
    cutoff,
    earliest,
    ...(homeGuard ? { reserveCount } : {}),
    result: !w.homeHP ? 'defeat' : won() ? 'victory' : 'unresolved',
    time: s.tick / hz,
    ages,
    rivalAgeStarted,
    ours,
    funded,
    eligible,
    ageStarted,
    hallPrice,
    hall,
    hallStarted,
    hallComplete,
    maxTowers,
    builtTowers: towers.size,
    scouts,
    firstContact,
    firstLaunch,
    firstHit,
    lastHit,
    damage,
    after,
    razed,
    snapshots,
    waves,
    sites: t.sites.map((v) => v.kind),
    spending: audit.rival!.stock.byReason,
  }
  if (!recording) return console.log(JSON.stringify(summary))
  const report = recording.log
  console.log(
    JSON.stringify({
      synthetic: true,
      description: 'Scripted tower opening on Mistbound Mount' + (homeGuard ? ' with a home guard' : ''),
      ranks,
      hallHits,
      summary,
      matches: [{ ...report, insights: insights(report) }],
    }),
  )
}
const flags = process.argv.slice(2)
const args = flags.filter(
  (value) => value !== '--earliest' && value !== '--play-log' && value !== '--home-guard',
)
const level = args[0] ?? 'switch'
if (!['switch', 'medium', 'hard'].includes(level)) throw Error('Use switch, medium or hard')
const cutoff = Number(args[1] ?? 3170)
if (args.length > 2 || !Number.isInteger(cutoff) || cutoff <= 0)
  throw Error('Use a positive whole number of seconds')
trial(
  level,
  cutoff,
  flags.includes('--earliest'),
  flags.includes('--play-log'),
  flags.includes('--home-guard'),
)
