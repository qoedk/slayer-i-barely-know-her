import { expect, test } from '@playwright/test'
import { resources } from '../src/data/settlement'
import { ui } from '../src/i18n/strategy'
import { text } from '../src/i18n/court'
import { warText } from '../src/i18n/battle'

test('local studies, forge, lookout and paid farm automation', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.evaluate(() => {
    const d = window.__game.desk
    d.state.stock = { grain: 9999, timber: 10000, ore: 123456 }
    d.revision.value++
  })
  const balances = [9999, 10000, 123456]
  for (const [i, kind] of resources.entries()) {
    await expect(page.locator('.supplies > div').nth(i)).toHaveAttribute(
      'title',
      new RegExp(ui[kind] + ' ' + balances[i] + '$'),
    )
    await expect(page.locator('.supplies > div strong').nth(i)).toHaveText(i ? '9999+' : '9999')
  }
  await page.evaluate(() => {
    const d = window.__game.desk,
      s = d.state
    s.court.era = 3
    s.stock = { grain: 950, timber: 950, ore: 950 }
    s.realm.stone = 200
    const names = ['forge', 'workshop', 'tower', 'farm', 'library'] as const
    names.forEach((kind, i) => s.sites.push({ kind, id: i + 1, x: 17 + i * 5, z: -6, progress: 999 }))
    s.nextSite = 6
    d.click({ type: 'site', id: 5 }, false, false)
  })
  const select = (id: number) =>
    page.evaluate((n) => window.__game.desk.click({ type: 'site', id: n }, false, false), id)
  const desk = page.locator('.desk.site')
  await expect(page.locator('.library-list')).toBeVisible()
  await expect(page.locator('.library-list')).not.toContainText(warText.ram)
  await select(2)
  await desk.getByRole('button', { name: text.study + ' ' + warText.ram, exact: true }).click()
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.production[2]?.order)).toEqual(['ram'])
  await select(1)
  await desk.getByRole('button', { name: ui.melee + ' · 0/5' }).click()
  await desk.getByRole('button', { name: ui.archery + ' · 0/5' }).click()
  await expect
    .poll(() => page.evaluate(() => window.__game.desk.state.production[1]?.order))
    .toEqual(['melee', 'archery'])
  await select(3)
  await desk.getByRole('button', { name: new RegExp(ui.lookout) }).click()
  await expect.poll(() => page.evaluate(() => {
    const s = window.__game.desk.state
    return [s.sites[2]?.lookout, s.realm.stone]
  })).toEqual([1, 185])
  await expect(desk).toContainText(ui.lookout + ' 1/2')
  await select(4)
  await desk.getByRole('button', { name: ui.automatic }).click()
  await expect(desk).toContainText(ui.pauseCrop)
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.plots['32,-6']!.amount = 0
    s.stock.timber = 34
  })
  await expect(desk).toContainText(ui.waitingTimber)
  await page.evaluate(() => (window.__game.desk.state.stock.timber = 35))
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.plots['32,-6']?.due)).toBeTruthy()
})

test('Legend forge shows all four prices and accepts a paid elite order', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.evaluate(() => {
    const d = window.__game.desk, s = d.state
    s.court.era = s.court.armour = s.court.archery = s.court.melee = 3
    s.stock = { grain: 1200, timber: 600, ore: 300 }
    s.realm.gold = 150
    s.sites.push({ kind: 'forge', level: 3, id: 1, x: 17, z: -6, progress: 999 })
    d.click({ type: 'site', id: 1 }, false, false)
  })
  const order = page.getByRole('button', { name: ui.archery + ' · 3/5' })
  await expect(order).toContainText('150 Gold')
  await expect(order).toHaveAttribute('aria-description', /Warships/)
  await order.click()
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.court.projects[0]?.paid.gold)).toBe(150)
})
