// bun tools/competitive.ts [seed] [court index] [seconds] [case]
import { player } from './competitive-player'
import { deepStrictEqual, equal } from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { start, step, type Order } from '../src/sim/harbour'
import { standard, warship, type Ship } from '../src/sim/realm'
import { complete } from '../src/sim/settlement'
import { factions, house, type Faction } from '../src/data/dynasty'
import { settings, type Point } from '../src/data/harbour'
import { meadow } from '../src/data/settlement'
import { battle } from '../src/data/battle'
import { sq } from '../src/sim/terrain'
import { auditEconomy } from '../src/economy-audit'
import type { MatchTrace } from '../src/sim/trace'
const hz = settings.tick
const seconds = Number(process.argv[4] ?? 1500)
const tactics = process.env.TACTICS === '1'
const rotation = tactics || process.env.ROTATION === '1'
const dir =
  (process.env.COMPETITIVE_DIR ??
    (tactics
      ? 'output/competitive-tactics'
      : rotation
        ? 'output/competitive-rotation'
        : 'output/competitive-rematch')) +
  '/' +
  seconds
mkdirSync(dir, { recursive: true })
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const hash = createHash('sha256')
  .update(execFileSync('git', ['diff', 'HEAD', '--', 'src'], { maxBuffer: 16000000 }))
  .digest('hex')
// Allow large rotations to resume across workers only with identical inputs.
function experimentHash() {
  const digest = createHash('sha256')
  const sources = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((name) => name.endsWith('.ts'))
    .sort()
    .map((name) => 'src/' + name)
  for (const file of [...sources, 'tools/competitive.ts', 'tools/competitive-player.ts'])
    digest.update(file).update(readFileSync(file))
  return digest.digest('hex')
}
const experiment = rotation ? experimentHash() : undefined
const point = ({ x, z }: Point) => ({ x, z })
// Cross the same early raids with two defence budgets and two naval policies.
const cases = tactics
  ? process.argv[5] === 'escort'
    ? ['escort']
    : ['walls', 'siege', 'combined', 'combinedFleet']
  : rotation
    ? ['shore', 'raid', 'fleet', 'walls', 'outer', 'siege']
    : ['shore', 'raid', 'fleet', 'both', 'thin', 'thinFleet']
type Trip = {
  ship: number
  ids: number[]
  formed: number
  loaded?: number
  landed?: number
  hit?: number
  sunk?: number
  aborted?: number
  cleared?: number
}
function run(seed: number, rival: Faction, mode: string, replay = false, faction: Faction = 1) {
  const setup = {
    ...standard,
    seed,
    temper: 3,
    starts: 2,
    terrain: 6,
    faction,
    rival,
    mode: 0,
    personality: 0,
  }
  const path = dir + '/' + [seed, ...(rotation ? [faction] : []), rival, mode].join('-') + '.json'
  if (rotation && !replay && existsSync(dir + '/.resume') && existsSync(path)) {
    const saved = JSON.parse(readFileSync(path, 'utf8'))
    if (saved.experiment === experiment && saved.result.mode === mode) {
      deepStrictEqual(saved.setup, setup)
      console.log(JSON.stringify(saved.result))
      return
    }
  }
  const original = replay
    ? (JSON.parse(readFileSync(path, 'utf8')) as {
        setup: typeof setup
        orders: { tick: number; commands: Order[] }[]
        result: unknown
        accounts: unknown
        trips: Trip[]
        snapshots: unknown[]
        losses: unknown[]
        ships: unknown[]
      })
    : undefined
  if (original) deepStrictEqual(setup, original.setup)
  const s = start(setup),
    w = s.war,
    t = w.town,
    bot = player(s, mode)
  const orders: { tick: number; commands: Order[] }[] = [],
    snapshots: unknown[] = []
  const trips: Trip[] = [],
    passengers = new Map<number, Trip>(),
    active = new Map<Ship, Trip>()
  const losses: { at: number; index: number; replaced?: number }[] = []
  const hulls = new Set<number>(),
    sunk = new Set<number>(),
    ourShips = new Set<number>()
  let firstHit = 0,
    firstPort = 0,
    firstContact = 0,
    firstAge = 0,
    firstHull = 0,
    firstRaze = 0
  const ships: { id: number; at: number; lost?: number }[] = []
  const audit = auditEconomy(s)
  const now = () => s.tick / hz
  const initial = {
    home: w.homeHP,
    rival: t.hall,
    stock: { ...s.stock },
    rivalStock: { ...t.stock },
    hall: point(meadow.hall),
    keep: point(battle.keep),
  }
  const engines = new Set<number>()
  const defenses = new Set<object>()
  let wallHits = 0,
    siegeHits = 0,
    firstEngine = 0,
    firstWall = 0,
    firstAssault = 0
  equal(s.realm.setup.faction, faction)
  equal(s.realm.setup.rival, rival)
  equal(w.difficulty, 3)
  const trace: MatchTrace = {
    difficulty() {
      throw Error('Difficulty changed')
    },
    resolve(_, target, before, after) {
      if (target.side === 'ours' && ['wall', 'gate'].includes(target.kind) && after < before) wallHits++
    },
    dismantle() {},
    hit(_, source, amount) {
      if (engines.has(source.id) && (source.kind === 'catapult' || source.kind === 'ram') && amount > 0)
        siegeHits++
      const trip = passengers.get(source.id)
      if (trip?.landed && amount > 0) trip.hit ??= now()
    },
  }
  while (s.tick < seconds * hz && w.homeHP && (t.hall || s.realm.towns.some((a) => a.hp && !a.ally))) {
    const commands = s.tick % hz === 0 ? bot.order() : []
    if (original && commands.length) {
      const recorded = original.orders[orders.length]!
      equal(s.tick, recorded.tick)
      deepStrictEqual(commands, recorded.commands)
    }
    if (commands.length) orders.push({ tick: s.tick, commands: structuredClone(commands) })
    step(s, commands, trace)

    if (rotation) {
      if (!firstAssault && commands.some((c) => c.type === 'assault')) firstAssault = now()
      if (mode === 'walls' || mode === 'outer' || mode.startsWith('combined'))
        for (const v of s.realm.works)
          if (!v.rival && (v.kind === 'wall' || v.kind === 'gate')) {
            defenses.add(v)
            firstWall ||= now()
          }
      if (mode === 'siege' || mode === 'escort' || mode.startsWith('combined'))
        for (const u of w.army)
          if (u.kind === 'catapult' || u.kind === 'ram') {
            engines.add(u.id)
            firstEngine ||= now()
          }
    }
    if (!firstHit && w.homeHP < initial.home) firstHit = now()
    if (!firstAge && t.era) firstAge = now()
    if (!firstRaze && w.razed) firstRaze = now()
    if (
      now() < 900 &&
      !firstContact &&
      w.army.some((u) => bot.away.has(u.id) && sq(u.position, battle.keep) < 20 ** 2)
    )
      firstContact = now()
    if (!firstPort && t.sites.some((v) => v.kind === 'harbour' && complete(v))) firstPort = now()
    for (const [index, h] of t.hands.entries()) {
      const last = losses.find((l) => l.index === index && !l.replaced)
      if (h.down && !last) losses.push({ index, at: now() })
      if (!h.down && last) last.replaced = now()
    }
    for (const v of s.realm.ships) ourShips.add(v.id)
    for (const v of t.ships)
      if (v.kind === warship) {
        if (!hulls.has(v.id)) ships.push({ id: v.id, at: now() })
        hulls.add(v.id)
        firstHull ||= now()
        if (v.landing && !active.has(v)) {
          const trip = { ship: v.id, ids: [...v.landing.party], formed: now() }
          trips.push(trip)
          active.set(v, trip)
        }
      }
    for (const [ship, trip] of active) {
      if (ship.army.length && !trip.loaded) {
        trip.loaded = now()
        for (const g of ship.army) passengers.delete(g.id)
        trip.ids = ship.army.map((g) => g.id)
      }
      if (ship.hp <= 0 && (!trip.loaded || ship.army.length)) {
        trip.sunk = now()
        active.delete(ship)
      } else if (trip.loaded && !ship.army.length) {
        if (trip.ids.every((id) => w.guards.some((g) => g.id === id && g.raid))) {
          trip.landed = now()
          for (const id of trip.ids) passengers.set(id, trip)
        } else trip.aborted = now()
        active.delete(ship)
      } else if (!ship.landing && !ship.army.length) {
        trip.aborted = now()
        active.delete(ship)
      }
    }
    for (const id of hulls)
      if (!t.ships.some((v) => v.id === id) && t.hall && !sunk.has(id)) {
        sunk.add(id)
        ships.find((v) => v.id === id)!.lost = now()
      }
    if (s.tick % hz !== 0) continue
    for (const trip of trips)
      if (
        trip.landed &&
        !trip.cleared &&
        !trip.ids.some(
          (id) => w.guards.some((u) => u.id === id) || t.ships.some((v) => v.army.some((u) => u.id === id)),
        )
      )
        trip.cleared = now()
    if (now() % 60 === 0)
      snapshots.push({
        time: now(),
        playerEra: s.court.era,
        outposts: s.realm.towns.filter((v) => v.hp).length,
        hp: w.homeHP,
        army: w.army.length,
        guards: w.guards.length,
        workers: t.hands.filter((h) => !h.down).length,
        sites: t.sites.map((v) => v.kind),
        ours: s.sites.map((v) => v.kind),
        stock: { ...t.stock },
        gold: t.gold,
        ore: audit().rival!.stock.byReason.delivery?.ore ?? 0,
        era: t.era,
      })
  }
  const accounts = audit()
  for (const court of Object.values(accounts))
    for (const b of [court.stock, court.cargo])
      if (Object.values(b.difference).some((n) => n !== 0)) throw Error('unbalanced ledger')
  const result = {
    seed,
    ...(rotation
      ? {
          player: house(faction).slug,
          walls: defenses.size,
          wallHits,
          engines: engines.size,
          siegeHits,
          firstEngine,
          firstWall,
          firstAssault,
          playerEra: s.court.era,
        }
      : {}),
    rival: house(rival).slug,
    mode,
    end: now(),
    outcome: !w.homeHP
      ? 'defeat'
      : !t.hall && !s.realm.towns.some((a) => a.hp && !a.ally)
        ? 'victory'
        : 'timeout',
    hp: w.homeHP,
    captured: s.captured,
    firstHit,
    launches: bot.launches,
    firstContact,
    firstRaze,
    earlyDowns: losses.filter((l) => l.at < 900).length,
    downs: losses.length,
    replaced: losses.filter((l) => l.replaced).length,
    firstAge,
    era: t.era,
    firstPort,
    firstHull,
    ours: ourShips.size,
    hulls: hulls.size,
    sunk: sunk.size,
    musters: trips.length,
    loaded: trips.filter((q) => q.loaded).length,
    intercept: trips.filter((q) => q.loaded && q.sunk).length,
    land: trips.filter((q) => q.landed).length,
    hit: trips.filter((q) => q.hit).length,
    cleared: trips.filter((q) => q.cleared).length,
  }
  if (original) {
    equal(orders.length, original.orders.length)
    for (const [key, value] of Object.entries({ result, accounts, trips, snapshots, losses, ships })) {
      deepStrictEqual(value, original[key as keyof typeof original], key)
    }
  } else
    writeFileSync(
      path,
      JSON.stringify({
        revision,
        hash,
        experiment,
        setup,
        initial,
        result,
        losses,
        ships,
        trips,
        snapshots,
        accounts,
        orders,
      }),
    )
  console.log(JSON.stringify(result))
}
for (const seed of process.argv[2] ? [Number(process.argv[2])] : [981, 73, 2027])
  for (const rival of factions)
    if (!process.argv[3] || process.argv[3] === 'all' || rival === Number(process.argv[3]))
      for (const mode of cases)
        if (
          !process.argv[5] ||
          (process.argv[5] === 'budget' && mode.startsWith('thin')) ||
          mode === process.argv[5]
        )
          for (const faction of rotation ? factions : ([1] as const))
            if (!process.argv[7] || Number(process.argv[7]) === faction)
              run(seed, rival, mode, process.argv[6] === 'verify', faction)
