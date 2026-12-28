// This comparison can cover several local variants at the same commit.
// Hash working files together, including the player, decisions and prices.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'

export const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()
const files = execFileSync(
  'git',
  ['ls-files', '-z', 'src/sim', 'src/data', 'src/economy-audit.ts', 'tools/competitive-player.ts'],
  { encoding: 'utf8' },
)
  .split('\0')
  .filter(Boolean)
const digest = createHash('sha256')
for (const path of [...files, 'tools/raid-fixture.ts', 'docs/release/blossom-orders.jsonl']) {
  digest.update(path).update('\0').update(readFileSync(path)).update('\0')
}
export const rivalSource = digest.digest('hex')
