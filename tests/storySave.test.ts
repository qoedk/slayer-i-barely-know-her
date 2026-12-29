import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { factionSlug } from '../src/data/dynasty'
import { district } from '../src/data/storyMaps'
import { fixed, fromRoute, play, march } from './storyPlay'
import { checkpoint, entry, newMatch, retryLegacy, writeSlot, decode, snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import { resolve, setupFor, decisionIds, type Run } from '../src/sim/stories'
import { archive, readRecord, validCheckpoint } from '../src/sim/storyRecords'
import { prepare, advance, order, resume, filterCommands } from '../src/sim/storyBattle'
import {
  active,
  book,
  closeChapter,
  enterStory,
  fieldCourt,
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
  for (const r of [
    fromRoute('AAAAAAABBBB', 2),
    fromRoute('AAAAAAABBBB', 4),
    fromRoute('AAAABBB', 4),
    fromRoute('AABAABB'),
  ]) {
    const live = play(r, 'A')
    const saved = play(r, 'A', true)
    expect(live.split).toEqual(saved.split)
    expect(live.s.tick).toBe(saved.s.tick)
    expect(live.b).toEqual(saved.b)
    expect(JSON.parse(snapshot(live.s, '')).state).toEqual(JSON.parse(snapshot(saved.s, '')).state)
  }
})
test('a saved tow resumes on the cable, a failed tow returns to the broadside with the rescue committed', () => {
  const { s, b, r } = begin(fromRoute('AAAAAAABBBB', 4))
  resume(r, b)
  for (let i = 0; i < 1700 && b.mode === 'play'; i++) {
    step(s, b.elapsed === 40 ? march(s, r, b) : [])
    storyTick(s, snapshot)
  }
  expect(order(r, b, 'takeover5', 'A')).toBe(true)
  expect(saveStory(s, snapshot)).toBe(true)
  const fresh = s.tick
  for (let i = 0; i < 1400 && b.mode === 'play' && (b.phase < 3 || b.elapsed < 96); i++) {
    step(s, b.elapsed === 40 ? march(s, r, b) : [])
    storyTick(s, snapshot)
  }
  expect(b.phase).toBe(3)
  expect(b.pools!.wake!.length).toBeGreaterThan(2)
  expect(saveStory(s, snapshot)).toBe(true)
  const mid = enterStory('takeover', decode)!.state!
  const resumed = active!.battle!
  expect(mid.tick).toBe(s.tick)
  expect(resumed.pools).toEqual(b.pools)
  expect(active!.retry!.battle.phase).toBe(2)
  expect(decode(active!.retry!.world).state.tick).toBe(fresh)
  // Cancel the tow, leaving both parties free to fight on the bank.
  for (let i = 0; i < 1050 && resumed.mode === 'play'; i++) {
    step(mid, i ? [] : [{ type: 'realm', action: 'sail', index: resumed.flagship!, p: { x: 49, z: -40 } }])
    storyTick(mid, snapshot)
  }
  expect(resumed.lost).toBe('judges')
  const retry = enterStory('takeover', decode)!.state!
  const again = active!.battle!
  expect(retry.tick).toBe(fresh)
  expect([again.phase, again.pending, again.mode, again.pools!.wake]).toEqual([2, 'A', 'play', undefined])
  expect(book('takeover')!.run.orders).toBe('AAAA')
  expect(order(r, again, 'takeover5', 'B')).toBe(false)
  expect(saveStory(retry, snapshot)).toBe(true)
  for (let i = 0; i < 1400 && again.mode === 'play'; i++) {
    step(retry, again.elapsed === 40 ? march(retry, r, again) : [])
    storyTick(retry, snapshot)
  }
  expect(again.mode).toBe('won')
  expect(book('takeover')!.run.orders).toBe('AAAAA')
})
test('the mine road reloads on Autumn, keeps Yrsa’s landing and awards the deeds once', () => {
  const { s, b, r } = begin(fromRoute('AAAAAAABBBB', 5))
  const autumn = factionSlug('woodland')!,
    yrsa = factionSlug('vikings')!
  resume(r, b)
  expect(fieldCourt.value).toBe(yrsa)
  while (b.phase < 2 && b.mode === 'play' && s.tick < 1700) {
    step(s, b.elapsed ? [] : march(s, r, b))
    storyTick(s, snapshot)
  }
  expect(b.phase).toBe(2)
  expect(fieldCourt.value).toBe(autumn)
  expect(b.control?.wharf).toBe(yrsa)
  expect(active!.retry!.battle.phase).toBe(2)
  const accident = enterStory('takeover', decode)!.state!
  openStory(accident)
  expect(active!.battle!.convoy).toEqual(b.convoy)
  expect(booksAtPort()).toEqual([autumn, b.crewIds, yrsa, s.tick])
  function booksAtPort() {
    const saved = book('takeover')!
    return [
      saved.battle?.activeCourt,
      saved.battle?.landed,
      saved.battle?.control?.wharf,
      decode(saved.world!).state.tick,
    ]
  }
  accident.war.homeHP = 0
  step(accident)
  storyTick(accident, snapshot)
  expect(active!.battle!.lost).toBe('fallen')
  expect(booksAtPort()).toEqual([autumn, b.crewIds, yrsa, s.tick])
  const restored = enterStory('takeover', decode)!.state!
  openStory(restored)
  const next = active!.battle!
  expect([fieldCourt.value, restored.stock.ore]).toEqual([autumn, s.stock.ore])
  while (next.mode === 'play' && restored.tick < 2800) {
    step(restored, next.elapsed === 30 ? march(restored, r, next) : [])
    storyTick(restored, snapshot)
  }
  expect(next.mode).toBe('order')
  expect(next.control).toMatchObject({ wharf: yrsa, mine: autumn })
  expect(order(r, next, 'takeover6', 'B')).toBe(true)
  expect(saveStory(restored, snapshot)).toBe(true)
  expect(saveStory(restored, snapshot)).toBe(true)
  const saved = book('takeover')!
  expect(saved.run.orders).toBe('AAAAAB')
  expect(saved.battle!.works).toEqual(next.works)
  const wrong = { ...next.works, mine: next.works!.wharf }
  expect(validCheckpoint(r, { ...next, works: wrong }, saved.world!, saved.run)).toBe(false)
  expect(validCheckpoint(r, { ...next, works: undefined }, saved.world!, saved.run)).toBe(false)
  expect(launchStory(r)).toBe(true)
  const restart = enterStory('takeover', decode)!
  expect(restart.state).toBeUndefined()
  openStory(start(restart.setup))
  expect(active!.run.orders).toBe('AAAAA')
  expect(active!.battle!.convoy!.seized).toBe(false)
  expect(fieldCourt.value).toBe(yrsa)
})
test('the blockade rejects damaged fleets, duplicate passengers, bogus shot targets and a detached tow', () => {
  const r = fromRoute('BBBBAAAABBB', 4)
  let crossing = false,
    afloat = false
  play(r, 'A', true, 60, (s, b) => {
    const sea = b.pools!
    if (b.phase === 1 && b.elapsed === 3) {
      crossing = true
      expect(s.war.town.ships.length).toBeGreaterThan(0)
      const enemy = structuredClone(s)
      enemy.war.town.ships[0]!.kind = 599
      expect(validCheckpoint(r, b, snapshot(enemy, ''))).toBe(false)
      const copied = structuredClone(s)
      copied.war.town.ships[0]!.army.push(copied.realm.ships[0]!.army[0]!)
      expect(validCheckpoint(r, b, snapshot(copied, ''))).toBe(false)
      const missing = structuredClone(s)
      missing.realm.ships = missing.realm.ships.filter((v) => v.id !== b.flagship)
      expect(validCheckpoint(r, b, snapshot(missing, ''))).toBe(false)
    }
    if (b.phase === 3 && b.elapsed === 105) {
      afloat = true
      const raw = snapshot(s, '')
      expect(validCheckpoint(r, b, raw)).toBe(true)
      expect(sea.last).toBeDefined()
      for (const patch of [
        { wake: [] },
        { wake: [s.position, ...sea.wake!] },
        { wake: sea.wake!.slice(0, -1) },
        { damage: -1 },
        { riders: sea.riders.map(() => sea.riders[0]) },
        { guard: b.crewIds },
        { last: { ...sea.last, tick: s.tick + 1 } },
        { last: { ...sea.last, hit: 'fake' } },
        { rescued: 'yes' },
      ])
        expect(validCheckpoint(r, Object.assign({}, b, { pools: { ...sea, ...patch } }), raw)).toBe(false)
    }
  })
  expect([crossing, afloat]).toEqual([true, true])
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

test('the exact crossing resumes in flight but losing the head retries from the bridge with the first honour', () => {
  const { s, b, r } = begin(fromRoute('BAAAAAABBBB', 1))
  resume(r, b)
  expect(saveStory(s, snapshot)).toBe(true)
  while (b.mode === 'play' && !b.phase && s.tick < 1200) {
    step(s, b.elapsed ? [] : march(s, r, b))
    storyTick(s, snapshot)
  }
  expect(b.phase).toBe(1)
  for (let n = 0; n < 36; n++) {
    step(s, n ? [] : march(s, r, b))
    storyTick(s, snapshot)
  }
  expect(saveStory(s, snapshot)).toBe(true)
  const current = book('takeover')!
  expect(current.battle!.train).toEqual(b.train)
  expect(current.battle!.phase).toBe(1)
  expect(current.retry!.battle.phase).toBe(0)
  s.war.army = s.war.army.filter((u) => u.id !== b.lead)
  step(s)
  storyTick(s, snapshot)
  expect(b.lost).toBe('column')
  const game = enterStory('takeover', decode)!
  expect(game.state!.tick).toBe(0)
  expect(active!.run.orders).toBe('B')
  expect(active!.battle!.entry).toBe('band')
  expect(active!.battle!.pending).toBeUndefined()
  expect(active!.battle!.phase).toBe(0)
})

for (const orders of ['AAA', 'AAB']) {
  test(orders + ' · the hopefuls level the hall, then retry from the unspent founding grant', () => {
    const { s, b, r } = begin({ ...fromRoute('AAAAAAABBBB', 0), orders })
    resume(r, b)
    expect(saveStory(s, snapshot)).toBe(true)
    let laid = 0
    while (b.mode === 'play' && s.tick < 2300) {
      const orders = b.elapsed === 30 ? march(s, r, b) : []
      if (b.foundation!.raid.length) {
        laid ||= s.tick
        if ((s.tick - laid) % 60 === 0)
          orders.push({ type: 'march', ids: s.war.army.map((u) => u.id), target: district.assembly })
      }
      step(s, orders)
      storyTick(s, snapshot)
    }
    expect(laid).toBeGreaterThan(0)
    expect(b.lost).toBe('foundation')
    expect(s.sites.some((v) => v.kind === 'hall')).toBe(false)
    expect(book('takeover')?.run.orders).toBe(r.orders)
    const retry = enterStory('takeover', decode)!.state!
    openStory(retry)
    const battle = active!.battle!
    expect(retry.tick).toBeLessThan(laid)
    expect(battle.phase).toBe(1)
    expect(battle.elapsed).toBe(0)
    expect(battle.foundation!.delivered).toBeUndefined()
    expect(battle.works).toBeUndefined()
    while (battle.mode === 'play' && retry.tick < 2500) {
      step(retry, battle.elapsed === 30 ? march(retry, r, battle) : [])
      storyTick(retry, snapshot)
    }
    expect(battle.mode).toBe('order')
    expect(order(r, battle, 'takeover4', 'B')).toBe(true)
    expect(saveStory(retry, snapshot)).toBe(true)
    while (battle.mode === 'play' && retry.tick < 3500) {
      step(retry)
      storyTick(retry, snapshot)
    }
    expect(battle.lost).toBe('roof')
    expect(book('takeover')?.battle?.pending).toBe('B')
    expect(book('takeover')?.battle?.phase).toBe(2)
    const last = enterStory('takeover', decode)!.state!
    openStory(last)
    expect(last.sites.some((v) => v.kind === 'hall')).toBe(true)
    const rebuild = active!.battle!
    while (rebuild.mode === 'play' && last.tick < 3500) {
      step(last, rebuild.elapsed === 30 ? march(last, r, rebuild) : [])
      storyTick(last, snapshot)
    }
    expect(rebuild.mode).toBe('won')
    expect(book('takeover')?.run.orders).toBe(orders + 'B')
  })
}

test('graphics fallback resumes a campaign checkpoint and never issues a skirmish ticket', () => {
  const { s, b, r } = begin(fromRoute('AAAAABB', 5))
  resume(r, b)
  step(s)
  storyTick(s, snapshot)
  expect(saveStory(s, snapshot)).toBe(true)
  const before = slots.get(byoc)
  const url = new URL('https://game.invalid/?story=byoc')
  vi.stubGlobal('location', { href: url.href, search: url.search, replace })
  expect(entry()).toBe('play')
  expect(retryLegacy('shader failure')).toBe(true)
  expect(replace).toHaveBeenLastCalledWith('?story=byoc&xbox&webgl1')
  const fallback = new URL(replace.mock.lastCall![0], url)
  vi.stubGlobal('location', { href: fallback.href, search: fallback.search, replace })
  expect(entry()).toBe('play')
  const restored = newMatch()
  expect(restored.tick).toBe(s.tick)
  expect(restored.realm.setup.theatre).toBe(s.realm.setup.theatre)
  expect(active?.battle?.scenario).toBe('byoc6')
  expect(slots.get(byoc)).toBe(before)
  expect([...slots.keys()].some(k => k.startsWith('ravenfjord.saga.2.'))).toBe(false)
})

test('a missing or empty battle keeps the sole surviving chapter record until explicit restore', () => {
  const r = fromRoute('AAAAABB', 4)
  begin(r)
  const copy = slots.get(byoc + '.chapters')!
  const revision = JSON.parse(copy).revision
  for (const raw of [undefined, '']) {
    if (raw === undefined) slots.delete(byoc)
    else slots.set(byoc, raw)
    expect(book('byoc')).toBeNull()
    expect(problem.value).toBe('corrupt')
    expect(launchStory(fixed)).toBe(false)
    expect(slots.get(byoc)).toBe(raw)
    expect(slots.get(byoc + '.chapters')).toBe(copy)
    expect(recover('byoc', revision)).toBe(true)
    expect(book('byoc')?.run.orders).toBe(r.orders)
    expect(book('byoc')?.world).toBeUndefined()
  }
})

test('recovery rechecks both versions if a different tab restored or replaced the chapter', () => {
  begin(fromRoute('AAAAABB', 4))
  const good = slots.get(byoc)!
  const index = byoc + '.chapters'
  const first = JSON.parse(slots.get(index)!)
  slots.set(byoc, '{')
  expect(book('byoc')).toBeNull()
  slots.set(byoc, good)
  expect(recover('byoc', first.revision)).toBe(false)
  expect(problem.value).toBe('conflict')
  expect(slots.get(byoc)).toBe(good)
  slots.set(byoc, '{')
  const later = JSON.stringify({ ...first, revision: 'later' })
  slots.set(index, later)
  expect(recover('byoc', first.revision)).toBe(false)
  expect(problem.value).toBe('conflict')
  expect(slots.get(byoc)).toBe('{')
  expect(slots.get(index)).toBe(later)
  slots.set(index, JSON.stringify({ ...first, version: 2 }))
  expect(recover('byoc', 'later')).toBe(false)
  expect(problem.value).toBe('future')
  expect(slots.get(byoc)).toBe('{')
  slots.set(byoc, good)
  expect(launchStory(fixed)).toBe(false)
  expect(slots.get(byoc)).toBe(good)
  expect(JSON.parse(slots.get(index)!).version).toBe(2)
})

test('a failed index write preserves the saved battle and catches up on the next save after reload', () => {
  const r = fromRoute('AAAAABB', 4)
  begin(r)
  const index = byoc + '.chapters'
  const old = slots.get(index)!
  const write = localStorage.setItem
  localStorage.setItem = (key, value) => {
    if (key === index) throw new DOMException('storage', 'QuotaExceededError')
    write(key, value)
  }
  expect(launchStory({ ...r, orders: 'AA' })).toBe(true)
  expect(book('byoc')?.run.orders).toBe('AA')
  expect(slots.get(index)).toBe(old)
  expect(problem.value).toBe('quota')
  localStorage.setItem = write
  const loaded = enterStory('byoc', decode)!
  const s = start(loaded.setup)
  openStory(s)
  expect(saveStory(s, snapshot)).toBe(true)
  expect(problem.value).toBe('')
  const copy = readRecord(slots.get(index)!, 'byoc')
  expect(copy.run).toEqual(book('byoc')?.run)
  expect(copy.world).toBeUndefined()
  const repaired = slots.get(index)
  expect(saveStory(s, snapshot)).toBe(true)
  expect(slots.get(index)).toBe(repaired)
})
