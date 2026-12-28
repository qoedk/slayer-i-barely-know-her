import { expect, test } from 'vitest'
import { field, palace } from '../src/data/stories'
import { snapshot } from '../src/match'
import { palaceBeat } from '../src/storyPercussion'
import { step, type Order, type State } from '../src/sim/harbour'
import { advance, filterCommands, point, type Battle } from '../src/sim/storyBattle'
import { validCheckpoint } from '../src/sim/storyRecords'
import { closeTo } from '../src/sim/storyEvents'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

for (const path of ['AAAAAAAAAAA', 'BBBBBBBBBBB']) {
  const r = fromRoute(path, 10)
  const flank = path.startsWith('A') ? 'rose' : 'jewels'
  function tick(s: State, b: Battle, commands: Order[] = []) {
    filterCommands(s, b, commands)
    step(s, commands)
    advance(s, r, b)
  }
  test(flank + ' · hand back a saved hall for a single tick by losing Shah or her guard', () => {
    let checked = false
    const { b } = play(r, 'B', true, 30, (s, b) => {
      if (b.phase !== 2 || b.held !== 239 || checked) return
      checked = true
      expect(b.bar).toBe(239)
      const before = b.turns ?? 0
      for (const independent of ['shah', 'guard']) {
        const c = atCheckpoint(s, b, r)
        if (independent === 'shah') {
          c.s.position = { ...palace.aisle }
          c.s.war.yrsa.position = { ...palace.aisle }
        } else {
          for (const u of c.s.war.army) u.position = { ...palace.aisle }
        }
        tick(c.s, c.b)
        expect(c.b).toMatchObject({ mode: 'play', flags: [false], held: 0, bar: 0, turns: before + 1 })
        expect(palaceBeat(c.b, c.s.tick)).toBeUndefined()
        const next = atCheckpoint(c.s, c.b, r)
        tick(next.s, next.b, march(next.s, r, next.b))
        for (let i = 0; i < 450 && !next.b.held; i++) tick(next.s, next.b)
        const beats: [number, string][] = []
        const t = next.s.tick
        for (let i = 0; i < 239; i++) {
          const cue = palaceBeat(next.b, next.s.tick)
          if (cue) beats.push([next.s.tick - t, cue])
          if (i !== 238) tick(next.s, next.b)
        }
        expect(beats).toEqual([
          [0, 'knock'],
          [7, 'clash'],
          [13, 'knock'],
          [20, 'knock'],
        ])
        expect(next.b).toMatchObject({ held: 239, bar: 239, mode: 'play' })
        tick(next.s, next.b)
        expect(next.b).toMatchObject({ bar: 240, mode: 'order' })
        expect(next.s.tick - t).toBe(239)
      }
    })
    expect(checked).toBe(true)
    expect(b.mode).toBe('won')
  })
  test(flank + ' · a normal walk out and back forfeits the leadership of a guarded hall', () => {
    let withdrew = false,
      returned = false
    const { b } = play(r, 'A', true, 0, (s, b) => {
      if (b.phase !== 2 || withdrew || b.held !== 181) return
      withdrew = true
      const c = atCheckpoint(s, b, r)
      const p = point(b, 'throne')
      tick(c.s, c.b, [{ type: 'move', target: palace.aisle }])
      for (let i = 0; i < 60 && c.b.held; i++) tick(c.s, c.b)
      expect(closeTo(c.s.position, p, field.radius)).toBe(false)
      expect(c.s.war.army.some((u) => u.hp && closeTo(u.position, p, field.radius))).toBe(true)
      expect(c.b).toMatchObject({ bar: 0, held: 0, mode: 'play' })
      tick(c.s, c.b, [{ type: 'move', target: p }])
      for (let i = 0; i < 400 && c.b.mode === 'play'; i++) tick(c.s, c.b)
      returned = c.b.mode === 'order'
    })
    expect(withdrew && returned).toBe(true)
    expect(b.mode).toBe('won')
  })
  test(
    flank + ' · no forged entry lane, help, palace, keys, music, cargo, identities or future footsteps',
    () => {
      let checked = false
      play(r, 'A', true, 0, (s, b) => {
        if (b.phase !== 2 || b.held !== 227 || checked) return
        checked = true
        const world = snapshot(s, '')
        const x = b.siege!
        expect(validCheckpoint(r, b, world)).toBe(true)
        for (const forged of [
          { ...b, entry: flank === 'rose' ? ('jewels' as const) : ('rose' as const) },
          { ...b, bar: 0 },
          { ...b, control: { ...b.control, keys: b.control!.perimeter } },
          { ...b, control: { ...b.control, throne: b.control!.perimeter } },
          { ...b, siege: { ...x, stair: !x.stair } },
          { ...b, siege: { ...x, loads: x.loads + 1 } },
          { ...b, siege: { ...x, advance: x.advance.slice(1) } },
          { ...b, siege: { ...x, escort: [x.advance[0]!, ...x.escort.slice(1)] } },
          { ...b, siege: { ...x, arrived: [x.escort[0]!] } },
          { ...b, siege: { ...x, entered: s.tick + 1 } },
        ])
          expect(validCheckpoint(r, forged, world)).toBe(false)
      })
      expect(checked).toBe(true)
    },
  )
}
