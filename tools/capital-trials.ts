// bun tools/capital-trials.ts defence
// bun tools/capital-trials.ts relief
// bun tools/capital-trials.ts medium > /tmp/medium.json
// bun tools/capital-trials.ts medium /tmp/medium.json
// Copy this file to tools/ in an archived source tree to test older rules.
import { readFileSync } from 'node:fs'
import { settings, type Point } from '../src/data/harbour'
import { campaign, rules } from '../src/data/expansion'
import { meadow, plans } from '../src/data/settlement'
import { start, step, type State, type Order } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { placement, snapPlot } from '../src/sim/settlement'
import { fighter } from '../src/sim/battle'
import { sq } from '../src/sim/terrain'
import { landing } from '../src/sim/paths'
import { player } from './competitive-player'

const hz = settings.tick
const map = {
  ...standard,
  mode: 0,
  seed: 2027,
  terrain: 4,
  starts: 2,
  waterfront: 1 as const,
  faction: 14 as const,
  rival: 19 as const,
  battle: 'raids' as const,
}

// Find a legal site relative to the generated doorway. The village moves
// with placement and the Hall has a different position in each court.
function plot(s: State) {
  const reach = campaign.range + 3
  const sites: Point[] = []
  for (let x = -reach; x <= reach; x += 0.5)
    for (let z = -reach; z <= reach; z += 0.5) {
      const p = snapPlot({ x: meadow.drop.x + x, z: meadow.drop.z + z }, 'tower', s)
      if (sq(p, meadow.drop) <= reach ** 2) sites.push(p)
    }
  const at = sites
    .sort((p, q) => sq(p, meadow.drop) - sq(q, meadow.drop))
    .find((p) => !placement(s, p, 'tower'))
  if (!at) throw Error('No legal tower in range of this door')
  return at
}
function cover(s: State) {
  const at = plot(s)
  s.sites.push({ ...at, id: s.nextSite++, kind: 'tower', level: 3, progress: plans.tower.seconds * hz })
  return at
}

// Controlled contact, no income or AI performance claims. Both siege
// engines replace archers. Each formation has fourteen actual fighters.
type Relief = 'outside' | 'inside' | 'attack-move'
function defence(tier: number, attack: 'foot' | 'siege' | 'tower', delay?: number, plan: Relief = 'inside') {
  const s = start({ ...map, temper: 2 })
  step(s)
  s.hallLevel = tier
  s.court.era = 2
  s.position = { x: meadow.drop.x - 16, z: meadow.drop.z }
  const w = s.war
  const tower = attack === 'tower' ? cover(s) : undefined
  const ids = new Set<number>()
  for (let i = 0; i < 14; i++) {
    const kind = i < 2 && attack === 'siege' ? 'catapult' : i < 5 ? 'archer' : i < 8 ? 'seer' : 'guard'
    const u = fighter(kind, w.next++, { ...meadow.drop })
    u.raid = true
    w.guards.push(u)
    ids.add(u.id)
  }
  // Use the ordinary Defend hall order. No tower here. These twelve
  // defenders already exist when the fight begins and must walk home.
  const reserve: number[] = []
  if (delay !== undefined) {
    // The closest tower plot is outside the port. Walking from there
    // uses the land gate. Compare troops already on the inside walkway.
    const at = plan === 'outside' ? plot(s) : { x: meadow.gate.x - 1, z: meadow.gate.z }
    for (let i = 0; i < 12; i++) {
      const p = landing({ x: at.x - (i % 4), z: at.z + Math.floor(i / 4) - 1 }, s.sites).target
      const u = fighter(i < 4 ? 'guard' : 'archer', w.next++, p)
      w.army.push(u)
      reserve.push(u.id)
    }
  }
  let first, half, last, ordered, fought
  let shots = 0
  while (s.tick < 85 * hz && w.homeHP && w.guards.some((g) => ids.has(g.id))) {
    const hp = w.homeHP
    const orders: Order[] = []
    if (delay !== undefined && first !== undefined && s.tick === first + delay * hz) {
      ordered = s.tick
      if (plan === 'attack-move') orders.push({ type: 'realm', action: 'stance', index: 1 })
      orders.push({ type: 'march', ids: reserve, target: { ...meadow.drop } })
    }
    step(s, orders)
    if (reserve.length && w.army.some((u) => reserve.includes(u.id) && (u.attack >= 0 || u.struck >= 0))) {
      if (ordered === undefined) throw Error('Reserve engaged before recall')
      fought ??= s.tick
    }
    if (tower) shots += w.shots.filter((v) => v.tick === s.tick - 1 && sq(v.from, tower) === 0).length
    if (w.homeHP < hp) {
      first ??= s.tick
      last = s.tick
    }
    if (w.homeHP <= rules.homeHP * rules.lastStand) half ??= s.tick
  }
  if (tower && !shots) throw Error('Selected tower did not cover this formation')
  return {
    tier,
    attack,
    delay,
    plan: delay === undefined ? undefined : plan,
    reliefLeft: reserve.length ? w.army.filter((u) => reserve.includes(u.id)).length : undefined,
    ordered,
    fought,
    first,
    half,
    last,
    finish: s.tick,
    shots,
    hp: w.homeHP,
    survivors: w.guards.filter((g) => ids.has(g.id)).length,
    towerDistance: tower && Math.sqrt(sq(tower, meadow.drop)),
  }
}

function game(temper: number, file?: string) {
  const setup = { ...map, temper }
  const previous =
    file &&
    (JSON.parse(readFileSync(file, 'utf8')) as {
      setup: typeof setup
      orders: Record<string, Order[]>
    })
  if (previous && JSON.stringify(previous.setup) !== JSON.stringify(setup)) throw Error('Mismatched setup')
  const s = start(setup)
  const w = s.war
  const bot = player(s, 'walls')
  const orders: Record<string, Order[]> = previous ? previous.orders : {}
  const launches: { tick: number; kind?: string; ids: number[]; arrival?: number }[] = []
  const won = () => !w.town.hall && !s.realm.towns.some((t) => t.hp && !t.ally)
  let first, contact, half, last
  // Closed-loop openings keep issuing orders. A replay stops issuing them
  // when the old record ends, even if the new defence buys additional time.
  while (s.tick < 1400 * hz && w.homeHP && !won()) {
    const commands = s.tick % hz ? [] : previous ? structuredClone(orders[s.tick] ?? []) : bot.order()
    if (commands.length && !previous) orders[s.tick] = structuredClone(commands)
    const hp = w.homeHP
    const launched = w.wave?.launched
    step(s, commands)
    if (!launched && w.wave?.launched)
      launches.push({ tick: s.tick, kind: w.wave.objective?.kind, ids: [...w.wave.ids] })
    const wave = launches.at(-1)
    if (
      wave &&
      !wave.arrival &&
      w.wave?.launched &&
      w.guards.some((g) => wave.ids.includes(g.id) && sq(meadow.hall, g.position) < 12 ** 2)
    )
      wave.arrival = s.tick
    if (w.contact) contact ??= s.tick
    if (w.homeHP < hp) {
      first ??= s.tick
      last = s.tick
    }
    if (w.homeHP <= rules.homeHP * rules.lastStand) half ??= s.tick
  }
  return {
    setup,
    mode: previous ? 'replay' : 'responsive',
    contact,
    launches,
    first,
    half,
    last,
    hp: w.homeHP,
    finish: s.tick,
    result: !w.homeHP ? 'defeat' : won() ? 'win' : 'cutoff',
    orders,
  }
}

const [mode, file] = process.argv.slice(2)
if (mode === 'defence')
  console.log(
    JSON.stringify(
      [1, 2, 3].flatMap((tier) =>
        (['foot', 'siege', 'tower'] as const).map((attack) => defence(tier, attack)),
      ),
    ),
  )
else if (mode === 'relief')
  console.log(
    JSON.stringify([
      defence(1, 'foot', 0, 'outside'),
      ...(['inside', 'attack-move'] as const).flatMap((plan) =>
        [0, 5, 10, 15, 16, 17, 18, 19, 20, 25, 30, 35, 36, 37, 38, 39].map((delay) =>
          defence(1, 'foot', delay, plan),
        ),
      ),
    ]),
  )
else if (mode === 'medium' || mode === 'hard')
  console.log(JSON.stringify(game(mode === 'medium' ? 2 : 3, file)))
else throw Error('Choose defence, relief, medium or hard')
