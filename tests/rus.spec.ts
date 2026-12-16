import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('rus enters through setup, previews four reveals and returns as Vera Cold', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('12')
  await page.getByLabel('Rival court', { exact: true }).selectOption('12')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Winter watch/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Ruby Square')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Catherine the Extra')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('The turning palace')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Pearl Palace')
  await expect(page.locator('.location small')).toHaveText('Vera Cold')
  expect(errors).toEqual([])
})

test('Catherine the Extra finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/rus/')) {
        this.addEventListener('ended', () => (document.body.dataset.rus = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=rus&rival=rus')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Mirror Reader', 'TS-12'],
    ['The Palace Marshal', 'TS-23'],
    ['The Countess', 'TS-01'],
    ['Banner', 'TS-35'],
    ['Crown', 'TS-36'],
    ['Legend', 'TS-37'],
    ['Hearth', 'TS-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-rus', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
