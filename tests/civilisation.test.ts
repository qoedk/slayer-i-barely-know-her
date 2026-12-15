import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'
import { blankCivilisation } from '../src/i18n/civilisation'
import { horizon } from '../src/i18n/horizon'
import { opposingCourt, skirmishText } from '../src/i18n/skirmish'
import { town } from '../src/i18n/town'
import { nameOf, ui } from '../src/i18n/strategy'
import { text, studyNames } from '../src/i18n/court'
import { warText } from '../src/i18n/battle'
import { makeQueen } from '../src/render/queen'
import { start } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { saga } from '../src/i18n/saga'
import { en } from '../src/i18n/en'
import { captions } from '../src/i18n/realm'

test('blank civilisations have isolated queen, dialogue and building slots', () => {
  const a = blankCivilisation(),
    b = blankCivilisation()
  a.queen.design.scale[0] = 2
  a.dialogue.host.select.push('SEL-06')
  a.town.goose[0] = 'A'
  expect(b.queen.design.scale[0]).toBe(1)
  expect(b.dialogue.host.select).toEqual([])
  expect(b.town.goose[0]).toBe('')
  for (const key of ['buildings', 'units', 'puns', 'comments', 'town'] as const) {
    expect(Object.keys(b[key]).sort()).toEqual(Object.keys(horizon[key]).sort())
    expect(Object.values(horizon[key]).flat().every(Boolean)).toBe(true)
  }
})
test('the plain fitting model and the Egyptian rig share animation without inheriting braids', () => {
  const base = makeQueen(0)
  expect(base.root.name).toBe('plain')
  expect(base.root.getObjectByName('bob')).toBeUndefined()
  for (const age of [0, 1, 2, 3] as const) {
    const queen = makeQueen(age, horizon.queen.design)
    queen.animate(1, 1, 1)
    expect(queen.root.getObjectByName('bob')).toBeDefined()
    queen.root.traverse((o) => expect(o.position.toArray().every(Number.isFinite)).toBe(true))
  }
})
test('every Egyptian cue points to the exact Royal Library text', () => {
  const book = readFileSync('docs/DIALOGUE_BIBLE.md', 'utf8')
  for (const persona of Object.values(horizon.dialogue)) {
    for (const pool of Object.values(persona)) {
      expect(pool.length).toBeGreaterThan(0)
      for (const id of pool) expect(horizon.manuscript[id]).toBeTruthy()
    }
  }
  for (const [id, line] of Object.entries(horizon.manuscript))
    expect(
      book.split('\n').some((row) => row.startsWith('| ' + id + ' |') && row.includes('`' + line + '`')),
    ).toBe(true)
})
test('Egyptian player text changes together and keeps Viking opponents distinct', () => {
  const setup = { ...standard, faction: 1 as const, rival: 0 as const, terrain: 1 }
  const s = start(setup)
  skirmishText(setup)
  expect(s.workers.map(nameOf)).toContain('Hori')
  expect(town.goose[0]).toContain('His Honkness')
  expect(warText.guard).toBe(studyNames.guard)
  expect(opposingCourt(false).units.guard).toBe('Shieldmaiden')
  expect(opposingCourt(true).units.guard).toBe('Palace Guard')
  const labels = [
    ui.recruits,
    ui.host,
    ui.benefit,
    ui.comments,
    ui.error.crowded,
    captions.cost,
    town,
    text.voice,
    text.names,
    text.persona,
    en.controls,
    en.outfits,
    en.moves,
    en.debut,
    captions.ships,
    captions.valk,
    saga.puns,
    warText.troopTip,
  ]
  expect(
    Object.values(labels)
      .flatMap((item) => (typeof item === 'string' ? item : Object.values(item)))
      .join(' '),
  ).not.toMatch(/Great Hall|Barracks|Valkyrie|Shieldmaiden|Fjord|Rune Seer|Gunnar|Yrsa|Ravenfjord|longship|herring/i)
})
