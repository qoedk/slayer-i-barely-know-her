// bun tools/content-audit.ts [--check]
// Keep shipped names and score coverage derived from the live catalogues.
import { readFileSync, writeFileSync, statSync } from 'node:fs'
import { courts } from '../src/i18n/registry'
import { houses } from '../src/data/dynasty'
import { wings, airframes } from '../src/data/flight'
import { airTypes } from '../src/i18n/flight'
import { mapSlugs } from '../src/data/landscapes'
import { scores, musicMix } from '../src/data/music'
import { pets, species, neighbourLabel, scoutLabel, scoutMounts } from '../src/i18n/animals'

const csv = (rows: string[][]) =>
  rows.map((row) => row.map((v) => '"' + v.replaceAll('"', '""') + '"').join(',')).join('\n') + '\n'
function record(file: string, rows: string[][]) {
  const next = csv(rows)
  if (process.argv.includes('--check')) {
    if (readFileSync(file, 'utf8') !== next)
      throw Error('Refresh ' + file + ' with bun tools/content-audit.ts')
  } else writeFileSync(file, next)
}
const lines = new Map<string, string[]>()
function ref(file: string, search: string) {
  if (!lines.has(file)) lines.set(file, readFileSync(file, 'utf8').split('\n'))
  const n = lines.get(file)!.findIndex((t) => t.includes(search))
  if (n < 0) throw Error(file + ' missing ' + search)
  return file + '#L' + (n + 1)
}
const normal = (s: string) =>
  s
    .toLowerCase()
    .replace(/^the /, '')
    .normalize('NFD')
    .replace(/[^a-z0-9]/g, '')
function distance(a: string, b: string) {
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const now = [i]
    for (let j = 1; j <= b.length; j++)
      now.push(Math.min(previous[j]! + 1, now[j - 1]! + 1, previous[j - 1]! + Number(a[i - 1] !== b[j - 1])))
    previous = now
  }
  return previous[b.length]!
}
const animals = [
  [
    'Court',
    'Status',
    'Role or slot',
    'Species or model',
    'Display',
    'Clean or functional label',
    'First reply',
    'Second reply',
    'Where',
    'Source',
  ],
]
const music = [
  [
    'Court',
    'URL faction',
    'Terrain',
    'Key',
    'Asset',
    'Start s',
    'End s',
    'Film',
    'Home and pregame setup',
    'Tutorial',
    'Play',
    'Pause in match',
    'Battle',
    'Victory',
    'Defeat',
    'Draw',
    'Aftermath',
    'Load',
    'Rematch',
    'Evidence',
    'Listening reviewer',
  ],
]
const names: [string, string, string][] = []
for (const [i, c] of courts.entries()) {
  const file =
    'src/i18n/' +
    (c.id === 'fjord' ? 'town' : c.id === 'horizon' ? 'horizon' : 'civilisations/' + c.id) +
    '.ts'
  const source = (term: string) => ref(c.id === 'fjord' ? 'src/i18n/fjord.ts' : file, term)
  const add = (
    role: string,
    model: string,
    label: string,
    clean: string,
    where: string,
    at: string,
    a = '',
    b = '',
    status = 'shipped',
  ) => {
    animals.push([c.id, status, role, model, label, clean, a, b, where, at])
    if (label) names.push([c.id, role, label.split(' • ')[0]!])
  }
  for (const pet of pets) {
    const [label, a, b] = c.town[pet]
    add(
      pet,
      species(c.id, pet),
      label,
      neighbourLabel(c.id, pet, label, true),
      'Harbour hover and alternating clicks',
      ref(file, label),
      a,
      b,
    )
  }
  const kit = c.art.scout
  const scout = scoutMounts[kit]
  if (!scout) throw Error('Missing mount ' + kit)
  add(
    'scout',
    kit,
    scout[1],
    scoutLabel(kit, true),
    'Hall hint, unit hover, crown objective and field mount',
    ref('src/i18n/animals.ts', scout[1]),
  )
  add('mounted troop', c.art.units, c.mount, c.mount, 'War Table and mounted formation', source('mount:'))
  add('champion', c.art.units, c.champion, c.champion, 'Champion and myth units', source('champion:'))
  add('catch', c.fish, c.fish, c.fish, 'Fish market, deliveries, harbour float', source('fish:'))
  for (const [j, label] of c.ships.entries()) {
    const role = ['Transport', 'Warship', 'Fishing boat'][j]!
    add('ship ' + j, c.art.ships, label, role, 'Harbour queue and War Table', source('ships:'))
  }
  const air = airframes[c.id]
  if (!air)
    add(
      'air wing',
      '',
      '',
      '',
      'No national models registered',
      ref('src/data/dynasty.ts', '!airframes'),
      '',
      '',
      'unavailable',
    )
  for (const [j, kind] of wings.entries())
    if (air) {
      const model = airTypes[c.id]?.[j]
      if (!model) throw Error('Missing flight label ' + c.id)
      add(
        kind,
        model,
        c.units[kind],
        model,
        'Workshop and field flight ' + air[j],
        c.id === 'fjord' ? ref('src/i18n/battle.ts', kind + ':') : source(kind + ':'),
      )
    }
  const key = c.audio.music
  const score = scores[key]
  if (!score || !statSync('public/' + score.file).size) throw Error('Missing music ' + key)
  for (const terrain of mapSlugs)
    music.push([
      c.id,
      houses[i]!.slug,
      terrain,
      key,
      score.file,
      String(musicMix.handle),
      String(musicMix.handle + score.seconds),
      'harbour.mp4 audio if enabled',
      'No court score',
      'Viking lesson uses ravenfjord',
      key,
      'Continue ' + key,
      'Continue ' + key,
      'Continue ' + key,
      'Continue ' + key,
      'Continue ' + key,
      'Continue ' + key,
      'Restart saved court',
      'New player court',
      terrain === 'japan' ? 'Registry and Chrome scenario in tests/music.spec.ts' : 'Registry and file check',
      'Full two-loop review open',
    ])
}
const subjectCount = names.length
for (const c of courts)
  for (const name of new Set([c.rival.name, c.queen.name, ...c.queen.rolls]))
    if (name) names.push([c.id, 'queen', name])
const pairs = [
  ['Court', 'Role', 'Name', 'Other court', 'Other role', 'Other name', 'Normalised edit distance'],
]
for (const [i, left] of names.slice(0, subjectCount).entries()) {
  for (const right of names.slice(i + 1)) {
    const a = normal(left[2]),
      b = normal(right[2])
    const max = Math.min(a.length, b.length) < 5 ? 0 : Math.min(a.length, b.length) < 9 ? 1 : 2
    if (Math.abs(a.length - b.length) > max) continue
    const d = distance(a, b)
    if (d <= max) pairs.push([...left, ...right, String(d)])
  }
}
record('docs/CREATURES.csv', animals)
record('docs/NAME_REVIEW.csv', pairs)
record('docs/SCORE_COVERAGE.csv', music)
console.log(
  animals.length - 1,
  'roster rows,',
  pairs.length - 1,
  'name pairs,',
  music.length - 1,
  'court and terrain pairs',
)
