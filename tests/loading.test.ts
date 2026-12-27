import { expect, test } from 'vitest'
import { houses, factions } from '../src/data/dynasty'
import { generalHeadlines, courtHeadlines } from '../src/i18n/loading'
import { pickHeadline } from '../src/loading'

test('all twenty courts have distinct home and rival copy', () => {
  const lines = [...generalHeadlines]
  expect(lines).toHaveLength(10)
  for (const faction of factions) {
    const pool = courtHeadlines[houses[faction].id]
    lines.push(...pool.home, ...pool.rival)
    const mirror = { faction, rival: faction }
    expect(pickHeadline(mirror, [], () => 0.399).source).toBe('general')
    expect(pool.home).toContain(pickHeadline(mirror, [], () => 0.4).line)
    expect(pool.rival).toContain(pickHeadline(mirror, [], () => 0.7).line)
    expect(pickHeadline(mirror, [...pool.home, ...pool.rival], () => 0.99).source).toBe('general')
  }
  expect(new Set(lines).size).toBe(130)
})

test('the previous eight stay excluded even with identical rolls and switching courts', () => {
  const recent: string[] = []
  for (let i = 0; i < 200; i++) {
    const setup = i % 3 ? { faction: factions[i % 20], rival: factions[19] } : undefined
    const { line } = pickHeadline(setup, recent, () => 0.99)
    expect(recent).not.toContain(line)
    if (!setup) expect(generalHeadlines).toContain(line)
    recent.push(line)
    if (recent.length > 8) recent.shift()
  }
})
