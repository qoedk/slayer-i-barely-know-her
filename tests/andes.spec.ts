import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('andes enters through setup, previews four reveals and returns as Peak Performance', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('15')
  await page.getByLabel('Rival court', { exact: true }).selectOption('15')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Terrace builders/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Sun Steps')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Llama Del Slay')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Solar calendar')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Cloud Pass')
  await expect(page.locator('.location small')).toHaveText('Peak Performance')
  expect(errors).toEqual([])
})

test('Llama Del Slay finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/andes/')) {
        this.addEventListener('ended', () => (document.body.dataset.andes = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=andes&rival=andes')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Sun Reader', 'IC-12'],
    ['The Relay Captain', 'IC-23'],
    ['The Terrace Host', 'IC-01'],
    ['Banner', 'IC-35'],
    ['Crown', 'IC-36'],
    ['Legend', 'IC-37'],
    ['Hearth', 'IC-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-andes', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
