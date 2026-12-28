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

test('the first vote can be a loser, including after a change of counting window', () => {
  expect(resolve({ ...cast, orders: 'ABAAABB' }).ending).toBe('Crown')
  for (const opening of ['AAA', 'AAB']) {
    const run = { ...cast, story: 'takeover' as const }
    expect(resolve({ ...run, orders: opening + 'AAAABBBB' }).ending).toBe('Judges')
    expect(resolve({ ...run, orders: opening + 'ABBABAAB' }).ending).toBe('Street')
  }
})

test('all eighteen changed-order pairs in the decision trees', () => {
  const proofs = [
    ['AAAAAAA', 'Pact', 'Courts'],
    ['AAAAAAA', 'Pact', 'Courts'],
    ['AAAAAAB', 'Courts', 'Pact'],
    ['AAAAAAA', 'Pact', 'Courts'],
    ['AAAAABB', 'Courts', 'Crown'],
    ['AAAABAB', 'Courts', 'Crown'],
    ['AAAAAAA', 'Pact', 'Courts'],
    ['AAA', 'Shah', 'Sari'],
    ['AAB', 'Sari', 'Shah'],
    ['AAA', 'Shah', 'Sari'],
    ['AAAAAABA', 'Crowd', 'Judges'],
    ['AAAAAAAA', 'Judges', 'Crowd'],
    ['AAAAAABB', 'Judges', 'Crowd'],
    ['AAAAAAAA', 'Judges', 'Crowd'],
    ['AAAAAABA', 'Crowd', 'Judges'],
    ['AAAAAABB', 'Judges', 'Crowd'],
    ['AAAAAAAA', 'Judges', 'Crowd'],
    ['AAAAAABA', 'Crowd', 'Judges'],
  ] as const
  for (const [i, [before, upper, lower]] of proofs.entries()) {
    const n = i < 7 ? i : i < 10 ? i - 7 : i - 10
    expect(before[n]).toBe('A')
    const after = before.slice(0, n) + 'B' + before.slice(n + 1)
    for (const choice of ['A', 'B']) {
      const result = (votes: string) => {
        if (i < 7) return resolve({ ...cast, orders: votes + choice }).ending
        const stage = { ...cast, story: 'takeover' as const }
        if (i < 10) return resolve({ ...stage, orders: votes + 'AAAABBBB' + choice }).hostess
        return resolve({ ...stage, orders: 'AAB' + votes + choice }).ending
      }
      expect([result(before), result(after)]).toEqual([upper, lower])
    }
  }
})

test('every reachable prefix keeps the right commander, honours, order and scoring window', () => {
  const owners = ['Autumn', 'Yrsa', 'Both'] as const
  for (const story of ['byoc', 'takeover'] as const) {
    const first = story === 'byoc'
    const upper = first ? 'PPKCKKP' : 'NSNDJJJDJJD'
    const lower = first ? 'CCPKCCK' : 'SNSTDTDTTDT'
    const code = {
      P: 'Pact',
      K: 'Courts',
      C: 'Crown',
      N: 'Shah',
      S: 'Sari',
      D: 'Crowd',
      J: 'Judges',
      T: 'Street',
    }
    for (const owner of owners) {
      const size = upper.length
      for (let n = 0; n <= size; n++) {
        for (let mask = 0; mask < 2 ** n; mask++) {
          const orders = Array.from({ length: n }, (_, i) => (mask & (1 << i) ? 'B' : 'A')).join('')
          const { support, hostess, ending, done, player, contender, out, neighbour } = resolve({
            ...cast,
            story,
            orders,
            owner,
          })
          const marks = [...orders].map(
            (c, i) => code[(c === 'A' ? upper[i] : lower[i]) as keyof typeof code],
          )
          expect(support).toEqual(marks)
          expect(done).toBe(false)
          expect(!!ending).toBe(n === size)
          const seat = owner === 'Autumn' ? 10 : 0
          if (first) {
            expect(hostess).toBeUndefined()
            expect(player).toBe(cast.hero)
          } else {
            expect(neighbour).toBe(seat)
            if (n < 3) expect(hostess).toBeUndefined()
            else {
              const shah = marks.slice(0, 3).filter((h) => h === 'Shah').length >= 2
              expect(hostess).toBe(shah ? 'Shah' : 'Sari')
              expect(out).toBe(shah ? 9 : 5)
              expect(contender).toBe(shah ? 5 : 9)
            }
            const face = ending === 'Judges' ? contender : ending === 'Crowd' ? out : seat
            expect(player).toBe([9, 5, seat, out, contender, seat, 5, 9, seat, contender, 9, face][n])
          }
        }
      }
    }
  }
})
