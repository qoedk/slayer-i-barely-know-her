// Run from the project root with Bun. Drafts are deliberately outside the runtime registry.
import { mkdirSync, writeFileSync, statSync, existsSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { storyVoices } from '../src/i18n/storyVoices'
import { exchanges } from '../src/i18n/banter'
import { blankHouse, houses, type House } from '../src/data/dynasty'
import { blankCivilisation, type Civilisation } from '../src/i18n/civilisation'
import { courts, gaps, validateRegistry } from '../src/i18n/registry'

const library = readFileSync('docs/DIALOGUE_BIBLE.md', 'utf8').split('\n')
function missingClips(folder: string, ids: Iterable<string>) {
  return Array.from(ids, (id) => join('public', folder, id + '.mp3')).filter((file) => {
    const stat = statSync(file, { throwIfNoEntry: false })
    return !stat?.isFile() || !stat.size
  })
}
function assets(c: Civilisation) {
  const missing: string[] = []
  for (const [key, line] of Object.entries(c.manuscript))
    if (!library.some((r) => r.startsWith('| ' + key + ' |') && r.includes('`' + line + '`')))
      missing.push('library.' + key)
  const rival = [c.rival.contact, c.rival.return]
  const player = new Set([
    ...Object.keys(c.manuscript).filter((id) => !rival.includes(id)),
    ...c.moves, ...c.debut, ...Object.values(c.voicePreview),
    ...Object.values(c.dialogue).flatMap((d) => Object.values(d).flat()),
    ...Object.values(c.victoryAgainst).flat(),
  ])
  if (c.audio.recordings.trim()) missing.push(...missingClips(c.audio.recordings, player))
  missing.push(...missingClips('banter', rival))
  return missing
}
const [, , command, id] = process.argv
if (command === 'check' && !id) {
  validateRegistry()
  const missing = [...courts.flatMap(assets), ...missingClips('banter', Object.keys(exchanges))]
  for (const [cue, line] of Object.entries(storyVoices)) {
    if (!library.some((r) => r.startsWith('| ' + cue + ' |') && r.includes('`' + line.text + '`')))
      missing.push('library.' + cue)
    missing.push(...missingClips(line.folder, [cue]))
  }
  if (missing.length) throw Error('Missing ElevenLabs recordings or manuscript entries: ' + missing.join(', '))
  console.log(
    'Registered courts checked',
    houses.map((h) => h.id),
  )
} else {
  if (!id || !/^[a-z][a-z0-9-]*$/.test(id) || !['new', 'check'].includes(command ?? ''))
    throw Error('Use bun tools/civilisation.ts new <id> or check [id]')
  const path = (area: string) => join(process.cwd(), 'src', area, 'civilisations', id + '.ts')
  const rules = path('data'),
    content = path('i18n')
  if (command === 'new') {
    if (houses.some((h) => h.id === id || h.slug === id) || existsSync(rules) || existsSync(content))
      throw Error('Civilisation ID already in use')
    const write = (target: string, source: string, type: string, value: unknown) => {
      mkdirSync(dirname(target), { recursive: true })
      const body = JSON.stringify(value, null, 2).replace('"id": "' + id + '"', '"id": "' + id + '" as const')
      writeFileSync(
        target,
        'import type { ' +
          type +
          " } from '../" +
          source +
          "'\n\nexport default " +
          body +
          ' satisfies ' +
          type +
          '\n',
        { flag: 'wx' },
      )
    }
    write(rules, 'dynasty', 'House', { ...blankHouse(), id, slug: id, profileSuffix: '.' + id })
    write(content, 'civilisation', 'Civilisation', { ...blankCivilisation(), id })
    console.log(
      'Follow docs/CIVILISATION_TEMPLATE.md before drawing or writing. Give every role a unique silhouette, material and local voice. Compare all four queen stages, ships and scout animals in play.',
    )
    console.log('Created unpublished draft', rules, content)
  } else {
    const rule: House = (await import(rules)).default
    const court: Civilisation = (await import(content)).default
    const missing = [...gaps(court, rule), ...assets(court)]
    if (rule.id !== id || houses.some((h) => h.slug === rule.slug || h.profileSuffix === rule.profileSuffix))
      missing.push('rules.identity')
    if (courts.some((c) => c.id !== id && c.art.scout === court.art.scout))
      missing.push('art.scout already assigned')
    if (missing.length) {
      console.error('Incomplete draft', id, missing.join(', '))
      process.exitCode = 1
    } else console.log('Ready for registration', id)
  }
}
