// Fixed long-session save in the same format as a named slot. Generate
// synthetic positions only for the forest crowd. All movement goes through
// the game command queue, and the economy starts with four real workers.
import { strict as assert } from 'node:assert'
import { start, step, type Order } from '../src/sim/harbour'
import { settings } from '../src/data/harbour'
import { standard } from '../src/sim/realm'
import { decode, snapshot } from '../src/match'
import { fighter } from '../src/sim/battle'
import { factionSlug } from '../src/data/dynasty'
import { atlas, centre, nearest, passable, sq } from '../src/sim/terrain'
import { route } from '../src/sim/paths'

const scene = process.argv[2]
if (scene !== 'atlantis' && scene !== 'fae') throw Error('Expected atlantis or fae')
const state = start({
  ...standard,
  seed: 981,
  temper: 0,
  mode: 0,
  terrain: scene === 'fae' ? 4 : 0,
  faction: factionSlug(scene),
  rival: 1,
})
const goals = [nearest({ x: 57, z: -42 }), nearest({ x: 113, z: -58 })]
if (scene === 'fae') {
  const positions = atlas
    .map((_, i) => i)
    .filter(passable)
    .map(centre)
    .sort((a, b) => sq(a, goals[0]!) - sq(b, goals[0]!))
    .filter((p) => sq(p, nearest(p)) === 0)
    .slice(0, 52)
  if (positions.length !== 52 || !route(goals[0]!, goals[1]!, []).length) throw Error('Missing crossing')
  for (const p of positions) state.war.army.push(fighter('guard', state.war.next++, p))
} else {
  state.stock = { grain: 1400, timber: 1000, ore: 600 }
}
if (process.argv[3] !== '--simulate') {
  console.log(JSON.stringify({ goals, raw: snapshot(state, scene) }))
} else {
  // A fixed-tick control can distinguish an exhausted deposit or a stuck
  // formation from time the browser spent waiting to render a frame.
  const interval = 30 * settings.tick
  const labour = ['grain', 'timber', 'ore', 'timber'] as const
  const midpoint = (goals[0]!.x + goals[1]!.x) / 2
  for (let turn = 0; turn < 120; turn++) {
    const orders: Order[] = []
    if (scene === 'fae') {
      orders.push({ type: 'march', ids: state.war.army.map((u) => u.id), target: goals[(turn + 1) % 2]! })
    } else if (turn === 0 || turn === 60) {
      for (const [index, resource] of labour.entries()) {
        if (turn === 0 || resource === 'timber')
          orders.push({ type: 'gather', resource, ids: [state.workers[index]!.id] })
      }
    }
    step(state, orders)
    for (let tick = 1; tick < interval; tick++) step(state)
    if (scene === 'fae') {
      assert.equal(state.war.army.length, 52)
      assert.ok(state.war.army.every((u) => (turn % 2 ? u.position.x < midpoint : u.position.x > midpoint)))
    }
    if (turn % 20 === 19)
      console.log(
        JSON.stringify({ scene, tick: state.tick, stock: state.stock, army: state.war.army.length }),
      )
  }
  const restored = decode(snapshot(state, scene)).state
  assert.equal(restored.tick, 3600 * settings.tick)
  // A JSON save omits unset optional fields. Compare every saved value
  // and a further five seconds of deliveries and movement after reload.
  for (const ticks of [0, 5 * settings.tick]) {
    for (let i = 0; i < ticks; i++) {
      step(state)
      step(restored)
    }
    // Compare the whole simulation using the same conversion as a named save.
    // Keep diagnostic output small even when a fog or map array changes.
    const expected: Record<string, unknown> = JSON.parse(snapshot(state, scene)).state
    const actual: Record<string, unknown> = JSON.parse(snapshot(restored, scene)).state
    for (const key of new Set([...Object.keys(expected), ...Object.keys(actual)]))
      assert.deepEqual(actual[key], expected[key], `Mismatch in ${key} after ${ticks} ticks`)
  }
}
