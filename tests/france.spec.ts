import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('france enters through setup, previews four reveals and returns as Duchess de Lusion', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('6')
  await page.getByLabel('Rival court', { exact: true }).selectOption('6')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/25% more damage/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Velvet Vale')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Joan of Arse')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Stained glass ceiling')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Château Chiffon')
  await expect(page.locator('.location small')).toHaveText('Duchess de Lusion')
  expect(errors).toEqual([])
})

test('Joan of Arse finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/joan/')) {
        this.addEventListener('ended', () => (document.body.dataset.joan = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=france&rival=france')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Oracle of Orléans', 'FR-12'],
    ['The Iron Corset', 'FR-23'],
    ['The Couturière', 'FR-01'],
    ['Banner', 'FR-35'],
    ['Crown', 'FR-36'],
    ['Legend', 'FR-37'],
    ['Hearth', 'FR-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-joan', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
