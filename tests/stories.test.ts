import { test, expect } from 'vitest'
import { resolve, type Run } from '../src/sim/stories'
const cast: Run = { story: 'byoc', hero: 0, friend: 1, rival: 2, seed: 9, owner: 'Both', orders: '' }
for (const story of ['byoc', 'takeover'] as const)
  test(story + ' every order and tactic', () => {
    const first = story === 'byoc'
    const labels = first ? ['Pact', 'Courts', 'Crown'] : ['Judges', 'Crowd', 'Street']
    const upper = first ? '0012110' : '10001001',
      lower = first ? '2201221' : '21212212'
    for (const owner of ['Both', 'Yrsa', 'Autumn'] as const) {
      const totals = [0, 0, 0],
        out = [0, 0, 0]
      for (let i = 0; i < (first ? 256 : 4096); i++) {
        const orders = i
          .toString(2)
          .padStart(first ? 8 : 12, '0')
          .replaceAll('0', 'A')
          .replaceAll('1', 'B')
        const result = resolve({ ...cast, story, orders, owner })
        const ballot = Array.from(upper, (c, k) =>
          orders[k + (first ? 0 : 3)] === 'A' ? c : lower[k]!,
        ).join('')
        const tally = ['0', '1', '2'].map((c) => ballot.split(c).length - 1)
        const win = Number([...ballot].find((c) => tally[Number(c)] === Math.max(...tally)))
        expect(result.ending).toBe(labels[win])
        totals[win]!++
        if (!first) {
          const shah = ['AAA', 'ABA', 'ABB', 'BBA'].includes(orders.slice(0, 3))
          expect(result.hostess).toBe(shah ? 'Shah' : 'Sari')
          if (shah) out[win]!++
        }
      }
      expect(totals).toEqual(first ? [66, 80, 110] : [896, 1920, 1280])
      if (!first) expect(out).toEqual([448, 960, 640])
    }
  })
