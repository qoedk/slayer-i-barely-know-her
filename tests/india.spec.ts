import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('india enters through setup, previews four reveals and returns as Taj Ma-Haul', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('5')
  await page.getByLabel('Rival court', { exact: true }).selectOption('5')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/25% more grain/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Lotus Court')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Sari Not Sorry')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Eyes on the throne')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Rosewater Fort')
  await expect(page.locator('.location small')).toHaveText('Taj Ma-Haul')
  expect(errors).toEqual([])
})

test('Sari Not Sorry finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/sari/')) {
        this.addEventListener('ended', () => (document.body.dataset.sari = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=india&rival=india')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Rain Reader', 'IN-12'],
    ['The Grand Marshal', 'IN-23'],
    ['The Garden Host', 'IN-01'],
    ['Banner', 'IN-35'],
    ['Crown', 'IN-36'],
    ['Legend', 'IN-37'],
    ['Hearth', 'IN-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-sari', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
