import type { Batch } from './craft'
import { enamel, loop } from './storyProps'
import { courtFor } from '../i18n/registry'

// One officer at the handover, in the orchestra and at the water gate.
// His coat and device always belong to the court entrusted with the keys.
export function insignia(owner: number) {
  const colours = courtFor(owner).theme
  return {
    cuff(g: Batch) {
      g.rod([0, -0.032, 0], [0, 0.128, 0], 0.078, colours.field)
      for (let i = 0; i < 3; i++)
        g.rod([0, i * 0.05, 0], [0, i * 0.05 + 0.019, 0], 0.084, enamel.gold)
    },
    badge(g: Batch) {
      g.box([0, 0.062, 0], [0.103, 0.136, 0.021], colours.field)
      for (const i of [-1,1]) g.box([i * 0.047, 0.067, 0.008], [0.012, 0.147, 0.022], colours.accent)
      loop(g, [0, -0.052, 0], 0.083, 0.021, enamel.gold)
      g.rock([0, -0.052, 0], [0.092, 0.112, 0.047], colours.field)
    },
  }
}
