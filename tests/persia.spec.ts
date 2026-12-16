import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('persia enters through setup, previews four reveals and returns as Ruby Tuesday', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('9')
  await page.getByLabel('Rival court', { exact: true }).selectOption('9')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Silk exchange/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Rosewater Court')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Persianality Disorder')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('First tassel')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Jewel Citadel')
  await expect(page.locator('.location small')).toHaveText('Ruby Tuesday')
  expect(errors).toEqual([])
})

test('Persianality Disorder finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/persia/')) {
        this.addEventListener('ended', () => (document.body.dataset.persia = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=persia&rival=persia')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Mirror', 'PS-12'],
    ['The Horse Mistress', 'PS-23'],
    ['The Jeweller', 'PS-01'],
    ['Banner', 'PS-35'],
    ['Crown', 'PS-36'],
    ['Legend', 'PS-37'],
    ['Hearth', 'PS-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-persia', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
