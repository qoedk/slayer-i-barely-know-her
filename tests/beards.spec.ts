import { expect, test } from '@playwright/test'
import { text } from '../src/i18n/court'

for (const [court, style, on] of [
  ['vikings', 'fjord', true],
  ['egypt', 'horizon', false],
  ['pelagia', 'pelagia', false],
] as const) {
  test(
    court + ' wardrobe, portrait and saved beard follow the player on foreign terrain',
    async ({ page }, info) => {
      test.setTimeout(150000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.goto('./?seed=9&faction=' + court + '&rival=japan&terrain=japan')
      const ready = () => page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 90000 })
      await ready()
      const open = async () => {
        await page.keyboard.press('f')
        await page.keyboard.press('Space')
        await expect(page.locator('.tailor')).toBeVisible()
      }
      await open()
      const toggle = page.getByRole('button', { name: text.beard, exact: true })
      const portrait = () =>
        page
          .locator('.portrait')
          .first()
          .evaluate((el) => getComputedStyle(el).backgroundImage)
      await expect(toggle).toHaveAttribute('title', text.beards[style])
      await expect(toggle).toHaveAttribute('aria-pressed', String(on))
      if (on) await toggle.click()
      await expect(page.locator('.tailor h3').first()).not.toContainText(text.beards[style])
      const before = await portrait()
      await toggle.click()
      await expect(page.locator('.tailor h3 span').first()).toHaveText(text.beards[style])
      await expect.poll(portrait).not.toBe(before)
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
      const photos = new Set<string>()
      for (let stage = 0; stage <= 3; stage++) {
        const age = page.locator('.ages button').nth(stage)
        await age.click()
        await expect(age).toHaveAttribute('aria-pressed', 'true')
        await expect.poll(async () => photos.has(await portrait())).toBe(false)
        photos.add(await portrait())
        await page.waitForTimeout(770)
        await page.screenshot({ path: info.outputPath('stage-' + stage + '.png') })
      }
      expect(photos.size).toBe(4)
      await page.keyboard.press('Escape')
      await page.keyboard.press('q')
      await page.screenshot({ path: info.outputPath('playing.png') })
      await page.reload()
      await ready()
      expect(await page.evaluate(() => window.__game.desk.state.court.profile.beard)).toBe(true)
      await open()
      await expect(toggle).toHaveAttribute('aria-pressed', 'true')
      await toggle.click()
      await expect(toggle).toHaveAttribute('aria-pressed', 'false')
      await page.keyboard.press('Escape')
      await page.reload()
      await ready()
      expect(await page.evaluate(() => window.__game.desk.state.court.profile.beard)).toBe(false)
      expect(errors).toEqual([])
    },
  )
}
