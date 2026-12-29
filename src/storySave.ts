import { signal } from '@preact/signals'
import { lockWindow } from './sim/storyBarge'
import { type Story, field, recordLimits, reception } from './data/stories'
import { resolve, valid, setupFor, decisionIds, type Run } from './sim/stories'
import { advance, prepare, type Battle } from './sim/storyBattle'
import { archive, castIds, onStage, readRecord, type RecordBook } from './sim/storyRecords'
import type { State } from './sim/harbour'

const key = (story: Story) => 'ravenfjord.campaign.1.' + story
const backup = (story: Story) => key(story) + '.chapters'
export const fieldCourt = signal<number | undefined>(undefined)
export const warning = signal(false),
  changes = signal(0)
export const problem = signal<'corrupt' | 'future' | 'conflict' | 'quota' | 'unavailable' | 'invalid' | ''>(
  '',
)
export let active: RecordBook | undefined
const issues = new Map<Story, typeof problem.value>()
export const issue = (id: Story) => issues.get(id)
function report(story: Story, error: typeof problem.value) {
  if (error) issues.set(story, error)
  else issues.delete(story)
  problem.value = Array.from(issues.values()).at(-1) ?? ''
  warning.value = !!problem.value
  return false
}
function reportWrite(story: Story, error: unknown) {
  return report(
    story,
    error instanceof DOMException && error.name === 'QuotaExceededError' ? 'quota' : 'unavailable',
  )
}
function future(raw: string) {
  try {
    return JSON.parse(raw).version > 1
  } catch {
    return false
  }
}
function stored(story: Story, slot: string): RecordBook | 'future' | 'corrupt' | undefined {
  const raw = localStorage.getItem(slot)
  if (raw === null) return
  try {
    return readRecord(raw, story)
  } catch {
    return future(raw) ? 'future' : 'corrupt'
  }
}
export function book(story: Story) {
  try {
    const current = stored(story, key(story))
    if (typeof current === 'object') return current
    if (current === 'future') report(story, 'future')
    else {
      // Do not offer a fresh start over the only surviving chapter record.
      const last = stored(story, backup(story))
      if (!current && !last) return
      report(story, last === 'future' ? 'future' : 'corrupt')
    }
  } catch {
    report(story, 'unavailable')
  }
  return null
}
// A compact chapter index has no world. It is the fallback if the active
// envelope is torn, and never replaces an unknown version automatically.
export function recovery(story: Story) {
  try {
    const last = stored(story, backup(story))
    return typeof last === 'object' ? last : undefined
  } catch {
    return
  }
}
export function recover(story: Story, expected?: string) {
  // A second tab may have restored a good chapter while the prompt was
  // open. Recheck both slots before replacing even an unreadable battle.
  try {
    const last = stored(story, backup(story))
    const current = stored(story, key(story))
    if (current === 'future' || last === 'future') return report(story, 'future')
    if (typeof current === 'object' || !last) return report(story, 'conflict')
    if (last === 'corrupt') return report(story, 'corrupt')
    if (expected !== undefined && last.revision !== expected) return report(story, 'conflict')
    localStorage.setItem(key(story), JSON.stringify({ ...last, revision: crypto.randomUUID() }))
    report(story, '')
    return true
  } catch (error) {
    return reportWrite(story, error)
  }
}
function store(x: RecordBook) {
  const story = x.run.story
  try {
    const current = book(story)
    if (current === null) return false
    if ((current?.revision ?? '') !== x.revision) return report(story, 'conflict')
    const revision = crypto.randomUUID()
    const row = { ...x, revision, ledger: decisionIds(x.run), cast: castIds(x.run) }
    const raw = JSON.stringify(row)
    if (raw.length > recordLimits.characters) return report(story, 'quota')
    // Refuse to replace an intact save with one that cannot be read back.
    try {
      readRecord(raw, story)
    } catch {
      return report(story, 'invalid')
    }
    // A previous write can have saved the battle but run out of space
    // for the chapter copy. Retry it even after closing the original tab.
    const last = stored(story, backup(story))
    if (last === 'future') return report(story, 'future')
    const updateIndex =
      !last || last === 'corrupt' || last.run.orders !== row.run.orders || last.run.token !== row.run.token
    localStorage.setItem(key(story), raw)
    x.revision = revision
    if (updateIndex) {
      const { version, run, history, ledger, cast } = row
      try {
        localStorage.setItem(backup(story), JSON.stringify({ version, revision, run, history, ledger, cast }))
      } catch (error) {
        reportWrite(story, error)
        return true
      }
    }
    report(story, '')
    return true
  } catch (error) {
    return reportWrite(story, error)
  }
}
export const address = (story: Story) => '?story=' + story
export function launchStory(run: Run, expected?: string) {
  if (!valid(run) || resolve(run).done) return false
  const old = book(run.story)
  if (old === null) return false
  const guard = expected ?? (active?.run.story === run.story ? active.revision : undefined)
  if (guard !== undefined && guard !== (old?.revision ?? '')) return report(run.story, 'conflict')
  const next = { ...run, token: crypto.randomUUID() }
  if (!store({ version: 1, revision: old?.revision ?? '', run: next, history: old?.history ?? [] }))
    return false
  active = undefined
  location.replace(address(run.story))
  return true
}
export function enterStory(story: Story, decode: (raw: string) => { state: State }) {
  active = undefined
  const x = book(story)
  if (!x) return
  const run = onStage(x)
  if (resolve(run).done) return
  const setup = setupFor(run)
  try {
    const state = x.world ? decode(x.world).state : undefined
    active = { ...x, run }
    return { setup, state }
  } catch {
    report(story, 'corrupt')
    return
  }
}
export function openStory(s: State) {
  if (active) active.battle ??= prepare(s, active.run)
  fieldCourt.value = active?.battle?.activeCourt
}
// Never mutate the live prefix. Repeating the save of a winning frame writes
// the same completed order and the same award while its film is on screen.
function commit(x: RecordBook) {
  const b = x.battle!
  const result = b.mode === 'won'
  const run = result ? { ...x.run, orders: x.run.orders + b.pending } : x.run
  const history = result ? archive(x.history, run) : x.history
  const envelope = { ...x, run, history, retry: result ? undefined : x.retry }
  if (!store(envelope)) return false
  x.revision = envelope.revision
  x.history = history
  return true
}
function safe(b: Battle, s: State) {
  return (
    b.mode === 'play' &&
    b.elapsed === 0 &&
    (!b.pools || b.phase < 3) &&
    (!b.train || b.phase !== 1) &&
    (!b.siege || b.phase < 2) &&
    // Keep the release and its reinforcements on retry. A manual save
    // on the silver carpet still records the exact formation and count.
    (b.scenario !== 'Judges' || b.phase <= 4) &&
    // The stands can be cut off before the last party leaves the garden.
    // Retry while they are both still safe, just before the cordon.
    (b.scenario !== 'Crowd' || b.phase <= 3) &&
    // Both processions must be recoverable. Keep the order and the
    // three posts, before either column has left its starting point.
    (b.scenario !== 'Street' || b.phase <= 4) &&
    // Rescue both from the same landing. Recovering a dropped book
    // should never be the player's only way out of a burning building.
    !b.postHouse?.found &&
    // The vote belongs to the split. Losing either escort later must not
    // strand the player on the wrong side of the grille or ask twice.
    (!b.breakout || b.phase <= 2) &&
    (b.scenario !== 'byoc4' || lockWindow(s, b) >= recordLimits.reloadMargin) &&
    (b.deadline === undefined ||
      b.deadline - s.tick >= (b.scenario === 'takeover1' ? reception.retry : recordLimits.reloadMargin))
  )
}
export function saveStory(s: State, snapshot: (s: State, name: string) => string) {
  const x = active,
    b = x?.battle
  if (!x || !b) return false
  // A defeat keeps the boundary before the loss playable. A manual save or
  // tab switch still records the exact tick, independently of that boundary.
  if (b.mode === 'lost') {
    if (!x.retry) return false
    const retry = { version: x.version, revision: x.revision, run: x.run, history: x.history, ...x.retry }
    if (!store(retry)) return false
    x.revision = retry.revision
    return true
  }
  x.world = snapshot(s, '')
  if (safe(b, s)) x.retry = { battle: structuredClone(b), world: x.world }
  if (x.retry && x.retry.battle.pending !== b.pending) {
    if (b.scenario === 'Crowd' && x.retry.battle.phase === 3 && b.pending) x.retry.battle.pending = b.pending
    else x.retry = undefined
  }
  return commit(x)
}
export function rememberFrame(frame: number) {
  const x = active,
    b = x?.battle
  if (!x || !b || !x.world || b.mode === 'lost' || b.mode === 'play' || frame === b.frame) return
  b.frame = frame
  commit(x)
}
export function closeChapter() {
  const x = active,
    b = x?.battle
  if (!x || !b || b.mode !== 'won' || !b.pending) return false
  const run = { ...x.run, orders: x.run.orders + b.pending }
  if (!store({ version: 1, revision: x.revision, run, history: archive(x.history, run) })) return false
  active = undefined
  location.replace(resolve(run).done ? '?campaigns' : address(run.story))
  return true
}
export function storyTick(s: State, snapshot: (s: State, name: string) => string) {
  const x = active,
    b = x?.battle
  if (!x || !b) return false
  const phase = b.phase
  advance(s, x.run, b)
  if (fieldCourt.peek() !== b.activeCourt) fieldCourt.value = b.activeCourt
  if (b.phase !== phase || b.mode !== 'play' || s.tick % field.autosave === 0) saveStory(s, snapshot)
  if (b.phase !== phase || b.mode !== 'play' || s.tick % 2 === 0) changes.value++
  return b.mode !== 'play'
}
