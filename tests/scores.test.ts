import { expect, test } from 'vitest'
import { statSync } from 'node:fs'
import { courts } from '../src/i18n/registry'
import { scores } from '../src/data/music'
import { mapSlugs } from '../src/data/landscapes'
import { skirmishText } from '../src/i18n/skirmish'
import { standard } from '../src/sim/realm'
import { factions } from '../src/data/dynasty'

test('every court keeps its distinct playable master across terrain and rival changes', () => {
  const files = new Set<string>()
  for (const faction of factions) {
    const key = courts[faction]!.audio.music
    const score = scores[key]!
    expect(statSync('public/' + score.file).size).toBeGreaterThan(0)
    expect(score.seconds).toBeGreaterThan(0)
    files.add(score.file)
    for (const terrain of mapSlugs.keys()) {
      skirmishText({ ...standard, faction, terrain, rival: factions[(terrain + faction + 1) % factions.length] })
      expect(courts[faction]!.audio.music).toBe(key)
    }
  }
  expect(files.size).toBe(courts.length)
})
