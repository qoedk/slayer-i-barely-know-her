// Run in the frozen b8486d3 tree, with a NEW destination file. A deterministic
// fixture for checking the appearance of an existing Legend after an art change.
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { factions, houses } from '../src/data/dynasty'
import { snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'

const target = process.argv[2]
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
if (!target || !revision.startsWith('b8486d3')) throw Error('Use b8486d3 with a new output file')
const records: Record<string, unknown> = {}
for (const faction of factions) {
  const rival = factions[(faction + 1) % factions.length]!
  const s = start({ ...standard, faction, rival, seed: 9, terrain: faction === 2 ? 1 : 2 })
  for (let n = 0; n < 101; n++) step(s)
  s.court.era = s.age = 3
  s.war.town.era = 3
  Object.assign(s.court.profile, {
    name: 'North Star',
    pronouns: 'they',
    style: 'seer',
    wig: 'silver',
    gown: 'wine',
    owned: ['fjord', 'wine'],
    beard: true,
  })
  const raw = JSON.parse(snapshot(s, 'Legend on b8486d3'))
  raw.time = 1798416000000
  records[houses[faction].id] = raw
}
writeFileSync(target, gzipSync(JSON.stringify({ revision, records }), { level: 9 }), { flag: 'wx' })
