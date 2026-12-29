import { field } from '../src/data/stories'
import { step, type Order, type State } from '../src/sim/harbour'
import { advance, controlled, filterCommands, plan, point, type Battle } from '../src/sim/storyBattle'
import { closeTo } from '../src/sim/storyEvents'
import type { Run } from '../src/sim/stories'
import { atCheckpoint } from './storyPlay'

export function fightOn(s: State, b: Battle, r: Run, commands: Order[] = []) {
  filterCommands(s, b, commands)
  step(s, commands)
  advance(s, r, b)
}

// Take a section off a post after the relief has been beaten. Use an
// ordinary move and wait for the back rank to leave the capture ring.
export function leavePost(s: State, b: Battle, r: Run, index: number) {
  const cp = atCheckpoint(s, b, r)
  const post = plan(r, b.pending, b).stages[b.phase]!.targets[index]!
  const p = point(b, post)
  const ids = s.war.army
    .filter(
      (u) =>
        controlled(b, u) &&
        (closeTo(u.position, p, field.radius) ||
          (!!u.path.length && closeTo(u.path.at(-1)!, p, field.radius))),
    )
    .map((u) => u.id)
  const target = { x: p.x, z: p.z + (p.z < -17 ? 11 : -11) }
  fightOn(cp.s, cp.b, r, [{ type: 'march', ids, target }])
  for (let i = 1; i < 80 && cp.b.flags[index]; i++) fightOn(cp.s, cp.b, r)
  return atCheckpoint(cp.s, cp.b, r)
}
