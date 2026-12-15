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
    await page.getByTitle(en.sound, { exact: true }).click()
    await page.getByTitle(en.mute, { exact: true }).waitFor()
    await page.evaluate(() => window.__game.desk.state.war.events.push('contact'))
    await expect(page.locator('.exchange.rival')).toBeVisible()
    await expect.poll(() => clips).toContain(contact + '.mp3')
    await expect(page.locator('.exchange:not(.rival)')).toBeVisible()
    await expect.poll(() => clips).toContain(answer + '.mp3')
    await expect(page.locator('.exchange')).toHaveCount(0)
  })
}
