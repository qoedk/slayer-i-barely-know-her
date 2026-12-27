// bun tools/release-trials.ts <output-directory> [pilot|roster|holdout|formats|crown] [cutoff seconds]
// Each JSON is independently resumable. Use a fresh directory per build and keep its revision with it.
import { mkdirSync, existsSync, writeFileSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { start, step, type Order } from '../src/sim/harbour'
import { battle, ranks, warlord, operations } from '../src/data/battle'
import { type BattleType } from '../src/data/modes'
import { settings } from '../src/data/harbour'
import { factions, house, type Faction } from '../src/data/dynasty'
import { homeAlarm, fresh } from '../src/sim/operations'
import { standard } from '../src/sim/realm'
import { sq } from '../src/sim/terrain'
import { beds, population, complete } from '../src/sim/settlement'
import { player } from './competitive-player'
import { auditEconomy } from '../src/economy-audit'
import { carrying, crownView } from '../src/sim/crowns'
const hz = settings.tick
const dir = process.argv[2] ?? ''
if (!dir) throw Error('Choose a results directory')
const group = process.argv[3] ?? 'pilot'
const cutoff = Number(process.argv[4] ?? 3600)
if (!['pilot', 'roster', 'holdout', 'formats', 'crown', 'short', 'difficulty'].includes(group))
  throw Error('Unknown group')
if (!Number.isSafeInteger(cutoff) || cutoff <= 0) throw Error('Invalid cutoff')
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
mkdirSync(dir, { recursive: true })
const scenarios = [
  { seed: 73, terrain: 3, script: 'siege' },
  { seed: 981, terrain: 6, script: 'combinedFleet' },
  { seed: 2027, terrain: 5, script: 'walls' },
]
type Scenario = (typeof scenarios)[number]
function trial(
  { seed, terrain, script }: Scenario,
  battleType: BattleType,
  temper: number,
  faction: Faction,
  rival: Faction,
  mode: number,
) {
  const setup = { ...standard, battle: battleType, mode, seed, terrain, temper, faction, rival }
  const file = join(
    dir,
    [battleType, seed, terrain, script, temper, faction, rival, mode, cutoff].join('-') + '.json',
  )
  if (existsSync(file)) {
    const previous = JSON.parse(readFileSync(file, 'utf8'))
    if (previous.revision !== revision) throw Error('Use a clean trial directory')
    return
  }
  const s = start(setup),
    w = s.war,
    t = w.town,
    bot = player(s, script),
    audit = auditEconomy(s)
  const snapshots: unknown[] = [],
    objectives: unknown[] = [],
    events: unknown[] = [],
    orders: unknown[] = []
  let lastWave = -1,
    launched = false,
    firstHit = 0,
    firstRecruit = 0,
    firstLoss = 0,
    recovered = 0,
    preLoss = 0,
    lastLoss = 0,
    firstContact = 0
  let lastScout = false,
    carried = 0,
    blocked = 0,
    scoutSeconds = 0,
    available = 0,
    wipe = 0
  const crowns = s.contest
  const time = () => s.tick / hz
  const result = () =>
    crowns
      ? crowns.result?.outcome
      : !w.homeHP
        ? 'defeat'
        : !t.hall && !s.realm.towns.some((a) => a.hp && !a.ally)
          ? 'victory'
          : undefined
  const initial = w.homeHP
  const describe = () => {
    const ledger = structuredClone(audit().rival!.stock.byReason)
    const spending = Object.fromEntries(
      Object.entries(ledger).filter(([key]) => key.startsWith('train:') || key.startsWith('build:')),
    )
    return {
      seconds: time(),
      result: result() ?? 'unresolved',
      player: {
        stock: { ...s.stock },
        home: w.homeHP,
        army: w.army.length,
        beds: beds(s),
        population: population(s),
        era: s.court.era,
      },
      rival: {
        stock: { ...t.stock },
        spending,
        home: t.hall,
        army: w.guards.length,
        era: t.era,
        homeReserve: w.guards.filter((g) => g.hp && sq(g.position, battle.keep) <= battle.visibility ** 2)
          .length,
        idleBarracks: t.sites.some((v) => v.kind === 'barracks' && complete(v)) && !w.recruit,
        affordable: t.stock.grain >= ranks.guard.cost.grain && t.stock.ore >= ranks.guard.cost.ore,
        training: w.recruit,
        losses: w.defeated,
        kills: w.losses,
        outposts: s.realm.towns.filter((v) => v.hp && v.outpost).length,
      },
      crowns: crowns && {
        carried,
        blocked,
        scoutSeconds,
        available,
        wipe,
        status: crowns.crowns.map((c) => c.state.status),
      },
    }
  }
  while (s.tick < cutoff * hz && !result()) {
    const commands: Order[] = s.tick % hz ? [] : bot.order()
    if (crowns && !(s.tick % hz)) {
      const rider = w.army.find((a) => a.kind === 'scout')
      const held = rider && carrying(s, rider.id)
      if (rider) available++
      if (held) {
        carried++
        if (crowns.crowns[0]!.state.status !== 'home') blocked++
      }
      if (w.guards.some((g) => g.kind === 'scout')) scoutSeconds++
      if (!rider && lastScout) wipe++
      lastScout = !!rider
      if (!rider) commands.push({ type: 'scout' })
      else {
        const target = crowns.crowns[held ? 0 : 1]!
        const view = crownView(s, target)
        if (held || view.live) commands.push({ type: 'snatch', owner: target.owner, id: rider.id })
        else if (!rider.path.length) commands.push({ type: 'march', ids: [rider.id], target: view.at })
      }
    }
    if (commands.length) orders.push({ tick: s.tick, commands: structuredClone(commands) })
    const wave = w.wave,
      hadWave = !!wave,
      count = w.guards.length
    step(s, commands)
    if (!firstHit && w.homeHP < initial) firstHit = time()
    if (!firstRecruit && w.reinforcements) firstRecruit = time()
    if (!firstContact && w.contact) firstContact = time()
    if (count > w.guards.length && !firstLoss) {
      firstLoss = time()
      preLoss = count
      lastLoss = w.defeated
    }
    if (firstLoss && !recovered && w.guards.length >= preLoss && w.defeated >= lastLoss)
      recovered = time() - firstLoss
    if (w.wave && (!hadWave || lastWave !== w.waveCount || launched !== !!w.wave.launched)) {
      lastWave = w.waveCount
      launched = !!w.wave.launched
      const target = w.wave.objective
      const report = target?.court === undefined ? w.report : w.reports[target.court]
      objectives.push({
        tick: s.tick,
        phase: launched ? 'advance' : 'stage',
        ids: [...w.wave.ids],
        reserve: w.guards.length - w.wave.ids.length,
        reason: battleType === 'strategic' ? 'sighted opportunity' : 'scheduled muster',
        route: w.guards.find((u) => w.wave!.ids.includes(u.id))?.path.map((p) => ({ x: p.x, z: p.z })),
        report: report && structuredClone(report),
        age: report ? s.tick - 1 - report.tick : undefined,
        target: target && structuredClone(target),
      })
    } else if (wave && !w.wave) {
      const target = wave.objective
      const report = target?.court === undefined ? w.report : w.reports?.[target.court]
      const soldiers = w.guards.filter((g) => wave.ids.includes(g.id))
      const reason = !soldiers.length
        ? 'party lost'
        : homeAlarm(s, 'main')
          ? 'home under attack'
          : soldiers.length < wave.size * (target ? operations.retreat[target.kind] : warlord.retreat)
            ? 'casualties'
            : !wave.launched
              ? 'failed muster'
              : s.tick - wave.launch >= warlord.waveLife * hz
                ? 'deadline'
                : battleType === 'strategic' && !fresh(s, report)
                  ? 'no fresh report'
                  : 'local review'
      objectives.push({
        tick: s.tick,
        phase: 'regroup',
        reason,
        surviving: soldiers.length,
        losses: w.defeated,
      })
    }
    if (crowns) for (const e of crowns.notices) if (e.tick === s.tick - 1) events.push(e)
    if ([300, 720, 1500, 2400].includes(time())) snapshots.push(describe())
  }
  const summary = {
    revision,
    setup: s.realm.setup,
    personality: setup.personality === 4 ? (seed % 3) + 1 : setup.personality,
    faction: house(faction).slug,
    rival: house(rival).slug,
    script,
    cutoff,
    result: result() ?? 'unresolved',
    at: time(),
    firstHit,
    firstContact,
    firstRecruit,
    firstLoss,
    recovered,
    reserve: warlord.keep,
    final: describe(),
  }
  writeFileSync(file, JSON.stringify({ ...summary, snapshots, objectives, events, orders }))
  console.log(
    JSON.stringify({
      battleType,
      seed,
      mode,
      temper,
      faction,
      rival,
      script,
      result: summary.result,
      at: time(),
      firstHit,
      firstContact,
      objectives: objectives.length,
    }),
  )
}
const formats = group === 'formats' ? [1, 2] : group === 'crown' ? [0, 1, 2] : [0]
const types: BattleType[] =
  group === 'crown' ? ['crown'] : group === 'short' ? ['strategic'] : ['raids', 'strategic']
const set =
  group === 'holdout'
    ? [
        { seed: 229, terrain: 4, script: 'raid' },
        { seed: 823, terrain: 8, script: 'escort' },
      ]
    : scenarios
for (const i of group === 'roster' ? factions : group === 'short' ? [0] : [0, 1, 2]) {
  const scenario = set[i % set.length]!
  if (group === 'holdout' && i >= set.length) continue
  const a = factions[i]!,
    b = factions[(i + 1) % factions.length]!
  for (const mode of formats)
    for (const type of types)
      for (const level of group === 'difficulty' ? [0, 1] : [2, 3]) {
        trial(scenario, type, level, a, b, mode)
        if (group === 'holdout' || group === 'formats') trial(scenario, type, level, b, a, mode)
        if (group === 'roster') trial(scenario, type, level, a, a, mode)
      }
}
