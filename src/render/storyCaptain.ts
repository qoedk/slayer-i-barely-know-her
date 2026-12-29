import type { Batch } from './craft'
import { enamel, loop } from './storyProps'
import { courtFor } from '../i18n/registry'

// One officer at the handover, in the orchestra and at the water gate.
// His coat and device always belong to the court entrusted with the keys.
export function insignia(owner: number) {
  const { theme: colours, art } = courtFor(owner)
  // Pin the ribbon outside Pelagia's mantle and the press's chest dial.
  const depth = art.architecture === 'upfall' ? 0.237 : art.architecture === 'presswork' ? 0.179 : 0.162
  return {
    depth,
    cuff(g: Batch) {
      g.rod([0, -0.032, 0], [0, 0.128, 0], 0.078, colours.field)
      for (let i = 0; i < 3; i++) g.rod([0, i * 0.05, 0], [0, i * 0.05 + 0.019, 0], 0.084, enamel.gold)
    },
    badge(g: Batch) {
      // Raised shoulder boards keep the officer distinct from a fisher
      // when the escort sees only his back and the tops of his sleeves.
      for (const i of [-1, 1]) {
        const x = i * 0.238 - 0.113
        g.box([x, 0.119, -depth], [0.196, 0.046, 0.213], colours.field)
        g.box([x, 0.15, -depth], [0.206, 0.019, 0.231], enamel.gold)
        for (const fringe of [-1, 0, 1])
          g.rod(
            [x + i * 0.089, 0.131, fringe * 0.073 - depth],
            [x + i * 0.112, 0.032, fringe * 0.073 - depth],
            0.022,
            enamel.gold,
          )
      }
      g.box([0, 0.062, 0], [0.103, 0.136, 0.021], colours.field)
      for (const i of [-1, 1]) g.box([i * 0.047, 0.067, 0.008], [0.012, 0.147, 0.022], colours.accent)
      loop(g, [0, -0.052, 0], 0.083, 0.021, enamel.gold)
      g.rock([0, -0.052, 0], [0.092, 0.112, 0.047], colours.field)
    },
  }
}
