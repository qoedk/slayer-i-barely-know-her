import { test, expect } from '@playwright/test'
import { fighter } from '../src/sim/battle'
import { wings } from '../src/data/flight'
import { courtFor } from '../src/i18n/registry'
import { houses } from '../src/data/dynasty'
import { airLabels } from '../src/i18n/flight'
for (const faction of [0, 1, 2, 17, 18, 19]) {
  test('national aircraft at the Workshop ' + faction, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
    await page.goto('./?seed=0&faction=' + houses[faction]!.slug + '&rival=france')
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
    await page.evaluate(() => {
      const d = window.__game.desk,
        s = d.state
      s.court.era = 3
      s.stock = { grain: 950, ore: 950, timber: 950 }
      s.sites.push(
        { kind: 'workshop', id: 1, x: 17, z: -9, progress: 9999 },
        { kind: 'house', id: 2, x: 23, z: -9, progress: 9999 },
      )
      s.nextSite = 3
      d.click({ type: 'site', id: 1 }, false, false)
    }, undefined)
    for (const kind of wings) {
      const button = page.getByRole('button', { name: courtFor(faction).units[kind], exact: true })
      await expect(button).toBeVisible()
      await expect(button.locator('.voxel-icon')).toBeVisible()
      await button.click()
    }
    await page.waitForFunction(() => window.__game.desk.state.war.camp[0]?.queue.length === 3)
    const overflow = await page
      .locator('.desk.site > .act')
      .evaluateAll((nodes) =>
        nodes
          .filter((n) => n.scrollHeight > n.clientHeight + 1 || n.scrollWidth > n.clientWidth + 1)
          .map((n) => n.getAttribute('aria-label')),
      )
    expect(overflow).toEqual([])
    await page.screenshot({ path: info.outputPath('workshop.jpg') })
    for (let i = 1; i <= 3; i++) {
      await page.evaluate(() => {
        window.__game.desk.state.war.camp[0]!.time = 10000
      })
      await page.waitForFunction((n) => window.__game.desk.state.war.army.length === n, i)
    }
    await page.evaluate(
      (guard) => {
        const d = window.__game.desk,
          w = d.state.war
        for (const [i, u] of w.army.entries()) {
          u.position = { x: 11 + i * 4, z: -6 }
          u.path = []
          u.action = 'hold'
        }
        guard.id = w.next++
        w.army.push(guard)
        d.selectArmy([w.army[2]!.id])
      },
      fighter('guard', 0, { x: 19, z: -5 }),
    )
    await page.getByRole('button', { name: airLabels.load, exact: true }).click()
    await page.waitForFunction(() => window.__game.desk.state.war.army[2]?.passengers?.length === 1)
    const manifest = page.getByRole('button', { name: airLabels.load, exact: true })
    await expect(manifest).toContainText(airLabels.full + ' 1 / 4')
    await page.screenshot({ path: info.outputPath('formation.jpg') })
    await page.getByRole('button', { name: airLabels.unload, exact: true }).click()
    await page.waitForFunction(() => window.__game.desk.state.war.army.length === 4)
    await expect(manifest).toContainText(airLabels.full + ' 0 / 4')
    expect(errors).toEqual([])
  })
}
