import { signal } from '@preact/signals'
import { type Story, field } from './data/stories'
import { resolve, valid, type Run } from './sim/stories'
import { advance, prepare, plan, type Battle } from './sim/storyBattle'
import type { State } from './sim/harbour'
import type { Faction } from './data/dynasty'
import { standard } from './sim/realm'
type RecordBook = { version: 1; revision: string; run: Run; history: Run[]; battle?: Battle; world?: string }
const key = (story: Story) => 'ravenfjord.campaign.1.' + story
export const warning = signal(false),
  changes = signal(0)
export let active: RecordBook | undefined
export function book(story: Story) {
  try {
    const raw = localStorage.getItem(key(story))
    if (raw === null) return
    const x = JSON.parse(raw) as RecordBook
    if (
      x.version !== 1 ||
      typeof x.revision !== 'string' ||
      !valid(x.run) ||
      x.run.story !== story ||
      !Array.isArray(x.history) ||
      !x.history.every((h) => valid(h) && h.story === story && resolve(h).done) ||
      !!x.world !== !!x.battle
    )
      throw Error()
    if (x.battle) {
      const b = x.battle,
        p = plan(x.run, b.pending)
      if (
        resolve(x.run).done ||
        !['brief', 'play', 'order', 'reveal'].includes(b.mode) ||
        !Number.isInteger(b.phase) ||
        b.phase < 0 ||
        b.phase > p.stages.length ||
        (b.mode === 'play' && !p.stages[b.phase]) ||
        (b.pending && (!['A', 'B'].includes(b.pending) || b.phase < p.decision)) ||
        b.posts.length !== 5 ||
        !b.posts.every((q) => Number.isFinite(q.x) && Number.isFinite(q.z)) ||
        !Array.isArray(b.cargo) ||
        !Array.isArray(b.flags) ||
        !Number.isInteger(b.elapsed) ||
        !Number.isInteger(b.held)
      )
        throw Error()
    }
    return x
  } catch {
    warning.value = true
    return null
  }
}
function store(x: RecordBook) {
  try {
    const current = book(x.run.story)
    if (current === null || (current?.revision ?? '') !== x.revision) throw Error()
    const revision = crypto.randomUUID()
    localStorage.setItem(key(x.run.story), JSON.stringify({ ...x, revision }))
    x.revision = revision
    warning.value = false
    return true
  } catch {
    warning.value = true
    return false
  }
}
export const address = (story: Story) => '?story=' + story
export function launchStory(run: Run) {
  const old = book(run.story)
  if (old === null || !valid(run) || resolve(run).done) return
  if (store({ version: 1, revision: old?.revision ?? '', run, history: old?.history ?? [] })) {
    active = undefined
    location.replace(address(run.story))
  }
}
export function enterStory(story: Story, decode: (raw: string) => { state: State }) {
  const x = book(story)
  if (!x || resolve(x.run).done) return
  const { player, enemy } = resolve(x.run)
  const setup = {
    ...standard,
    seed: x.run.seed,
    terrain: story === 'takeover' ? 7 : 0,
    temper: 1,
    faction: player as Faction,
    rival: enemy as Faction,
  }
  try {
    const state = x.world ? decode(x.world).state : undefined
    if (
      state &&
      (state.realm.setup.seed !== setup.seed ||
        state.realm.setup.faction !== player ||
        state.realm.setup.rival !== enemy)
    )
      throw Error()
    active = x
    return { setup, state }
  } catch {
    warning.value = true
    return
  }
}
export function openStory(s: State) {
  if (active) active.battle ??= prepare(s, active.run)
}
export function preserve(s: State, snapshot: (s: State, name: string) => string) {
  const x = active,
    b = x?.battle
  if (!x || !b || b.mode === 'lost') return
  if (b.mode === 'won') {
    const run = { ...x.run, orders: x.run.orders + b.pending }
    const history = resolve(run).done
      ? [
          ...x.history.filter(
            (h) => resolve(h).ending !== resolve(run).ending || h.orders.at(-1) !== b.pending,
          ),
          run,
        ]
      : x.history
    if (store({ version: 1, revision: x.revision, run, history })) finished = true
    return
  }
  x.world = snapshot(s, '')
  store(x)
}
let finished = false
export function saveStory(s: State, snapshot: (s: State, name: string) => string) {
  if (!finished) preserve(s, snapshot)
}
export function storyTick(s: State, snapshot: (s: State, name: string) => string) {
  const x = active,
    b = x?.battle
  if (!x || !b) return false
  const phase = b.phase
  advance(s, x.run, b)
  if (b.phase !== phase || b.mode !== 'play' || s.tick % field.autosave === 0) saveStory(s, snapshot)
  if (b.phase !== phase || b.mode !== 'play' || s.tick % 2 === 0) changes.value++
  return b.mode !== 'play'
}
