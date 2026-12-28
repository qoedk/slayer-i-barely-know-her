// bun tools/outpost-review.ts ../trials-posted/roster original|market|move|both|gather|gather-move|siege|siege-move
// Diagnose unfinished coastal duels after a capital falls. Each continuation
// preserves every player order until the player has taken the main hall.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { revision as rev, rivalSource } from './pressure-source'
import { settings } from '../src/data/harbour'
import { economy } from '../src/data/settlement'
import { start, step, type Order } from '../src/sim/harbour'
import { complete, beds, population } from '../src/sim/settlement'
import { cell } from '../src/sim/terrain'
import { player } from './competitive-player'

const [root, policy] = process.argv.slice(2)
if (
  !root ||
  !policy ||
  !['original', 'move', 'market', 'both', 'gather', 'gather-move', 'siege', 'siege-move'].includes(policy)
)
  throw Error('Choose a trial folder and one documented policy')
const hz = settings.tick
const budget = policy === 'market' || policy === 'both'
const movement = policy === 'move' || policy === 'both' || policy === 'gather-move' || policy === 'siege-move'
const siege = policy === 'siege' || policy === 'siege-move'
const gather = siege || policy === 'gather' || policy === 'gather-move'
for (const file of readdirSync(root)
  .sort()
  .filter((f) => f.endsWith('.json'))) {
  const source = JSON.parse(readFileSync(join(root, file), 'utf8'))
  if (source.result !== 'unresolved' || source.attackMove || source.setup.mode !== 0) continue
  // The newer pressure trials retain all ticked orders, but store the
  // checkpoint as a single record rather than a pair of accounts.
  const raw = source.strategy
    ? {
        ...source,
        cutoff: source.at,
        script: source.strategy,
        final: {
          player: { stock: source.final.playerStock, army: source.final.playerArmy },
          rival: { home: source.final.rivalHP },
        },
        orders: source.orders.map(([tick, commands]: [number, Order[]]) => ({ tick, commands })),
      }
    : source
  if ((!source.strategy && raw.script !== 'combinedFleet') || raw.final.rival.home) continue
  if (source.strategy && source.rivalSource !== rivalSource) throw Error('Use the same opponent source')
  if (raw.revision !== rev) throw Error('Use the exact simulation revision')
  const s = start(raw.setup),
    w = s.war,
    bot = player(s, raw.script)
  const seen = new Set<number>()
  const recorded = new Map<number, Order[]>(
    raw.orders.map((o: { tick: number; commands: Order[] }) => [o.tick, o.commands]),
  )
  const enemies = () => s.realm.towns.filter((t) => t.hp && !t.ally)
  let production = 0
  let capture = 0,
    count = 0,
    changed = 0,
    trades = 0,
    moved = false,
    sales = 0,
    waited = 0
  while (s.tick < raw.cutoff * hz && w.homeHP && (w.town.hall || enemies().length)) {
    if (gather && !(s.tick % hz))
      for (const t of s.realm.towns)
        if (s.chart[cell(t)] === 255) {
          if (t.hp && !t.ally) seen.add(cell(t))
          else seen.delete(cell(t))
        }
    const orders: Order[] = s.tick % hz ? [] : bot.order()
    const saved = recorded.get(s.tick) ?? []
    if (!changed && JSON.stringify(orders) !== JSON.stringify(saved))
      throw Error(file + ' unexpected divergence at tick ' + s.tick)
    if (s.captured && !(s.tick % hz)) {
      // Only delay a march to a known outpost. Preserve the regular
      // scouting sweep, including revisits to already explored locations.
      if (gather) {
        const force = w.army.filter((g) => g.kind !== 'scout' && g.hp > 0)
        // A Workshop that was kept busy before capture may still be
        // needed against defended outposts. Use the player's own stock.
        const shop = siege && s.sites.find((v) => v.kind === 'workshop' && complete(v))
        const engines = force.filter((g) => g.kind === 'ram' || g.kind === 'catapult')
        if (shop && population(s) < beds(s)) {
          const camp = s.sites.find((v) => v.kind === 'barracks' && complete(v))
          if (engines.length < 4 && !w.camp.find((c) => c.site === shop.id)?.queue.length) {
            orders.push({ type: 'enlist', kind: engines.length === 1 ? 'ram' : 'catapult', site: shop.id })
            production++
          }
          if (
            camp &&
            force.length >= 10 &&
            force.length < 18 &&
            !w.camp.find((c) => c.site === camp.id)?.queue.length
          ) {
            orders.push({ type: 'enlist', kind: 'guard', site: camp.id })
            production++
          }
        }
        if (force.length && force.length < (shop ? 15 : 10)) {
          const index = orders.findIndex(
            (o) => o.type === 'march' && o.ids.length === force.length && seen.has(cell(o.target)),
          )
          if (index >= 0) {
            orders.splice(index, 1)
            waited++
          }
        }
      }
      if (movement && !moved) {
        moved = true
        orders.unshift({ type: 'realm', action: 'stance', index: 1 })
      }
      if (budget && s.stock.grain < 32) {
        if (s.realm.gold >= economy.market.gold) {
          orders.unshift({ type: 'realm', action: 'trade', index: 3 })
          trades++
        } else if (s.stock.timber >= 120) {
          orders.unshift({ type: 'realm', action: 'trade', index: 1 })
          sales++
        }
      }
      if (!changed && (trades || sales || moved || waited || production)) changed = s.tick
    }
    step(s, orders)
    if (s.captured && !capture) {
      capture = s.tick
      count = enemies().length
    }
  }
  if (!capture) throw Error('Expected player capture: ' + file)
  if (
    policy === 'original' &&
    (raw.final.player.stock.grain !== s.stock.grain ||
      raw.final.player.army !== w.army.length ||
      raw.at !== s.tick / hz)
  )
    throw Error('Reproduction failed: ' + file)
  console.log(
    JSON.stringify({
      file,
      revision: raw.revision.slice(0, 7),
      policy,
      capture: capture / hz,
      count,
      changed: changed / hz,
      production,
      trades,
      sales,
      moved,
      waited,
      at: s.tick / hz,
      remaining: enemies().length,
      grain: s.stock.grain,
      army: w.army.length,
      losses: w.losses,
      outpostHP: enemies().map((t) => t.hp),
      result: !w.homeHP ? 'defeat' : !enemies().length ? 'victory' : 'unresolved',
    }),
  )
}
