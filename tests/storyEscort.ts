import { interview } from '../src/data/stories'
import { district, locationOf as at } from '../src/data/storyMaps'
import { start, step, type State, type Order } from '../src/sim/harbour'
import { advance, dispatch, filterCommands, prepare, resume, type Battle } from '../src/sim/storyBattle'
import { setupFor, type Run } from '../src/sim/stories'
import { atCheckpoint, fromRoute, march } from './storyPlay'

// Keep the reserve on the other side of the orchard for long enough to
// recover the crown by hand. A normal march picks it up almost immediately.
export function dropCrown(state: State, battle: Battle, r: Run) {
  const { s, b } = atCheckpoint(state, battle, r)
  const carrier = b.cargo[0]!.id!
  const orders: Order[] = [
    { type: 'march', ids: s.war.army.filter((u) => u.id !== carrier).map((u) => u.id), target: at('book') },
    ...dispatch(s, r, b, 0, true),
  ]
  filterCommands(s, b, orders)
  for (let i = 0; i < 300 && b.mode === 'play'; i++) {
    step(s, i ? [] : orders)
    advance(s, r, b)
    if (b.cargo[0] && b.cargo[0].id === undefined) return atCheckpoint(s, b, r)
  }
  throw Error('The scout did not drop the crown')
}

// With the Japanese lead, a late chase catches the thief but leaves a
// new carrier beyond the hold radius. Preserve the actual march and pickup.
export function shortOfBridge(r: Run) {
  const s = start(setupFor(r))
  const b = prepare(s, r)
  resume(r, b)
  while (b.mode === 'play' && s.tick < 1600) {
    if (b.phase === 1 && b.elapsed === 350) return atCheckpoint(s, b, r)
    const chase = !b.phase && (b.elapsed === 360 || b.elapsed === 588)
    const commands = chase || (b.phase === 1 && b.elapsed === 30) ? march(s, r, b) : []
    filterCommands(s, b, commands)
    step(s, commands)
    advance(s, r, b)
  }
  throw Error('Could not reproduce a delayed crossing')
}

// Send only the guard ahead to the quay, leaving the crown on the bridge.
export function guardAtQuay(state: State, battle: Battle, r: Run) {
  const { s, b } = atCheckpoint(state, battle, r)
  const carrier = b.cargo[0]!.id!
  const commands = march(s, r, b).filter((o) => o.type === 'march' && !o.ids.includes(carrier))
  filterCommands(s, b, commands)
  for (let i = 0; i < 500 && b.mode === 'play'; i++) {
    step(s, i ? [] : commands)
    advance(s, r, b)
    if (b.flags[0]) return atCheckpoint(s, b, r)
  }
  throw Error('The guard did not reach the quay')
}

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

// The riders can shut the gate without a crew. Bring only part of the
// company to the boat using normal orders, then return to the same tick.
export function lockParty(r: Run, count: number, when: number) {
  const s = start(setupFor(r))
  const b = prepare(s, r)
  resume(r, b)
  while (b.mode === 'play' && s.tick < when) {
    const orders: Order[] = b.elapsed === 30 && !b.phase ? march(s, r, b) : []
    if (b.phase === 1 && count && b.elapsed === 30) {
      const ids = s.war.army
        .filter((u) => u.hp && u.kind === 'archer')
        .slice(0, count)
        .map((u) => u.id)
      orders.push({ type: 'march', ids, target: at('lock') })
    }
    filterCommands(s, b, orders)
    step(s, orders)
    advance(s, r, b)
  }
  if (s.tick !== when || b.mode !== 'play') throw Error('Could not reach the lock with ' + count)
  return atCheckpoint(s, b, r)
}

// A player can send the guards ahead without the keeper, or split the
// delivery. Follow real orders to the objective and the two unsealed cages.
export function aviaryGuard(
  state: State,
  battle: Battle,
  r: Run,
  leave: 'keeper' | 'bird' | 'north' | 'east',
) {
  const { s, b } = atCheckpoint(state, battle, r)
  const loft = leave === 'north' ? district.lofts[0] : leave === 'east' ? district.lofts[1] : undefined
  const charge = b.cargo.find((c) => c.source === (loft ? 'keeper' : leave))
  if (!charge?.id) throw Error('Missing escort for ' + leave)
  const id = charge.id
  const orders = march(s, r, b).filter((o) => o.type === 'march' && !o.ids.includes(id))
  orders.push(loft ? { type: 'march', ids: [id], target: loft } : { type: 'halt', ids: [id] })
  filterCommands(s, b, orders)
  for (let i = 0; i < 600 && b.mode === 'play'; i++) {
    step(s, i ? [] : orders)
    advance(s, r, b)
    if (b.phase !== battle.phase || charge.id !== id) break
    const guard = s.war.army.find((v) => v.id === id)
    if (!b.flags[0] || guard?.path.length) continue
    if (loft && Math.hypot(charge.at.x - loft.x, charge.at.z - loft.z) > 1.9) continue
    if (b.held) throw Error('Station accepted before ' + leave)
    return atCheckpoint(s, b, r)
  }
  throw Error('No split party at ' + leave + ' in phase ' + battle.phase)
}
