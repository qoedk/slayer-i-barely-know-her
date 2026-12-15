import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

for (const [slug, contact, answer] of [
  ['vikings', 'ATK-09', 'VK-B09'],
  ['egypt', 'EG-32', 'EG-B10'],
  ['japan', 'JP-38', 'JP-B11'],
] as const) {
  test(slug + ' mirror match plays rival then player', async ({ page }) => {
    const clips: string[] = []
    await page.exposeFunction('heard', (file: string) => clips.push(file))
    await page.addInitScript(() => {
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () {
        if (this.src.includes('/banter/')) {
          this.addEventListener(
            'ended',
            () => {
              const monitor = window as Window & { heard?: (file: string) => void }
              monitor.heard!(this.src.split('/').pop()!)
            },
            { once: true },
          )
        }
        return play.call(this)
      }
    })
    await page.goto('./?seed=0&faction=' + slug + '&rival=' + slug)
    await page.waitForSelector('body[data-ready]', { state: 'attached' })
    await page.keyboard.press('Shift')
    await page.getByTitle(en.mute, { exact: true }).waitFor()
    await page.evaluate(() => window.__game.desk.state.war.events.push('contact'))
    await expect(page.locator('.exchange.rival')).toBeVisible()
    await expect.poll(() => clips).toContain(contact + '.mp3')
    await expect(page.locator('.exchange:not(.rival)')).toBeVisible()
    await expect.poll(() => clips).toContain(answer + '.mp3')
    await expect(page.locator('.exchange')).toHaveCount(0)
  })
}

test('missing voice names the clip and preserves the exchange captions', async ({ page }) => {
  await page.route('**/banter/ATK-09.mp3', route => route.fulfill({ status: 404 }))
  await page.goto('./?seed=0&faction=vikings&rival=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Shift')
  await page.getByTitle(en.mute, { exact: true }).waitFor()
  await page.evaluate(() => window.__game.desk.state.war.events.push('contact'))
  const warning = page.getByRole('alert').filter({ hasText: 'banter/ATK-09.mp3' })
  await expect(warning).toBeVisible()
  await expect(page.locator('.exchange.rival')).toBeVisible()
  await warning.getByRole('button').click()
  await expect(warning).toHaveCount(0)
  await expect(page.locator('.exchange:not(.rival)')).toBeVisible()
})

test('Yrsa plays her recorded Hearth debut in the wardrobe', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.endsWith('/yrsa/AGE-02.mp3'))
        this.addEventListener('ended', () => document.body.dataset.hearth = 'played', { once: true })
      return play.call(this)
    }
  })
  await page.goto('./?seed=0&faction=vikings&rival=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached' })
  await page.keyboard.press('Shift')
  await page.getByTitle(en.mute, { exact: true }).waitFor()
  const hero = await page.evaluate(() => window.__game.project({ x: 0, z: 2.4 }, 1.26))
  await page.mouse.dblclick(hero.x, hero.y)
  const age = (n: number) => page.getByRole('button', { name: en.ages[n]!, exact: true }).first()
  await age(1).click()
  await expect.poll(() => page.evaluate(() => window.__game.stats().age)).toBe(1)
  await age(0).click()
  await expect(page.locator('body')).toHaveAttribute('data-hearth', 'played')
  await expect(page.locator('.voice-error')).toHaveCount(0)
})

test('sound starts enabled, unlocks on input and respects mute', async ({ page }) => {
  await page.addInitScript(() => {
    const Context = window.AudioContext
    window.AudioContext = class extends Context {
      constructor() {
        super()
        const update = () => { document.body.dataset.audioState = this.state }
        this.addEventListener('statechange', update)
        update()
      }
    }
  })
  await page.goto('./?seed=0')
  await page.getByTitle(en.mute, { exact: true }).waitFor()
  const body = page.locator('body')
  await page.keyboard.press('Shift')
  await expect(body).toHaveAttribute('data-audio-state', 'running')
  await page.getByTitle(en.mute, { exact: true }).click()
  await page.keyboard.press('Shift')
  await expect(body).toHaveAttribute('data-audio-state', 'suspended')
  await page.getByTitle(en.sound, { exact: true }).click()
  await expect(body).toHaveAttribute('data-audio-state', 'running')
})
