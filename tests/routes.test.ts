import { expect, test } from 'vitest'
import type { Point } from '../src/data/harbour'
import { factions } from '../src/data/dynasty'
import { starts } from '../src/data/realm'
import { meadow as m } from '../src/data/settlement'
import { clear, route } from '../src/sim/paths'
import { generate } from '../src/sim/terrain'

// Uncached reference traversal. The old grid explores east, west, south,
// north, then the four diagonals. Compare all turns, even on tied routes.
function turns(from: Point, sites: Point[]) {
  const key = (p: Point) => p.x + ',' + p.z
  const queue = [from]
  const parent = new Map<string, Point>([[key(from), from]])
  for (const p of queue) {
    for (const [dx, dz] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1],
    ] as const) {
      const q = { x: p.x + dx * m.cell, z: p.z + dz * m.cell }
      if (parent.has(key(q)) || !clear(q, sites)) continue
      if (dx && dz && (!clear({ x: q.x, z: p.z }, sites) || !clear({ x: p.x, z: q.z }, sites))) continue
      parent.set(key(q), p)
      queue.push(q)
    }
  }
  return (end: Point) => {
    if (!parent.has(key(end))) return []
    let dx = 0,
      dz = 0
    const path: Point[] = []
    for (let p = end; key(p) !== key(from);) {
      const prev = parent.get(key(p))!
      if (dx !== p.x - prev.x || dz !== p.z - prev.z) path.push(p)
      dx = p.x - prev.x
      dz = p.z - prev.z
      p = prev
    }
    return path.reverse()
  }
}

test('repeated meadow searches preserve tied routes, wall access and shifted home plots', () => {
  for (const court of factions) {
    generate(court % 2 ? 981 : 73, [], 0, false, court % 9, starts.version, court)
    const from = { ...m.gate }
    const plot = { x: from.x + 6, z: from.z - 4, kind: 'gate' }
    const wall = { x: from.x + 6, z: from.z - 2, kind: 'wall' }
    const choices = [[], [plot], [plot, wall], [wall]]
    for (const kind of ['gate', 'house']) {
      plot.kind = kind
      const refs = choices.map((sites) => turns(from, sites))
      for (let i = 1; i < 30; i++) {
        const to = { x: from.x + i * m.cell, z: m.north + ((i * 7) % 26) * m.cell }
        for (const [j, sites] of choices.entries()) {
          const result = route(from, to, sites)
          expect(result).toEqual(refs[j]!(to))
          if (result.length) result[0]!.x = 99999
        }
      }
    }
  }
})
