import { locationOf } from '../src/data/storyMaps'
import { field } from '../src/data/stories'
import type { Run } from '../src/sim/stories'
import type { State } from '../src/sim/harbour'
import type { Battle } from '../src/sim/storyBattle'
import { closeTo } from '../src/sim/storyEvents'
import { atCheckpoint } from './storyPlay'
import { fightOn } from './storyRetake'

// Step off the silver carpet during a real hold. A second fixture removes
// the isolated escort, as on a casualty, leaving the passenger in place.
export function leaveCarpet(state: State, battle: Battle, r: Run, serial: number, dropped = false) {
  const { s, b } = atCheckpoint(state, battle, r)
  const item = b.cargo[serial]!
  const id = item.id!
  const carpet = locationOf('score')
  // Keep the four escorts and two spare guards. The full army can
  // surround the middle file and prevent the staged withdrawal.
  const escorts = new Set(b.cargo.map((c) => c.id))
  const spare = s.war.army
    .filter((u) => u.hp && !u.tower && !escorts.has(u.id) && closeTo(u.position, carpet, field.radius))
    .slice(0, 2)
  s.war.army = s.war.army.filter((u) => escorts.has(u.id) || spare.includes(u))
  const target = locationOf('cover')
  // Open the file by sending the rest towards the opposite edge of the
  // carpet. Otherwise a single guard can be penned in even by five others.
  const rest = s.war.army.filter((u) => u.id !== id)
  const spots = [
    [-2, -2],
    [-2, 0],
    [0, -2],
    [2, -2],
    [-2, 2],
  ]
  fightOn(s, b, r, [
    { type: 'march', ids: [id], target },
    ...rest.map((u, i) => ({
      type: 'march' as const,
      ids: [u.id],
      target: { x: carpet.x + spots[i]![0]!, z: carpet.z + spots[i]![1]! },
    })),
  ])
  for (let n = 0; n < 200 && b.mode === 'play' && !closeTo(item.at, target, 1); n++) fightOn(s, b, r)
  if (b.mode !== 'play' || !b.flags[0] || b.held || item.id !== id || closeTo(item.at, carpet, field.arrival))
    throw Error(['Cannot separate escort', serial, s.tick, b.mode, b.held, item.at.x, item.at.z].join(' '))
  if (dropped) {
    s.war.army = s.war.army.filter((u) => u.id !== id)
    fightOn(s, b, r)
    if (item.id !== undefined)
      throw Error(['Already recovered', serial, r.orders, b.pending, item.id, item.at.x, item.at.z].join(' '))
  }
  return atCheckpoint(s, b, r)
}
