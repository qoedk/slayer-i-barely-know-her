import { test, expect } from '@playwright/test'
import { courts } from '../src/i18n/registry'
import { en } from '../src/i18n/en'

for (const [faction, rival] of [
  [17, 18],
  [18, 19],
  [19, 17],
] as const) {
  const c = courts[faction]!,
    enemy = courts[rival]!
  test(
    c.id + ' opens on foreign terrain, previews all four looks and visits ' + enemy.id,
    async ({ page }, info) => {
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
      await page.goto('./')
      await button('Skip intro').click()
      await button('Options').click()
      await page.getByLabel('Game sound').uncheck()
      await page.keyboard.press('Escape')
      await button('New skirmish').click()
      await page.getByLabel('Civilisation', { exact: true }).selectOption(String(faction))
      await page.getByLabel('Rival court', { exact: true }).selectOption(String(rival))
      await page.getByLabel('Terrain', { exact: true }).selectOption(String(faction - 16))
      await button('Start new match').click()
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
      await expect(page.locator('.location h1')).toHaveText(c.city)
      expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe(c.queen.name)
      await page.screenshot({ path: info.outputPath(c.id + '-home.jpg') })
      await page.keyboard.press('Space')
      for (const name of en.ages) await button(name).click()
      await page.screenshot({ path: info.outputPath(c.id + '-legend.jpg') })
      await page.keyboard.press('Escape')
      await page.keyboard.press('r')
      await expect(page.locator('.location h1')).toHaveText(enemy.rival.city)
      await page.screenshot({ path: info.outputPath(c.id + '-rival.jpg') })
      expect(errors).toEqual([])
    },
  )
}

for (const c of courts.slice(17, 20)) {
  test(c.id + ' plays the recorded wardrobe and persona previews', async ({ page }) => {
    await page.addInitScript((folder) => {
      const play = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function () {
        if (this.src.includes('/' + folder + '/'))
          this.addEventListener(
            'ended',
            () => {
              document.body.dataset.clip = this.src.split('/').pop()!
            },
            { once: true },
          )
        return play.call(this)
      }
    }, c.audio.recordings)
    await page.goto('./?seed=981&faction=' + c.id + '&rival=' + c.id)
    await page.waitForSelector('body[data-ready]', { state: 'attached' })
    await page.keyboard.press('Space')
    const check = async (label: string, id: string) => {
      await page.getByRole('button', { name: label, exact: true }).first().click()
      await expect(page.locator('body')).toHaveAttribute('data-clip', id + '.mp3', { timeout: 20000 })
    }
    for (const persona of ['seer', 'warrior', 'host'] as const)
      await check(c.queen.personas[persona], c.voicePreview[persona])
    for (const age of [1, 2, 3, 0] as const) await check(en.ages[age], c.debut[age])
  })
}
