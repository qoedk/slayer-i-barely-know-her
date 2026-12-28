import { strict as assert } from 'node:assert'
import { type Choice, type Scenario } from '../src/data/stories'
import { district } from '../src/data/storyMaps'
import { resolve, type Run } from '../src/sim/stories'
import { controlled, filterCommands, order, plan, resume } from '../src/sim/storyBattle'
import { start, step, type Order, type State } from '../src/sim/harbour'
import { decode, snapshot } from '../src/match'
import {
  active,
  book,
  enterStory,
  launchStory,
  openStory,
  problem,
  saveStory,
  storyTick,
} from '../src/storySave'
import { march } from './storyPlay'

// Reach a sensitive point through ordinary movement. Withdraw the company
// to the assembly ground and let the mission expire in its own time.
const withdraw: Record<Scenario, number> = {
  byoc1: 0,
  byoc2: 0,
  byoc3: 1,
  byoc4: 0,
  byoc5: 1,
  byoc6: 3,
  byoc7: 2,
  Crown: 2,
  Courts: 1,
  Pact: 3,
  takeover1: 0,
  takeover2: 0,
  takeover3: 2,
  takeover4: 2,
  takeover5: 2,
  takeover6: 2,
  takeover7: 2,
  takeover8: 2,
  takeover9: 2,
  takeover10: 2,
  takeover11: 2,
  Judges: 5,
  Crowd: 7,
  Street: 6,
}
export function runRetry(input: Run, choice: Choice, phase?: number) {
  const { id, ending } = resolve(input)
  const { story } = input
  enterStory(story, decode)
  assert.ok(launchStory(input))
  const chapter = enterStory(story, decode)!
  const r = active!.run
  let s = start(chapter.setup)
  openStory(s)
  assert.ok(saveStory(s, snapshot))
  resume(r, active!.battle!)
  assert.ok(saveStory(s, snapshot))
  function drive(world: State, lose: boolean) {
    const b = active!.battle!
    const point = Math.min(phase ?? withdraw[id], plan(r, choice).stages.length - 1)
    while (world.tick < 20000 && b.mode !== 'won' && b.mode !== 'lost') {
      if (b.mode === 'pledge') {
        resume(r, b)
        assert.ok(saveStory(world, snapshot))
      }
      if (b.mode === 'reveal') b.mode = 'order'
      if (b.mode === 'order') {
        assert.ok(order(r, b, id, choice))
        assert.ok(saveStory(world, snapshot))
        continue
      }
      assert.equal(b.mode, 'play')
      const commands: Order[] = []
      if (lose && b.phase >= point) {
        if (b.elapsed % 200 === 0) {
          const ids = world.war.army.filter((u) => controlled(b, u)).map((u) => u.id)
          commands.push({ type: 'march', ids, target: { ...district.assembly } })
        }
      } else if (b.elapsed === 40 || (b.elapsed > 340 && b.elapsed % 300 === 60)) {
        if (!b.held) commands.push(...march(world, r, b))
      }
      filterCommands(world, b, commands)
      step(world, commands)
      storyTick(world, snapshot)
      if (problem.peek()) throw Error([id, world.tick, b.phase, problem.peek()].join('/'))
    }
    return b
  }
  const loss = drive(s, true)
  assert.equal(loss.mode, 'lost', id + ' withdrawal')
  assert.ok(loss.lost)
  const tick = s.tick
  const checkpoint = book(story)!
  assert.equal(checkpoint.history.length, 0)
  assert.equal(checkpoint.run.orders, r.orders)
  assert.equal(checkpoint.run.token, r.token)
  assert.equal(checkpoint.battle?.pending, loss.pending)
  assert.equal(checkpoint.battle?.mode, 'play')
  assert.ok(checkpoint.battle!.phase <= loss.phase)
  assert.equal(checkpoint.battle?.elapsed, 0)
  const restored = enterStory(story, decode)!
  s = restored.state!
  openStory(s)
  assert.deepEqual(active!.run, r)
  assert.equal(active!.battle!.key, loss.key)
  assert.ok(s.tick < tick)
  assert.ok(saveStory(s, snapshot))
  const retryTick = s.tick
  const retryPhase = active!.battle!.phase
  const result = drive(s, false)
  assert.equal(result.mode, 'won', [id, result.lost, result.phase, result.flags].join('/'))
  const recorded = book(story)!
  assert.equal(recorded.run.orders, input.orders + choice)
  assert.equal(recorded.history.length, ending ? 1 : 0)
  assert.ok(saveStory(s, snapshot))
  assert.deepEqual(book(story)!.history, recorded.history)
  return [
    id,
    input.seed,
    r.orders || '-',
    choice,
    loss.phase,
    tick,
    loss.lost,
    loss.pending ?? '-',
    retryPhase,
    retryTick,
    s.tick,
    recorded.history.length,
  ].join(',')
}
