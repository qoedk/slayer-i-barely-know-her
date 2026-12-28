import { test, expect, type Page } from '@playwright/test'
import { commander } from './storyBrowser'
import { play, fromRoute } from './storyPlay'
import { readRecord } from '../src/sim/storyRecords'
import { start } from '../src/sim/harbour'
import { setupFor, type Run } from '../src/sim/stories'
import { prepare } from '../src/sim/storyBattle'
import { snapshot } from '../src/match'
import { script } from '../src/i18n/storyScript'
import { performanceFor } from '../src/i18n/storyVoices'

const key = 'ravenfjord.campaign.1.takeover'
type Part = 'brief' | 'won' | 'reveal'
// Visit the actual story player. Mid-mission scenes use the simulation
// to reach the cut, including the first elimination and the interview.
async function scene(page: Page, r: Run, part: Part, choice: 'A' | 'B') {
  let file = ''
  const s = start(setupFor(r))
  const b = prepare(s, r)
  const base = { version: 1, revision: 'voices', run: r, history: [] }
  if (part === 'brief') file = JSON.stringify({ ...base, battle: b, world: snapshot(s, '') })
  else {
    const { s: state, b: battle } = play(r, choice, false, 30, (s, b) => {
      if (part === 'reveal' && b.mode === 'reveal')
        file = JSON.stringify({ ...base, battle: b, world: snapshot(s, '') })
    })
    expect(battle.mode).toBe('won')
    if (part === 'won')
      file = JSON.stringify({
        ...base,
        run: { ...r, orders: r.orders + choice },
        battle,
        world: snapshot(state, ''),
      })
  }
  expect(readRecord(file, r.story).battle?.mode).toBe(part)
  await page.goto('./?campaigns')
  await page.evaluate(({ key, file }) => localStorage.setItem(key, file), { key, file })
  await page.goto('./?story=takeover')
  await expect(page.locator('.story-film')).toHaveAttribute('data-part', part, { timeout: 55000 })
}

const cases = [
  [1, 'won', 'Both', 'A', 'GP-07'],
  [2, 'brief', 'Both', 'A', 'GP-04'],
  [3, 'won', 'Both', 'A', ''],
  [3, 'won', 'Both', 'B', 'GP-40'],
  [7, 'reveal', 'Autumn', 'A', 'GP-41 GP-42 GP-43'],
  [8, 'brief', 'Yrsa', 'B', 'GP-26'],
  [8, 'won', 'Both', 'A', 'GP-45'],
  [9, 'won', 'Yrsa', 'A', 'GP-44'],
  [9, 'won', 'Autumn', 'B', ''],
  [9, 'won', 'Both', 'B', ''],
  [11, 'brief', 'Both', 'B', 'GP-32 GP-46'],
] as const

for (const [chapter, part, owner, choice, ids] of cases)
  test('Garden Party dialogue · ' + [chapter, part, owner, choice].join(' · '), async ({ page }, info) => {
    test.setTimeout(155000)
    const r = { ...fromRoute('AAAAAAABBBB', chapter - 1), owner }
    const { button } = commander(page)
    const issues: string[] = [],
      requested: string[] = []
    page.on('pageerror', (err) => issues.push(err.message))
    page.on('request', (req) => {
      const f = new URL(req.url()).pathname
      if (f.includes('/output/') || f.includes('/sari/IN-10.')) issues.push(f)
      if (f.includes('GP-')) requested.push(f)
    })
    // Observe media on its native element without mocking the player or
    // replacing the response. A request on its own doesn't prove playback.
    await page.addInitScript(() => {
      const seen = new WeakSet<HTMLMediaElement>()
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () {
        if (this.src.includes('/takeover/GP-') && !seen.has(this)) {
          const id = this.src.split('/').pop()!.split('.')[0]!
          seen.add(this)
          const log = document.documentElement.dataset
          log.speeches = (log.speeches ? log.speeches + ' ' : '') + id
          this.addEventListener('ended', () => {
            log.durations = (log.durations ? log.durations + ' ' : '') + this.duration
            log.spoken = (log.spoken ? log.spoken + ' ' : '') + id
          })
        }
        return play.call(this)
      }
    })
    if (owner === 'Autumn') await page.emulateMedia({ reducedMotion: 'reduce' })
    await scene(page, r, part, choice)
    const cuts = script(r, part, choice),
      played: string[] = []
    const doc = page.locator('html')
    for (const [i, beat] of cuts.entries()) {
      if (i > 0) await button('Next').click()
      await expect(page.locator('.story-film canvas')).toHaveAttribute('data-shot', beat.shot, {
        timeout: 27000,
      })
      if (!beat.cue) continue
      played.push(beat.cue)
      const voice = performanceFor(beat.cue)
      await expect(page.locator('.passage strong')).toHaveText(voice.speaker)
      await expect(page.locator('.passage')).toContainText(voice.text)
      await expect(doc).toHaveAttribute('data-spoken', played.join(' '), { timeout: 17000 })
      await expect(page.locator('.film-caption [role=alert]')).toHaveCount(0)
      await page.screenshot({ path: info.outputPath(beat.cue + '.jpg'), type: 'jpeg', quality: 92 })
    }
    expect(played.join(' ')).toBe(ids)
    expect((await doc.getAttribute('data-speeches')) ?? '').toBe(ids)
    const durations = (await doc.getAttribute('data-durations'))?.split(' ').map(Number) ?? []
    expect(durations).toHaveLength(played.length)
    expect(durations.every((d) => Number.isFinite(d) && d > 1)).toBe(true)
    expect([...new Set(requested)]).toEqual(played.map((k) => '/takeover/' + k + '.mp3'))
    expect(issues).toEqual([])
    console.log('Played', chapter, part, owner, choice, ids || 'silent', durations)
  })
