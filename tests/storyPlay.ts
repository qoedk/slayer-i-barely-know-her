import { start, step, type State, type Order } from '../src/sim/harbour'
import { resolve, setupFor, type Run } from '../src/sim/stories'
import {
  advance,
  filterCommands,
  order,
  plan,
  dispatch,
  prepare,
  resume,
  type Battle,
} from '../src/sim/storyBattle'
import { type Choice } from '../src/data/stories'
import { decode, snapshot } from '../src/match'
import { readRecord } from '../src/sim/storyRecords'

export const fixed: Run = { story: 'byoc', hero: 2, friend: 1, rival: 0, owner: 'Both', seed: 9, orders: '' }
export const reference = ['BAAAABB', 'AAAAABB', 'AABAABB', 'AAAAAAABBBB', 'AAAAAAAABBB', 'AAABAAAABBB']
export function fromRoute(route: string, n = route.length): Run {
  return { ...fixed, story: route.length === 7 ? 'byoc' : 'takeover', orders: route.slice(0, n) }
}
export function march(s: State, r: Run, b: Battle): Order[] {
  const stage = plan(r, b.pending, b).stages[b.phase]!
  return stage.targets.flatMap((_, i) => dispatch(s, r, b, i))
}
export function atCheckpoint(s: State, b: Battle, r: Run) {
  const world = snapshot(s, '')
  const run = b.mode === 'won' ? { ...r, orders: r.orders + b.pending } : r
  const book = readRecord(
    JSON.stringify({ version: 1, revision: 'test', run, history: [], battle: b, world }),
    r.story,
  )
  return { s: decode(book.world!).state, b: book.battle! }
}
export function play(
  r: Run,
  choice: Choice,
  restore = false,
  wait = 0,
  inspect?: (s: State, b: Battle) => void,
) {
  let s = start(setupFor(r)),
    b = prepare(s, r)
  const split: number[] = []
  let last = -1,
    bookmarks = 0
  function mark() {
    bookmarks++
    const point = atCheckpoint(s, b, r)
    if (restore) {
      s = point.s
      b = point.b
    }
  }
  mark()
  resume(r, b)
  const id = resolve(r).id
  while (s.tick < 11000 && b.mode !== 'won' && b.mode !== 'lost') {
    if (b.mode === 'pledge') {
      mark()
      resume(r, b)
    }
    if (b.mode === 'reveal') {
      mark()
      b.mode = 'order'
    }
    if (b.mode === 'order') {
      mark()
      if (!order(r, b, id, choice)) throw Error('Rejected ' + id)
      mark()
      continue
    }
    if (last !== b.phase) {
      mark()
      last = b.phase
      split.push(s.tick)
    }
    const commands = b.elapsed === wait ? march(s, r, b) : []
    filterCommands(s, b, commands)
    step(s, commands)
    advance(s, r, b)
    inspect?.(s, b)
    if (b.mode === 'play' && b.elapsed === 70) mark()
  }
  if (b.mode === 'won') mark()
  return { s, b, split, bookmarks }
}
