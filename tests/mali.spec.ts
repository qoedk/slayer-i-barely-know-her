import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('mali enters through setup, previews four reveals and returns as Penny Dreadful', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  await page.goto('./')
  await button('Skip intro').click()
  await button('Options').click()
  await page.getByLabel('Game sound').uncheck()
  await page.keyboard.press('Escape')
  await button('New skirmish').click()
  await page.getByLabel('Civilisation', { exact: true }).selectOption('16')
  await page.getByLabel('Rival court', { exact: true }).selectOption('16')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Golden library/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Gold Bend')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Sahara Bellum')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Throne of gold')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Ink Harbour')
  await expect(page.locator('.location small')).toHaveText('Penny Dreadful')
  expect(errors).toEqual([])
})

test('Sahara Bellum finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/mali/')) {
        this.addEventListener('ended', () => (document.body.dataset.mali = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=mali&rival=mali')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Scribe', 'ML-12'],
    ['The Caravan Marshal', 'ML-23'],
    ['The Treasurer', 'ML-01'],
    ['Banner', 'ML-35'],
    ['Crown', 'ML-36'],
    ['Legend', 'ML-37'],
    ['Hearth', 'ML-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-mali', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
