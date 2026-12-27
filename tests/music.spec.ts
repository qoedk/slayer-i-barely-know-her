import { expect, test } from '@playwright/test'
import { scores } from '../src/data/music'
import { houses } from '../src/data/dynasty'
import { courts } from '../src/i18n/registry'

for (const [index, court] of courts.entries()) {
  const faction = houses[index]!.slug
  const key = court.audio.music
  test(faction + ' loads only its own music and resumes on the same clock', async ({ page }) => {
    const score = scores[key]!
    const seconds = score.seconds
    await page.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.loop && this.loopStart > 0) {
          Object.defineProperty(window, 'musicProbe', {
            get: () => [this.loopEnd - this.loopStart, this.context.state, this.buffer?.duration],
          })
        }
        start.apply(this, args)
      }
    })
    const requests: string[] = []
    page.on('request', (r) => {
      if (r.url().includes('/music/') && r.url().endsWith('.mp3')) requests.push(r.url())
    })
    const rival = faction === 'egypt' ? 'vikings' : 'egypt'
    await page.goto(`./?seed=9&terrain=japan&faction=${faction}&rival=${rival}`)
    await page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 120000 })
    await page.mouse.click(10, 10)
    const probe = () => page.evaluate(() => Reflect.get(window, 'musicProbe'))
    await expect.poll(probe, { timeout: 45000 }).toEqual([seconds, 'running', expect.any(Number)])
    expect((await probe())[2]).toBeGreaterThan(seconds + 1)
    await page.getByRole('button', { name: 'Mute sound' }).click()
    await expect.poll(probe).toEqual([seconds, 'suspended', expect.any(Number)])
    await page.getByRole('button', { name: 'Enable sound' }).click()
    await expect.poll(probe).toEqual([seconds, 'running', expect.any(Number)])
    expect(requests).toHaveLength(1)
    expect(requests[0]?.endsWith(score.file)).toBe(true)
    await page.keyboard.press('p')
    await page.getByRole('button', { name: 'Options', exact: true }).click()
    const music = page.getByRole('slider', { name: 'Music volume' })
    await music.fill('0')
    await expect(page.getByRole('slider', { name: 'Queen voice' })).toHaveValue('0.8')
    await expect.poll(probe).toEqual([seconds, 'running', expect.any(Number)])
    await music.fill('0.25')
    expect(await page.evaluate(() => localStorage.getItem('ravenfjord.musicVolume'))).toBe('0.25')
  })
}

test('music failure can be retried in place without restarting the game or doubling the track', async ({
  page,
}, info) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    localStorage.setItem('ravenfjord.graphics', 'low')
    let starts = 0
    const start = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.loopStart > 0) Reflect.set(window, 'scoreStarts', ++starts)
      start.apply(this, args)
    }
  })
  let downloads = 0
  await page.route('**/music/fae.mp3', (route) =>
    ++downloads === 1 ? route.fulfill({ status: 503, body: '' }) : route.continue(),
  )
  await page.goto('./?battle=strategic&seed=981&terrain=vikings&faction=fae&rival=egypt')
  await page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 60000 })
  const retry = page.getByRole('button', { name: 'Retry music', exact: true })
  const before = await page.evaluate(() => window.__game.desk.state.tick)
  await expect(retry).toBeVisible()
  await page.screenshot({ path: info.outputPath('music-retry.png') })
  await retry.click()
  await expect(retry).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'scoreStarts')), { timeout: 45000 }).toBe(1)
  await page.getByRole('button', { name: 'Mute sound' }).click()
  await page.getByRole('button', { name: 'Enable sound' }).click()
  await page.waitForTimeout(500)
  expect(downloads).toBe(2)
  expect(await page.evaluate(() => Reflect.get(window, 'scoreStarts'))).toBe(1)
  expect(await page.evaluate(() => window.__game.desk.state.tick)).toBeGreaterThan(before)
  expect(errors).toEqual([])
})

test('one court loop through play, pause, outcomes and aftermath, a new loop after reload and court change', async ({
  page,
}) => {
  test.setTimeout(420000)
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const tracks: string[] = []
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('request', (req) => {
    if (req.url().includes('/music/') && req.url().endsWith('.mp3')) tracks.push(req.url().split('/').pop()!)
  })
  await page.addInitScript(() => {
    localStorage.setItem('ravenfjord.graphics', 'low')
    localStorage.setItem('ravenfjord.saga.2.clean', 'yes')
    const start = AudioBufferSourceNode.prototype.start
    const sources: AudioBufferSourceNode[] = []
    Object.defineProperty(window, 'scoreStatus', {
      get: () => sources.map((s) => [s.context.state, s.loopEnd - s.loopStart]),
    })
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (this.loop && this.loopStart > 0) sources.push(this)
      start.apply(this, args)
    }
  })
  const check = async (seconds: number) => {
    await expect
      .poll(() => page.evaluate(() => Reflect.get(window, 'scoreStatus')), { timeout: 45000 })
      .toEqual([['running', seconds]])
  }
  const ready = async () => {
    await page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 60000 })
    await page.mouse.click(10, 10)
  }
  await page.goto('./')
  await button('Skip intro').click()
  await button('New skirmish').click()
  await page
    .getByRole('group', { name: 'Battle type', exact: true })
    .getByRole('radio', { name: 'Snatch Her Weave' })
    .check()
  expect(tracks).toEqual([])
  await page.getByLabel('Civilisation', { exact: true }).selectOption('17')
  await page.getByLabel('Terrain', { exact: true }).selectOption('6')
  await button('Start new match').click()
  await ready()
  await check(144)
  await page.keyboard.press('p')
  await button('Save game').click()
  await page.getByLabel('Chronicle 1').fill('Refrain')
  await button('Save').click()
  await expect(button('Saved')).toBeVisible()
  await check(144)
  await button('Back').click()
  await button('Load game').click()
  await button('Load').click()
  await button('Confirm').click()
  await ready()
  await check(144)
  for (const outcome of ['victory', 'defeat', 'draw'] as const) {
    await page.evaluate((outcome) => {
      const s = window.__game.desk.state
      s.contest!.result = { outcome, reason: 'score', tick: s.tick + 1 }
    }, outcome)
    await expect(button('View aftermath')).toBeVisible()
    await check(outcome === 'victory' ? 144 : 242)
    await button('View aftermath').click()
    await check(outcome === 'victory' ? 144 : 242)
    await page.keyboard.press('Escape')
    if (outcome === 'draw') break
    await button('New skirmish').click()
    await page.getByLabel('Civilisation', { exact: true }).selectOption('2')
    await button('Start new match').click()
    await button('Confirm').click()
    await ready()
    await check(242)
  }
  // Use ordinary setup controls on both other victory paths. Force only
  // the terminal board condition to avoid playing two hour-long sieges.
  for (const [battle, faction] of [
    ['They Came to Slay', '18'],
    ['Strike a Pose', '19'],
  ] as const) {
    await button('New skirmish').click()
    await page.getByLabel('Civilisation', { exact: true }).selectOption(faction)
    await page.getByRole('group', { name: 'Battle type' }).getByRole('radio', { name: battle }).check()
    await button('Start new match').click()
    await button('Confirm').click()
    await ready()
    await check(144)
    await page.evaluate(() => {
      const s = window.__game.desk.state
      if (s.contest) throw Error('Expected hall victory')
      s.war.town.hall = 0
      for (const town of s.realm.towns) if (!town.ally) town.hp = 0
    })
    await expect(button('View aftermath')).toBeVisible()
    await expect(page.locator('.gateway header')).toContainText(battle)
    await check(144)
    await button('View aftermath').click()
    await check(144)
    await page.keyboard.press('Escape')
  }
  expect(tracks).toEqual(['fae.mp3', 'fae.mp3', 'japan.mp3', 'japan.mp3', 'pelagia.mp3', 'axiom.mp3'])
  expect(errors).toEqual([])
})
