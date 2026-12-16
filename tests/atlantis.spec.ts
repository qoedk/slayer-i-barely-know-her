import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('atlantis enters through setup, previews four reveals and returns as Brine and Dandy', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('7')
  await page.getByLabel('Rival court', { exact: true }).selectOption('7')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/25% less time/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Pearl Lagoon')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Aqua Net Worth')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Jellyfish jackpot')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Foam Heights')
  await expect(page.locator('.location small')).toHaveText('Brine and Dandy')
  expect(errors).toEqual([])
})

test('Aqua Net Worth finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/aqua/')) {
        this.addEventListener('ended', () => (document.body.dataset.aqua = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=atlantis&rival=atlantis')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Tide Reader', 'AT-12'],
    ['The Breaker', 'AT-23'],
    ['The Landlady', 'AT-01'],
    ['Banner', 'AT-35'],
    ['Crown', 'AT-36'],
    ['Legend', 'AT-37'],
    ['Hearth', 'AT-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-aqua', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
