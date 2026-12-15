import { expect, test } from 'vitest'
import { Recording, type Scene } from '../src/diagnostics'
import { limits } from '../src/data/diagnostics'
const scene = () => ({ soldiers: 300 }) as Scene
function run() {
  const log = new Recording()
  let now = 0,
    tick = 0
  function frame(ms: number) {
    now += ms
    log.frame(now, tick++, 1, 1, 2, 4, 120, scene)
  }
  frame(0)
  return { log, frame }
}
test('records real intervals separately from simulation clamping and excludes hidden time', () => {
  const { log, frame } = run()
  for (let i = 0; i < 50; i++) frame(20)
  expect(log.last).toMatchObject({ fps: 50, simulationMs: 50, cpuMs: 200, drawMs: 100, ticks: 50 })
  log.gap()
  frame(30000)
  frame(1000)
  const data = log.snapshot()
  expect(data.summary).toMatchObject({
    frames: 51,
    activeMs: 2000,
    p50Ms: 20,
    p99Ms: 1000,
    low1Fps: 1,
    low01Fps: 1,
    over100ms: 1,
  })
  expect(log.last?.clampedMs).toBe(880)
  expect(data.events.map((e) => e.kind)).toEqual(['freezeMs'])
})
test('detects sustained drops and preserves surrounding samples and manual marks', () => {
  const { log, frame } = run()
  for (let i = 0; i < 50; i++) frame(20)
  for (let i = 0; i < 40; i++) frame(100)
  log.mark()
  frame(50)
  log.flush(scene)
  const data = log.snapshot()
  expect(data.events.map((e) => e.kind)).toEqual(['dropFps', 'critical', 'manual'])
  expect(data.events[2]?.context).toHaveLength(6)
  expect(data.rows.at(-1)?.durationMs).toBe(50)
})
test('bounds long sessions, frame detail, error categories and incident history', () => {
  const { log, frame } = run()
  for (let i = 0; i < limits.rows + 10; i++) {
    frame(1000)
    log.mark()
    log.error('error')
  }
  const data = log.snapshot()
  expect(data.events).toHaveLength(limits.events)
  expect(data.errors).toHaveLength(limits.errors)
  expect(data.rows).toHaveLength(limits.rows)
  expect(data.detail.length).toBeLessThanOrEqual(61)
  expect(data.summary.frames).toBe(limits.rows + 10)
})
