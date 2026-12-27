import { Box3, Mesh, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { wings } from '../src/data/flight'
import { courts } from '../src/i18n/registry'
import { flyer } from '../src/render/flight'
import { wingMotion } from '../src/render/sky-wings'

for (const id of ['fae', 'pelagia', 'axiom']) {
  test(id + ' has three distinct articulated aircraft on both sides', () => {
    const court = courts.find((c) => c.id === id)!
    const shapes = new Set<string>()
    for (const kind of wings) {
      const finishes = new Set<string>()
      for (const rival of [false, true]) {
        const model = flyer(id, kind, rival, court.art)
        const pose = wingMotion(model)!
        expect(pose).toBeTypeOf('function')
        const measure = (t: number) => {
          pose(t, true, 0.7)
          model.updateMatrixWorld(true)
          const b = new Box3().setFromObject(model, true)
          const size = b.getSize(new Vector3())
          expect(size.toArray().every((n) => Number.isFinite(n) && n > 1 && n < 6)).toBe(true)
          return model.children
            .map((o) => o.matrix.toArray())
            .flat()
            .join()
        }
        const start = measure(0)
        expect(measure(0.43)).not.toBe(start)
        expect(measure(0)).toEqual(start)
        const colors: number[] = []
        model.traverse((o) => {
          if (!(o instanceof Mesh)) return
          if (o.geometry.userData.craft) {
            const c = o.geometry.getAttribute('color')
            for (let i = 0; i < c.count; i += 1) colors.push(c.getX(i), c.getY(i), c.getZ(i))
          }
          o.geometry.dispose()
          o.material.dispose()
        })
        finishes.add(colors.join())
        shapes.add(start)
      }
      expect(finishes.size).toBe(2)
    }
    expect(shapes.size).toBe(3)
  })
}
