import { start, step, type Order } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { settings } from '../src/data/harbour'
import { complete } from '../src/sim/settlement'
import { factions } from '../src/data/dynasty'

// bun tools/phase-c.ts [minutes] [seed] [terrain] [mode] [difficulty or switches] [endurance]
// Endurance isolates long-run supply failures. Its protected player invalidates victory timing.
const minutes = Number(process.argv[2] ?? 12)
const seed = Number(process.argv[3] ?? 4456)
const terrain = Number(process.argv[4] ?? 3)
const mode = Number(process.argv[5] ?? 1)
const difficulty = process.argv[6] ?? '3'
const endurance = process.argv[7] === 'endurance'
const changes = new Map<number, number>(
  difficulty === 'switches'
    ? [
        [43094, 2],
        [47356, 3],
      ]
    : [],
)
const temper = changes.size ? 0 : Number(difficulty)
if (!Number.isInteger(temper) || temper < 0 || temper > 3 || !Number.isFinite(minutes) || minutes <= 0)
  throw Error('Expected positive minutes and difficulty 0–3 or switches')
for (const rival of factions) {
  const setup = {
    ...standard,
    terrain,
    seed,
    starts: 2,
    personality: 0,
    mode,
    faction: 1 as const,
    rival,
    temper,
  }
  const s = start(setup)
  if (endurance) s.war.homeHP = 1e9
  const stop = minutes * 60 * settings.tick
  let peak = 0
  while (true) {
    const t = s.war.town
    const next = changes.get(s.tick)
    const orders: Order[] =
      next === undefined ? [] : [{ type: 'court', decree: { action: 'raids', on: true, difficulty: next } }]
    peak = Math.max(peak, s.war.guards.length)
    const done = s.tick >= stop || !s.war.homeHP || !t.hall
    if (done || orders.length || s.tick % (60 * settings.tick) === 0) {
      console.log(
        JSON.stringify({
          setup,
          endurance,
          orders,
          tick: s.tick,
          age: t.era,
          difficulty: s.war.difficulty,
          stock: t.stock,
          gold: t.gold,
          stone: t.stone,
          aether: t.aether,
          workers: t.hands.filter((h) => !h.down).length,
          buildings: t.sites.filter(complete).map((v) => v.kind),
          army: s.war.guards.length,
          peak,
          waves: s.war.waveCount,
          scouted: t.explored.length,
          known: t.discovered.length,
          walls: s.realm.works.filter((w) => w.rival).length,
          ships: t.ships.map((v) => v.kind),
          fish: t.fishDelivered,
          forge: [t.armour, t.melee, t.archery],
          skills: t.skills,
          home: s.war.homeHP,
          hall: t.hall,
          towns: s.realm.towns.map((a) => [a.hp, a.stock, a.army.length]),
        }),
      )
    }
    if (done) break
    step(s, orders)
  }
}
