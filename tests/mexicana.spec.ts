import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('Mexicana enters through setup, previews four reveals and returns as Lola', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('3')
  await page.getByLabel('Rival court', { exact: true }).selectOption('3')
  await page.getByLabel('Terrain', { exact: true }).selectOption('4')
  await expect(page.getByText(/25% faster in forests/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Marigold Reach')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Reina Check')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Monarch of the lake')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Mirror Lake')
  await expect(page.locator('.location small')).toHaveText('Lola Lago')
  expect(errors).toEqual([])
})

test('Reina finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/reina/')) {
        this.addEventListener('ended', () => (document.body.dataset.reina = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=mexicana&rival=mexicana')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Mirror Reader', 'MX-12'],
    ['The Drum Major', 'MX-23'],
    ['The Market Queen', 'MX-01'],
    ['Banner', 'MX-35'],
    ['Crown', 'MX-36'],
    ['Legend', 'MX-37'],
    ['Hearth', 'MX-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-reina', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
