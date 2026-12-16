import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'

for (const [slug, rival, contact, answer] of [
  ['france', 'france', 'FR-38', 'FR-B15'],
  ['atlantis', 'atlantis', 'AT-38', 'AT-B15'],
  ['greece', 'greece', 'GR-38', 'GR-B15'],
  ['persia', 'persia', 'PS-38', 'PS-B15'],
  ['woodland', 'woodland', 'LH-38', 'LH-B15'],
  ['arctic', 'arctic', 'AU-38', 'AU-B15'],
  ['rus', 'rus', 'TS-38', 'TS-B15'],
  ['morocco', 'morocco', 'MA-38', 'MA-B15'],
  ['amazons', 'amazons', 'AZ-38', 'AZ-B15'],
  ['andes', 'andes', 'IC-38', 'IC-B15'],
  ['mali', 'mali', 'ML-38', 'ML-B15'],
  ['india', 'china', 'CN-38', 'IN-B16'],
  ['china', 'india', 'IN-38', 'CN-B16'],
  ['india', 'india', 'IN-38', 'IN-B15'],
  ['china', 'china', 'CN-38', 'CN-B15'],
  ['vikings', 'vikings', 'ATK-09', 'VK-B09'],
  ['egypt', 'egypt', 'EG-32', 'EG-B10'],
  ['japan', 'japan', 'JP-38', 'JP-B11'],
  ['mexicana', 'mexicana', 'MX-38', 'MX-B14'],
  ['mexicana', 'vikings', 'ATK-09', 'MX-B09'],
  ['mexicana', 'egypt', 'EG-32', 'MX-B10'],
  ['mexicana', 'japan', 'JP-38', 'MX-B11'],
  ['vikings', 'mexicana', 'MX-38', 'VK-B14'],
  ['egypt', 'mexicana', 'MX-38', 'EG-B14'],
  ['japan', 'mexicana', 'MX-38', 'JP-B14'],
] as const) {
  test(slug + ' against ' + rival + ' plays rival then player', async ({ page }) => {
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
    await page.goto('./?seed=0&faction=' + slug + '&rival=' + rival)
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
