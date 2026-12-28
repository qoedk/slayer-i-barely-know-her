import { interview } from '../src/data/stories'
import { locationOf as at } from '../src/data/storyMaps'
import { start, step, type State, type Order } from '../src/sim/harbour'
import { advance, filterCommands, prepare, resume, type Battle } from '../src/sim/storyBattle'
import { setupFor } from '../src/sim/stories'
import { fromRoute, march } from './storyPlay'

export const silverEscort = fromRoute('AAAAAAABBBB', 6)
export type Charge = 'bag' | 'witness'

// Pull the rest of the company back while one carrier attempts the last
// approach alone. Use the same formations and combat as an ordinary march.
export function separate(s: State, b: Battle, charge: Charge): Order[] {
  const carrier = b.cargo.find((c) => c.source === charge)!.id!
  return [
    {
      type: 'march',
      ids: s.war.army.filter((u) => u.id !== carrier).map((u) => u.id),
      target: interview.rally,
    },
    { type: 'march', ids: [carrier], target: at('silver') },
  ]
}
export function splitEscort(charge: Charge, danger = 1) {
  const r = silverEscort
  const s = start(setupFor(r))
  const b = prepare(s, r)
  resume(r, b)
  const play = (orders: Order[]) => {
    filterCommands(s, b, orders)
    step(s, orders)
    advance(s, r, b)
  }
  while (b.mode === 'play' && b.phase < 2 && s.tick < 1600) play(b.elapsed ? [] : march(s, r, b))
  if (b.phase !== 2 || b.elapsed) throw Error('Could not reach the approach')
  const original = b.cargo.find((c) => c.source === charge)!.id!
  const checkpoint = structuredClone({ s, b })
  play(separate(s, b, charge))
  while (b.mode === 'play' && b.interview![charge] < danger && s.tick < 2400) play([])
  if (b.interview![charge] !== danger) throw Error('No seizure at the stage')
  return { s, b, r, checkpoint, original }
}
