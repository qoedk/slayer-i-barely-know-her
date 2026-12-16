import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('morocco enters through setup, previews four reveals and returns as Mint Condition', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('13')
  await page.getByLabel('Rival court', { exact: true }).selectOption('13')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Caravan routes/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Jade Riad')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Casablanca Blanca')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Lantern parade')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Ochre Gate')
  await expect(page.locator('.location small')).toHaveText('Mint Condition')
  expect(errors).toEqual([])
})

test('Casablanca Blanca finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/morocco/')) {
        this.addEventListener('ended', () => (document.body.dataset.morocco = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=morocco&rival=morocco')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Tile Reader', 'MA-12'],
    ['The Caravan Captain', 'MA-23'],
    ['The Tea Host', 'MA-01'],
    ['Banner', 'MA-35'],
    ['Crown', 'MA-36'],
    ['Legend', 'MA-37'],
    ['Hearth', 'MA-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-morocco', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
