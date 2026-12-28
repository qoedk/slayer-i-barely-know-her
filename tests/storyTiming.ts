import { start, step, type Order } from '../src/sim/harbour'
import { advance, filterCommands, dispatch, prepare, resume } from '../src/sim/storyBattle'
import { resolve, setupFor } from '../src/sim/stories'
import { atCheckpoint, fixed, march } from './storyPlay'

// Match the chapter ten loss on the first complete Chrome journey. Play
// staggered input at 20 Hz. Optionally send the freed company to the other
// flag once after fifteen seconds. Use only the normal HUD orders.
export function peace(
  orders: string,
  staging: number,
  horses: number,
  siege: number,
  restore = true,
  regroup = false,
  siegeParty = Infinity,
) {
  const r = { ...fixed, story: 'takeover' as const, seed: 79468, hero: 0, friend: 1, rival: 2, orders }
  let s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  const { player } = resolve(r)
  let reloaded = false,
    ready = -1
  const cut = [0, 0]
  let reinforced = false
  while (b.mode === 'play') {
    const commands: Order[] = []
    if (b.phase < 2) {
      if (b.elapsed === staging) commands.push(...march(s, r, b))
    } else {
      if (ready < 0) ready = s.tick
      if (b.elapsed === horses) commands.push(...dispatch(s, r, b, 0))
      if (b.elapsed === siege) {
        // A small manual selection can lose the unsupported first assault.
        // The second order calls every survivor once cavalry is silenced.
        let left = siegeParty
        for (const cmd of dispatch(s, r, b, 1)) {
          if (cmd.type === 'march') {
            cmd.ids = cmd.ids.slice(0, left)
            left -= cmd.ids.length
            if (!cmd.ids.length) continue
          }
          commands.push(cmd)
        }
      }
      if (regroup && !reinforced && b.elapsed >= 300 && b.flags.some(Boolean)) {
        commands.push(...dispatch(s, r, b, b.flags[0] ? 1 : 0))
        reinforced = true
      }
    }
    filterCommands(s, b, commands)
    step(s, commands)
    advance(s, r, b)
    if (ready < 0) continue
    for (const [i, ids] of [b.guards, b.crewIds].entries()) {
      if (!ids || cut[i] || !ids.every((id) => b.signed?.includes(id))) continue
      cut[i] = s.tick - ready
    }
    if (s.war.guards.some((g) => b.signed?.includes(g.id))) throw Error('A silenced unit is still fighting')
    if (restore && !reloaded && b.mode === 'play' && (b.flags.some(Boolean) || b.elapsed >= 180)) {
      const after = atCheckpoint(s, b, r)
      s = after.s
      b = after.b
      reloaded = true
    }
  }
  return { r, player, b, s, ready, cut, reloaded, reinforced }
}
