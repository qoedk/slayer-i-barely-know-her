// bun tools/release-trials.ts <output-directory> [group] [cutoff seconds] [raids|strategic|crown|all] [temper] [rival ID] [--attack-move]
// Each JSON is independently resumable. Use a fresh directory per build and keep its revision with it.
import { idleBarracks } from './trial-production'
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
import { beds, population } from '../src/sim/settlement'
import { player } from './competitive-player'
import { watchCrownContest } from './trial-crowns'
import { auditEconomy } from '../src/economy-audit'
import { carrying, crownView } from '../src/sim/crowns'
const hz = settings.tick
// Issue the normal War Table order before the opening moves for the paired
// control. Nothing in the opposing side's setup or policy sees this switch.
const attackMove = process.argv.at(-1) === '--attack-move'
const args = attackMove ? process.argv.slice(0, -1) : process.argv
const dir = args[2] ?? ''
if (!dir) throw Error('Choose a results directory')
const group = args[3] ?? 'pilot'
const cutoff = Number(args[4] ?? 3600)
const crownSeries = group === 'crown' || group === 'crown-holdout'
const holdout = group === 'holdout' || group === 'crown-holdout'
if (
  ![
    'pilot',
    'roster',
    'holdout',
    'formats',
    'crown',
    'crown-holdout',
    'short',
    'difficulty',
    'rotation',
  ].includes(group)
)
  throw Error('Unknown group')
if (!Number.isSafeInteger(cutoff) || cutoff <= 0) throw Error('Invalid cutoff')
const onlyBattle = args[5] ?? 'all'
const onlyLevel = args[6]
const onlyRival = args[7]
if (onlyRival !== undefined && !factions.some((n) => String(n) === onlyRival)) throw Error('Invalid rival')
if (!['all', 'raids', 'strategic', 'crown'].includes(onlyBattle)) throw Error('Invalid battle type')
if (onlyLevel !== undefined && !['0', '1', '2', '3'].includes(onlyLevel)) throw Error('Invalid level')
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
mkdirSync(dir, { recursive: true })
const scenarios = [
  { seed: 73, terrain: 3, script: 'siege' },
  { seed: 981, terrain: 6, script: 'combinedFleet' },
  { seed: 2027, terrain: 5, script: 'walls' },
]
type Scenario = (typeof scenarios)[number]
let matched = 0
function trial(
  { seed, terrain, script }: Scenario,
  battleType: BattleType,
  temper: number,
  faction: Faction,
  rival: Faction,
  mode: number,
) {
  if (onlyBattle !== 'all' && onlyBattle !== battleType) return
  if (onlyLevel !== undefined && +onlyLevel !== temper) return
  if (onlyRival !== undefined && +onlyRival !== rival) return
  matched++
  const setup = { ...standard, battle: battleType, mode, seed, terrain, temper, faction, rival }
  const file = join(
    dir,
    [battleType, seed, terrain, script, temper, faction, rival, mode, cutoff].join('-') + '.json',
  )
  if (existsSync(file)) {
    const previous = JSON.parse(readFileSync(file, 'utf8'))
    if (previous.revision !== revision || !!previous.attackMove !== attackMove)
      throw Error('Use a clean trial directory for each build and opening stance')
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
    extended = false,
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
  const contest = crowns ? watchCrownContest(s) : undefined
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
        idleBarracks: idleBarracks(t),
        affordable: t.stock.grain >= ranks.guard.cost.grain && t.stock.ore >= ranks.guard.cost.ore,
        training: w.recruit ?? t.support?.[0]?.kind,
        additionalTraining: t.support?.map((q) => ({ ...q })),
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
    if (attackMove && !s.tick) commands.unshift({ type: 'realm', action: 'stance', index: 1 })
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
    contest?.tick()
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
    if (!w.wave || lastWave !== w.waveCount) extended = false
    if (w.wave?.launched && !extended) {
      const current = w.guards.find(
        (u) => u.operation && 'pressed' in u.operation && u.operation.pressed && w.wave!.ids.includes(u.id),
      )
      if (current) {
        extended = true
        objectives.push({
          tick: s.tick,
          phase: 'press',
          reason: 'single local follow-up after a breach',
          target: structuredClone(current.operation!.objective),
          ids: [...w.wave.ids],
        })
      }
    }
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
    ...(attackMove ? { attackMove } : {}),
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
    contest: contest?.summary(),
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
const formats = group === 'formats' ? [1, 2] : crownSeries ? [0, 1, 2] : [0]
const types: BattleType[] = crownSeries
  ? ['crown']
  : group === 'short'
    ? ['strategic']
    : ['raids', 'strategic']
const set = holdout
  ? [
      { seed: 229, terrain: 4, script: 'raid' },
      { seed: 823, terrain: 8, script: 'escort' },
    ]
  : scenarios
// Reserve a second rotation before comparing candidates. All 20 courts
// trade seats in adjacent pairs. Keep these out of the three-seed roster.
const rotation = [
  { seed: 2189, terrain: 0, script: 'walls' },
  { seed: 1337, terrain: 2, script: 'raid' },
  { seed: 1447, terrain: 7, script: 'siege' },
  { seed: 1889, terrain: 1, script: 'escort' },
  { seed: 4761, terrain: 8, script: 'both' },
]
if (group === 'rotation') {
  for (let i = 0; i < factions.length; i += 2) {
    const a = factions[i]!,
      b = factions[(i + 1) % factions.length]!
    for (const level of [2, 3]) {
      const fixture = rotation[(i / 2) % rotation.length]!
      trial(fixture, 'strategic', level, a, b, 0)
      trial(fixture, 'strategic', level, b, a, 0)
    }
  }
} else
  for (const i of group === 'roster' ? factions : group === 'short' ? [0] : [0, 1, 2]) {
    const scenario = set[i % set.length]!
    if (holdout && i >= set.length) continue
    const a = factions[i]!,
      b = factions[(i + 1) % factions.length]!
    for (const mode of formats)
      for (const type of types)
        for (const level of group === 'difficulty' ? [0, 1] : [2, 3]) {
          trial(scenario, type, level, a, b, mode)
          if (holdout || group === 'formats' || crownSeries) trial(scenario, type, level, b, a, mode)
          if (group === 'roster') trial(scenario, type, level, a, a, mode)
        }
  }
if (!matched) throw Error('No scenarios match this combination of group, battle type, level and rival')
