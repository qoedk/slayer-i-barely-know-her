import { test, expect, type Page } from '@playwright/test'
import { commander } from './storyBrowser'
import { play, fromRoute } from './storyPlay'
import { readRecord } from '../src/sim/storyRecords'
import { decode, snapshot } from '../src/match'
import type { Run } from '../src/sim/stories'

const key = (r: Run) => 'ravenfjord.campaign.1.' + r.story
// These fixtures go through tick-based movement, commands and the save reader.
// They start on the closing scene for coverage of narrow playback boundaries.
async function closing(page: Page, r: Run, choice: 'A' | 'B') {
  const { s, b } = play(r, choice)
  expect(b.mode).toBe('won')
  const row = readRecord(
    JSON.stringify({
      version: 1,
      revision: 'film',
      run: { ...r, orders: r.orders + choice },
      battle: b,
      world: snapshot(s, ''),
      history: [],
    }),
    r.story,
  )
  await page.goto('./?campaigns')
  await page.evaluate(({ name, row }) => localStorage.setItem(name, JSON.stringify(row)), {
    name: key(r),
    row,
  })
  await page.reload()
  await page
    .getByText(/^Finish the scene/)
    .first()
    .click()
  await page.locator('.picture canvas[data-shot]').waitFor({ timeout: 55000 })
}
for (const choice of ['A', 'B'] as const)
  test('Keys handed over · ' + choice, async ({ page }, info) => {
    test.setTimeout(175000)
    const r = { ...fromRoute('AAAAABB', 1), hero: 12, friend: 17 }
    const { button, choose, hud, pace, control } = commander(page)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    let file = '',
      tick = 0
    play(r, choice, true, 30, (s, b) => {
      if (b.mode !== 'order' || file) return
      file = JSON.stringify({
        version: 1,
        revision: 'promise',
        run: r,
        battle: b,
        world: snapshot(s, ''),
        history: [],
      })
      tick = s.tick
    })
    expect(tick).toBeGreaterThan(0)
    const book = async () =>
      readRecord((await page.evaluate((k) => localStorage.getItem(k), key(r)))!, r.story)
    const shot = async (id: string) => {
      await expect(page.locator('.picture canvas')).toHaveAttribute('data-shot', id, { timeout: 42000 })
    }
    await page.setViewportSize({ width: 1024, height: 640 })
    if (choice === 'B') await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./?campaigns')
    await page.evaluate(({ key, file }) => localStorage.setItem(key, file), { key: key(r), file })
    await page.goto('./?story=byoc')
    await button('Confirm order').waitFor({ timeout: 46000 })
    expect(decode((await book()).world!).state.tick).toBe(tick)
    await choose(choice === 'A' ? 0 : 1)
    const gate = choice === 'A' ? 'riverGate' : 'hillGate'
    await shot(gate)
    await button('Next').click()
    await shot('spareKeys')
    await page.waitForTimeout(1400)
    await page.screenshot({ path: info.outputPath('promise.jpg'), type: 'jpeg', quality: 94 })
    await page.reload()
    await shot('spareKeys')
    const promise = await book()
    expect(promise.run.orders).toBe('A')
    expect(promise.battle).toMatchObject({ mode: 'pledge', pending: choice, frame: 1 })
    expect(decode(promise.world!).state.tick).toBe(tick)
    expect(promise.battle!.departure!.letters).toEqual([])
    await button('Previous').click()
    await shot(gate)
    for (const id of ['spareKeys', 'captainKeys', 'guestBoat', 'dispatches']) {
      await button('Next').click()
      await shot(id)
    }
    expect(decode((await book()).world!).state.tick).toBe(tick)
    await button('Take command').click()
    await expect(hud).toHaveAttribute('data-phase', '2')
    await pace()
    await control()
    await shot('rowers')
    await page.waitForTimeout(2850)
    await page.screenshot({ path: info.outputPath('arrival.jpg'), type: 'jpeg', quality: 94 })
    const atSea = decode((await book()).world!).state.tick
    await page.reload()
    await shot('rowers')
    const won = await book()
    expect(won.run.orders).toBe('A' + choice)
    expect(decode(won.world!).state.tick).toBe(atSea)
    expect(won.battle?.departure?.sailed).toBeGreaterThan(tick)
    expect(won.history).toEqual([])
    await button('Next chapter').click()
    await shot('heralds')
    expect(decode((await book()).world!).state.tick).toBe(0)
    expect((await book()).run.orders).toBe('A' + choice)
    expect(errors).toEqual([])
  })

test('Library, cast preview, focus and a reload before the first order', async ({ page }, info) => {
  test.setTimeout(165000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const { button } = commander(page)
  await page.goto('./?campaigns')
  await page.waitForSelector('article .cover img')
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: info.outputPath('shelf.png') })
  await page.setViewportSize({ width: 1024, height: 640 })
  const opening = button('New campaign')
  await opening.nth(1).click()
  await page.locator('dialog canvas[data-shot]').waitFor()
  const owner = page.locator('dialog select')
  await owner.selectOption('Autumn')
  await expect(page.locator('.cast-names')).toContainText('Autumn Attitude')
  await page.locator('dialog canvas[data-shot]').waitFor()
  await page.screenshot({ path: info.outputPath('owner.png') })
  await page.keyboard.press('Escape')
  await expect(opening.nth(1)).toBeFocused()
  await opening.first().click()
  await expect(page.locator('.casting select').first()).toBeFocused()
  await page.locator('.casting select').first().selectOption('1')
  await expect(page.locator('.casting select').nth(1)).toHaveValue('0')
  await page.locator('.casting select').nth(1).selectOption('5')
  await page.locator('dialog canvas[data-shot]').waitFor()
  await page.screenshot({ path: info.outputPath('pair.png') })
  await button('Begin').click()
  const canvas = page.locator('.story-film canvas')
  await expect(canvas).toHaveAttribute('data-shot', 'victoryOrder', { timeout: 55000 })
  await expect(button('Next')).toBeFocused()
  await button('Pause scene').click()
  await expect(button('Resume scene')).toHaveAttribute('aria-pressed', 'true')
  await button('Resume scene').click()
  await page.keyboard.press('ArrowRight')
  await expect(canvas).toHaveAttribute('data-shot', 'islandChase')
  await page.reload()
  await expect(canvas).toHaveAttribute('data-shot', 'islandChase', { timeout: 55000 })
  await button('Previous').click()
  await expect(canvas).toHaveAttribute('data-shot', 'victoryOrder')
  await button('Skip scene').click()
  await button('March').waitFor()
  await page.keyboard.press('p')
  await button('Campaign menu').click()
  await page
    .locator('article')
    .first()
    .getByText(/^Chapters ·/)
    .click()
  await expect(page.getByText(/1 · The woman who came back/).last()).toBeVisible()
  await expect(page.locator('.byoc details button:disabled')).toHaveCount(7)
  await expect(page.locator('.byoc')).not.toContainText('First-class postage')
  await expect(page.locator('article').nth(1).getByText('Continue')).toHaveCount(0)
  expect(errors).toEqual([])
})
test('Reduced motion, both eliminations and an archived ending are isolated', async ({ page }, info) => {
  test.setTimeout(185000)
  const { button } = commander(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const r = fromRoute('AAAAAAABBBB', 2)
  for (const choice of ['A', 'B'] as const) {
    await closing(page, r, choice)
    const shots: string[] = []
    const canvas = page.locator('.story-film canvas')
    await expect(button('Pause scene')).toHaveCount(0)
    for (;;) {
      const shot = await canvas.getAttribute('data-shot')
      shots.push(shot!)
      if (['ineligible', 'whoElse', 'foldKiss'].includes(shot!))
        await page.screenshot({ path: info.outputPath(shot + '.png') })
      if (shot === 'whoElse') await expect(page.locator('.passage')).toContainText('Who else has seen that?')
      if (!(await button('Next').count())) break
      await button('Next').click()
      await expect(canvas).not.toHaveAttribute('data-shot', shot!)
    }
    expect(shots.includes('foldKiss')).toBe(choice === 'A')
    expect(shots.includes('whoElse')).toBe(choice === 'B')
    await button('Campaign menu').click()
    await page.waitForURL(/campaigns/)
  }
  const earned = { ...r, orders: 'AABBAAAABBBB' }
  const file = JSON.stringify({ version: 1, revision: 'review', run: earned, history: [earned] })
  await page.evaluate(({ key, file }) => localStorage.setItem(key, file), { key: key(r), file })
  await page.reload()
  const toggle = page.getByText('Ending archive', { exact: true })
  await toggle.click()
  const archived = page.getByRole('button', { name: /There goes the neighbourhood/ })
  await archived.click()
  await page.locator('canvas[data-shot=fringe]').waitFor()
  await page.keyboard.press('Escape')
  await expect(page.locator('dialog[open]')).toHaveCount(0)
  await expect(archived).toBeFocused()
  expect(await page.evaluate((k) => localStorage.getItem(k), key(r))).toBe(file)
})
test('Only IN-10 is fetched, and interruptions and failures leave captions intact', async ({ page }) => {
  test.setTimeout(160000)
  const { button } = commander(page)
  const r = fromRoute('AABAAAABBBB', 10)
  const requests: string[] = []
  page.on('request', (req) => {
    if (/GP-\d+|IN-10|output\//.test(req.url())) requests.push(new URL(req.url()).pathname)
  })
  let delayed = true
  await page.route('**/sari/IN-10.mp3', async (route) => {
    if (delayed) await new Promise((r) => setTimeout(r, 950))
    await route.abort()
  })
  await closing(page, r, 'A')
  await button('Mute').click()
  await button('Next').click()
  await button('Next').click()
  await expect(page.locator('canvas[data-shot=keptKeys]')).toBeVisible()
  await expect(page.locator('.passage')).toContainText('Sari Not Sorry')
  expect(requests).toEqual([])
  await button('Sound on').click()
  await expect.poll(() => requests.length).toBe(1)
  await button('Next').click()
  await expect(page.locator('canvas[data-shot=tapThree]')).toBeVisible()
  await page.waitForTimeout(1000)
  await expect(page.locator('.film-caption [role=alert]')).toHaveCount(0)
  delayed = false
  await button('Previous').click()
  await expect(page.locator('.film-caption [role=alert]')).toBeVisible()
  await expect(page.locator('.passage')).toContainText('Sari Not Sorry')
  expect(requests).toEqual(['/sari/IN-10.mp3', '/sari/IN-10.mp3'])
  await button('Skip scene').click()
  await page.waitForURL(/story=takeover/)
  await expect(page.locator('.story-film')).toHaveAttribute('data-part', 'brief', { timeout: 60000 })
})
for (const opener of ['AAA', 'AAB'])
  test(opener + ' · approved palace line plays through pause and mute once', async ({ page }) => {
    test.setTimeout(155000)
    const { button } = commander(page)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('request', (req) => {
      if (/GP-\d+|output\//.test(req.url())) errors.push(new URL(req.url()).pathname)
    })
    // Listen to the native media element. A clip lives offscreen, so the
    // non-bubbling events cannot be handled on document. Keep playback real.
    await page.addInitScript(() => {
      const clips = new WeakSet<HTMLMediaElement>()
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () {
        if (this.src.endsWith('/sari/IN-10.mp3') && !clips.has(this)) {
          clips.add(this)
          const log = document.documentElement.dataset
          log.clips = String(Number(log.clips || '0') + 1)
          this.addEventListener('playing', () => {
            log.line = 'running'
          })
          this.addEventListener('pause', () => {
            log.line = 'quiet'
            log.still = String(this.currentTime)
          })
          this.addEventListener('ended', () => {
            log.line = 'done'
            log.duration = String(this.duration)
          })
          this.addEventListener('timeupdate', () => {
            log.position = String(this.currentTime)
          })
        }
        return play.call(this)
      }
    })
    await closing(page, fromRoute(opener + 'AAAABBBB', 10), opener === 'AAA' ? 'A' : 'B')
    const root = page.locator('html')
    await button('Next').click()
    await expect(root).not.toHaveAttribute('data-clips', /.+/)
    await button('Next').click()
    await expect(page.locator('canvas[data-shot=keptKeys]')).toBeVisible()
    await expect(page.locator('.passage')).toContainText('She won the palace. I kept the keys.')
    await expect(root).toHaveAttribute('data-line', 'running')
    await expect.poll(async () => Number(await root.getAttribute('data-position'))).toBeGreaterThan(0.06)
    await button('Pause scene').click()
    await expect(root).toHaveAttribute('data-line', 'quiet')
    const still = Number(await root.getAttribute('data-still'))
    expect(still).toBeGreaterThan(0)
    await button('Resume scene').click()
    await expect(root).toHaveAttribute('data-line', 'running')
    await button('Mute').click()
    await expect(root).toHaveAttribute('data-line', 'quiet')
    expect(Number(await root.getAttribute('data-still'))).toBeGreaterThanOrEqual(still)
    await button('Sound on').click()
    await expect(root).toHaveAttribute('data-line', 'done', { timeout: 8500 })
    expect(Number(await root.getAttribute('data-duration'))).toBeGreaterThan(2.6)
    await button('Pause scene').click()
    await button('Resume scene').click()
    await button('Next').click()
    await expect(page.locator('canvas[data-shot=tapThree]')).toBeVisible()
    await expect(root).toHaveAttribute('data-clips', '1')
    await expect(page.locator('.film-caption [role=alert]')).toHaveCount(0)
    expect(errors).toEqual([])
  })

test('River survey uses the live holdings, stops on pause and restores the projector', async ({
  page,
}, info) => {
  test.setTimeout(155000)
  const { button } = commander(page)
  const route = fromRoute('AAAAAAABBBB', 8)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1024, height: 640 })
  await closing(page, route, 'B')
  const aerial = page.locator('.picture.survey canvas')
  await expect(aerial).toHaveAttribute('data-shot', 'riverTitles')
  const record = () => page.evaluate((k) => localStorage.getItem(k), key(route))
  const before = await record()
  for (const [view, court] of [
    ['wharf', 'Yrsa Major'],
    ['mine', 'Autumn Attitude'],
    ['outpost', 'Autumn Attitude'],
    ['crossing', 'Yrsa Major'],
    ['both', 'Both sides of the river'],
  ] as const) {
    await expect(aerial).toHaveAttribute('data-place', view, { timeout: 27000 })
    await expect(page.locator('.picture.survey small')).toContainText(court)
    if (view === 'mine') await button('Pause scene').click()
    await page.waitForTimeout(view === 'mine' ? 1700 : 440)
    await page.screenshot({ path: info.outputPath(view + '.jpg'), type: 'jpeg', quality: 94 })
    if (view === 'mine') {
      await expect(aerial).toHaveAttribute('data-place', 'mine')
      await button('Resume scene').click()
    }
  }
  expect(await record()).toBe(before)
  await button('Next').click()
  await page.locator('canvas[data-shot=marketBridge]').waitFor()
  await button('Previous').click()
  await expect(aerial).toHaveAttribute('data-place', 'wharf')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(aerial).toHaveAttribute('data-place', 'both')
  await expect(button('Pause scene')).toHaveCount(0)
  await page.reload()
  await expect(aerial).toHaveAttribute('data-place', 'both', { timeout: 44000 })
  await button('Next').click()
  await page.locator('canvas[data-shot=marketBridge]').waitFor()
  await button('Next').click()
  await page.locator('canvas[data-shot=stillMirror]').waitFor()
  await button('Next').click()
  await page.locator('canvas[data-shot=toll]').waitFor()
  await page.screenshot({ path: info.outputPath('sign.jpg'), type: 'jpeg', quality: 94 })
  expect(errors).toEqual([])
})
test('River opening returns from a paused survey to the same unplayed ferry', async ({ page }, info) => {
  test.setTimeout(155000)
  const { button, hud } = commander(page)
  const run = fromRoute('AAAAAAABBBB', 8)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize({ width: 1024, height: 640 })
  await page.goto('./?campaigns')
  await page.evaluate(
    ({ name, run }) =>
      localStorage.setItem(
        name,
        JSON.stringify({
          version: 1,
          revision: 'start',
          run,
          history: [],
        }),
      ),
    { name: key(run), run },
  )
  await page.goto('./?story=takeover')
  await page.locator('.picture canvas[data-shot=oneMirror]').waitFor({ timeout: 55000 })
  await button('Next').click()
  const aerial = page.locator('.picture.survey canvas[data-shot=bothBanks]')
  await expect(aerial).toHaveAttribute('data-place', 'mirror')
  await button('Pause scene').click()
  await page.screenshot({ path: info.outputPath('opening.jpg'), type: 'jpeg', quality: 94 })
  await page.reload()
  await expect(aerial).toHaveAttribute('data-place', 'mirror', { timeout: 44000 })
  await expect(aerial).toHaveAttribute('data-place', 'crossing', { timeout: 26000 })
  await expect(aerial).toHaveAttribute('data-place', 'both', { timeout: 26000 })
  await page.screenshot({ path: info.outputPath('banks.jpg'), type: 'jpeg', quality: 94 })
  await button('Skip scene').click()
  await expect(hud).toHaveAttribute('data-phase', '0')
  await expect(hud.locator('button.story-march')).toHaveCount(2)
  await expect(aerial).toHaveCount(0)
  await hud.locator('button.story-march').first().click()
  await page.waitForTimeout(730)
  await expect(hud).toHaveAttribute('data-phase', '0')
  await page.screenshot({ path: info.outputPath('onward.jpg'), type: 'jpeg', quality: 94 })
  expect(errors).toEqual([])
})

for (const river of [true, false])
  test('Post house survey · ' + (river ? 'the tow' : 'the siege'), async ({ page }, info) => {
    test.setTimeout(155000)
    const { button, hud } = commander(page)
    const run = fromRoute(river ? 'AAAAABB' : 'ABAAABB', 2)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width: river ? 1280 : 1024, height: river ? 720 : 640 })
    if (!river) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./?campaigns')
    await page.evaluate(
      ({ name, run }) =>
        localStorage.setItem(name, JSON.stringify({ version: 1, revision: 'start', run, history: [] })),
      { name: key(run), run },
    )
    await page.goto('./?story=byoc')
    for (const shot of ['heralds', 'duplicates', 'marbleHorse', river ? 'towline' : 'siegeYard']) {
      await page.locator('.picture canvas[data-shot=' + shot + ']').waitFor({ timeout: 55000 })
      if (shot === 'duplicates' || !river) {
        await page.waitForTimeout(1060)
        await page.screenshot({ path: info.outputPath(shot + '.jpg'), type: 'jpeg', quality: 94 })
      }
      await button('Next').click()
    }
    const aerial = page.locator('.picture.survey canvas[data-shot=postRoad]')
    const at = async (mark: string) => {
      await expect(aerial).toHaveAttribute('data-place', mark, { timeout: 42000 })
      await page.waitForTimeout(286)
      await page.screenshot({ path: info.outputPath(mark + '.jpg'), type: 'jpeg', quality: 94 })
    }
    if (river) {
      await at('post')
      await button('Pause scene').click()
      await page.waitForTimeout(1440)
      await expect(aerial).toHaveAttribute('data-place', 'post')
      await page.reload()
      await expect(aerial).toHaveAttribute('data-place', 'post', { timeout: 44000 })
      await at('book')
      await at('safe')
    } else await expect(button('Pause scene')).toHaveCount(0)
    await at('route')
    const raw = await page.evaluate((k) => localStorage.getItem(k), key(run))
    const record = readRecord(raw!, run.story)
    expect(record.battle).toMatchObject({ mode: 'brief', phase: 0, frame: 4 })
    expect(decode(record.world!).state.tick).toBe(0)
    await button('Skip scene').click()
    await expect(aerial).toHaveCount(0)
    await expect(hud).toHaveAttribute('data-phase', '0')
    await expect(hud.locator('button.story-march')).toHaveCount(river ? 2 : 1)
    await expect(hud).toContainText(river ? 'Royal barge' : 'Engines')
    await hud.locator('button.story-march').first().click()
    await page.waitForTimeout(760)
    await page.screenshot({ path: info.outputPath('march.jpg'), type: 'jpeg', quality: 94 })
    expect(errors).toEqual([])
  })
