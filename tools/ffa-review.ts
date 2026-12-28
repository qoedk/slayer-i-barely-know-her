// Re-run *only* unresolved free-for-all fixtures on the build that generated them.
// Keep original orders unchanged through the moment an independent takes the main hall.
// For the alternate continuation replace the player's assault loop with the same
// visible search used after a direct capture. No hidden target coordinates.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { settings } from '../src/data/harbour'
import { start, step, type Order } from '../src/sim/harbour'
import { player } from './competitive-player'
const root = process.argv[2]!
const hz = settings.tick
const rev = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
for (const file of readdirSync(root)
  .sort()
  .filter((f) => f.endsWith('.json'))) {
  const raw = JSON.parse(readFileSync(join(root, file), 'utf8'))
  if (raw.result !== 'unresolved' || raw.setup.mode !== 1) continue
  if (raw.revision !== rev) throw Error('Replay from the recorded simulation revision')
  const s = start(raw.setup),
    w = s.war
  const byTime = new Map<number, Order[]>(
    raw.orders.map((o: { tick: number; commands: Order[] }) => [o.tick, o.commands]),
  )
  const bot = player(s, raw.script, true)
  let independent = 0,
    our = 0,
    replaced = 0
  const enemies = () => s.realm.towns.filter((t) => !t.ally && t.hp)
  while (s.tick < raw.cutoff * hz && w.homeHP && (w.town.hall || enemies().length)) {
    const saved = byTime.get(s.tick) ?? []
    let orders = saved
    if (s.tick % hz === 0) {
      const suggested = bot.order()
      if (independent) {
        orders = suggested
        if (!replaced && orders.length) replaced = s.tick
      } else if (JSON.stringify(saved) !== JSON.stringify(suggested))
        throw Error(file + ' differs before independent capture at ' + s.tick)
    }
    step(s, orders)
    if (!w.town.hall && !independent && !our) {
      if (s.captured) our = s.tick
      else independent = s.tick
    }
  }
  console.log(
    JSON.stringify({
      file,
      revision: raw.revision.slice(0, 7),
      independent: independent / hz,
      our: our / hz,
      firstCommand: replaced / hz,
      at: s.tick / hz,
      home: w.homeHP,
      primary: w.town.hall,
      enemies: enemies().length,
      outcome: !w.homeHP ? 'defeat' : !w.town.hall && !enemies().length ? 'victory' : 'unresolved',
    }),
  )
}
