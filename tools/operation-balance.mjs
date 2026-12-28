// bun tools/operation-balance.mjs <output-directory> [mode] [seed] [seconds] [workers]
// Build one frozen test bundle so every worker runs the same simulation, even on a shared checkout.
import { mkdirSync, writeFileSync, readFileSync, appendFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createHash } from 'node:crypto'
import { spawn } from 'node:child_process'
const [folder, mode = '1', seed = '981', seconds = '720', workers = '3'] = process.argv.slice(2)
if (!folder) throw Error('Choose a new results directory')
// Replay just the recorded Blossom Sound setup at two difficulties. Keep
// the historical experiment's idle human and its original placement version.
const blossom = process.argv.includes('--blossom')
if (blossom && (+mode !== 1 || +seed !== 981 || +workers !== 1))
  throw Error('Use output-directory 1 981 720 1 --blossom for the paired rematch')
const dir = resolve(folder)
const bundle = join(dir, 'match.mjs')
if (!process.env.SLAYER_SHARD) {
  mkdirSync(dir, { recursive: true })
  const replace = (src, needle, replacement) => {
    if (src.split(needle).length !== 2) throw Error('Check the test adapter for ' + needle)
    return src.replace(needle, replacement)
  }
  const baseline = process.env.SLAYER_BUNDLE
  if (baseline) writeFileSync(bundle, readFileSync(baseline), { flag: 'wx' })
  else {
    const result = await Bun.build({
      entrypoints: ['tools/operation-match.mjs'],
      target: 'bun',
      plugins: [
        {
          name: 'observer',
          setup(build) {
            build.onLoad({ filter: /\/sim\/(operations|courtCombat)\.ts$/ }, ({ path }) => {
              let src = readFileSync(path, 'utf8')
              if (path.endsWith('/operations.ts')) {
                // The idle human is not an eligible destination. Leave inter-court choices unchanged.
                src = replace(
                  src,
                  "  if (side(s, source) === 'independent') enemies.push(undefined)\n  else if (side(s, source) === 'rival') enemies.unshift(undefined)",
                  '',
                )
                src = replace(
                  src,
                  '  const at = objective.kind ===',
                  '  globalThis.recordSend(s,group,objective)\n  const at = objective.kind ===',
                )
              } else {
                src = replace(
                  src,
                  '    damage.set(key,',
                  '    globalThis.recordStrike(u,court,key,building)\n    damage.set(key,',
                )
              }
              return { contents: src, loader: 'ts' }
            })
          },
        },
      ],
    })
    if (!result.success) throw Error(result.logs.join('\n'))
    const code = await result.outputs[0].text()
    writeFileSync(bundle, code, { flag: 'wx' })
  }
  const code = readFileSync(bundle, 'utf8')
  writeFileSync(
    join(dir, 'run.json'),
    JSON.stringify({
      mode: +mode,
      seed: +seed,
      seconds: +seconds,
      workers: +workers,
      sha256: createHash('sha256').update(code).digest('hex'),
      bun: Bun.version,
    }),
  )
  const jobs = Array.from(
    { length: +workers },
    (_, i) =>
      new Promise((ok, fail) => {
        const child = spawn(process.execPath, [...process.argv.slice(1)], {
          stdio: 'inherit',
          env: { ...process.env, SLAYER_SHARD: String(i + 1) },
        })
        child.on('exit', (code) => (code === 0 ? ok() : fail(Error('Worker exit ' + code))))
      }),
  )
  await Promise.all(jobs)
} else {
  const { match } = await import(bundle)
  const shard = +process.env.SLAYER_SHARD - 1
  if (blossom) {
    for (const temper of [2, 3]) {
      const row = match(6, 2, 1, 981, +seconds, temper, 2)
      writeFileSync(join(dir, 'hoarder-' + temper + '.json'), JSON.stringify(row) + '\n', { flag: 'wx' })
      console.log(temper, row.map, row.style, row.startPositions, row.end, row.winner, row.events.length)
    }
  } else
    for (let i = shard; i < 45; i += +workers) {
      const game = match(i % 9, Math.floor(i / 9), +mode, +seed, +seconds)
      appendFileSync(join(dir, 'games-' + shard + '.jsonl'), JSON.stringify(game) + '\n')
      console.log(i, game.map, game.style, game.end, game.winner, game.events.length)
    }
}
