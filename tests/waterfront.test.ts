import { expect, test } from 'vitest'
import { factions, houses } from '../src/data/dynasty'
import { homeX, homeZ } from '../src/data/realm'
import { economy, resources, sources, meadow } from '../src/data/settlement'
import { geography } from '../src/data/geography'
import { ports } from '../src/data/waterfront'
import { start, step } from '../src/sim/harbour'
import { hallDoor, landing, quay, route, stairLift, walk } from '../src/sim/paths'
import { standard } from '../src/sim/realm'
import { placement } from '../src/sim/settlement'
import { generate, port } from '../src/sim/terrain'

test.each(factions)('court %i has working piers and three reachable starter deposits', (faction) => {
  const s = start({ ...standard, faction, seed: 981, terrain: faction % 9, mode: faction % 3 })
  expect(port).toBe(ports[houses[faction].id])
  const { hall, walks, lift } = geography[houses[faction].id]
  expect(s.position.x).toBe(homeX() + port.royal[0])
  expect(quay(s.position).miss).toBe(0)
  expect(stairLift(hallDoor())).toBeCloseTo(lift)
  if (port.head) {
    const [x, z, width] = port.head
    for (const side of [-1, 1]) {
      const edge = { x: homeX() + x + side * (width / 2 - 1.35), z: homeZ() + z }
      const p = { ...hallDoor() }
      const [u, v, , d] = port.fish
      const fish = { x: homeX() + u, z: homeZ() + v + d / 2 - .7 }
      const path = [...route(p, edge, []), ...route(edge, fish, []), ...route(fish, edge, []), ...route(edge, hallDoor(), [])]
      while (path.length) {
        walk(p, path, .12)
        expect(quay(p).miss).toBeLessThan(.001)
      }
      expect(p).toEqual(hallDoor())
    }
  }
  expect(meadow.hall).toEqual({ x: homeX() + hall.x, z: homeZ() + hall.z })
  expect(quay(meadow.drop).miss).toBe(0)
  expect(Math.abs(meadow.drop.x - meadow.hall.x)).toBeLessThan(.26)
  for (const [x, z] of walks) {
    const end = { x: homeX() + x, z: homeZ() + z }
    expect(quay(end).miss).toBe(0)
    expect(route(meadow.drop, end, []).at(-1)).toEqual(end)
  }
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
  const climbed = new Set<number>()
  for (let i = 0; i < 650 && !delivered(); i++) {
    for (const w of s.workers) {
      if (w.cargo && stairLift(w.position) > 0 && stairLift(w.position) < lift) climbed.add(w.id)
      if (w.cargo && !w.path.length && lift) expect(w.position).toEqual(hallDoor())
    }
    step(s)
  }
  if (lift) expect(climbed.size).toBe(3)
  expect(delivered()).toBe(true)
  const grain = s.nodes[0]!
  grain.amount = 0
  expect(placement(s, grain, 'farm')).toBeUndefined()
})

test('same-seed rematches and older saves restore shore access and occupancy', () => {
  const s = start({ ...standard, faction: 1 })
  const west = { x: -8, z: 4.7 }
  expect(quay(west).miss).toBeGreaterThan(.5)
  expect(landing({ x: 14.5, z: -3.5 }).miss).toBe(0)
  generate(0, [], 0, false, 0, 0)
  expect(quay(west).miss).toBe(0)
  expect(landing({ x: 14.5, z: -3.5 }).miss).toBeGreaterThan(0)
  generate(0, [], 0, false, 0, 0, s.realm.setup.port)
  expect(quay(west).miss).toBeGreaterThan(.5)
  expect(sources[0].x).toBe(-9)
  start()
})

test('historic match orders keep the shared central royal pier and hall after a rematch', () => {
  for (const faction of factions) {
    const s = start({ ...standard, faction, port: faction, seed: 981 })
    expect(s.realm.setup.waterfront).toBe(0)
    expect(s.position.x).toBe(homeX())
    expect(meadow.hall.x).toBe(homeX() + geography.fjord.hall.x)
    expect(quay({x:homeX(), z:homeZ()+6}).miss).toBe(0)
    expect(port.deposits).toBe(ports[houses[faction].id].deposits)
    expect(start({ ...standard, faction }).realm.setup.waterfront).toBe(1)
  }
})
