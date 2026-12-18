import { expect, test } from 'vitest'
import { factions, houses } from '../src/data/dynasty'
import { homeX, homeZ } from '../src/data/realm'
import { economy, resources, sources, meadow } from '../src/data/settlement'
import { ports } from '../src/data/waterfront'
import { start, step } from '../src/sim/harbour'
import { landing, quay, route } from '../src/sim/paths'
import { standard } from '../src/sim/realm'
import { placement } from '../src/sim/settlement'
import { generate, port } from '../src/sim/terrain'

test.each(factions)('court %i has working piers and three reachable starter deposits', (faction) => {
  const s = start({ ...standard, faction, seed: 981, terrain: faction % 9, mode: faction % 3 })
  expect(port).toBe(ports[houses[faction].id])
  for (const [x, z, , d] of port.landings) {
    const end = { x: homeX() + x, z: homeZ() + z + d / 2 - 1 }
    expect(quay(end).miss).toBe(0)
    const path = route(meadow.drop, end, [])
    expect(path.at(-1)).toEqual(end)
    for (const p of path) expect(quay(p).miss).toBe(0)
  }
  for (const [i, [x, z]] of port.deposits.entries()) {
    const n = s.nodes[i]!
    expect(n).toMatchObject({ kind: resources[i], x: homeX() + x, z: homeZ() + z })
    expect(sources[i]).toMatchObject({ x: n.x, z: n.z })
    expect(placement(s, n, 'house')).toBeTruthy()
  }
  step(
    s,
    resources.map((resource, node) => ({ type: 'gather', node, resource, ids: [node] })),
  )
  const delivered = () => resources.every((k) => s.stock[k] > economy.stock[k])
  for (let i = 0; i < 500 && !delivered(); i++) step(s)
  expect(delivered()).toBe(true)
  const grain = s.nodes[0]!
  grain.amount = 0
  expect(placement(s, grain, 'farm')).toBeUndefined()
})

test('same-seed rematches and older saves restore shore access and occupancy', () => {
  const s = start({ ...standard, faction: 1 })
  const west = { x: -8, z: 3 }
  expect(quay(west).miss).toBeGreaterThan(1)
  expect(landing({ x: 14.5, z: -3.5 }).miss).toBe(0)
  generate(0, [], 0, false, 0, 0)
  expect(quay(west).miss).toBe(0)
  expect(landing({ x: 14.5, z: -3.5 }).miss).toBeGreaterThan(0)
  generate(0, [], 0, false, 0, 0, s.realm.setup.port)
  expect(quay(west).miss).toBeGreaterThan(1)
  expect(sources[0].x).toBe(-9)
  start()
})
