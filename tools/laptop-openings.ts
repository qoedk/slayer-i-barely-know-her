// Run this in the original game checkout. Create only synthetic tick-zero
// matches. Both browser builds read these exact slots in the paired test.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { factionSlug } from '../src/data/dynasty'
import { mapSlugs } from '../src/data/landscapes'
import { decode, snapshot, defaultSetup } from '../src/match'
import { start } from '../src/sim/harbour'

const folder = process.argv[2]
if (!folder) throw Error('Provide a fresh folder for the matched laptop runs')
const source = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()
const slots: Record<string, string> = {}
for (const label of ['idle', 'coast', 'delta', 'egypt', 'japan', 'mexicana']) {
  const idle = label === 'idle'
  const court = idle || label === 'coast' || label === 'delta' ? 'vikings' : label
  const faction = factionSlug(court)
  if (faction === undefined) throw Error('Unknown court ' + court)
  const state = start({
    ...defaultSetup,
    seed: 0,
    terrain: mapSlugs.indexOf(label === 'delta' ? 'delta' : 'coast'),
    faction,
    rival: idle ? 1 : faction,
    temper: idle ? 0 : defaultSetup.temper,
  })
  const raw = snapshot(state, 'Comparison ' + label)
  const loaded = decode(raw).state
  if (loaded.tick !== 0 || loaded.realm.setup.faction !== faction) throw Error('Bad opening ' + label)
  slots[label] = raw
}
mkdirSync(folder, { recursive: true })
writeFileSync(join(folder, 'openings.json'), JSON.stringify({ source, slots }), { flag: 'wx' })
console.log('Opening slots', source, Object.keys(slots))
