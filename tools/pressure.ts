// Replay locally recorded player orders or use the same adaptive player, at both
// opponent levels. Each process runs one game at a time. Stop at a result or 60 min, keeping the 40-minute checkpoint.
import { idleBarracks } from './trial-production'
import { strict as assert } from 'node:assert'
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { revision, rivalSource } from './pressure-source'
import { isDeepStrictEqual } from 'node:util'
import { join } from 'node:path'
import { battle, ranks, warlord } from '../src/data/battle'
import { factionSlug, house } from '../src/data/dynasty'
import { settings } from '../src/data/harbour'
import { hallUpgrades, rites } from '../src/data/expansion'
import { meadow, resources } from '../src/data/settlement'
import { start, step, type Order } from '../src/sim/harbour'
import { standard, warship, type Setup } from '../src/sim/realm'
import { sq } from '../src/sim/terrain'
import { complete } from '../src/sim/settlement'
import { armyCap } from '../src/sim/battle'
import { rivalSpace } from '../src/sim/rival'
import type { MatchTrace } from '../src/sim/trace'
import { auditEconomy } from '../src/economy-audit'
import { player } from './competitive-player'

type Saved = {
  id: string
  setup: Setup
  initial: {
    home: number
    rival: number
    hall: typeof meadow.hall
    keep: typeof battle.keep
    stock: unknown
    rivalStock: unknown
  }
  previous: { mode: string; end: number; outcome: string }
  orders: [number, Order[]][]
}
const [, , folder, series = 'orders', only = '', level = ''] = process.argv
if (!folder || !['orders', 'rematch', 'field', 'holdout', 'reserve', 'validation'].includes(series))
  throw Error('Use a fresh results directory and orders, rematch, field, holdout, reserve or validation')
const out = join(folder, series)
mkdirSync(out, { recursive: true })
const hz = settings.tick
const saved = readFileSync('docs/release/blossom-orders.jsonl', 'utf8')
  .trim()
  .split('\n')
  .map((line) => JSON.parse(line) as Saved)

function play(id: string, setup: Setup, strategy: string, attackMove: boolean, tape?: Saved) {
  const file = join(out, id + '.json')
  if ((only && !id.includes(only)) || (level && setup.temper !== Number(level))) return
  if (existsSync(file)) {
    const prev = JSON.parse(readFileSync(file, 'utf8'))
    assert.equal(prev.rivalSource, rivalSource, 'Opponent changed, use a new results directory')
    assert.equal(prev.revision, revision, 'Use a new folder for each build')
    assert.deepEqual(prev.setup, setup)
    assert.equal(prev.complete, true)
    return
  }
  const s = start(setup),
    w = s.war,
    t = w.town
  // A destroyed Reading Room can force a second payment for the same
  // tier. Keep each purchase so a later report can validate all three
  // currencies against the prices in force for this particular build.
  const advances: { action: 'advance' | 'hall'; at: number; tier: number }[] = []
  const audit = auditEconomy(s, ({ owner, unit, reason, cargo, amount, tick }) => {
    if (owner !== 'rival' || cargo || unit !== 'grain' || amount >= 0) return
    if (reason === 'advance' || reason === 'hall')
      advances.push({
        action: reason,
        at: (tick + 1) / hz,
        tier: (reason === 'hall' ? t.level : t.era) + 1,
      })
  })
  const original = {
    home: w.homeHP,
    rival: t.hall,
    stock: { ...s.stock },
    rivalStock: { ...t.stock },
    hall: { x: meadow.hall.x, z: meadow.hall.z },
    keep: { x: battle.keep.x, z: battle.keep.z },
  }
  const clock = () => s.tick / hz
  const stream = new Map(tape?.orders)
  if (tape) {
    assert.equal(stream.size, tape.orders.length)
    assert.ok(tape.orders.every(([tick]) => tick % hz === 0))
  }
  const bot = tape ? undefined : player(s, strategy)
  const losses: { slot: number; at: number; replaced?: number }[] = []
  const fallen = new Map<number, (typeof losses)[number]>()
  const incoming = new Set<number>()
  const record: unknown[] = []
  const orders: unknown[] = []
  const milestones: Record<string, number> = {}
  const mark = (key: string) => {
    milestones[key] ??= clock()
  }
  const initialHall = w.homeHP
  const dead = new WeakSet<(typeof s.workers)[number]>()
  let playerDeaths = 0,
    contacts = 0,
    nearContacts = 0,
    nearWorkerHits = 0,
    hitBuildings = 0,
    razed = 0
  let afterLoss = 0,
    restored = 0,
    recovered = 0,
    halfOpen = 0,
    refit = 0,
    unfilled = 0
  let affordableBarracks = 0,
    full = 0,
    rest = 0,
    empty = 0
  const openingCount = t.hands.length
  const forward = () =>
    w.guards.filter(
      (g) => g.kind !== 'scout' && g.hp && sq(g.position, meadow.hall) <= battle.visibility ** 2,
    ).length
  const fielded = () => w.guards.filter((g) => g.kind !== 'scout' && g.hp).length
  let nearby = 0,
    peakForward = 0
  const opened = new Map<number, (typeof t.sites)[number]>()
  const structures: { at: number; kind: string; event: string; plot: number }[] = []
  const missions: { at: number; index: number; size: number; goal?: string }[] = []
  const seenWave = new Set<number>()
  const maxTime = 3600
  const homeRange = (p: typeof s.position) => sq(p, meadow.hall) <= battle.visibility ** 2

  const trace: MatchTrace = {
    difficulty() {
      throw Error('Unexpected change of level')
    },
    hit() {},
    resolve(_key, target, before, after) {
      if (after >= before) return
      if (target.side === 'ours') {
        mark('playerStructureHit')
        hitBuildings += before - after
        if (!after) razed++
      }
      if (target.side === 'theirs') mark('rivalStructureHit')
    },
    dismantle() {},
  }
  const end = () =>
    !w.homeHP ? 'defeat' : !t.hall && !s.realm.towns.some((a) => a.hp && !a.ally) ? 'victory' : undefined
  let exposed = 0,
    ready = 0,
    active = 0,
    rich = 0,
    reserve = 0,
    paidWorkerSteps = 0,
    workerSeconds = 0,
    peakPosts = 0,
    peakSize = 0,
    maxRecruits = 0
  const funded = (cost: typeof t.stock | undefined) => !!cost && resources.every((k) => t.stock[k] >= cost[k])
  const posts = () => s.realm.towns.filter((a) => a.outpost && a.hp && !a.ally).length
  const hallWork = () => !!t.project?.hall || !!t.parallel?.some((job) => job.hall)
  const training = () => !!w.recruit || !!t.support?.length
  const live = () => t.hands.filter((h) => !h.down).length
  const sample = () => {
    if (!t.hall) return
    active++
    if (w.hireReady) paidWorkerSteps++
    const count = live()
    workerSeconds += count
    peakPosts = Math.max(peakPosts, posts())
    maxRecruits = Math.max(maxRecruits, count)
    peakSize = Math.max(peakSize, w.guards.length)
    if (posts()) mark('outpost')
    if (t.ships.some((v) => v.kind === warship)) mark('warship')
    if (t.sites.some((v) => complete(v) && v.kind === 'harbour')) mark('harbour')
    const closeToHome = forward()
    peakForward = Math.max(peakForward, closeToHome)
    if (closeToHome >= 2) nearby++
    if (closeToHome > 0) {
      exposed++
      mark('close')
    }
    if (t.sites.some((v) => complete(v) && v.kind === 'barracks')) {
      mark('barracks')
      const canBuy = funded(ranks.guard.cost) && rivalSpace(s) >= 1
      const idle = idleBarracks(t)
      if (canBuy && idle) {
        rich++
        const reserve = house(setup.rival).ai.priorities.length && !t.era ? warlord.keep : 0
        if (fielded() >= armyCap(s) - reserve) full++
        else if (t.rest) rest++
        else affordableBarracks++
      }
      if (idle) empty++
    }
    if (count < openingCount) unfilled++
    for (const [plot, site] of opened)
      if (!t.sites.includes(site)) {
        structures.push({ at: clock(), event: 'lost', kind: site.kind, plot })
        opened.delete(plot)
      }
    for (const site of t.sites)
      if (complete(site) && !opened.has(site.id)) {
        const prior = structures.some((a) => a.plot === site.id && a.event === 'lost')
        structures.push({
          at: clock(),
          event: prior ? 'rebuilt' : 'finished',
          kind: site.kind,
          plot: site.id,
        })
        if (prior) refit++
        opened.set(site.id, site)
      }
    const rite = rites[t.era]
    if (rite && !t.ceremony && rite.needs.every((k) => t.sites.some((v) => v.kind === k && complete(v)))) {
      ready++
      mark('needs' + (t.era + 1))
      if (funded(rite.cost)) mark('afford' + (t.era + 1))
    }
    if (t.level <= t.era && funded(hallUpgrades[t.level - 1])) reserve++
  }

  const describe = () => {
    const ledger = audit().rival!.stock
    const expenses = structuredClone(ledger.byReason)
    const siteNames = t.sites.filter(complete).map((v) => v.kind)
    const next = rites[t.era]
    return {
      contacts,
      nearContacts,
      nearWorkerHits,
      hitBuildings,
      razed,
      playerDeaths,
      peakForward,
      nearby,
      unfilled,
      refit,
      idle: { empty, rich, atCap: full, rest, affordableBarracks },
      armyCap: armyCap(s),
      freeSpace: rivalSpace(s),
      workersBudget: paidWorkerSteps,
      fielded: fielded(),
      homeSide: forward(),
      playerIncome: { ...audit().player!.stock.income },
      seconds: clock(),
      playerHP: w.homeHP,
      playerEra: s.court.era,
      playerLevel: s.hallLevel,
      playerStock: { ...s.stock },
      rivalHP: t.hall,
      workers: live(),
      workerLosses: losses.length,
      replaced: losses.filter((l) => l.replaced).length,
      workersDown: fallen.size,
      workerSeconds,
      siteNames,
      settlements: posts(),
      peakPosts,
      stock: { ...t.stock },
      gold: t.gold,
      level: t.level,
      era: t.era,
      nextCost: next?.cost ?? null,
      missing: next?.needs.filter((p) => !siteNames.includes(p)) ?? [],
      advancing: t.ceremony > 0,
      hallWork: hallWork(),
      training: training(),
      army: w.guards.length,
      playerArmy: w.army.length,
      homeReserve: w.guards.filter((g) => g.hp && sq(g.position, battle.keep) <= battle.visibility ** 2)
        .length,
      lost: w.defeated,
      killed: w.losses,
      expenses,
      spent: { ...ledger.spent },
      income: { ...ledger.income },
    }
  }
  while (!end() && s.tick < maxTime * hz) {
    const commands: Order[] =
      s.tick % hz ? [] : tape ? structuredClone(stream.get(s.tick) ?? []) : bot!.order()
    if (attackMove && !s.tick) commands.unshift({ type: 'realm', action: 'stance', index: 1 })
    if (commands.length) orders.push([s.tick, structuredClone(commands)])
    for (const c of commands)
      if (c.type === 'march' || c.type === 'assault') for (const i of c.ids) incoming.add(i)
    const wasAlive = !!t.hall
    const units = w.army,
      before = s.tick,
      guards = w.guards
    step(s, commands, trace)
    if (s.tick === before) throw Error('Game did not advance')
    for (const u of [...units, w.yrsa, ...s.workers]) {
      if (u.struck !== before) continue
      contacts++
      mark('injury')
      if (homeRange(u === w.yrsa ? s.position : u.position)) {
        mark('nearHit')
        nearContacts++
        if ('job' in u) nearWorkerHits++
      }
    }
    if (guards.some((u) => u.kind !== 'scout' && !u.hp)) {
      const group = guards.filter((g) => g.kind !== 'scout').length
      if (!afterLoss) {
        afterLoss = clock()
        restored = group
        mark('firstTroopLoss')
      }
      if (!halfOpen && fielded() * 2 < group) halfOpen = clock()
    }
    if (afterLoss && !recovered && fielded() >= restored) {
      recovered = clock() - afterLoss
      mark('armyRecovery')
    }
    if (w.wave?.launched && !seenWave.has(w.waveCount)) {
      seenWave.add(w.waveCount)
      missions.push({ at: clock(), index: w.waveCount, size: w.wave.size, goal: w.wave.objective?.kind })
    }
    if (w.homeHP < initialHall) mark('homeHit')
    if (w.losses) mark('firstKill')
    if (w.defeated) mark('firstLoss')
    if (w.contact) mark('contact')
    if (t.ceremony) mark('paidAge' + (t.era + 1))
    if (t.era) mark('age' + t.era)
    if (hallWork()) mark('paidHall' + (t.level + 1))
    if (t.level > 1) mark('hall' + t.level)
    if (training()) mark('firstTraining')
    if (!t.hall) mark('hallLost')
    if (
      !milestones.arrival &&
      w.army.some(
        (u) => (bot ? bot.away.has(u.id) : incoming.has(u.id)) && sq(u.position, battle.keep) < 20 ** 2,
      )
    )
      mark('arrival')
    if (wasAlive && t.hall) {
      for (const [slot, h] of t.hands.entries()) {
        const casualty = fallen.get(slot)
        if (h.down && !casualty) {
          const row = { slot, at: clock() }
          losses.push(row)
          fallen.set(slot, row)
          mark('firstWorkerLoss')
        } else if (!h.down && casualty) {
          casualty.replaced = clock()
          fallen.delete(slot)
          mark('firstReplacement')
        }
      }
      if (!live()) mark('zeroWorkers')
    }
    for (const h of s.workers)
      if (h.aboard === -1 && !dead.has(h)) {
        dead.add(h)
        playerDeaths++
        mark('playerWorkerLoss')
      }
    if (s.tick % hz === 0) sample()
    if ([300, 720, 900, 1500, 2400].includes(clock())) record.push(describe())
  }
  const books = audit()
  for (const a of Object.values(books))
    for (const b of [a.stock, a.cargo])
      for (const delta of Object.values(b.difference))
        assert.ok(Math.abs(delta) < 0.001, 'Unbalanced account in ' + id)
  const result = end() ?? 'unresolved'
  const data = {
    id,
    revision,
    rivalSource,
    prices: { advance: rites.map((r) => r.cost), hall: hallUpgrades },
    advances,
    setup,
    strategy,
    attackMove,
    opponent: house(setup.rival).slug,
    style: setup.personality === 4 ? (setup.seed % 3) + 1 : setup.personality,
    initial: original,
    tape: tape?.id,
    matchingOpening: tape ? isDeepStrictEqual(original, tape.initial) : undefined,
    result,
    at: clock(),
    losses,
    playerDeaths,
    contacts,
    nearContacts,
    nearWorkerHits,
    hitBuildings,
    razed,
    peakForward,
    nearby,
    restored,
    recovered,
    halfOpen,
    structures,
    missions,
    milestones,
    active,
    exposed,
    ready,
    rich,
    reserve,
    paidWorkerSteps,
    peakPosts,
    maxRecruits,
    peakSize,
    samples: record,
    final: describe(),
    orders,
    complete: true,
  }
  writeFileSync(file, JSON.stringify(data))
  console.log(
    id,
    clock(),
    result,
    'peak homes',
    peakPosts,
    'losses',
    losses.length,
    'back',
    losses.length - fallen.size,
    'age',
    t.era,
    'tier',
    t.level,
    'hits',
    w.losses,
    'first',
    milestones.homeHit ?? '-',
  )
}
if (series === 'orders' || series === 'rematch') {
  for (const old of saved)
    for (const temper of [2, 3])
      for (const move of [false, true]) {
        const setup = { ...old.setup, temper }
        play(
          old.id + '-' + temper + '-' + (move ? 'mobile' : 'hold'),
          setup,
          old.previous.mode,
          move,
          series === 'orders' ? old : undefined,
        )
      }
} else {
  // Freeze a separate set of seeds and opponents before any tuning.
  const fixtures =
    series === 'validation'
      ? [
          // Kept unseen during all trading and recruitment experiments.
          // Each court has one new opponent. Reverse every pair on the same board.
          [7057, 0, 'fae', 'morocco', 'siege'],
          [7261, 1, 'egypt', 'arctic', 'shore'],
          [7499, 2, 'pelagia', 'woodland', 'fleet'],
          [7727, 3, 'mali', 'greece', 'raid'],
          [7919, 4, 'japan', 'andes', 'siege'],
          [8153, 5, 'vikings', 'india', 'raid'],
          [8353, 6, 'persia', 'atlantis', 'fleet'],
          [8581, 7, 'axiom', 'mexicana', 'shore'],
          [8803, 8, 'amazons', 'china', 'siege'],
          [9041, 4, 'rus', 'france', 'raid'],
        ]
      : series === 'field'
        ? [
            [73, 0, 'vikings', 'egypt', 'shore'],
            [981, 6, 'egypt', 'vikings', 'raid'],
            [2027, 1, 'mexicana', 'japan', 'fleet'],
            [73, 4, 'pelagia', 'fae', 'siege'],
          ]
        : series === 'holdout'
          ? [
              [181, 3, 'axiom', 'pelagia', 'shore'],
              [887, 8, 'japan', 'mali', 'raid'],
              [429, 5, 'china', 'india', 'fleet'],
              [362, 2, 'egypt', 'axiom', 'siege'],
            ]
          : [
              // Kept separate after the 887 mirror exposed a shortage on Hard.
              [1423, 8, 'japan', 'mali', 'raid'],
              [2143, 7, 'france', 'atlantis', 'fleet'],
              [2841, 0, 'greece', 'persia', 'siege'],
              [3436, 8, 'woodland', 'arctic', 'raid'],
              [5171, 6, 'rus', 'morocco', 'shore'],
              [6359, 3, 'amazons', 'andes', 'raid'],
            ]
  for (const [seed, terrain, from, to, strategy] of fixtures as [number, number, string, string, string][])
    for (const battle of ['raids', 'strategic'] as const)
      for (const flip of [false, true])
        for (const temper of [2, 3]) {
          const faction = factionSlug(flip ? to : from),
            rival = factionSlug(flip ? from : to)
          assert.ok(faction !== undefined && rival !== undefined)
          const setup = {
            ...standard,
            seed,
            terrain,
            temper,
            faction,
            rival,
            battle,
            mode: 0,
            personality: 0,
          }
          play([battle, seed, terrain, faction, rival, strategy, temper].join('-'), setup, strategy, false)
        }
}
