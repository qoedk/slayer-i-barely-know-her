import { houses } from './data/dynasty'
import { headlineWeights, historySize } from './data/loading'
import { generalHeadlines, courtHeadlines, messageFrom } from './i18n/loading'
import { courtFor } from './i18n/registry'
import { en } from './i18n/en'
import { Crest } from './icons'
import type { Setup } from './sim/realm'

type Source = keyof typeof headlineWeights
type Match = Pick<Setup, 'faction' | 'rival'>
export function pickHeadline(setup: Match | undefined, recent: string[], random = Math.random) {
  const pools: { source: Source; lines: string[] }[] = []
  function add(source: Source, lines: string[]) {
    const eligible = lines.filter((line) => !recent.includes(line))
    if (eligible.length) pools.push({ source, lines: eligible })
  }
  // Ten general lines always leave at least two choices.
  add('general', generalHeadlines)
  if (setup) {
    const home = houses[setup.faction ?? 0]
    const rival = setup.rival === undefined ? undefined : houses[setup.rival]
    if (home) add('home', courtHeadlines[home.id].home)
    if (rival) add('rival', courtHeadlines[rival.id].rival)
  }
  let roll = random() * pools.reduce((sum, p) => sum + headlineWeights[p.source], 0)
  const pool = pools.find((p) => (roll -= headlineWeights[p.source]) < 0)!
  return { source: pool.source, line: pool.lines[Math.floor(random() * pool.lines.length)]! }
}

const key = 'ravenfjord.loading.v1'
let recent: string[] = []
export function drawHeadline(setup?: Match) {
  for (const storage of ['localStorage', 'sessionStorage'] as const) {
    try {
      const raw = window[storage].getItem(key)
      let saved: unknown
      try {
        saved = raw && JSON.parse(raw)
      } catch {
        // Replace an unreadable history on this draw.
      }
      if (Array.isArray(saved)) recent = saved.filter((v) => typeof v === 'string').slice(-historySize)
      const choice = pickHeadline(setup, recent)
      const next = [...recent, choice.line].slice(-historySize)
      window[storage].setItem(key, JSON.stringify(next))
      recent = next
      return choice
    } catch {
      /* Private browsing must never block play. */
    }
  }
  const choice = pickHeadline(setup, recent)
  recent = [...recent, choice.line].slice(-historySize)
  return choice
}

// Called once per launch. Reuse this element across the engine import and first frame.
export function matchLoader(setup?: Match) {
  const { source, line } = drawHeadline(setup)
  const court = source === 'general' ? undefined : courtFor(source === 'home' ? setup?.faction : setup?.rival)
  return (
    <div class="loading" role="status" data-source={source} style={{ '--gold': court?.theme.gold }}>
      <Crest id={court ? 4 : 2} banner={court?.banner} />
      <strong>{line}</strong>
      <small>{court ? (source === 'rival' ? messageFrom(court.label) : court.label) : en.loading}</small>
    </div>
  )
}
