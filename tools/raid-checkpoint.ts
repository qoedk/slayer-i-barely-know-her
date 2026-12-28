// Run from the unmodified 17bd985 game. See docs/AFTER_RAIDS.md.
import { strict as assert } from 'node:assert'
import { execFileSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
import { settings } from '../src/data/harbour'
import { snapshot } from '../src/match'
import { start, step } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { player } from './competitive-player'

const output = process.argv[2]
if (!output) throw Error('Name the compressed output file')
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
assert(revision.startsWith('17bd985'))
execFileSync('git', ['diff', '--quiet', 'HEAD', '--', 'src', 'tools/competitive-player.ts'])
const s = start({
  ...standard,
  seed: 887,
  terrain: 8,
  temper: 3,
  faction: 16,
  rival: 2,
  battle: 'strategic',
  mode: 0,
  personality: 0,
})
const bot = player(s, 'raid')
while (s.tick < 720 * settings.tick) step(s, s.tick % settings.tick ? [] : bot.order())
const t = s.war.town
assert.equal(t.era, 0)
assert.deepEqual(t.stock, { grain: 8, timber: 3300, ore: 639 })
assert.equal(s.realm.towns.filter((f) => f.outpost && f.hp && !f.ally).length, 2)
const save = JSON.parse(snapshot(s, 'Twelve minutes on the Mount'))
save.time = 0
writeFileSync(output, gzipSync(JSON.stringify({ revision, save })), { flag: 'wx' })
