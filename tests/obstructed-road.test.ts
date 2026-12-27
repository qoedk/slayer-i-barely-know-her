import { expect, test } from 'vitest'
import { start, step } from '../src/sim/harbour'
import { fighter } from '../src/sim/battle'
import { standard } from '../src/sim/realm'
import { route } from '../src/sim/paths'
import { nearest } from '../src/sim/terrain'
import { settings } from '../src/data/harbour'
import { meadow } from '../src/data/settlement'
import { decode, snapshot } from '../src/match'

const site = { x: 173, z: -66 }
const road = { x: 173, z: -64 }
function village() {
  const s = start({
    ...standard,
    terrain: 6,
    seed: 981,
    starts: 2,
    temper: 0,
    mode: 1,
    faction: 2,
    rival: 1,
    battle: 'crown',
  })
  s.war.guards = []
  s.war.town.sites.push({ kind: 'obelisk', id: 3, progress: 300, ...site })
  return s
}

test('a carrier can get home when a new obelisk cuts across an old regional route', () => {
  let s = village()
  const rider = s.realm.towns[0]!.army.find((u) => u.kind === 'scout')!
  const dest = s.contest!.crowns[2]!.stand
  rider.position = { ...road }
  rider.path = route(rider.position, dest, s.sites)
  s.contest!.crowns[1]!.state = { status: 'carried', unit: rider.id, by: 0, last: { ...road } }
  const opening = rider.path.at(-1)!
  expect(opening).toEqual(dest)
  for (let i = 0; i < settings.tick * 30 && !s.contest?.result; i++) {
    step(s)
    const person = s.realm.towns[0]!.army.find((u) => u.id === rider.id)!
    expect(
      Math.max(Math.abs(person.position.x - site.x), Math.abs(person.position.z - site.z)),
    ).toBeGreaterThanOrEqual(meadow.clearance)
    if (i === 5) s = decode(snapshot(s, 'Passing the obelisk')).state
  }
  expect(s.contest?.result).toMatchObject({ outcome: 'defeat', reason: 'score' })
})
test('a player order behind a rival plot survives a save and the march clears its footprint', () => {
  let s = village()
  const unit = fighter('guard', s.war.next++, road)
  s.war.army = [unit]
  const dest = { x: 173, z: -70 }
  step(s, [{ type: 'march', ids: [unit.id], target: dest }])
  s = decode(snapshot(s, 'On the road')).state
  const u = s.war.army.find((a) => a.id === unit.id)!
  for (let i = 0; i < settings.tick * 10; i++) {
    step(s)
    expect(Math.max(Math.abs(u.position.x - site.x), Math.abs(u.position.z - site.z))).toBeGreaterThanOrEqual(
      meadow.clearance,
    )
    if (!u.path.length) break
  }
  expect(nearest(dest)).toEqual({ x: 171, z: -70 })
  expect(u.position).toEqual(nearest(dest))
  expect(u.path).toHaveLength(0)
})
