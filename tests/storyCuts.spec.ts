import { test, expect, type Page } from '@playwright/test'
import { commander, listenForEscape } from './storyBrowser'
import { play, fromRoute } from './storyPlay'
import { readRecord } from '../src/sim/storyRecords'
import { decode, snapshot } from '../src/match'
import { setupFor, type Run } from '../src/sim/stories'
import { storyName } from '../src/i18n/storyCast'
import { start } from '../src/sim/harbour'
import { prepare } from '../src/sim/storyBattle'

const key = (r: Run) => 'ravenfjord.campaign.1.' + r.story
async function holdFrames(page: Page) {
  await page.evaluate(() => {
    const request = window.requestAnimationFrame.bind(window)
    const hold = document.documentElement.dataset
    hold.still = 'yes'
    window.requestAnimationFrame = (paint) =>
      request(function delayed(time) {
        if (hold.still) request(delayed)
        else {
          window.requestAnimationFrame = request
          paint(time)
        }
      })
  })
}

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

test('The supper evidence and both ways out keep their cast, order and controls', async ({ page }, info) => {
  test.setTimeout(235000)
  await listenForEscape(page)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const film = page.locator('.story-film')
  const canvas = film.locator('canvas[data-shot]')
  const caption = film.locator('.film-caption .passage')
  const next = film.locator('.film-controls .gold')
  async function still(shot: string) {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(film.getByRole('button', { name: 'Pause scene' })).toHaveCount(0)
    await expect(canvas).toHaveAttribute('data-shot', shot)
    await page.screenshot({ path: info.outputPath(shot + '-still.jpg'), type: 'jpeg', quality: 93 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
  }
  async function check(shot: string, text: RegExp, wait = 0) {
    await expect(canvas).toHaveAttribute('data-shot', shot, { timeout: 50000 })
    await expect(caption).toHaveText(text)
    await expect(next).toBeFocused()
    const blocked = await film.locator('button:enabled').evaluateAll((buttons) =>
      buttons
        .filter((b) => {
          const r = b.getBoundingClientRect()
          return !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
        })
        .map((b) => b.textContent),
    )
    expect(blocked).toEqual([])
    if (wait) await page.waitForTimeout(wait)
    await page.screenshot({
      path: info.outputPath(shot + '-' + page.viewportSize()!.width + '.jpg'),
      type: 'jpeg',
      quality: 93,
    })
  }
  for (const small of [false, true]) {
    const r = small
      ? { ...fromRoute('BAAABAB', 5), hero: 13, friend: 18 }
      : { ...fromRoute('AAAAABB', 5), hero: 14, friend: 19 }
    const choice = small ? 'B' : 'A'
    await page.setViewportSize(small ? { width: 1024, height: 640 } : { width: 1280, height: 720 })
    await page.emulateMedia({ reducedMotion: small ? 'reduce' : 'no-preference' })
    const s = start(setupFor(r))
    const b = prepare(s, r)
    const file = JSON.stringify({
      version: 1,
      revision: 'start',
      run: r,
      battle: b,
      world: snapshot(s, ''),
      history: [],
    })
    expect(readRecord(file, r.story).battle?.mode).toBe('brief')
    await page.goto('./?campaigns')
    await page.evaluate(({ name, file }) => localStorage.setItem(name, file), { name: key(r), file })
    await page.goto('./?story=byoc')
    await check('turncoats', /turn their cloaks/)
    await page.keyboard.press('ArrowRight')
    await check('handoverSketch', /handing her the spare keys/)
    await page.keyboard.press('ArrowRight')
    await check('mirror', /Inside is a mirror/, small ? 0 : 2800)
    await page.keyboard.press('ArrowRight')
    await check('reversePlate', /original plate/, small ? 0 : 3150)
    await page.keyboard.press('ArrowRight')
    await check('dedication', /Your signature/)
    await page.keyboard.press('ArrowLeft')
    await expect(canvas).toHaveAttribute('data-shot', 'reversePlate')
    await page.keyboard.press('ArrowRight')
    await expect(canvas).toHaveAttribute('data-shot', 'dedication')
    await page.reload()
    await check('dedication', /You signed it/)
    await page.keyboard.press('ArrowRight')
    if (small) await check('sealPass', /through the gallery/)
    else {
      await check('tableCover', /guests hold the line/)
      await page.keyboard.press('ArrowRight')
      await check('backTurned', /exactly four beats/, 3900)
      await expect(page.locator('html')).toHaveAttribute('data-turns', '++++', { timeout: 9500 })
      await still('backTurned')
    }
    await closing(page, r, choice)
    if (small) await check('breachRide', /stable court/)
    else {
      await check('gunsHome', /guns on the blockade/, 1500)
      await expect(page.locator('html')).toHaveAttribute('data-shots', '+', { timeout: 6500 })
      await still('gunsHome')
    }
    await page.keyboard.press('ArrowRight')
    await check('throneLoaded', /Queenless Throne/, small ? 0 : 1950)
    await page.keyboard.press('ArrowRight')
    await check('stagehands', /turning the sun up/, small ? 0 : 4220)
    const book = readRecord((await page.evaluate((k) => localStorage.getItem(k), key(r)))!, r.story)
    expect(book.run.orders).toBe(r.orders + choice)
    expect(book.run.friend).toBe(r.friend)
    expect(book.history).toEqual([])
  }
  expect(errors).toEqual([])
})

for (const lock of [false, true])
  test(
    lock
      ? 'The rival dives before the splash, with a pause and a saved reveal'
      : 'The last passenger boards before her shoe splashes, including after a pause',
    async ({ page }, info) => {
      test.setTimeout(110000)
      const r = { ...fromRoute('AABAABB', lock ? 3 : 0), hero: 14, friend: 19 }
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await listenForEscape(page)
      let file = ''
      play(r, 'A', true, 30, (s, b) => {
        if (b.mode === 'reveal' && !file)
          file = JSON.stringify({
            version: 1,
            revision: 'boarding',
            run: r,
            battle: b,
            world: snapshot(s, ''),
            history: [],
          })
      })
      const cast = readRecord(file, r.story).battle!
      if (lock) expect(cast.crewIds).toHaveLength(2)
      else expect(cast.roll).toHaveLength(6)
      await page.addInitScript(
        ({ name, file }) => {
          // A reload must use what the player reached, including a failed save.
          if (sessionStorage.getItem('placed')) return
          localStorage.setItem(name, file)
          sessionStorage.setItem('placed', 'yes')
        },
        { name: key(r), file },
      )
      await page.goto('./?story=byoc')
      const film = page.locator('.story-film'),
        canvas = film.locator('canvas')
      const shot = async (id: string) => expect(canvas).toHaveAttribute('data-shot', id, { timeout: 36000 })
      const save = async (name: string) =>
        page.screenshot({ path: info.outputPath(name + '.jpg'), type: 'jpeg', quality: 94 })
      const log = page.locator('html')
      const action = lock ? 'auntOverboard' : 'rescue'
      const next = lock ? 'wetPlates' : 'shoeBack'
      if (!lock) {
        await shot('returnShip')
        await page.keyboard.press('ArrowRight')
        await shot('volley')
        await page.keyboard.press('ArrowRight')
      }
      await shot(action)
      await expect(film.locator('.passage')).toHaveText(lock ? /rival dives/ : /baker is last aboard/)
      await page.waitForTimeout(lock ? 374 : 1250)
      await page.keyboard.press('Escape')
      await expect(film.locator('button[aria-pressed=true]')).toBeVisible()
      await save('crossing')
      await page.waitForTimeout(3250)
      await expect(log).not.toHaveAttribute('data-splashes', /./)
      // Resume with no animation frames. A wall timer alone would splash
      // while the rival was on the quay or the baker was still on the ramp.
      await holdFrames(page)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(4400)
      const status = await page.evaluate(() => {
        const log = document.documentElement.dataset
        delete log.still
        return [
          document.querySelector('.story-film button[aria-pressed]')?.getAttribute('aria-pressed'),
          log.splashes ?? '',
        ]
      })
      expect(status).toEqual(['false', ''])
      await expect(log).toHaveAttribute('data-splashes', '+', { timeout: 15000 })
      await save(lock ? 'dive' : 'shoe')
      await page.keyboard.press('ArrowRight')
      await shot(next)
      await page.setViewportSize({ width: 1024, height: 640 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.keyboard.press('ArrowLeft')
      await shot(action)
      await expect(film.getByRole('button', { name: 'Pause scene' })).toHaveCount(0)
      await save('crossing-still')
      await page.keyboard.press('ArrowRight')
      await shot(next)
      await page.waitForTimeout(4300)
      await expect(log).toHaveAttribute('data-splashes', '+')
      if (lock) {
        await save('plates')
        for (const id of ['peel', 'falseFloor', 'blankFace']) {
          await page.keyboard.press('ArrowRight')
          await shot(id)
          await save(id)
        }
        const before = await page.evaluate((k) => localStorage.getItem(k), key(r))
        expect(readRecord(before!, r.story).battle?.frame).toBe(4)
        await page.reload()
        await shot('blankFace')
        await expect(film.locator('.passage')).toHaveText(/finish it from life/)
        const latest = readRecord((await page.evaluate((k) => localStorage.getItem(k), key(r)))!, r.story)
        expect(latest.run).toEqual(r)
        expect(latest.battle?.frame).toBe(4)
        expect(latest.battle?.pending).toBeUndefined()
      }
      expect(errors).toEqual([])
    },
  )

for (const choice of ['A', 'B'] as const) {
  test('Return to Sender keeps the reveal and fifth order · ' + choice, async ({ page }, info) => {
    test.setTimeout(155000)
    const wide = choice === 'B'
    const r = wide
      ? { ...fromRoute('AAAABBB', 4), hero: 14, friend: 19, rival: 2 }
      : { ...fromRoute('ABBBABB', 4), hero: 0, friend: 18, rival: 9 }
    const { button, choose } = commander(page)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    let file = '',
      tick = 0
    play(r, choice, true, 30, (s, b) => {
      if (b.mode !== 'reveal' || file) return
      file = JSON.stringify({
        version: 1,
        revision: 'aviary',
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
    const film = page.locator('.story-film')
    const passage = film.locator('.passage')
    const shot = async (id: string) =>
      expect(film.locator('canvas')).toHaveAttribute('data-shot', id, { timeout: 42000 })
    const save = async (id: string) =>
      page.screenshot({ path: info.outputPath(id + '.jpg'), type: 'jpeg', quality: 94 })
    const advance = async (id: string) => {
      await page.keyboard.press('ArrowRight')
      await shot(id)
      if (id !== 'herFlag') await expect(passage).not.toContainText('The flag belongs to')
      await expect(button('Confirm order')).toHaveCount(0)
    }
    await page.setViewportSize(wide ? { width: 1440, height: 900 } : { width: 1024, height: 640 })
    if (!wide) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('./?campaigns')
    await page.evaluate(({ name, file }) => localStorage.setItem(name, file), { name: key(r), file })
    await page.reload()
    const volume = page.locator('.volume.byoc')
    await volume.locator('summary').first().click()
    const future = volume.locator('details button[disabled]')
    await expect(future).toHaveText(['6 · Locked', '7 · Locked', '8 · Locked'])
    await expect(volume).not.toContainText(/All rise|Take her signet|flag belongs to/)
    await expect(volume.locator('[title*="signet"], [aria-label*="signet"]')).toHaveCount(0)
    await volume.locator('button.current-chapter').click()
    await shot('question')
    await advance('tableBird')
    await advance('sixInches')
    await page.keyboard.press('ArrowRight')
    await shot('sleeve')
    if (wide) {
      await page.keyboard.press('Escape')
      await expect(button('Resume scene')).toBeVisible()
      await expect(passage).toHaveCount(0)
      await holdFrames(page)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(2170)
      expect(
        await page.evaluate(() => {
          delete document.documentElement.dataset.still
          return document.querySelector('.film-caption')?.textContent
        }),
      ).toBe('')
    } else await expect(button('Pause scene')).toHaveCount(0)
    await expect(passage).toHaveText(/friend’s sleeve/, { timeout: 16000 })
    await save('sleeve')
    await advance('pretend')
    await page.waitForTimeout(wide ? 1730 : 80)
    await save('glance')
    await page.keyboard.press('ArrowLeft')
    await shot('sleeve')
    await page.reload()
    await shot('sleeve')
    const mid = await book()
    expect(mid.battle).toMatchObject({ mode: 'reveal', frame: 3 })
    expect(mid.battle!.pending).toBeUndefined()
    expect(mid.run).toEqual(r)
    expect(decode(mid.world!).state.tick).toBe(tick)
    await advance('pretend')
    await advance('runner')
    await advance('napkin')
    await expect(passage).toHaveText(/offers you her napkin/)
    await advance('herFlag')
    await expect(passage).toHaveText('The flag belongs to ' + storyName(r.friend) + '.')
    if (wide) await page.waitForTimeout(540)
    await save('occupation')
    await button('Replay shot').click()
    await shot('herFlag')
    expect((await book()).battle?.pending).toBeUndefined()
    await page.keyboard.press('ArrowRight')
    await expect(button('Confirm order')).toBeDisabled()
    await page
      .locator('.choice-panel button[aria-pressed]')
      .nth(wide ? 0 : 1)
      .click()
    expect((await book()).battle?.pending).toBeUndefined()
    await page.reload()
    await expect(button('Confirm order')).toBeDisabled({ timeout: 42000 })
    await choose(wide ? 1 : 0)
    const last = wide ? 'ringTheft' : 'highTable'
    await shot(last)
    if (wide) await page.waitForTimeout(1410)
    await save('answer')
    await page.reload()
    await shot(last)
    const won = await book()
    expect(won.run).toEqual({ ...r, orders: r.orders + choice })
    expect(won.battle).toMatchObject({ mode: 'won', pending: choice })
    expect(decode(won.world!).state.tick).toBe(tick)
    expect(won.history).toEqual([])
    await button('Next chapter').click()
    await shot('turncoats')
    const next = await book()
    expect(next.run.orders).toBe(r.orders + choice)
    expect(next.battle?.scenario).toBe('byoc6')
    expect(decode(next.world!).state.tick).toBe(0)
    expect(errors).toEqual([])
  })
}

for (const choice of ['A', 'B'] as const) {
  test(
    'the portrait keeps its secret and the hammer waits for the sheet · ' + choice,
    async ({ page }, info) => {
      test.setTimeout(155000)
      const reduced = choice === 'B'
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.setViewportSize(reduced ? { width: 1024, height: 640 } : { width: 1280, height: 720 })
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
      await listenForEscape(page)
      await closing(page, { ...fromRoute(reduced ? 'AAAAABB' : 'AAABAAA'), hero: 14, friend: 19 }, choice)
      const film = page.locator('.story-film')
      const screen = film.locator('canvas')
      const log = page.locator('html')
      const { button } = commander(page)
      const show = async (id: string) => expect(screen).toHaveAttribute('data-shot', id, { timeout: 42000 })
      const step = async (id: string) => {
        await page.keyboard.press('ArrowRight')
        await show(id)
      }
      const save = async (id: string) =>
        page.screenshot({ path: info.outputPath(id + '.jpg'), type: 'jpeg', quality: 94 })
      await show(reduced ? 'goodSides' : 'auntFires')
      if (reduced) {
        await expect(button('Pause scene')).toHaveCount(0)
      } else {
        await expect(log).toHaveAttribute('data-ranging', '++', { timeout: 18000 })
      }
      await save('approach')
      for (const id of ['lastGuard', 'youKneel', 'finishingTouch', 'finestPortrait']) {
        await step(id)
        if (reduced) await save(id)
      }
      await expect(film.locator('.passage')).toContainText('finest portrait')
      await expect(film).not.toContainText('postage stamp')
      await step('pinch')
      if (!reduced) {
        await page.keyboard.press('Escape')
        await expect(button('Resume scene')).toBeVisible()
        await holdFrames(page)
        await page.keyboard.press('Escape')
        await page.waitForTimeout(1780)
        const early = await page.evaluate(() => {
          delete document.documentElement.dataset.still
          return document.querySelector('.story-film .passage')?.textContent
        })
        expect(early).toBeFalsy()
      }
      await expect(film.locator('.passage')).toContainText('postage stamp', { timeout: 15000 })
      await page.waitForTimeout(reduced ? 60 : 1600)
      await save('scale')
      await page.reload()
      await show('pinch')
      await expect(button('Next')).toBeFocused()
      for (const id of ['royalMail', 'postOffice', 'lick', 'shutEyes']) {
        await step(id)
        if (reduced) await save(id)
      }
      await expect(log).not.toHaveAttribute('data-postmark', /./)
      await step('cancel')
      if (!reduced) {
        await page.keyboard.press('Escape')
        await expect(button('Resume scene')).toBeVisible()
        await page.waitForTimeout(950)
        await expect(log).not.toHaveAttribute('data-postmark', /./)
        await page.keyboard.press('Escape')
      }
      await expect(log).toHaveAttribute('data-postmark', '+', { timeout: 15000 })
      await page.waitForTimeout(1280)
      await expect(log).toHaveAttribute('data-postmark', '+')
      await save('postmark')
      await step('twoHundred')
      await expect(film.locator('.passage')).toHaveText('The aunt would like two hundred.')
      // Capture the receipt with the line visible after its entrance.
      await expect(film.locator('.passage')).toHaveCSS('opacity', '1')
      await save('order')
      expect(errors).toEqual([])
    },
  )
}

for (const choice of ['A', 'B'] as const) {
  test(
    'the last boat leaves six places and the shoe strikes the rail · ' + choice,
    async ({ page }, info) => {
      test.setTimeout(150000)
      const reduced = choice === 'A'
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.setViewportSize(reduced ? { width: 1024, height: 640 } : { width: 1280, height: 720 })
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
      await listenForEscape(page)
      await closing(page, { ...fromRoute(reduced ? 'AABAAAA' : 'AABAABB'), hero: 14, friend: 19 }, choice)
      const film = page.locator('.story-film')
      const screen = film.locator('canvas')
      const log = page.locator('html')
      const { button } = commander(page)
      const show = async (id: string) => expect(screen).toHaveAttribute('data-shot', id, { timeout: 42000 })
      const step = async (id: string) => {
        await page.keyboard.press('ArrowRight')
        await show(id)
      }
      const save = async (id: string) => {
        await expect(film.locator('.passage')).toHaveCSS('opacity', '1')
        await page.screenshot({ path: info.outputPath(id + '.jpg'), type: 'jpeg', quality: 94 })
      }
      const first = reduced ? 'prisoners' : 'thrownShoe'
      await show(first)
      await expect(film.locator('.passage')).toContainText(reduced ? 'six prisoners' : 'families')
      await expect(film).not.toContainText('turns her ship round')
      if (!reduced) await page.waitForTimeout(1405)
      await save('leaving')
      await page.reload()
      await show(first)
      await step('stranded')
      await expect(film.locator('.passage')).toContainText('alone on the quay')
      await step('turnAgain')
      await expect(log).not.toHaveAttribute('data-sail', /./)
      await step('samePatch')
      await expect(log).toHaveAttribute('data-sail', '+', { timeout: 15000 })
      await save('patch')
      await step('giveKeys')
      await step('custody')
      await expect(film.locator('.passage')).toContainText('hear her case')
      await step('embers')
      await step('ruinedCloak')
      await save('cloak')
      await expect(log).not.toHaveAttribute('data-rail', /./)
      await step('rhythm')
      if (!reduced) {
        await page.keyboard.press('Escape')
        await expect(button('Resume scene')).toBeVisible()
        const before = await log.getAttribute('data-rail')
        await holdFrames(page)
        await page.keyboard.press('Escape')
        await page.waitForTimeout(1220)
        const early = await page.evaluate(() => {
          delete document.documentElement.dataset.still
          return document.documentElement.dataset.rail ?? null
        })
        expect(early).toBe(before)
      }
      await expect(log).toHaveAttribute('data-rail', '++++', { timeout: 17000 })
      await page.waitForTimeout(570)
      await expect(log).toHaveAttribute('data-rail', '++++')
      await save('shoe')
      await step('dance')
      await expect(film.locator('.passage')).toContainText('to dance')
      await save('dance')
      expect(errors).toEqual([])
    },
  )
}

async function pageantFilm(page: Page, r: Run, choice: 'A' | 'B', reduced: boolean) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setViewportSize(reduced ? { width: 1024, height: 640 } : { width: 1280, height: 720 })
  await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' })
  await listenForEscape(page)
  await closing(page, r, choice)
  const film = page.locator('.story-film')
  const screen = film.locator('canvas')
  const log = page.locator('html')
  const { button } = commander(page)
  const show = async (id: string) => expect(screen).toHaveAttribute('data-shot', id, { timeout: 42000 })
  const step = async (id: string) => {
    await page.keyboard.press('ArrowRight')
    await show(id)
  }
  const save = async (path: string) => {
    await expect(film.locator('.passage')).toHaveCSS('opacity', '1', { timeout: 16000 })
    await page.screenshot({ path, type: 'jpeg', quality: 94 })
  }
  return { film, log, button, errors, step, show, save }
}

for (const choice of ['A', 'B'] as const) {
  test('Miss Conquest keeps the score and the prize in step · ' + choice, async ({ page }, info) => {
    test.setTimeout(150000)
    const reduced = choice === 'A'
    const { film, log, button, errors, show, step, save } = await pageantFilm(
      page,
      { ...fromRoute(reduced ? 'AAAAAAABAAA' : 'AABAAAABBBB'), owner: reduced ? 'Autumn' : 'Yrsa' },
      choice,
      reduced,
    )
    const first = reduced ? 'slowTurn' : 'drawers'
    await show(first)
    await expect(film.locator('.passage')).toContainText(reduced ? 'staircase' : 'ceremonial drawers')
    if (!reduced) {
      await page.keyboard.press('Escape')
      await expect(button('Resume scene')).toBeVisible()
      await expect(log).not.toHaveAttribute('data-landing', /./)
      await holdFrames(page)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(1570)
      const early = await page.evaluate(() => {
        delete document.documentElement.dataset.still
        return document.documentElement.dataset.landing
      })
      expect(early).toBeUndefined()
      await expect(log).toHaveAttribute('data-landing', '+', { timeout: 15000 })
      await page.waitForTimeout(1260)
      await expect(log).toHaveAttribute('data-landing', '+')
    }
    await save(info.outputPath('score.jpg'))
    await page.reload()
    await show(first)
    await expect(button('Next')).toBeFocused()
    await step('crowned')
    await expect(film.locator('.passage')).toContainText('wins Miss Conquest')
    await step(reduced ? 'twitch' : 'fanFace')
    if (!reduced) await page.waitForTimeout(3280)
    await save(info.outputPath('face.jpg'))
    await step('alone')
    await expect(film).not.toContainText('hosting next year')
    await step('diamondPrize')
    if (!reduced) {
      await page.keyboard.press('Escape')
      await expect(button('Resume scene')).toBeVisible()
      await page.waitForTimeout(1940)
      await expect(film).not.toContainText('hosting next year')
      await page.keyboard.press('Escape')
    }
    await expect(film.locator('.passage')).toContainText('hosting next year', { timeout: 16000 })
    await save(info.outputPath('honour.jpg'))
    await step('nextChair')
    if (!reduced) await page.waitForTimeout(2320)
    await expect(film.locator('.passage')).toContainText('measuring her chair')
    await save(info.outputPath('measure.jpg'))
    expect(errors).toEqual([])
  })
}

for (const choice of ['A', 'B'] as const) {
  test('Crowd keeps one clap and lets the last rescue finish · ' + choice, async ({ page }, info) => {
    test.setTimeout(155000)
    const reduced = choice === 'B'
    const { film, log, button, errors, show, step, save } = await pageantFilm(
      page,
      { ...fromRoute(reduced ? 'AABAABBABBB' : 'AAAAABBAAAA'), owner: reduced ? 'Yrsa' : 'Both' },
      choice,
      reduced,
    )
    const rescue = reduced ? 'cutRibbon' : 'secondBar'
    await show(rescue)
    await expect(film.locator('.passage')).toContainText(reduced ? 'ribbon' : 'second bar')
    if (reduced) {
      await expect(log).toHaveAttribute('data-ribbon', '+', { timeout: 12000 })
      await expect(log).not.toHaveAttribute('data-brass', /./)
    } else {
      await expect(log).toHaveAttribute('data-brass', 'KCKKCKK', { timeout: 16000 })
      await expect(log).not.toHaveAttribute('data-ribbon', /./)
    }
    await save(info.outputPath('step.jpg'))
    await step('hollow')
    await expect(film.locator('.passage')).toContainText('official title')
    if (!reduced) {
      await page.keyboard.press('Escape')
      await expect(button('Resume scene')).toBeVisible()
      await holdFrames(page)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(3300)
      expect(
        await page.evaluate(() => {
          delete document.documentElement.dataset.still
          return document.documentElement.dataset.clap
        }),
      ).toBeUndefined()
    }
    await expect(log).toHaveAttribute('data-clap', '+', { timeout: 18000 })
    await save(info.outputPath('clap.jpg'))
    await page.waitForTimeout(530)
    await expect(log).toHaveAttribute('data-clap', '+')
    await step('moth')
    if (!reduced) {
      await page.keyboard.press('Escape')
      await expect(button('Resume scene')).toBeVisible()
      await page.waitForTimeout(1740)
      await expect(film).not.toContainText('speaking trumpet')
      await page.keyboard.press('Escape')
    }
    await expect(film.locator('.passage')).toContainText('speaking trumpet', { timeout: 16000 })
    await save(info.outputPath('insect.jpg'))
    await expect(log).toHaveAttribute('data-clap', '+')
    await step('smallAgain')
    await page.reload()
    await show('smallAgain')
    await expect(button('Next')).toBeFocused()
    await step(reduced ? 'approve' : 'tuck')
    await expect(film.locator('.passage')).toContainText(reduced ? 'carpenter' : 'feet')
    if (!reduced) await page.waitForTimeout(2110)
    await save(info.outputPath('seat.jpg'))
    await step('shields')
    await expect(film.locator('.passage')).toContainText('see the sea')
    if (!reduced) await page.waitForTimeout(3750)
    await save(info.outputPath('sea.jpg'))
    await step('keepCool')
    await expect(film.locator('.passage')).toContainText('fans back')
    await save(info.outputPath('fans.jpg'))
    expect(errors).toEqual([])
  })
}

for (const [owner, choice, route, seat] of [
  ['Both', 'A', 'AAABABBBAAA', 'joint'],
  ['Yrsa', 'B', 'AABBABBBBBB', 'prow'],
  ['Autumn', 'B', 'AAABABBBAAA', 'onStand'],
] as const)
  test('Street keeps the order, three passes and the last bow · ' + owner, async ({ page }, info) => {
    test.setTimeout(175000)
    const reduced = owner === 'Autumn'
    const { film, log, button, errors, show, step, save } = await pageantFilm(
      page,
      { ...fromRoute(route), owner },
      choice,
      reduced,
    )
    const opening = choice === 'A' ? 'coveredBells' : 'fringe'
    const words = film.locator('.passage')
    await show(opening)
    await expect(words).toContainText(choice === 'A' ? 'Ankle bells' : 'fringe hides')
    await expect(log).toHaveAttribute('data-wedges', '++', { timeout: 15000 })
    await save(info.outputPath('opening.jpg'))
    await step(seat)
    await expect(words).toContainText(
      owner === 'Both' ? 'step out together' : owner === 'Yrsa' ? 'prow' : 'little chair',
    )
    if (!reduced) await page.waitForTimeout(3910)
    await save(info.outputPath('seat.jpg'))
    await step('level')
    if (!reduced) await page.waitForTimeout(2360)
    await save(info.outputPath('level.jpg'))
    await step('deepBow')
    if (!reduced) await page.waitForTimeout(2530)
    await save(info.outputPath('pass.jpg'))
    await step('perfect')
    await expect(log).toHaveAttribute('data-key', '+', { timeout: 15000 })
    await expect(words).toContainText('three perfect scores')
    if (!reduced) await page.waitForTimeout(2860)
    await save(info.outputPath('score.jpg'))
    await step('awardFan')
    await expect(words).toContainText('diamond fan')
    if (!reduced) await page.waitForTimeout(3240)
    await save(info.outputPath('fan.jpg'))
    await expect(log).toHaveAttribute('data-wedges', '++')
    await expect(log).toHaveAttribute('data-key', '+')
    await step('encore')
    if (!reduced) await page.waitForTimeout(1870)
    await save(info.outputPath('encore.jpg'))
    await step('raisedBeam')
    await page.reload()
    await show('raisedBeam')
    await expect(button('Next')).toBeFocused()
    await expect(words).toContainText('foot of clearance')
    if (!reduced) await page.waitForTimeout(2610)
    await save(info.outputPath('raised.jpg'))
    await step('voluntary')
    if (!reduced) {
      await page.keyboard.press('Escape')
      await expect(button('Resume scene')).toBeVisible()
      await holdFrames(page)
      await page.keyboard.press('Escape')
      await page.waitForTimeout(2600)
      await expect(film).not.toContainText('They bow anyway.')
      await page.evaluate(() => {
        delete document.documentElement.dataset.still
      })
    }
    await expect(words).toHaveText('They bow anyway.', { timeout: 17000 })
    if (!reduced) await page.waitForTimeout(1740)
    await save(info.outputPath('last.jpg'))
    await page.keyboard.press('ArrowLeft')
    await show('raisedBeam')
    await expect(words).toContainText('foot of clearance')
    expect(errors).toEqual([])
  })
