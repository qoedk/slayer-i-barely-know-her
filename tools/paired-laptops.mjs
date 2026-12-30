// Alternate the two supplied builds on one machine. C uses the candidate
// with the browser's default GPU preference. Never change user settings.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const [, , baseline, candidate, root, group = 'idle', mode, stage] = process.argv
if (
  !baseline ||
  !candidate ||
  !root ||
  !['idle', 'scenes', 'formations', 'visual', 'crossing', 'power'].includes(group)
)
  throw Error('Provide baseline and candidate build directories, a new output directory and test group')
const discharge = mode === '--battery' && group === 'power'
if (
  mode !== undefined &&
  !discharge &&
  !(mode === '--ac' && group === 'power') &&
  (mode !== '--peaceful' || group !== 'crossing')
)
  throw Error('Use --peaceful only for crossing and --ac or --battery only for power')
if (stage && (group !== 'power' || !['menu', 'harbour', 'pause', 'options', 'resumed'].includes(stage)))
  throw Error('Name one measured stage of the power run')
const versions = {}
const paths = { A: baseline, B: candidate, C: candidate }
for (const [k, v] of Object.entries(paths)) {
  versions[k] = readFileSync(join(v, 'index.html'), 'utf8').match(/id="revision">([^<]+)</)?.[1]
  if (!versions[k]) throw Error('Build ID missing from ' + v)
}
mkdirSync(root, { recursive: true })
// A shared file is optional for comparisons of the two shipping defaults.
// If present, prevent resuming any group with a different set of slots.
const openings = join(root, 'openings.json')
if (existsSync(openings)) {
  const file = readFileSync(openings)
  const { source, slots } = JSON.parse(file)
  if (source !== versions.A.split(' · ').at(-1)) throw Error('Opening slots must come from the earlier build')
  for (const id of ['idle', 'coast', 'delta', 'japan', 'egypt', 'mexicana'])
    if (JSON.parse(slots[id]).state.tick !== 0) throw Error('Opening is not at tick zero')
  versions.openings = createHash('sha256').update(file).digest('hex')
}
if (mode === '--peaceful') {
  if (!versions.openings) throw Error('The peaceful control needs the matched opening file')
  versions.crossing = 'idle-105-137'
}
if (discharge) versions.power = 'battery'
if (stage) versions.stage = stage
const manifest = join(root, 'builds.json')
if (existsSync(manifest)) {
  if (readFileSync(manifest, 'utf8') !== JSON.stringify(versions))
    throw Error('Choose a new results directory when changing builds')
} else writeFileSync(manifest, JSON.stringify(versions), { flag: 'wx' })
console.log('Builds', versions)
const series = ['A1', 'B1', 'C1', 'C2', 'B2', 'A2', 'A3', 'B3', 'C3']
for (const label of series) {
  const version = label[0],
    input = paths[version],
    output = join(root, group + '-' + label),
    idle = group === 'idle' || group === 'power'
  const hint = version === 'C' ? 'default' : 'as-shipped'
  const report = join(output, idle ? 'measurements.json' : 'report.json')
  if (existsSync(report)) {
    const previous = JSON.parse(readFileSync(report, 'utf8'))
    if (previous.revision !== versions[version]) throw Error('Wrong revision in ' + report)
    if (previous.complete) continue
  }
  console.log(group, label, versions[version], hint, new Date().toISOString())
  const args = idle
    ? ['tools/laptop-profile.mjs', input, output, 'idle', '8', hint]
    : ['tools/performance.mjs', input, output]
  if (group === 'power') {
    args.push(discharge ? '--mac-battery' : '--mac-ac')
    if (stage) args.push('--meter-stage=' + stage)
  }
  const env = { ...process.env, QUALITY: 'medium', SAMPLE_MS: '15000', MATCH_STANCE: '1' }
  for (const option of [
    'MATCH_OPENINGS',
    'POWER_HINT',
    'LAUNCH_PROFILE',
    'TIMING_ONLY',
    'SCENES',
    'VISUAL_ONLY',
    'PASSES',
    'REVIEW',
    'CROSSING',
    'PEACEFUL_CROSSING',
    'REPEAT',
    'PROFILE',
  ])
    delete env[option]
  if (versions.openings) env.MATCH_OPENINGS = openings
  if (hint === 'default') env.POWER_HINT = 'default'
  if (group === 'scenes')
    Object.assign(env, { TIMING_ONLY: '1', LAUNCH_PROFILE: '1', SCENES: 'harbour,zoom,forest300,battle' })
  if (group === 'formations')
    Object.assign(env, {
      TIMING_ONLY: '1',
      SCENES: 'forest52,forest64,forest72,forest100,forest150,forest200,forest300',
    })
  if (group === 'visual') Object.assign(env, { VISUAL_ONLY: '1', PASSES: '1', REVIEW: '1' })
  if (group === 'crossing') Object.assign(env, { TIMING_ONLY: '1', CROSSING: '1', SCENES: 'crossing' })
  if (mode === '--peaceful') env.PEACEFUL_CROSSING = '1'
  execFileSync(process.execPath, args, { env, stdio: 'inherit' })
  const result = JSON.parse(readFileSync(report, 'utf8'))
  if (result.revision !== versions[version]) throw Error('Unexpected game revision in ' + report)
  if (!result.complete) throw Error('Incomplete measurements in ' + report)
}
