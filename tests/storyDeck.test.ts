import { Box3, Mesh, Triangle, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { cargoDeck } from '../src/data/storyFilm'
import { courts } from '../src/i18n/registry'
import { makeHull } from '../src/render/realms'

// Use triangles rather than just the corners of a fitting. The landing
// can pass through the middle of a roof with all four corners outside.
for (const { id, art } of courts) {
  test(id + ' has a clear place for the queen and the descending throne', () => {
    const deck = cargoDeck(art.ships)
    const hull = makeHull(art.ships, 1, true)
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
        if (Math.max(face.a.y, face.b.y, face.c.y) < cargo.min.y) continue
        blocked = cargo.intersectsTriangle(face) || court.intersectsTriangle(face)
      }
      part.geometry.dispose()
      for (const material of [part.material].flat()) material.dispose()
    })
    expect(panels).toBeGreaterThan(0)
    expect(blocked).toBe(false)
  })
}
