import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('amazons enters through setup, previews four reveals and returns as Miss Direction', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('14')
  await page.getByLabel('Rival court', { exact: true }).selectOption('14')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Flying circuit/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Eagle Ring')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Hippolyta Hotness')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Eagle standard')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Crimson Gate')
  await expect(page.locator('.location small')).toHaveText('Miss Direction')
  expect(errors).toEqual([])
})

test('Hippolyta Hotness finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/amazons/')) {
        this.addEventListener('ended', () => (document.body.dataset.amazons = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=amazons&rival=amazons')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Eagle Reader', 'AZ-12'],
    ['The First Rider', 'AZ-23'],
    ['The Games Host', 'AZ-01'],
    ['Banner', 'AZ-35'],
    ['Crown', 'AZ-36'],
    ['Legend', 'AZ-37'],
    ['Hearth', 'AZ-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-amazons', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
