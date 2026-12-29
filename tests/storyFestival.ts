import { field, choreography as cue, type Choice } from '../src/data/stories'
import { locationOf } from '../src/data/storyMaps'
import { type Run, resolve } from '../src/sim/stories'
import { type State } from '../src/sim/harbour'
import { type Battle, order, controlled } from '../src/sim/storyBattle'
import { soldier, closeTo } from '../src/sim/storyEvents'
import { atCheckpoint } from './storyPlay'
import { fightOn } from './storyRetake'

// Separate a real party as it sets off from its own pickup. Put a
// single guard between it and the army, beyond the escort radius.
// From the first tick the normal danger, combat and movement rules apply.
export function cutOff(state: State, battle: Battle, r: Run, choice: Choice, index: number) {
  const { s, b } = atCheckpoint(state, battle, r)
  if (b.mode === 'order' && !order(r, b, 'Crowd', choice)) throw Error('Missing festival order')
  const p = b.parade[index]!
  if (b.scenario === 'Street') {
    if (b.phase !== 6 || b.elapsed) throw Error('Expected the start of the procession')
    while (s.tick < p.start - 1) fightOn(s, b, r)
  } else if (p.start !== s.tick) throw Error('Expected the party at its own stand')
  if (p.arrived) throw Error('Party has already arrived')
  const x = p.at.x
  const side = x > 52 ? 1 : -1
  // Isolate only this rider. Leave the other procession's actual
  // sentries where the preceding March put them.
  const other = b.scenario === 'Street' && b.parade[1 - index]
  for (const [i, u] of s.war.army.entries()) {
    if (other && closeTo(u.position, other.at, cue.screen)) continue
    u.position = { x: x + side * (8.41 + (i % 3) * 0.82), z: p.at.z + Math.floor(i / 3) * 0.83 }
    u.path = []
    u.target = undefined
  }
  soldier(s, p.at, 'guard', resolve(r).contender, true)
  for (let tick = 0; tick < 5; tick++) fightOn(s, b, r)
  if (!p.danger || b.mode !== 'play') throw Error('Expected a split at ' + p.role)
  return atCheckpoint(s, b, r)
}

// Give the automatic defence a reason to leave. With no orders the
// nearest soldiers can win the skirmish while the camera is panning.
export function withdraw(s: State, b: Battle, r: Run, index: number) {
  const { x, z } = b.parade[index]!.at
  const ids = s.war.army.filter((v) => v.hp).map((v) => v.id)
  fightOn(s, b, r, [{ type: 'march', ids, target: { x: x + (x > 52 ? 1 : -1) * 12, z } }])
}

// Start from an actual hold with every group safely in. Keep a small
// watch and take the fan out through the stand or along the carpet route.
export function leaveSquare(state: State, battle: Battle, r: Run, lost = false) {
  const { s, b } = atCheckpoint(state, battle, r)
  const fan = b.cargo[0]!,
    id = fan.id!
  const arch = b.scenario === 'Street'
  const square = locationOf(arch ? 'arch' : 'square')
  const support = s.war.army
    .filter((u) => u.id !== id && controlled(b, u) && closeTo(u.position, square, field.radius))
    .slice(0, 4)
  s.war.army = s.war.army.filter((u) => u.id === id || support.includes(u))
  const target = locationOf(arch ? 'fringe' : 'left')
  fightOn(s, b, r, [
    { type: 'march', ids: [id], target },
    ...support.map((u, i) => ({
      type: 'march' as const,
      ids: [u.id],
      target: { x: square.x + (i % 2) * 2, z: square.z + Math.floor(i / 2) * 2 },
    })),
  ])
  for (let k = 0; k < 170 && b.mode === 'play' && !closeTo(fan.at, target, 1); k++) fightOn(s, b, r)
  if (b.mode !== 'play' || !b.flags[0] || b.held || closeTo(fan.at, square, field.arrival))
    throw Error('Cannot separate the fan')
  if (lost) {
    s.war.army = s.war.army.filter((u) => u.id !== id)
    fightOn(s, b, r)
    if (fan.id !== undefined) throw Error('Fan was already recovered')
  }
  return atCheckpoint(s, b, r)
}
