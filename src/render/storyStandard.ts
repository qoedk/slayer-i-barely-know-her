import { courtFor } from '../i18n/registry'
import type { Batch } from './craft'
import { courtCrest } from './fittings'
import { enamel as p } from './storyProps'

// The raised standard and the one on the stair must carry the same
// device as that court's flag in the letter home.
export function standard(g: Batch, owner: number) {
  const { theme, art } = courtFor(owner)
  g.rod([0, 0, 0], [0, 3.537, 0], 0.052, p.bronze, 0.043)
  g.rock([0, 3.581, 0], [0.098, 0.176, 0.097], p.gold)
  g.box([0.902, 2.632, 0], [1.804, 1.322, 0.076], theme.field)
  for (const i of [-1, 1]) {
    g.box([0.9, 2.632 + i * 0.639, 0], [1.811, 0.073, 0.085], p.gold)
    g.box([0.9, 2.632 + i * 0.553, 0], [1.805, 0.059, 0.085], theme.accent)
  }
  courtCrest(g, art.architecture, 0.884, 2.579, 0.103, 0.416)
}
