import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('greece enters through setup, previews four reveals and returns as Drama Turgid', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('8')
  await page.getByLabel('Rival court', { exact: true }).selectOption('8')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/25% less damage/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Olive Heights')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Aphrodisiac')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Thunderous applause')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Echo Arena')
  await expect(page.locator('.location small')).toHaveText('Drama Turgid')
  expect(errors).toEqual([])
})

test('Aphrodisiac finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/aphrodite/')) {
        this.addEventListener('ended', () => (document.body.dataset.aphrodite = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=greece&rival=greece')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Oracle', 'GR-12'],
    ['The Shield Maiden', 'GR-23'],
    ['The Hostess', 'GR-01'],
    ['Banner', 'GR-35'],
    ['Crown', 'GR-36'],
    ['Legend', 'GR-37'],
    ['Hearth', 'GR-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-aphrodite', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
