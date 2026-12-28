// bun tools/storyRetries.ts [scenario filter] [withdrawal phase]. Uses a process-local save store.
// Never reads a browser profile or advances a scenario outside the simulation.
import { runRetry } from '../tests/storyRetry'
import { reference, fromRoute } from '../tests/storyPlay'
import { resolve } from '../src/sim/stories'
const filter = new RegExp(process.argv[2] ?? '.')
const slots = new Map<string, string>()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => slots.get(k) ?? null,
    setItem: (k: string, v: string) => slots.set(k, v),
    removeItem: (k: string) => slots.delete(k),
  },
})
Object.defineProperty(globalThis, 'location', { configurable: true, value: { replace: () => {} } })
let count = 0,
  errors = 0
console.log(
  'scenario,seed,prefix,choice,failedPhase,failedTick,cause,pending,retryPhase,retryTick,winningTick,earned',
)
for (const route of reference) {
  const lower = route === reference[0] || route === reference[3] ? 0 : route.length
  for (let n = lower; n <= route.length; n++) {
    for (const choice of ['A', 'B'] as const) {
      slots.clear()
      const r = fromRoute(route, n)
      const id = resolve(r).id
      if (!filter.test(id)) continue
      try {
        console.log(runRetry(r, choice, process.argv[3] ? Number(process.argv[3]) : undefined))
        count++
      } catch (e) {
        errors++
        console.error(id, choice, e)
      }
    }
  }
}
console.error({ count, errors })
if (errors) process.exitCode = 1
