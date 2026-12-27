import { expect, test } from 'vitest'
import { start, step } from '../src/sim/harbour'
import { region } from '../src/data/realm'
import { settings } from '../src/data/harbour'
import { standard } from '../src/sim/realm'
import { complete } from '../src/sim/settlement'
import { decode, snapshot } from '../src/match'
import { sq } from '../src/sim/terrain'
import { clear } from '../src/sim/paths'
import { player } from '../tools/competitive-player'
import { carrying, crownView } from '../src/sim/crowns'
import type { Order } from '../src/sim/harbour'

// Seed 981. The original working positions are on the inside edge of
// the fortifications. Direct paths terminate on a wall's collision line.
function village(job: 'build' | 'mend', locked: boolean) {
  const s = start({ ...standard, terrain: 6, seed: 981, starts: 2, temper: 0, faction: 2, rival: 1 })
  expect(region.gate).toMatchObject({ x: 81, z: -42 })
  s.stock.timber = 200
  s.sites.push(
    { id: 1, kind: 'barracks', x: 73, z: -41, progress: 200 },
    { id: 3, kind: 'yard', x: 78, z: -41, progress: 160 },
    {
      id: 4,
      kind: 'house',
      x: 78,
      z: -46,
      progress: job === 'mend' ? 999 : 0,
      loss: job === 'mend' ? 35 : 0,
    },
  )
  for (let z = -52; z <= -36; z += 2)
    s.realm.works.push({ x: 81, z, kind: z === -44 ? 'gate' : 'wall', access: locked ? 2 : 0, hp: 260 })
  for (const [i, w] of s.workers.slice(0, 2).entries()) {
    w.position = { x: 83.25 + i, z: -42 }
    w.job = { type: job, site: 4 }
    w.destination = { x: 80, z: i === 0 ? -47.5 : -46 }
    w.path = [{ x: 81, z: -42 }, { x: 81, z: -46.5 }, { ...w.destination }]
  }
  return s
}

for (const job of ['build', 'mend'] as const) {
  test(
    'a ' + job + ' order outside a closed wall waits, then reaches a real work spot via the offset gate',
    () => {
      let s = village(job, true)
      const site = () => s.sites.find((v) => v.id === 4)!
      const crew = () => s.workers.slice(0, 2)
      const before = [site().progress, site().loss]
      for (let i = 0; i < settings.tick * 4; i++) step(s)
      expect([site().progress, site().loss]).toEqual(before)
      expect(crew().every((w) => w.position.x >= 82 && w.path.length)).toBe(true)
      s = decode(snapshot(s, 'wait')).state
      s.realm.works.find((v) => v.kind === 'gate')!.access = 0
      const crossed = new Set<number>()
      for (let i = 0; i < settings.tick * 22; i++) {
        step(s)
        for (const w of crew()) {
          if (Math.abs(w.position.x - 81) < 1) {
            expect(Math.abs(w.position.z + 44)).toBeLessThan(1)
            crossed.add(w.id)
          }
        }
        if (job === 'build' ? complete(site()) : !site().loss) break
      }
      expect(crossed.size).toBe(2)
      expect(complete(site())).toBe(true)
      expect(site().loss || 0).toBe(0)
      for (const w of crew()) {
        expect(w.position.x).toBeLessThanOrEqual(80)
        expect(clear(w.position, [...s.sites, ...s.realm.works.filter((v) => v.kind === 'wall')])).toBe(true)
        expect(sq(w.position, site())).toBeLessThanOrEqual(8)
      }
      if (job === 'build')
        expect(sq(crew()[0]!.position, crew()[1]!.position)).toBeGreaterThanOrEqual(1.5 ** 2)
    },
  )
}

test('a Japanese crew finishing the 981 house can field another Snatcher after the first theft', () => {
  const s = start({
    ...standard,
    terrain: 6,
    seed: 981,
    starts: 2,
    temper: 2,
    faction: 2,
    rival: 1,
    battle: 'crown',
  })
  const play = player(s, 'combinedFleet')
  const original = s.war.army.find((u) => u.kind === 'scout')!.id
  let replaced = false
  for (let i = 0; i < 240 * settings.tick && !s.contest?.result; i++) {
    const commands: Order[] = i % settings.tick ? [] : play.order()
    const scout = s.war.army.find((u) => u.kind === 'scout')
    if (scout && scout.id !== original) {
      replaced = true
      break
    }
    if (!(i % settings.tick)) {
      if (!scout) commands.push({ type: 'scout' })
      else {
        const held = carrying(s, scout.id)
        const target = s.contest!.crowns[held ? 0 : 1]!
        const view = crownView(s, target)
        if (held || view.live) commands.push({ type: 'snatch', owner: target.owner, id: scout.id })
        else if (!scout.path.length) commands.push({ type: 'march', ids: [scout.id], target: view.at })
      }
    }
    step(s, commands)
  }
  expect(s.sites.some((v) => v.kind === 'house' && v.x === 78 && v.z === -46 && complete(v))).toBe(true)
  expect(replaced).toBe(true)
}, 90000)

function quayWall() {
  const s = start({
    ...standard,
    terrain: 5,
    seed: 2027,
    starts: 2,
    temper: 0,
    faction: 3,
    rival: 2,
    battle: 'crown',
  })
  s.sites.push(
    { kind: 'barracks', id: 1, x: 79, z: -47, progress: 200 },
    { kind: 'house', id: 2, x: 84, z: -47, progress: 0 },
  )
  s.nextSite = 3
  for (let z = -58; z <= -42; z += 2)
    s.realm.works.push({ kind: z === -50 ? 'gate' : 'wall', x: 73, z, access: 2, hp: 260 })
  return s
}

test('the inside wall at the 2027 quay admits a builder only through its open gate', () => {
  let s = quayWall()
  expect(region.gate).toMatchObject({ x: 87, z: -48 })
  const w = s.workers[0]!
  w.position = { x: 71.99, z: -43.5 }
  w.job = { type: 'build', site: 2 }
  w.destination = { x: 82, z: -45.5 }
  w.path = [{ x: 80, z: -43.5 }, w.destination]
  for (let i = 0; i < settings.tick * 2; i++) step(s)
  expect(w.position.x).toBeLessThan(72)
  expect(s.sites[1]!.progress).toBe(0)
  s = decode(snapshot(s, 'Reopen')).state
  s.realm.works.find((a) => a.kind === 'gate')!.access = 0
  let passed = false
  for (let i = 0; i < settings.tick * 30 && !complete(s.sites[1]!); i++) {
    step(s)
    const p = s.workers[0]!.position
    if (Math.abs(p.x - 73) < 1) {
      expect(Math.abs(p.z + 50)).toBeLessThan(1)
      passed = true
    }
  }
  expect(passed).toBe(true)
  expect(complete(s.sites[1]!)).toBe(true)
})
test('a queen returns from the meadow to the quay through the same gate', () => {
  const s = quayWall()
  s.realm.works.find((a) => a.kind === 'gate')!.access = 0
  s.position = { x: 82, z: -45.5 }
  const target = { x: 63, z: -43.5 }
  step(s, [{ type: 'move', target }])
  let passed = false
  for (let i = 0; i < settings.tick * 20 && s.path.length; i++) {
    step(s)
    if (Math.abs(s.position.x - 73) < 1) {
      expect(Math.abs(s.position.z + 50)).toBeLessThan(1)
      passed = true
    }
  }
  expect(passed).toBe(true)
  expect(sq(s.position, target)).toBeLessThan(0.1)
})
