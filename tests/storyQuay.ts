import { type State } from '../src/sim/harbour'
import { controlled, point, order, type Battle } from '../src/sim/storyBattle'
import type { Run } from '../src/sim/stories'
import { atCheckpoint, march } from './storyPlay'
import { fightOn } from './storyRetake'

// Separate the standard from the soldiers. Take both posts with real
// orders and leave the carrier in the signal yard until the player calls.
export function lateSignal(state: State, battle: Battle, r: Run) {
  const { s, b } = atCheckpoint(state, battle, r)
  const id = b.cargo[0]!.id
  const commands = march(s, r, b)
  for (const c of commands) if (c.type === 'march') c.ids = c.ids.filter((i) => i !== id)
  fightOn(s, b, r, commands)
  while (b.elapsed < 1500 && !(b.flags[0] && b.flags[1]) && b.mode === 'play') fightOn(s, b, r)
  return atCheckpoint(s, b, r)
}

// A deliberate move of the whole army can still abandon the landing.
// Take a checkpoint at first contact, before a passenger can be struck.
export function loseQuay(state: State, battle: Battle, r: Run) {
  const { s, b } = atCheckpoint(state, battle, r)
  if (b.mode === 'order' && !order(r, b, 'Pact', 'B')) throw Error('No order at the boom')
  const ids = s.war.army.filter((u) => controlled(b, u)).map((u) => u.id)
  fightOn(s, b, r, [{ type: 'march', ids, target: point(b, 'boom') }])
  for (let n = 0; n < 1500 && !b.exposed && b.mode === 'play'; n++) fightOn(s, b, r)
  return atCheckpoint(s, b, r)
}
