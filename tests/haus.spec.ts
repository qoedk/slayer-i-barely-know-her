import { mother } from '../src/i18n/haus'
import { test, expect } from '@playwright/test'

test('Mother teaches timber, resumes at housing and lets the player graduate', async ({ page }, info) => {
  await page.goto('./?menu')
  await page.screenshot({ path: info.outputPath('start.png') })
  await page.getByRole('button', { name: /Haus of Tutorials/ }).click()
  await page.getByRole('button', { name: /The original tour/ }).click()
  const card = page.locator('.haus')
  await expect(card).toContainText('emergency timber', { timeout: 45000 })
  const toggle = await page.locator('.realm-toggle').boundingBox()
  expect((await card.boundingBox())!.y).toBeGreaterThan(toggle!.y + toggle!.height)
  await page.screenshot({ path: info.outputPath('mother.png') })
  const played = page.evaluate(
    () =>
      new Promise<string>((resolve) => {
        const original = HTMLMediaElement.prototype.play
        HTMLMediaElement.prototype.play = function () {
          if (this.src.includes('/haus/')) {
            this.addEventListener('playing', () => resolve(this.src), { once: true })
            HTMLMediaElement.prototype.play = original
          }
          return original.call(this)
        }
      }),
  )
  await card.getByText('Replay').click()
  expect(await played).toContain('HAUS-01.mp3')
  await card.getByText('Pick a villager').click()
  await page.locator('.desk.crew').getByText('Timber', { exact: true }).first().click()
  await card.getByText('Next lesson').click()
  await expect(card).toContainText('royal bed')
  await page.reload()
  await expect(card).toContainText('royal bed', { timeout: 45000 })
  await card.getByText('Place · House').click()
  await expect(page.locator('.placing')).toContainText('House')
  await page.screenshot({ path: info.outputPath('build.png') })
  await page.waitForTimeout(1600)
  const plot = await page.evaluate(() => window.__game.project({ x: 19, z: -5 }))
  await page.mouse.click(plot.x, plot.y)
  await expect(card).toContainText('Under construction')
  await card.getByText('Next lesson').click({ timeout: 45000 })
  for (let i = 3; i <= 12; i++) {
    await expect(card).toContainText(i + '/12')
    await card.getByText('Skip', { exact: true }).click()
  }
  await card.getByText('Keep playing').click()
  await expect(card).toHaveCount(0)
})

test('all Mother recordings decode in Chrome with an audible signal', async ({ page }) => {
  await page.goto('./?menu')
  const peaks = await page.evaluate(
    async (ids) => {
      const ctx = new OfflineAudioContext(1, 1, 44100)
      const peaks = []
      for (const id of ids) {
        const response = await fetch('./haus/' + id + '.mp3')
        const buffer = await ctx.decodeAudioData(await response.arrayBuffer())
        peaks.push(buffer.getChannelData(0).reduce((max, x) => Math.max(max, Math.abs(x)), 0))
      }
      return peaks
    },
    mother.map((m) => m.id),
  )
  expect(peaks).toHaveLength(36)
  expect(Math.min(...peaks)).toBeGreaterThan(0.01)
})

for (const [chapter, lesson] of [
  ['Mother Knows Best', 'Survey your realm'],
  ['Protect Your Assets', 'Set up the barracks'],
  ['From Haus to Empire', 'Claim a Ley Stone'],
] as const) {
  test(chapter + ' launches independently', async ({ page }, info) => {
    await page.goto('./?menu')
    await page.getByRole('button', { name: 'Haus of Tutorials' }).click()
    await page.screenshot({ path: info.outputPath('chapters.png') })
    await page.getByRole('button', { name: new RegExp(chapter) }).click()
    const card = page.locator('.haus')
    await expect(card).toContainText(lesson, { timeout: 45000 })
    await page.screenshot({ path: info.outputPath('lesson.png') })
    if (chapter === 'Mother Knows Best') {
      await page.keyboard.down('d')
      await page.waitForTimeout(500)
      await page.keyboard.up('d')
      await page.keyboard.press('=')
      await page.locator('#chart').click()
      await expect(card).toContainText('Next lesson')
      await card.getByText('Next lesson').click()
      await expect(card).toContainText('Two orders')
    } else if (chapter === 'From Haus to Empire') {
      await card.getByText('Select squad').click()
      expect(await page.evaluate(() => window.__game.desk.soldiers.value.length)).toBe(6)
    }
  })
}

test('Mother recognises a named save only once it is loaded', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  await page.goto('./?menu')
  await button('Haus of Tutorials').click()
  await page.getByRole('button', { name: /Mother Knows Best/ }).click()
  const card = page.locator('.haus')
  await expect(card).toContainText('Survey your realm', { timeout: 45000 })
  for (let i = 1; i < 12; i++) {
    await expect(card).toContainText('· ' + i + '/12')
    await card.getByText('Skip', { exact: true }).click()
  }
  await expect(card).toContainText('A safety net')
  await page.keyboard.press('p')
  await button('Save game').click()
  await page.getByLabel('Chronicle 1').fill('Class')
  await button('Save').click()
  await expect(button('Saved')).toBeVisible()
  await button('Back').click()
  await button('Resume').click()
  await expect(card).toContainText('reopen')
  await page.keyboard.press('p')
  await button('Load game').click()
  await button('Load').click()
  await button('Confirm').click()
  await expect(card).toContainText('Next lesson', { timeout: 45000 })
  await card.getByText('Next lesson').click()
  await expect(card).toContainText('Class dismissed')
})
