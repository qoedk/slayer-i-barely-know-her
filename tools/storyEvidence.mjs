// Extract just the route, timing and cast. Keep browser profiles, recordings,
// local storage and session tokens in the private Playwright report directory.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const [story, ...sources] = process.argv.slice(2)
if (!['byoc', 'takeover'].includes(story) || !sources.length)
  throw Error('bun tools/storyEvidence.mjs byoc|takeover <report folders>')
console.log(
  'ending,trial,chapter,history,seed,owner,hero,friend,rival,mode,temper,personality,terrain,starts,theatre,command,opposition,lastCommand,phases,entry,won,awards,lastShot',
)
for (const source of sources) {
  for (const entry of readdirSync(source).sort()) {
    if (!entry.startsWith('storyJourney-')) continue
    const events = readFileSync(join(source, entry, 'events.jsonl'), 'utf8')
      .trim()
      .split('\n')
      .map((line) => JSON.parse(line))
    const { done, errors } = events.at(-1)
    if (!done || done.run.story !== story) continue
    const result = entry.split('-')[1]
    if (errors.length || !done.awards.includes(done.run.orders)) throw Error(entry)
    const chapters = events.filter((row) => row.won)
    const trial = done.run.orders.endsWith('B') ? 'replay' : 'home'
    if (chapters.length !== (trial === 'replay' ? 1 : done.run.orders.length)) throw Error(entry)
    for (const { chapter, won } of chapters) {
      const current = events.filter((row) => row.chapter === chapter)
      const { tick } = current.find((row) => row.enter).enter
      const { run, setup, active, phase, awards } = won
      if (run.orders !== done.run.orders.slice(0, chapter) || won.mode !== 'won') throw Error(entry)
      const last = current.findLast((row) => row.shot)?.shot ?? '-'
      console.log(
        [
          result,
          trial,
          chapter,
          run.orders,
          run.seed,
          run.owner,
          run.hero,
          run.friend,
          run.rival,
          setup.mode,
          setup.temper,
          setup.personality,
          setup.terrain,
          setup.starts,
          setup.theatre,
          setup.faction,
          setup.rival,
          active ?? setup.faction,
          phase,
          tick,
          won.tick,
          awards.length,
          last,
        ].join(','),
      )
    }
  }
}
