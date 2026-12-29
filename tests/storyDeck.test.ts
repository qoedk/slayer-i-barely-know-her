import { Box3, Mesh, Triangle, Vector3 } from 'three'
import { expect, test } from 'vitest'
import {
  boardingSpot,
  cargoDeck,
  embarking as cue,
  passengerDeck,
  shoeSplash,
  stills,
} from '../src/data/storyFilm'
import { courts } from '../src/i18n/registry'
import { makeHull } from '../src/render/realms'

// Use triangles rather than just the corners of a fitting. The landing
// can pass through the middle of a roof with all four corners outside.
function checkSpace(ship: Parameters<typeof makeHull>[0], ...areas: Box3[]) {
  const bottom = Math.min(...areas.map((area) => area.min.y))
  const hull = makeHull(ship, 1, true)
  const face = new Triangle()
  let panels = 0
  let blocked = false
  hull.updateWorldMatrix(true, true)
  hull.traverse((part) => {
    if (!(part instanceof Mesh)) return
    const position = part.geometry.getAttribute('position')
    const index = part.geometry.index
    const count = index?.count ?? position.count
    const point = (p: Vector3, i: number) =>
      p.fromBufferAttribute(position, index ? index.getX(i) : i).applyMatrix4(part.matrixWorld)
    for (let i = 0; i < count && !blocked; i += 3) {
      point(face.a, i)
      point(face.b, i + 1)
      point(face.c, i + 2)
      panels++
      if (Math.max(face.a.y, face.b.y, face.c.y) < bottom) continue
      blocked = areas.some((area) => area.intersectsTriangle(face))
    }
    part.geometry.dispose()
    for (const material of [part.material].flat()) material.dispose()
  })
  expect(panels).toBeGreaterThan(0)
  expect(blocked).toBe(false)
}
for (const { id, art } of courts) {
  test(id + ' has a clear place for the queen and the descending throne', () => {
    const deck = cargoDeck(art.ships)
    const cargo = new Box3(
      new Vector3(deck.fore, deck.height - 0.082, -0.612),
      new Vector3(deck.aft, 4, 0.612),
    )
    const court = new Box3(
      new Vector3(deck.queen - 0.4, (deck.bridge ?? deck.height) + 0.002, -0.41),
      new Vector3(deck.queen + 0.4, 4, 0.41),
    )
    const half = (0.836 * 1.083) / 1.218
    expect(deck.chair - half).toBeGreaterThan(deck.fore)
    expect(deck.chair + half).toBeLessThan(deck.aft)
    expect(deck.chair - half).toBeGreaterThan(court.max.x)

    checkSpace(art.ships, cargo, court)
  })

  test(id + ' has six separate places and an open gangway for the island rescue', () => {
    const deck = passengerDeck(art.ships)
    const floor = new Box3(
      new Vector3(deck.fore, deck.height - 0.082, -0.612),
      new Vector3(deck.aft, 5, 0.612),
    )
    // Follow the slope away from the rail. The deck alone is clear even
    // when the lower boards catch a lantern or the end of a rowing bench.
    const dx = (cue.foot.x - cue.mooring.x) / cue.scale
    const dz = (cue.foot.z - cue.mooring.z) / cue.scale - cue.rail
    const approach = Array.from({ length: 6 }, (_, i) => {
      const part = (i + 1) / 12
      const x = deck.centre + dx * (part - 1 / 24)
      const z = cue.rail + dz * part
      const half = cue.gangway / 2
      return new Box3(
        new Vector3(x - half, deck.height * (1 - part) - 0.115, z - dz / 12),
        new Vector3(x + half, 5, z),
      )
    })
    const places: Vector3[] = []
    for (let i = 0; i < 6; i++) {
      const { x, z } = boardingSpot(deck, i)
      const foot = new Vector3(x, deck.height, z)
      expect(x - deck.fore).toBeGreaterThan(0.27)
      expect(deck.aft - x).toBeGreaterThan(0.27)
      expect(Math.abs(z)).toBeLessThan(0.34)
      for (const other of places) expect(foot.distanceTo(other)).toBeGreaterThan(0.55)
      places.push(foot)
    }
    checkSpace(art.ships, floor, ...approach)
  })
}

test('the reduced motion frame catches the shoe in flight with everyone across', () => {
  const finalStep = cue.head + 5 * cue.gap + cue.cross
  expect(stills.rescue).toBeGreaterThan(finalStep)
  expect(stills.rescue).toBeLessThan(shoeSplash)
})
