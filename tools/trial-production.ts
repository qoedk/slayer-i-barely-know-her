import type { Town } from '../src/sim/rival'
import { complete } from '../src/sim/settlement'

// A range can be training while a barracks stands idle, or the second
// barracks can be occupied while the primary queue is empty.
export function idleBarracks(t: Town) {
  return t.sites.some(
    (v) =>
      v.kind === 'barracks' &&
      complete(v) &&
      v.id !== t.trainingSite &&
      !t.support?.some((q) => q.site === v.id) &&
      v.id !== t.project?.site &&
      !t.parallel?.some((q) => q.site === v.id),
  )
}
