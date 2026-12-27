import { test, expect } from 'vitest'
import { start, step, type Order } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { resolve, type Run } from '../src/sim/stories'
import { advance, order, plan, point, prepare, resume } from '../src/sim/storyBattle'
import type { Faction } from '../src/data/dynasty'
for (const route of ['BAAAABB', 'AAAAABB', 'AABAABB', 'AAAAAAABBBB', 'AAAAAAAABBB', 'AAABAAAABBB']) {
  const story = route.length === 7 ? 'byoc' : 'takeover'
  for (let n = 0; n <= route.length; n++) {
    if (n !== route.length && !['BAAAABB', 'AAAAAAABBBB'].includes(route)) continue
    for (const tactic of ['A', 'B'] as const)
      test(route + ' ' + (n + 1) + tactic, () => {
        const r: Run = {
          story,
          hero: 2,
          friend: 1,
          rival: 0,
          owner: 'Both',
          seed: 9,
          orders: route.slice(0, n),
        }
        const { player, enemy } = resolve(r)
        const s = start({
          ...standard,
          seed: r.seed,
          faction: player as Faction,
          rival: enemy as Faction,
          temper: 1,
        })
        const b = prepare(s, r)
        resume(r, b)
        let last = -1
        while (s.tick < 8000 && b.mode !== 'lost' && b.mode !== 'won') {
          if (b.mode === 'reveal') b.mode = 'order'
          if (b.mode === 'order') {
            expect(order(r, b, resolve(r).id, tactic)).toBe(true)
            continue
          }
          const commands: Order[] = []
          const stage = plan(r, b.pending).stages[b.phase]!
          if (last !== b.phase || b.elapsed % 180 === 0) {
            last = b.phase
            stage.targets.forEach((m, i) =>
              commands.push({
                type: 'march',
                ids: s.war.army.filter((_, k) => k % stage.targets.length === i).map((u) => u.id),
                target: point(b, m),
              }),
            )
          }
          step(s, commands)
          advance(s, r, b)
        }
        expect(b.mode, JSON.stringify([s.tick, b.phase, b.cargo, b.flags, s.war.army.length])).toBe('won')
      })
  }
}
