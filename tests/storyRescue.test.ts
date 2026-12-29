import { expect, test } from 'vitest'
import { fleet } from '../src/data/stories'
import { district } from '../src/data/storyMaps'
import { snapshot } from '../src/match'
import { type Order, start, step } from '../src/sim/harbour'
import { advance, dispatch, filterCommands, objectiveHeld, prepare, resume } from '../src/sim/storyBattle'
import { crew } from '../src/sim/storyEvents'
import { validCheckpoint } from '../src/sim/storyRecords'
import { cell, water } from '../src/sim/terrain'
import { setupFor } from '../src/sim/stories'
import { guardAtQuay, shortOfBridge } from './storyEscort'
import { atCheckpoint, fixed, fromRoute, march, play } from './storyPlay'

test('a guard can stop a moving thief but the scout still needs the second order', () => {
  const s = start(setupFor(fixed)),
    b = prepare(s, fixed)
  resume(fixed, b)
  while (s.tick < 468) {
    const orders = s.tick === 240 ? march(s, fixed, b) : []
    filterCommands(s, b, orders)
    step(s, orders)
    advance(s, fixed, b)
  }
  expect(b.flags[0]).toBe(true)
  expect(objectiveHeld(s, b, 0)).toBe(false)
  expect(b.held).toBe(0)
  const current = atCheckpoint(s, b, fixed)
  const commands = march(current.s, fixed, current.b)
  filterCommands(current.s, current.b, commands)
  while (!current.b.phase && current.s.tick < 540) {
    step(current.s, current.s.tick === 468 ? commands : [])
    advance(current.s, fixed, current.b)
    if (current.b.held) expect(objectiveHeld(current.s, current.b, 0)).toBe(true)
  }
  expect(current.b.phase).toBe(1)
  expect(current.b.cargo[0]?.id).toBe(b.lead)
})

test('the ally takes the volley and boards all six after a dropped crown is recovered', () => {
  let dropped = 0,
    recovered = 0,
    caught = 0
  let carrier: number | undefined
  const boarded: number[] = []
  const { b, s } = play(fixed, 'B', true, 30, (s, b) => {
    const ship = crew(s, b)!
    if (s.tick === 1) {
      expect(ship.court).toBe(fixed.friend)
      expect(new Set(s.workers.map((w) => cell(w.position))).size).toBe(fleet.passengers)
      expect(s.workers.every((w) => !water(w.position))).toBe(true)
      const commands: Order[] = [
        { type: 'realm', action: 'sail', index: ship.id, p: district.mouth },
        { type: 'realm', action: 'load', index: ship.id, crew: [5] },
      ]
      filterCommands(s, b, commands)
      expect(commands).toHaveLength(0)
    }
    const crown = b.cargo[0]
    if (crown && !caught) {
      caught = s.tick
      carrier = crown.id
      expect(carrier).toBe(b.lead)
      expect(b.rescue).toBeUndefined()
    }
    if (crown && crown.id === undefined && !dropped) {
      dropped = s.tick
      expect(atCheckpoint(s, b, fixed).b.cargo[0]).toEqual(crown)
    }
    if (crown && dropped && !recovered && crown.id !== undefined) {
      recovered = s.tick
      expect(crown.id).not.toBe(carrier)
    }
    if (b.roll!.length === boarded.length) return
    const copy = atCheckpoint(s, b, fixed)
    const passengers = crew(copy.s, copy.b)!.crew
    expect(passengers.at(-1)).toBe(boarded.length)
    expect(copy.b.roll).toEqual(passengers)
    expect(copy.s.workers[boarded.length]!.aboard).toBe(ship.id)
    boarded.push(s.tick)
  })
  expect(b.mode).toBe('won')
  expect(dropped).toBeGreaterThan(caught)
  expect(recovered).toBeGreaterThan(dropped)
  expect(b.rescue).toBeGreaterThan(caught)
  expect(b.salvo).toBeGreaterThan(b.rescue!)
  expect(boarded[0]).toBeGreaterThan(b.salvo!)
  expect(boarded).toHaveLength(fleet.passengers)
  expect(crew(s, b)!.crew).toEqual([0, 1, 2, 3, 4, 5])
  expect(b.heldSites).toEqual(['orchard', 'bridge', 'quay'])
})

test('old quay positions still load, but an absent thief, false ship or missing manifest cannot start a rescue', () => {
  const s = start(setupFor(fixed))
  const b = prepare(s, fixed)
  for (const w of s.workers) w.position = { ...district.shore, x: w.id === 2 || w.id === 3 ? 45 : 43 }
  const world = snapshot(s, '')
  expect(validCheckpoint(fixed, b, world)).toBe(true)
  expect(validCheckpoint(fixed, { ...b, parade: b.parade.slice(0, 1) }, world)).toBe(true)
  expect(validCheckpoint(fixed, { ...b, parade: b.parade.slice(1) }, world)).toBe(false)
  expect(validCheckpoint(fixed, { ...b, jetty: district.mouth }, world)).toBe(false)
  expect(validCheckpoint(fixed, { ...b, flagship: b.lead }, world)).toBe(false)
  expect(validCheckpoint(fixed, { ...b, roll: undefined }, world)).toBe(false)
  expect(validCheckpoint(fixed, { ...b, roll: [0] }, world)).toBe(false)
  expect(validCheckpoint(fixed, { ...b, salvo: 1 }, world)).toBe(false)
  crew(s, b)!.court = fixed.rival
  expect(validCheckpoint(fixed, b, snapshot(s, ''))).toBe(false)
})

for (const choice of ['A', 'B'] as const) {
  test('the last boat also leaves six spaces and keeps the original queue on ' + choice, () => {
    const r = fromRoute('AABAABB')
    let waiting = 0,
      seen = false
    const { b } = play(r, choice, true, 30, (s, b) => {
      if (!b.roll || seen) return
      if (!waiting) {
        waiting = new Set(s.workers.slice(0, fleet.passengers).map((w) => cell(w.position))).size
        expect(crew(s, b)!.court).toBe(r.hero)
      }
      if (b.roll.length !== 3) return
      seen = true
      const copy = atCheckpoint(s, b, r)
      const ship = crew(copy.s, copy.b)!
      const next = copy.s.workers[3]!
      // A walker may have arrived in between the ten-tick roll calls.
      ship.crew.push(next.id)
      next.aboard = ship.id
      next.board = undefined
      next.job = { type: 'idle' }
      next.path = []
      const world = snapshot(copy.s, '')
      expect(validCheckpoint(r, copy.b, world)).toBe(true)
      expect(validCheckpoint(r, { ...copy.b, roll: [0, 1] }, world)).toBe(false)
      expect(validCheckpoint(r, { ...copy.b, roll: [0, 2, 1] }, world)).toBe(false)
    })
    expect(waiting).toBe(fleet.passengers)
    expect(seen).toBe(true)
    expect(b.mode).toBe('won')
  })
}

test('the bridge stays open for a late carrier and either order can bring the crown', () => {
  for (const onlyCarrier of [false, true]) {
    const { s, b } = shortOfBridge(fixed)
    expect(b.flags[0]).toBe(true)
    expect(objectiveHeld(s, b, 0)).toBe(false)
    expect(b.cargo[0]!.id).toBeDefined()
    const orders = dispatch(s, fixed, b, 0, onlyCarrier)
    filterCommands(s, b, orders)
    const start = s.tick
    while (b.phase === 1 && s.tick < start + 220) {
      step(s, s.tick === start ? orders : [])
      advance(s, fixed, b)
      if (b.held) expect(objectiveHeld(s, b, 0)).toBe(true)
    }
    expect(b.phase).toBe(2)
    expect(atCheckpoint(s, b, fixed).b.heldSites).toContain('bridge')
  }
})

test('the guard cannot mark a quay held with the crown still on the bridge', () => {
  let checked = 0
  play(fixed, 'A', false, 30, (state, battle) => {
    if (checked || battle.phase !== 2 || battle.elapsed !== 1) return
    const { s, b } = guardAtQuay(state, battle, fixed)
    expect(b.flags[0]).toBe(true)
    expect(objectiveHeld(s, b, 0)).toBe(false)
    expect(b.held).toBe(0)
    const start = s.tick
    const orders = dispatch(s, fixed, b, 0, true)
    filterCommands(s, b, orders)
    while (b.mode === 'play' && s.tick < start + 300) {
      step(s, s.tick === start ? orders : [])
      advance(s, fixed, b)
      if (b.held) expect(objectiveHeld(s, b, 0)).toBe(true)
    }
    expect(b.mode).toBe('reveal')
    checked++
  })
  expect(checked).toBe(1)
})
