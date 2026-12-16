import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('arctic enters through setup, previews four reveals and returns as Glacial Pace', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('11')
  await page.getByLabel('Rival court', { exact: true }).selectOption('11')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Open channels/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Ribbon Bay')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Aurora Borealness')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Curtain of light')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Crystal Inlet')
  await expect(page.locator('.location small')).toHaveText('Glacial Pace')
  expect(errors).toEqual([])
})

test('Aurora Borealness finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/arctic/')) {
        this.addEventListener('ended', () => (document.body.dataset.arctic = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=arctic&rival=arctic')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Sky Reader', 'AU-12'],
    ['The Sled Captain', 'AU-23'],
    ['The Lamp Keeper', 'AU-01'],
    ['Banner', 'AU-35'],
    ['Crown', 'AU-36'],
    ['Legend', 'AU-37'],
    ['Hearth', 'AU-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-arctic', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
