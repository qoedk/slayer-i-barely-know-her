import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { fixed, fromRoute, play, march } from './storyPlay'
import { checkpoint, writeSlot, decode, snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import { resolve, setupFor, decisionIds, type Run } from '../src/sim/stories'
import { archive, readRecord, validCheckpoint } from '../src/sim/storyRecords'
import { prepare, advance, order, resume, filterCommands } from '../src/sim/storyBattle'
import {
  active,
  book,
  closeChapter,
  enterStory,
  launchStory,
  openStory,
  problem,
  recover,
  saveStory,
  storyTick,
} from '../src/storySave'

const byoc = 'ravenfjord.campaign.1.byoc'
const slots = new Map<string, string>()
const replace = vi.fn()
let blocked = false
beforeEach(() => {
  slots.clear()
  enterStory('byoc', decode)
  replace.mockReset()
  blocked = false
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => slots.get(key) ?? null,
    setItem: (key: string, value: string) => {
      if (blocked) throw new DOMException('storage', 'QuotaExceededError')
      slots.set(key, value)
    },
    removeItem: (key: string) => slots.delete(key),
  })
  vi.stubGlobal('location', { replace })
})
afterEach(() => vi.unstubAllGlobals())

function begin(r: Run) {
  expect(launchStory(r)).toBe(true)
  const game = enterStory(r.story, decode)!
  const s = start(game.setup)
  openStory(s)
  expect(saveStory(s, snapshot)).toBe(true)
  return { s, b: active!.battle!, r: active!.run }
}
test('isolated campaign, progress, stale tab and failed writes', () => {
  const others = Array.from({ length: 5 }, (_, i) => 'ravenfjord.saga.2.' + i)
  others.push(
    'ravenfjord.wallet',
    'ravenfjord.profile',
    'ravenfjord.saga.2.battle',
    'ravenfjord.haus',
    'ravenfjord.campaign.1.takeover',
  )
  for (const slot of others) slots.set(slot, 'untouched')
  const { s, b, r } = begin(fixed)
  resume(r, b)
  expect(saveStory(s, snapshot)).toBe(true)
  expect(book(r.story)?.battle?.mode).toBe('play')
  const raw = slots.get(byoc)!
  blocked = true
  expect(saveStory(s, snapshot)).toBe(false)
  expect(problem.value).toBe('quota')
  expect(slots.get(byoc)).toBe(raw)
  blocked = false
  const stale = JSON.stringify({ ...book('byoc'), revision: 'another' })
  slots.set(byoc, stale)
  expect(saveStory(s, snapshot)).toBe(false)
  expect(problem.value).toBe('conflict')
  expect(launchStory(r)).toBe(false)
  expect(slots.get(byoc)).toBe(stale)
  for (const slot of others) expect(slots.get(slot)).toBe('untouched')
})
test('new format is left intact and a broken world restores the last chapter', () => {
  const r = fromRoute('AAAAABB', 5)
  begin(r)
  const future = JSON.stringify({ ...book('byoc'), version: 99 })
  slots.set(byoc, future)
  expect(book('byoc')).toBeNull()
  expect(launchStory(fixed)).toBe(false)
  expect(recover('byoc')).toBe(false)
  expect(slots.get(byoc)).toBe(future)
  slots.set(byoc, '{')
  expect(book('byoc')).toBeNull()
  expect(recover('byoc')).toBe(true)
  expect(book('byoc')?.run.orders).toBe(r.orders)
  expect(book('byoc')?.world).toBeUndefined()
})
test('last story order is pending at the retry point and the exact tab resume keeps the later tick', () => {
  const { s, r, b } = begin(fromRoute('BAAAABB'))
  resume(r, b)
  expect(order(r, b, 'Crown', 'B')).toBe(true)
  expect(saveStory(s, snapshot)).toBe(true)
  for (let i = 0; i < 42; i++) {
    step(s, i === 0 ? march(s, r, b) : [])
    storyTick(s, snapshot)
  }
  expect(saveStory(s, snapshot)).toBe(true)
  const x = book('byoc')!
  expect(decode(x.world!).state.tick).toBe(42)
  expect(decode(x.retry!.world).state.tick).toBe(0)
  expect(x.battle?.pending).toBe('B')
  s.war.army = []
  step(s)
  storyTick(s, snapshot)
  expect(b.mode).toBe('lost')
  const retry = book('byoc')!
  expect(retry.battle?.pending).toBe('B')
  expect(retry.run.orders).toBe(r.orders)
  expect(retry.history).toEqual([])
  expect(decode(retry.world!).state.tick).toBe(0)
})
test('on a finished frame the old prefix is staged once, even after reloading twice or replaying', () => {
  const { s, r, b } = begin(fromRoute('AAAAABB'))
  resume(r, b)
  expect(order(r, b, 'Courts', 'A')).toBe(true)
  expect(saveStory(s, snapshot)).toBe(true)
  let last = -1
  while (s.tick < 3000 && b.mode === 'play') {
    const commands = b.phase === last ? [] : march(s, r, b)
    last = b.phase
    step(s, commands)
    storyTick(s, snapshot)
  }
  expect(b.mode).toBe('won')
  b.frame = 3
  for (let i = 0; i < 2; i++) {
    const saved = book('byoc')!
    expect(saved.history).toHaveLength(1)
    expect(saved.run.orders).toBe('AAAAABBA')
    expect(saved.ledger?.at(-1)).toBe('byoc.08.Courts.A')
    expect(saveStory(s, snapshot)).toBe(true)
    enterStory('byoc', decode)
    expect(active!.run.orders).toBe('AAAAABB')
    expect(active!.battle!.frame).toBe(3)
  }
  expect(closeChapter()).toBe(true)
  expect(closeChapter()).toBe(false)
  checkpoint(s)
  expect(writeSlot(s, 1, 'ineligible')).toBe(false)
  expect(Array.from(slots.keys()).filter((k) => k.includes('.saga.'))).toEqual([])
  const won = book('byoc')!
  expect(resolve(won.run).done).toBe(true)
  expect(won.world).toBeUndefined()
  expect(launchStory({ ...won.run, orders: 'AAA' })).toBe(true)
  expect(book('byoc')?.run.orders).toBe('AAA')
  expect(book('byoc')?.history).toHaveLength(1)
  expect(book('byoc')?.battle).toBeUndefined()
  expect(book('byoc')?.run.token).not.toBe(r.token)
})
test('reject forged prefix, orders, bad frame, passenger arithmetic and wrong theatre', () => {
  const r = fixed,
    s = start(setupFor(r)),
    b = prepare(s, r)
  const w = snapshot(s, '')
  expect(validCheckpoint(r, b, w)).toBe(true)
  expect(validCheckpoint(r, { ...b, pending: 'A' }, w)).toBe(false)
  expect(validCheckpoint(r, { ...b, mode: 'order' }, w)).toBe(false)
  expect(validCheckpoint(r, { ...b, phase: 300 }, w)).toBe(false)
  expect(validCheckpoint(r, { ...b, roll: [0, 0] }, w)).toBe(false)
  expect(validCheckpoint(r, { ...b, frame: -1 }, w)).toBe(false)
  expect(validCheckpoint(r, b, w.replace('"island"', '"rosewater"'))).toBe(false)
  expect(validCheckpoint({ ...r, orders: 'A' }, b, w)).toBe(false)
  expect(() =>
    readRecord(
      JSON.stringify({ version: 1, revision: 'x', run: r, history: [], ledger: ['byoc.01.byoc1.A'] }),
      'byoc',
    ),
  ).toThrow()
})
test('archive distinguishes both hosts, each owner, an altered friend and tactics', () => {
  let history: Run[] = []
  for (const start of ['AAA', 'AAB'])
    for (const owner of ['Both', 'Yrsa', 'Autumn'] as const)
      for (const end of ['AAAABBBB', 'AAAAABBB', 'BAAAABBB'])
        for (const tactic of 'AB') {
          const run = { ...fromRoute(start + end), orders: start + end + tactic, owner }
          history = archive(archive(history, run), run)
          expect(decisionIds(run)).toHaveLength(12)
        }
  expect(history).toHaveLength(36)
  for (const friend of [1, 17]) history = archive(history, { ...fixed, friend, orders: 'AAAAABBA' })
  expect(history).toHaveLength(38)
})
test('mixed command groups cannot order soldiers awaiting handover', () => {
  const r = fromRoute('AAAAAAABBBB', 2)
  const s = start(setupFor(r)),
    b = prepare(s, r)
  resume(r, b)
  const cmds = march(s, r, b)
  const all = { type: 'march' as const, ids: s.war.army.map((u) => u.id), target: s.position }
  filterCommands(s, b, [all])
  expect(all.ids).toHaveLength(8)
  expect(all.ids).toEqual(cmds.flatMap((cmd) => (cmd.type === 'march' ? cmd.ids : [])))
  const other = { ...r, token: 'stale_session' }
  advance(s, other, b)
  expect(b.elapsed).toBe(0)
})
test('saving and reloading during a crossing is deterministic', () => {
  for (const r of [fromRoute('AAAAAAABBBB', 2), fromRoute('AAAABBB', 4), fromRoute('AABAABB')]) {
    const live = play(r, 'A')
    const saved = play(r, 'A', true)
    expect(live.split).toEqual(saved.split)
    expect(live.s.tick).toBe(saved.s.tick)
    expect(live.b).toEqual(saved.b)
    expect(JSON.parse(snapshot(live.s, '')).state).toEqual(JSON.parse(snapshot(saved.s, '')).state)
  }
})
test('a damaged nested world, wrong role, invalid motion and impossible orders never reach the renderer', () => {
  const { s, b, r } = begin(fixed)
  const raw = snapshot(s, '')
  expect(validCheckpoint(r, b, '{')).toBe(false)
  expect(validCheckpoint(r, b, 'null')).toBe(false)
  const x = active!
  for (const patch of [
    { source: 'missing-address' },
    { activeCourt: 0 },
    { control: { bridge: 65535 } },
    { works: { missing: 0 } },
    { works: { wharf: -5 } },
    { assists: ['forgotten'] },
    { flags: [true] },
    { sent: 1.5 },
    { deadline: -1 },
    { wave: true },
    { cargo: [{ at: s.position, id: s.war.army[0]!.id, source: 'orchard', serial: 0 }] },
    { parade: [{ ...b.parade[0], role: 'pretender' }] },
    { parade: [{ ...b.parade[0], waiting: 'no' }] },
    { parade: [{ ...b.parade[0], path: [null] }] },
  ]) {
    expect(() => readRecord(JSON.stringify({ ...x, battle: { ...b, ...patch } }), 'byoc')).toThrow()
  }
  for (const [attribute, value] of [
    ['speed', 50],
    ['port', 19],
    ['temper', 0],
    ['personality', 5],
    ['battle', 'strategic'],
  ] as const) {
    const changed = structuredClone(s)
    Object.assign(changed.realm.setup, { [attribute]: value })
    expect(validCheckpoint(r, b, snapshot(changed, '')), attribute).toBe(false)
  }
  const boat = s.realm.ships[0]!
  boat.crew.push(3)
  expect(validCheckpoint(r, b, snapshot(s, ''))).toBe(false)
  boat.crew.pop()
  s.war.army.push({ ...s.war.army[0]! })
  expect(validCheckpoint(r, b, snapshot(s, ''))).toBe(false)
  expect(validCheckpoint(r, b, raw)).toBe(true)
})
test('joint command and cargo are validated against the actual stage', () => {
  const r = fromRoute('AAAAAAABBBB', 2)
  let crossing = false,
    arrived = false
  play(r, 'B', true, 40, (s, b) => {
    if (b.phase === 1 && !crossing) {
      crossing = true
      const w = snapshot(s, '')
      expect(validCheckpoint(r, b, w)).toBe(true)
      expect(validCheckpoint(r, { ...b, cargo: b.cargo.slice(1) }, w)).toBe(false)
      expect(validCheckpoint(r, { ...b, activeCourt: 10 }, w)).toBe(false)
    }
    if (b.mode === 'order') {
      arrived = true
      const w = snapshot(s, '')
      expect(validCheckpoint(r, b, w)).toBe(true)
      expect(validCheckpoint(r, { ...b, shift: false, activeCourt: 0 }, w)).toBe(false)
      const other = structuredClone(b)
      other.cargo[1]!.id = other.cargo[0]!.id
      expect(validCheckpoint(r, other, w)).toBe(false)
    }
  })
  expect(crossing && arrived).toBe(true)
})
test('a full archive retains the only performance of a rare ending', () => {
  const original = { ...fixed, orders: 'AABAABBB' }
  let history = [original]
  for (let hero = 0; hero < 18; hero++)
    for (let friend = 0; friend < 18; friend++) {
      if (hero !== friend)
        history = archive(history, { ...fixed, hero, friend, rival: 19, orders: 'BAAAABBA' })
    }
  expect(history).toHaveLength(256)
  expect(history).toContainEqual(original)
  expect(history.at(-1)?.hero).toBe(17)
})
test('the third honour waits for delivery, a spoiled lunch retries with both trays and a fresh clock', () => {
  const { s, b, r } = begin(fromRoute('AAAAAAABBBB', 2))
  resume(r, b)
  expect(saveStory(s, snapshot)).toBe(true)
  while (b.mode === 'play' && s.tick < 1600) {
    step(s, b.elapsed ? [] : march(s, r, b))
    storyTick(s, snapshot)
  }
  expect(b.mode).toBe('order')
  expect(order(r, b, 'takeover3', 'B')).toBe(true)
  expect(saveStory(s, snapshot)).toBe(true)
  const fresh = s.tick
  const stop = b.deadline!
  for (let i = fresh; i <= stop; i++) {
    step(s)
    storyTick(s, snapshot)
  }
  expect(b.lost).toBe('food')
  const before = book('takeover')!
  expect(before.run.orders).toBe('AA')
  expect(before.battle?.pending).toBe('B')
  const game = enterStory('takeover', decode)!,
    restored = game.state!,
    next = active!.battle!
  expect(restored.tick).toBe(fresh)
  expect(next.cargo).toHaveLength(2)
  expect(next.deadline).toBe(stop)
  while (next.mode === 'play' && restored.tick < stop) {
    step(restored, next.elapsed ? [] : march(restored, r, next))
    storyTick(restored, snapshot)
  }
  expect(next.mode).toBe('won')
  expect(book('takeover')?.run.orders).toBe('AAB')
  expect(resolve(book('takeover')!.run).hostess).toBe('Sari')
})
