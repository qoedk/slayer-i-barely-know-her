import { test, expect } from '@playwright/test'
import { courtFor } from '../src/i18n/registry'
import { houses } from '../src/data/dynasty'

test('national icons load before opening Build and aircraft wait for Crown', async ({ page }) => {
  const fetched: string[] = []
  page.on('requestfinished', (request) => {
    const file = new URL(request.url()).pathname.split('/').pop()!
    if (['reading-rooms.png', 'airfields.png', 'air-wings.png'].includes(file)) fetched.push(file)
  })
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=9&terrain=vikings&rival=egypt&faction=axiom')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await expect.poll(() => [...fetched].sort()).toEqual(['airfields.png', 'reading-rooms.png'])
  await expect(page.locator('.blueprints')).toHaveCount(0)
  await page.evaluate(() => {
    const d = window.__game.desk
    d.state.court.era = 2
    d.select([4])
  })
  await expect.poll(() => [...fetched].sort()).toEqual(['air-wings.png', 'airfields.png', 'reading-rooms.png'])
  await page.keyboard.press('b')
  await expect(page.locator('[data-tech="build-hangar"] .voxel-icon')).toBeVisible()
  await expect(page.locator('[data-tech="build-library"] .voxel-icon')).toBeVisible()
})

test('Data Saver leaves national icons to the menus that display them', async ({ page }) => {
  const sheets: string[] = []
  page.on('request', (request) => {
    const file = new URL(request.url()).pathname.split('/').pop()!
    if (['reading-rooms.png', 'airfields.png', 'air-wings.png'].includes(file)) sheets.push(file)
  })
  await page.addInitScript(() => {
    localStorage.setItem('ravenfjord.graphics', 'low')
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } })
  })
  await page.goto('./?seed=9&terrain=vikings&rival=egypt&faction=fae')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const start = await page.evaluate(() => {
    const d = window.__game.desk
    d.state.court.era = 2
    d.select([4])
    return window.__game.stats().frameCount
  })
  await page.waitForFunction((n) => window.__game.stats().frameCount > n + 10, start)
  await page.evaluate(() => new Promise<void>((done) => {
    if (typeof requestIdleCallback === 'function') requestIdleCallback(() => done(), { timeout: 2000 })
    else done()
  }))
  expect(sheets).toEqual([])
  await page.keyboard.press('b')
  await expect(page.locator('[data-tech="build-hangar"] .voxel-icon')).toBeVisible()
  await expect.poll(() => [...new Set(sheets)].sort()).toEqual(['airfields.png', 'reading-rooms.png'])
})

for (const faction of [0, 18, 19]) {
  test(
    'build, double-click, upgrade and restore two ' + houses[faction]!.slug + ' airfields',
    async ({ page }, info) => {
      test.setTimeout(150000)
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
      await page.setViewportSize({ width: 1280, height: 720 })
      await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=' + houses[faction]!.slug)
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      const name = courtFor(faction).buildings.hangar,
        centre = { x: 33, z: -12 }
      const target = page.locator('.blueprints [data-tech="build-hangar"]')
      await page.evaluate((p) => {
        const d = window.__game.desk
        d.select([4, 5])
        d.state.court.era = 2
        d.state.stock = { grain: 950, ore: 950, timber: 950 }
        d.state.chart.fill(255)
        d.pan(p, true)
      }, centre)
      await page.waitForFunction((p) => Math.abs(window.__game.project(p).x - innerWidth / 2) < 0.15, centre)
      await page.keyboard.press('b')
      await expect(target).toHaveAccessibleName(name)
      await expect(target).toBeInViewport({ ratio: 1 })
      await expect(target.locator('.voxel-icon')).toHaveCSS('background-image', /airfields\.png/)
      await page.screenshot({ path: info.outputPath('army.jpg') })
      await target.click()
      const where = await page.evaluate((p) => window.__game.project(p), centre)
      await page.mouse.move(where.x, where.y)
      await page.waitForTimeout(300)
      await page.screenshot({ path: info.outputPath('placement.jpg') })
      await page.mouse.click(where.x, where.y)
      await page.waitForFunction(() => window.__game.desk.state.sites[0]?.kind === 'hangar')
      await page.evaluate(() => {
        const s = window.__game.desk.state
        s.sites[0]!.progress = 999
        s.sites.push(
          { kind: 'hangar', id: s.nextSite++, x: 39, z: -12, progress: 999 },
          { kind: 'workshop', id: s.nextSite++, x: 33, z: -18, progress: 999 },
          { kind: 'library', id: s.nextSite++, x: 39, z: -18, progress: 999 },
          { kind: 'house', id: s.nextSite++, x: 45, z: -18, progress: 999 },
        )
      })
      await page.waitForFunction(() => window.__game.desk.state.war.camp.length === 3)
      const point = await page.evaluate((p) => window.__game.project(p, 1), centre)
      await page.mouse.dblclick(point.x, point.y)
      await expect(page.locator('.property')).toContainText('× 2')
      await expect(page.locator('[data-tech="train-bomber"]')).toBeDisabled()
      await page.locator('[data-tech="train-airbow"]').click()
      await page.waitForFunction(
        () => window.__game.desk.state.war.camp.filter((c) => c.queue[0] === 'airbow').length === 2,
      )
      await page.screenshot({ path: info.outputPath('pair.jpg') })
      await page.evaluate(() => {
        const d = window.__game.desk
        d.click({ type: 'site', id: d.state.sites[2]!.id }, false, false)
      })
      await expect(page.locator('[data-tech="train-catapult"]')).toBeVisible()
      await expect(page.locator('[data-tech="train-airbow"]')).toHaveCount(0)
      await page.evaluate(() => {
        const d = window.__game.desk
        d.click({ type: 'site', id: d.state.sites[3]!.id }, false, false)
      })
      const upgrade = page.locator('.library-list [data-tech="upgrade-hangar-2"]')
      await expect(upgrade).toContainText(name)
      await expect(upgrade.locator('.study-level')).toHaveText('Level I → II')
      await expect(upgrade.locator('.voxel-icon')).toHaveCSS('background-image', /airfields\.png/)
      await upgrade.scrollIntoViewIfNeeded()
      await page.screenshot({ path: info.outputPath('library.jpg') })
      await upgrade.click()
      await page.waitForFunction(() => window.__game.desk.state.court.projects.length === 1)
      await page.evaluate(() => (window.__game.desk.state.court.projects[0]!.left = 1))
      await page.waitForFunction(
        () => window.__game.desk.state.sites.filter((v) => v.level === 2).length === 2,
      )
      await page.keyboard.press('p')
      const button = (name: string) =>
        page.locator('.match').getByRole('button', { name, exact: true }).first()
      await button('Save game').click()
      await page.getByLabel('Chronicle 1').fill('Air academy')
      await button('Save').click()
      await expect(button('Saved')).toBeVisible()
      await button('Back').click()
      await button('Load game').click()
      await button('Load').click()
      await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      const result = await page.evaluate((p) => {
        const d = window.__game.desk
        d.pan(p, true)
        return d.state.sites.filter((v) => v.kind === 'hangar').map((v) => v.level)
      }, centre)
      expect(result).toEqual([2, 2])
      await page.waitForFunction(
        () => window.__game.desk.state.war.army.filter((a) => a.kind === 'airbow').length === 2,
      )
      await page.screenshot({ path: info.outputPath('reloaded.jpg') })
      expect(errors).toEqual([])
    },
  )
}
