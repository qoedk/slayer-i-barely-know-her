// Home, casting, all eighteen earlier missions, and the six earned battles.
// On B restore the browser profile that just earned A. Use the actual chapter
// list and replay warning. No direct writes to the storage or game state.
import { test, expect, type Page, type TestInfo } from '@playwright/test'
import { commander } from '../tests/storyBrowser'
import { mkdirSync, appendFileSync } from 'node:fs'
import { join } from 'node:path'

const profiles = process.env.CAMPAIGN_PROFILES ?? 'playwright-report/campaigns/profiles'
mkdirSync(profiles, { recursive: true })
const trials = [
  ['BAAAABB', 'Crown', 'originals'],
  ['AAAAABB', 'Courts', 'twoHundred'],
  ['AABAABB', 'Pact', 'dance'],
  ['AAAAAAABBBB', 'Judges', 'nextChair'],
  ['AAAAAAAABBB', 'Crowd', 'keepCool'],
  ['AAABAAAABBB', 'Street', 'voluntary'],
] as const
const owner = process.env.CAMPAIGN_OWNER ?? 'Both'
const ally = process.env.CAMPAIGN_ALLY ?? '1'
const manualShots = new Set([
  'sleeve',
  'pretend',
  'herFlag',
  'twoOffcuts',
  'spareKeys',
  'captainKeys',
  'guestBoat',
  'dispatches',
  'oneMirror',
  'bothBanks',
  'riverTitles',
  'toll',
  'hedgeMove',
  'yrsaDeeds',
  'measured',
  'foldKiss',
  'whoElse',
  'ineligible',
  'tapThree',
  'keptKeys',
  'turnAgain',
  'shields',
  'pinch',
  'deepBow',
  'raisedBeam',
  'voluntary',
  'dance',
  'originals',
  'diamondPrize',
])
async function runThrough(
  page: Page,
  info: TestInfo,
  route: string,
  title: string,
  punchline: string,
  tactic: 'A' | 'B',
) {
  const byoc = route.length === 7,
    story = byoc ? 'byoc' : 'takeover',
    prefix = 'ravenfjord.campaign.1.' + story
  const errors: string[] = [],
    requests: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (req) => {
    if (/\.mp3|output\//.test(req.url())) requests.push(new URL(req.url()).pathname)
  })
  const log = (row: object) => appendFileSync(info.outputPath('events.jsonl'), JSON.stringify(row) + '\n')
  const { hud, button, dialog, pace, control, choose } = commander(page)
  let index = tactic === 'A' ? 0 : route.length
  const snap = (name: string) =>
    page.screenshot({
      path: info.outputPath(String(index + 1).padStart(2, '0') + '-' + name + '.jpg'),
      type: 'jpeg',
      quality: 90,
    })
  async function saved() {
    return page.evaluate((key) => {
      const row = JSON.parse(localStorage.getItem(key)!) as {
        run: { orders: string; seed: number; story: string }
        world?: string
        history: { orders: string }[]
        battle?: { phase: number; mode: string; pending?: string; activeCourt?: number; frame?: number }
      }
      const saved = row.world ? JSON.parse(row.world).state : null
      return {
        run: row.run,
        tick: saved?.tick,
        setup: saved?.realm.setup,
        phase: row.battle?.phase,
        mode: row.battle?.mode,
        pending: row.battle?.pending,
        active: row.battle?.activeCourt,
        frame: row.battle?.frame,
        awards: row.history.map((h) => h.orders),
      }
    }, prefix)
  }
  const exposure = page.locator('.story-film canvas[data-shot]')
  const film = page.locator('.story-film')
  async function scene(final = false) {
    const done = new Set<string>()
    for (let n = 0; n < 28; n++) {
      await exposure.waitFor({ timeout: 45000 })
      const shot = (await exposure.getAttribute('data-shot'))!
      expect(done.has(shot), shot).toBe(false)
      done.add(shot)
      await expect(page.locator('.film-caption .passage')).toBeVisible()
      if (final && tactic === 'B' && n === 1) {
        // A runs uninterrupted. On the earned replay the first ending
        // must survive keyboard navigation and a reload during the second.
        const checkpoint = await saved()
        expect(checkpoint.frame).toBe(n)
        expect(checkpoint.awards).toContain(route + 'A')
        await expect(button('Next')).toBeFocused()
        await page.keyboard.press('ArrowLeft')
        await expect(exposure).toHaveAttribute('data-shot', [...done][0]!)
        await page.keyboard.press('ArrowRight')
        await expect(exposure).toHaveAttribute('data-shot', shot)
        await expect.poll(saved).toEqual(checkpoint)
        await page.reload()
        await expect(exposure).toHaveAttribute('data-shot', shot, { timeout: 60000 })
        await expect(button('Next')).toBeFocused()
        await expect(page.locator('.film-caption .passage')).toBeVisible()
        expect(await saved()).toEqual(checkpoint)
        log({ chapter: index + 1, reloaded: shot, tick: checkpoint.tick })
      }
      log({ chapter: index + 1, shot, caption: await page.locator('.film-caption').innerText() })
      if (final || manualShots.has(shot)) {
        await page.waitForTimeout(
          shot === 'dance' ? 5680 : shot === 'slowTurn' ? 5030 : shot === 'voluntary' ? 1640 : 2580,
        )
        await snap(shot)
      }
      if (!(await button('Next').count())) return shot
      await button('Next').click()
      await expect(exposure).not.toHaveAttribute('data-shot', shot)
    }
    throw Error('No last page')
  }
  try {
    await page.goto('./?menu')
    await button('Campaigns').click()
    if (tactic === 'A') {
      await button('New campaign')
        .nth(byoc ? 0 : 1)
        .click()
      const casting = page.locator('.casting select')
      if (byoc) {
        await casting.first().selectOption('2')
        await casting.nth(1).selectOption(ally)
      } else await casting.first().selectOption(owner)
      await page.locator('.casting canvas[data-shot]').waitFor()
      await snap('cast')
      await button('Begin').click()
    } else {
      const pane = page.locator('article.' + story)
      expect((await saved()).run.orders).toBe(route + 'A')
      await pane.getByText(/^Chapters ·/).click()
      const replay = pane.locator('details').first().getByRole('button').last()
      page.once('dialog', (dialog) => dialog.accept())
      await replay.click()
    }
    for (; index <= route.length; index++) {
      const final = index === route.length
      await expect(film).toHaveAttribute('data-part', 'brief', { timeout: 75000 })
      await exposure.waitFor({ timeout: 40000 })
      const before = await saved()
      expect(before.run.orders).toBe(route.slice(0, index))
      log({ chapter: index + 1, enter: before })
      console.log(title, tactic, index + 1, 'brief', before.run.orders, before.run.seed)
      await snap('brief')
      if (final) await scene()
      const open = button(final ? 'Take command' : 'Skip scene')
      await open.click()
      let fast = false,
        chosen = false
      for (let stage = 0; stage < 26; stage++) {
        await hud.or(dialog).first().waitFor({ timeout: 30000 })
        if (await hud.isVisible()) {
          if (!fast) {
            await pace()
            fast = true
          }
          await control(async (phase) => {
            await snap('phase-' + phase)
            log({
              chapter: index + 1,
              objective: phase,
              progress: await saved(),
              status: (await hud.isVisible())
                ? await hud.innerText({ timeout: 1000 }).catch(() => undefined)
                : undefined,
            })
          })
          continue
        }
        if (await button('Confirm order').count()) {
          expect(chosen).toBe(false)
          await snap('order')
          await choose((final ? tactic : route[index]) === 'A' ? 0 : 1)
          chosen = true
          continue
        }
        const part = await film.getAttribute('data-part', { timeout: 4000 }).catch(() => null)
        if (part === 'pledge') {
          await scene()
          await button('Take command').click()
          continue
        }
        if (part === 'reveal') {
          await scene()
          await button('Give the order').click()
          continue
        }
        if (part !== 'won') throw Error('Unexpected chapter state ' + (await dialog.innerText()))
        break
      }
      expect(chosen).toBe(true)
      await expect(film).toHaveAttribute('data-part', 'won')
      const win = await saved()
      expect(win.run.orders).toBe((route + tactic).slice(0, index + 1))
      log({ chapter: index + 1, won: win })
      console.log(title, tactic, index + 1, 'won', win.run.orders, win.tick)
      if (final) {
        expect(await scene(true)).toBe(punchline)
        await button('Campaigns').click()
        await page.waitForURL(/campaigns/)
      } else {
        await scene()
        await Promise.all([page.waitForEvent('framenavigated'), button('Next chapter').click()])
      }
    }
    const done = await saved()
    expect(done.awards).toContain(route + tactic)
    if (tactic === 'B') expect(done.awards).toContain(route + 'A')
    await page.getByText('Ending archive', { exact: true }).click()
    await page
      .locator('article.' + story + ' details')
      .last()
      .getByRole('button')
      .first()
      .click()
    await exposure.waitFor()
    await snap('review')
    await button('Back').click()
    expect(await saved()).toEqual(done)
    if (tactic === 'A') await page.context().storageState({ path: join(profiles, title + '.json') })
    expect(errors).toEqual([])
    expect(requests.filter((path) => /output\//.test(path))).toEqual([])
    for (const path of requests.filter((p) => /GP-/.test(p))) {
      expect(story).toBe('takeover')
      expect(path).toMatch(/\/takeover\/GP-(04|07|26|32|4[0-6])\.mp3$/)
    }
    log({ done, errors, requests })
  } catch (e) {
    await snap('fault').catch(() => undefined)
    log({ fault: String(e), errors, requests, last: await saved().catch(() => undefined) })
    throw e
  }
}
for (const tactic of ['A', 'B'] as const) {
  for (const [route, title, last] of trials) {
    test.describe(title + ' ' + tactic, () => {
      if (tactic === 'B') test.use({ storageState: join(profiles, title + '.json') })
      test(tactic === 'A' ? 'from home' : 'replay earned battle', async ({ page }, info) => {
        await runThrough(page, info, route, title, last, tactic)
      })
    })
  }
}
