import { test, expect } from 'vitest'
import { district, locationOf as at } from '../src/data/storyMaps'
import { banks, field } from '../src/data/stories'
import { setupFor, landowner, type Run } from '../src/sim/stories'
import { prepare, advance, dispatch, filterCommands, resume, type Battle } from '../src/sim/storyBattle'
import { callWatch } from '../src/sim/storyBanks'
import { crew, closeTo } from '../src/sim/storyEvents'
import { start, step, type Order, type State } from '../src/sim/harbour'
import { validCheckpoint } from '../src/sim/storyRecords'
import { snapshot } from '../src/match'
import { atCheckpoint, fromRoute, march, play } from './storyPlay'

function begin(owner: Run['owner']) {
  const r = { ...fromRoute('AAAAAAABBBB', 8), owner }
  const s = start(setupFor(r))
  const b = prepare(s, r)
  resume(r, b)
  return { r, b, s }
}
type Lesson = { s: State; b: Battle; r: Run }
function drive({ s, b, r }: Lesson, cmd: Order[] = [], ticks = 1) {
  filterCommands(s, b, cmd)
  for (let i = 0; i < ticks && b.mode === 'play'; i++) {
    step(s, i ? [] : cmd)
    advance(s, r, b)
  }
}
for (const who of ['ferry', 'road'] as const)
  test(who + ' first · no landing without both commands, even after reloading the shadow of the gate', () => {
    const x = begin('Both')
    const { s, b, r } = x
    drive(x, [], 100)
    expect(s.aboard).toBe(b.flagship)
    expect(crew(s, b)?.z).toBe(district.moorings.z)
    const first = who === 'ferry' ? 0 : 1
    drive(x, dispatch(s, r, b, first), 260)
    expect(b.phase).toBe(0)
    expect(b.river?.waiting ?? false).toBe(who === 'ferry')
    expect(!!b.river?.sentry).toBe(who === 'road')
    expect(b.landed).toBeUndefined()
    const v = crew(s, b)!
    const illegal: Order[] = ['land', 'beach', 'load', 'board'].map((action) => ({
      type: 'realm',
      index: v.id,
      p: at('lookout'),
      action: action as 'land' | 'beach' | 'board' | 'load',
    }))
    filterCommands(s, b, illegal)
    expect(illegal).toHaveLength(0)
    expect(v.army.map((u) => u.id)).toEqual(b.crewIds)
    expect(v.crew).toEqual(b.river?.builders)
    const c = { ...atCheckpoint(s, b, r), r }
    const cross = (f: Lesson) => {
      const { s, b } = f
      drive(f, dispatch(s, r, b, 1 - first))
      for (let i = 0; i < 500 && !b.phase; i++) drive(f)
      expect(b.phase).toBe(1)
      expect(b.landed).toEqual(b.crewIds)
      expect(b.control?.toll).toBe(landowner(r, 'toll'))
      expect(b.control?.lookout).toBe(landowner(r, 'lookout'))
      expect(b.river!.under!).toBeGreaterThanOrEqual(b.river!.sentry!)
      expect(b.river!.ashore!).toBeGreaterThan(b.river!.under!)
      expect(s.aboard).toBeUndefined()
      expect(crew(s, b)?.army).toHaveLength(0)
      expect(
        b.river!.builders.every((i) => !s.workers[i]?.aboard && s.workers[i]!.position.x > district.river),
      ).toBe(true)
      const stale: Order[] = [{ type: 'march', ids: b.crewIds!, target: at('mirror') }]
      filterCommands(s, b, stale)
      expect(stale[0]).toMatchObject({ ids: [] })
    }
    cross(x)
    cross(c)
    // The outer envelope includes the wall-clock time of the save.
    const world = (v: State) => (JSON.parse(snapshot(v, '')) as { state: unknown }).state
    expect(world(c.s)).toEqual(world(s))
    expect(JSON.stringify(c.b)).toBe(JSON.stringify(b))
  })
test('Yrsa can sail back to the lookout only after completing the feint', () => {
  const x = begin('Yrsa')
  const { b, s, r } = x
  drive(x, [{ type: 'realm', action: 'sail', index: b.flagship!, p: at('ferry') }], 300)
  expect(b.phase).toBe(0)
  expect(b.river!.under).toBeUndefined()
  expect(s.aboard).toBe(b.flagship)
  drive(x, march(s, r, b), 500)
  expect(b.phase).toBe(1)
  expect(crew(s, b)!.z).toBeLessThan(district.crossings[1]!)
  drive(x, march(s, r, b), 300)
  expect(b.phase).toBe(2)
  expect(s.position.x).toBeGreaterThan(district.river)
  expect(b.landed).toHaveLength(banks.escort)
})
test('without the pioneers, guards cannot found a settlement by holding the gaps', () => {
  const x = begin('Autumn')
  const { b, s, r } = x
  for (const key of ['hedge', 'gap'] as const) {
    const commands = march(s, r, b)
    drive(
      x,
      commands.filter((o) => o.type === 'march'),
      300,
    )
    expect(b.held).toBe(0)
    expect(b.progress).toBe(0)
    expect(s.war.army.some((u) => closeTo(u.position, at(key), field.radius))).toBe(true)
    drive(
      x,
      commands.filter((o) => o.type === 'go'),
      300,
    )
    expect(b.heldSites).toContain(key)
  }
  expect(b.phase).toBe(2)
  expect(b.flagship).toBeUndefined()
})
test('only the wharf archers answer the beacon and can recover an empty bridge', () => {
  const r = fromRoute('AAAAAAABBBB', 8)
  let started = false
  play(r, 'A', true, 30, (s, b) => {
    if (started || b.phase !== 2 || b.elapsed !== 1) return
    started = true
    const f = { ...atCheckpoint(s, b, r), r }
    const prior = f.s.war.next
    const summons = callWatch(f.s, f.b)
    expect(summons).toEqual([{ type: 'march', ids: b.river!.relief, target: at('crossing') }])
    drive(f, dispatch(f.s, r, f.b, 0))
    drive(f, summons, 80)
    expect(f.b.river!.called).toBeGreaterThan(0)
    expect(f.s.war.next).toBe(prior)
    expect(f.b.flags[1]).toBe(true)
    expect(f.s.war.army.filter((u) => b.river!.relief.includes(u.id))).toHaveLength(banks.detachment)
    drive(f, dispatch(f.s, r, f.b, 1), 480)
    expect(f.b.mode).toBe('order')
  })
  expect(started).toBe(true)
})
test('an exchanged deed, another queen, an early crossing and an invented party are invalid', () => {
  const { s, b, r } = begin('Both')
  const x = b.river!
  const w = snapshot(s, '')
  expect(validCheckpoint(r, b, w)).toBe(true)
  for (const fork of [
    { ...b, entry: 'hedge' as const },
    { ...b, control: { ...b.control, mine: b.control!.wharf } },
    { ...b, works: { ...b.works, wharf: b.works!.mine } },
    { ...b, river: { ...x, under: 3 } },
    { ...b, river: { ...x, builders: [0, 0] } },
    { ...b, river: { ...x, riders: [x.relief[0]!, ...x.riders.slice(1)] } },
    { ...b, crewIds: [x.relief[0]!, ...b.crewIds!.slice(1)] },
    { ...b, landed: b.crewIds },
  ])
    expect(validCheckpoint(r, fork, w)).toBe(false)
  const v = crew(s, b)!
  v.queen = false
  expect(validCheckpoint(r, b, snapshot(s, ''))).toBe(false)
})
test('losing an original holding brings defeat immediately', () => {
  const x = begin('Autumn')
  drive(x, [{ type: 'demolish', site: x.b.works!.mine! }])
  expect(x.b).toMatchObject({ mode: 'lost', lost: 'deed' })
})
test('the loss of either river company ends the joint defence, including after reload', () => {
  const x = begin('Both')
  const autumn = landowner(x.r, 'mine')
  const yrsa = landowner(x.r, 'wharf')
  const { s, b, r } = x
  s.war.army = s.war.army.filter((u) => u.court !== yrsa)
  // Yrsa's landed company is still on the ferry.
  drive(x)
  expect(b.mode).toBe('play')
  drive(x, march(s, r, b), 260)
  expect(b.phase).toBe(1)
  for (const [court, loss] of [
    [autumn, 'trailGuard'],
    [yrsa, 'riverGuard'],
  ] as const) {
    const arrived = { ...atCheckpoint(s, b, r), r }
    arrived.s.war.army = arrived.s.war.army.filter((u) => u.court !== court)
    drive(arrived)
    expect(arrived.b).toMatchObject({ mode: 'lost', lost: loss })
  }
})
test('ordinary troops trained after the handover march with Autumn and keep her colours on reload', () => {
  const x = begin('Both')
  const { s, b, r } = x
  const site = s.nextSite
  drive(x, [{ type: 'place', kind: 'barracks', target: { x: 19, z: -5 }, ids: [4, 5] }], 370)
  expect(s.war.camp.some((c) => c.site === site)).toBe(true)
  drive(x, march(s, r, b), 260)
  expect(b.phase).toBe(1)
  const first = s.war.next
  drive(x, [{ type: 'enlist', kind: 'guard', site }], 120)
  const recruit = s.war.army.find((u) => u.id >= first)
  expect(recruit?.court).toBe(landowner(r, 'mine'))
  const check = atCheckpoint(s, b, r)
  expect(
    dispatch(check.s, r, check.b, 0).some((o) => o.type === 'march' && o.ids.includes(recruit!.id)),
  ).toBe(true)
})
test('the last Trail Guard can shelter in a tower, reload and retake the road', () => {
  const x = begin('Both')
  const { s, b, r } = x
  const trail = landowner(r, 'mine')
  const archer = s.war.army.find((u) => u.kind === 'archer' && u.court === trail)!
  const index = s.nextSite++
  s.sites.push({ kind: 'tower', id: index, x: 19, z: -6, progress: 999, level: 2 })
  archer.position = { x: 25, z: -8 }
  s.war.army = s.war.army.filter((u) => u.court !== trail || u === archer)
  drive(x, [{ type: 'realm', action: 'garrison', index, army: [archer.id] }], 150)
  expect(s.sites.find((v) => v.id === index)?.garrison?.map((u) => u.id)).toEqual([archer.id])
  expect(b.mode).toBe('play')
  const saved = { ...atCheckpoint(s, b, r), r }
  drive(saved, [{ type: 'realm', action: 'release', index }])
  expect(dispatch(saved.s, r, saved.b, 1).flatMap((o) => (o.type === 'march' ? o.ids : []))).toEqual([
    archer.id,
  ])
})
