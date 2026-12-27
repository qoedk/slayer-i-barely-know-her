import { test, expect } from '@playwright/test'
import { fighter } from '../src/sim/battle'
import { captions as t } from '../src/i18n/realm'
import { campaignRules } from '../src/data/saga'

for (const faction of ['vikings', 'pelagia', 'axiom']) {
  test(
    faction + ' posts new armies and flyers, respects two-finger movement and keeps another saved stance',
    async ({ page }, info) => {
      test.setTimeout(150000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
      await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=' + faction)
      const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      const table = page.locator('.war-table')
      const stance = (n: number) => table.getByRole('button', { name: t.stances[n]!, exact: true })
      const show = async () => {
        await page.locator('.realm-toggle').click()
        await table.locator('nav button').nth(2).click()
      }
      await ready()
      await show()
      await expect(stance(campaignRules.standGround)).toHaveAttribute('aria-pressed', 'true')
      await page.screenshot({ path: info.outputPath('stance.jpg') })
      await page.locator('.realm-toggle').click()
      const posted = () =>
        page.evaluate(() => window.__game.desk.state.war.army.filter((u) => !!u.station).length)
      await page.evaluate(
        (group) => {
          const d = window.__game.desk
          d.pan({ x: 25, z: -8 }, true)
          d.state.war.army.push(...group)
          d.selectArmy(group.map((v) => v.id))
        },
        (['guard', 'archer', 'airbow', 'bomber', 'airlift'] as const).map((kind, i) =>
          fighter(kind, 7420 + i, { x: 18, z: -10 + i * 2 }),
        ),
      )
      await expect.poll(posted).toBe(5)
      const post = page.locator('.desk.army').getByRole('button', { name: t.stand })
      await expect(post).toContainText('✓')
      await page.waitForFunction(
        () => Math.abs(window.__game.project({ x: 25, z: -8 }).x - innerWidth / 2) < 0.1,
      )
      await page.screenshot({ path: info.outputPath('posted.jpg') })
      await page.mouse.move(640, 360)
      await page.mouse.down({ button: 'right' })
      await page.mouse.move(648, 363)
      await page.mouse.up({ button: 'right' })
      await expect.poll(posted).toBe(0)
      await expect.poll(posted, { timeout: 25000 }).toBe(5)
      expect(
        await page.evaluate(() => window.__game.desk.state.war.army.every((u) => u.station!.x > 21)),
      ).toBe(true)
      await show()
      await stance(1).click()
      await expect(stance(1)).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(posted).toBe(0)
      await page.locator('.realm-toggle').click()
      await page.keyboard.press('p')
      const button = (name: string) =>
        page.locator('.match').getByRole('button', { name, exact: true }).first()
      await button('Save game').click()
      await page.getByLabel('Chronicle 1').fill('Different stance')
      await button('Save').click()
      await expect(button('Saved')).toBeVisible()
      await button('Back').click()
      await button('Load game').click()
      await button('Load').click()
      await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
      await ready()
      await show()
      await expect(stance(1)).toHaveAttribute('aria-pressed', 'true')
      expect(await posted()).toBe(0)
      await stance(campaignRules.standGround).click()
      await expect.poll(posted).toBe(5)
      expect(errors).toEqual([])
    },
  )
}
