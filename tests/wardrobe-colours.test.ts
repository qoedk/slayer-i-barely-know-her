import { Mesh, type Group } from 'three'
import { expect, test } from 'vitest'
import { finishes } from '../src/data/wardrobe'
import { courts } from '../src/i18n/registry'
import { makeQueen } from '../src/render/queen'

// Exercise the artwork, independently of the button state. Keep only the
// colour buffers for one age at a time and leave the default recipes intact.
function colours(root: Group) {
  const buffers: { part: string; rgb: ArrayLike<number> }[] = []
  root.traverse((part) => {
    if (!(part instanceof Mesh)) return
    const paint = part.geometry.getAttribute('color')
    if (paint) buffers.push({ part: part.name || part.parent?.name || '', rgb: paint.array })
    part.geometry.dispose()
    part.material.dispose()
  })
  return buffers
}
test('the dark shade label is independent of the villager names', () => {
  for (const court of courts)
    expect(court.villagers).not.toContain(court.copy.textRaven)
})
for (const { id, queen } of courts) {
  test(id + ' has three different finishes at each age, with the same face and beard', () => {
    const design = { ...queen.design, beard: true }
    expect(new Set(Object.values(finishes[design.regalia])).size).toBe(3)
    for (const age of [0, 1, 2, 3] as const) {
      const variants = (['fjord', 'wine', 'aurora'] as const).map((gown) =>
        colours(makeQueen(age, { ...design, gown }).root),
      )
      for (const [left, right] of [[0, 1], [1, 2], [0, 2]] as const) {
        const a = variants[left]!, b = variants[right]!
        expect(b.length).toBe(a.length)
        let changed = 0
        for (const [i, buf] of a.entries()) {
          const other = b[i]!
          expect(other.part).toBe(buf.part)
          expect(other.rgb.length).toBe(buf.rgb.length)
          let count = 0
          for (let j = 0; j < buf.rgb.length; j += 3)
            if (buf.rgb[j] !== other.rgb[j] || buf.rgb[j + 1] !== other.rgb[j + 1] || buf.rgb[j + 2] !== other.rgb[j + 2]) count++
          if (['court-beard', 'royal-portrait', 'pelagia-lens', 'stella-blush'].includes(buf.part)) expect(count).toBe(0)
          changed += count
        }
        expect(changed, id + ' age ' + age + ' pair ' + left + '/' + right).toBeGreaterThan(300)
      }
    }
  })
}
