import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

test('woodland enters through setup, previews four reveals and returns as May Pole', async ({ page }) => {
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
  await page.getByLabel('Civilisation', { exact: true }).selectOption('10')
  await page.getByLabel('Rival court', { exact: true }).selectOption('10')
  await page.getByLabel('Terrain', { exact: true }).selectOption('7')
  await expect(page.getByText(/Forest paths/)).toBeVisible()
  await button('Start new match').click()
  await ready()
  await expect(page.locator('.location h1')).toHaveText('Maple Bend')
  expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Autumn Attitude')
  await page.keyboard.press('Space')
  for (const name of en.ages) await button(name).click()
  await expect(page.locator('body')).toContainText('Living canopy')
  await page.keyboard.press('Escape')
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText('Birch Harbour')
  await expect(page.locator('.location small')).toHaveText('May Pole')
  expect(errors).toEqual([])
})

test('Autumn Attitude finishes each persona preview and all four wardrobe debuts', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/woodland/')) {
        this.addEventListener('ended', () => (document.body.dataset.woodland = this.src.split('/').pop()!), {
          once: true,
        })
      }
      return play.call(this)
    }
  })
  await page.goto('./?seed=981&faction=woodland&rival=woodland')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Space')
  for (const [label, id] of [
    ['The Leaf Reader', 'LH-12'],
    ['The Trail Captain', 'LH-23'],
    ['The Host', 'LH-01'],
    ['Banner', 'LH-35'],
    ['Crown', 'LH-36'],
    ['Legend', 'LH-37'],
    ['Hearth', 'LH-34'],
  ] as const) {
    await page.getByRole('button', { name: label, exact: true }).first().click()
    await expect(page.locator('body')).toHaveAttribute('data-woodland', id + '.mp3')
  }
  await expect(page.locator('.voice-error')).toHaveCount(0)
})
