import { test, expect } from '@playwright/test'
import { format } from '../src/i18n/modes'

test('select a Snatcher, click a stand, save in transit, return and win, inspect the aftermath', async ({
  page,
}, info) => {
  test.setTimeout(180000)
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./?battle=crown&seed=73&terrain=vikings&faction=vikings&rival=egypt')
  await ready()
  await expect(page.locator('.objective')).toContainText(format.title.crown)
  await button(format.find).click()
  await expect(page.locator('.snatch')).toBeVisible()
  await page.locator('.snatch').click({ trial: true })
  expect(await page.evaluate(() => window.__game.desk.soldiers.value.length)).toBe(1)
  await page.waitForTimeout(1000)
  await page.screenshot({ path: info.outputPath('home.png') })
  await page.evaluate(() => {
    const d = window.__game.desk
    const c = d.state.contest!.crowns[1]!
    d.state.war.guards = []
    d.state.war.hilda.hp = 0
    d.state.war.hildaReturn = 10000
    const u = d.state.war.army.find((a) => a.kind === 'scout')!
    u.position = { x: c.stand.x + 5, z: c.stand.z }
    d.pan(c.stand, true)
  })
  await page.waitForFunction(
    () =>
      Math.abs(window.__game.project(window.__game.desk.state.contest!.crowns[1]!.stand).x - innerWidth / 2) <
      1,
  )
  await button(format.enemy + ' · ' + format.state.home).click()
  await page.waitForFunction(() => window.__game.desk.state.contest!.crowns[1]!.state.status === 'carried')
  await expect(page.locator('.snatch')).toContainText(format.back)
  await page.keyboard.press('e')
  await expect(page.locator('.speech')).toContainText(format.held)
  await page.screenshot({ path: info.outputPath('theft.png') })
  await page.keyboard.press('p')
  await button('Save game').click()
  await page.getByLabel('Chronicle 1').fill('Gold')
  await button('Save').click()
  await expect(button('Saved')).toBeVisible()
  await button('Back').click()
  await button('Load game').click()
  await expect(page.locator('.slot').first()).toContainText(format.title.crown)
  await button('Load').click()
  await button('Confirm').click()
  await ready()
  expect(await page.evaluate(() => window.__game.desk.state.contest!.crowns[1]!.state.status)).toBe('carried')
  await button(format.find).click()
  await page.evaluate(() => {
    const d = window.__game.desk
    const stand = d.state.contest!.crowns[0]!.stand
    const u = d.state.war.army.find((a) => a.kind === 'scout')!
    u.position = { x: stand.x - 4, z: stand.z }
    u.path = []
    d.pan(stand, true)
  })
  await page.keyboard.press('x')
  await expect(page.getByRole('dialog')).toContainText(format.result.victory)
  await expect(page.getByRole('dialog')).toContainText(format.ends.score.victory)
  await expect(page.locator('.gateway header')).toContainText(format.title.crown)
  await page.screenshot({ path: info.outputPath('result.png') })
  await button('View aftermath').click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toContainText(format.result.victory)
  expect(errors).toEqual([])
})

test('a theft leaves a building preview and camera in place, the minimap hides movement in fog', async ({
  page,
}, info) => {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?battle=crown&seed=0&terrain=vikings&faction=vikings&rival=egypt')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const projected = () =>
    page.evaluate(() => window.__game.project(window.__game.desk.state.contest!.crowns[0]!.stand))
  await page.evaluate(() => {
    const d = window.__game.desk
    d.select([4])
    d.pan(d.state.contest!.crowns[0]!.stand, true)
  })
  await page.waitForFunction(
    () =>
      Math.abs(window.__game.project(window.__game.desk.state.contest!.crowns[0]!.stand).x - innerWidth / 2) <
      1,
  )
  await page.keyboard.press('h')
  const before = await projected()
  await page.evaluate(() => {
    const s = window.__game.desk.state
    const u = s.war.guards.find((u) => u.kind === 'scout')!
    u.position = { ...s.contest!.crowns[0]!.stand }
    u.snatch = 'player'
  })
  await page.waitForFunction(() => window.__game.desk.state.contest!.crowns[0]!.state.status === 'carried')
  await expect(page.locator('.objective')).toContainText(format.recover)
  await page.waitForTimeout(600)
  const after = await projected()
  expect(Math.hypot(before.x - after.x, before.y - after.y)).toBeLessThan(1)
  expect(await page.evaluate(() => window.__game.desk.plan.value)).toBe('house')
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    const s = window.__game.desk.state
    const u = s.war.guards.find((u) => u.kind === 'scout')!
    u.position = { x: 87, z: -93 }
    u.path = []
  })
  await expect(page.locator('.crown-pin.carried.unseen')).toHaveCount(1)
  await page.keyboard.press('m')
  await page.screenshot({ path: info.outputPath('map.png') })
})

test('crown silhouettes and the Snatcher stay separate at playing zoom through drop, selection and flight', async ({
  page,
}, info) => {
  test.setTimeout(120000)
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?battle=crown&seed=0&terrain=vikings&faction=vikings&rival=egypt')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const snap = async (name: string) => {
    await page.waitForTimeout(500)
    await page.screenshot({ path: info.outputPath(name + '.png') })
    await page.addStyleTag({ content: 'html {filter:grayscale(1)}' }).then(async (el) => {
      await page.screenshot({ path: info.outputPath(name + '-grey.png') })
      await el.evaluate((v) => v.parentNode?.removeChild(v))
    })
  }
  await page.getByRole('button', { name: format.find, exact: true }).click()
  await page.waitForTimeout(1100)
  const pin = page.locator('.crown-pin.home.player')
  const scout = page.locator('.crown-pin.scout')
  const a = await pin.boundingBox(),
    b = await scout.boundingBox()
  expect(Math.abs(a!.x - b!.x)).toBeGreaterThan(a!.width)
  await snap('stand')
  await page.evaluate(() => {
    const d = window.__game.desk
    const s = d.state
    const p = { x: 22, z: -10 }
    const u = s.war.army.find((a) => a.kind === 'scout')!
    s.contest!.crowns[1]!.state = { status: 'carried', by: 'player', unit: u.id, last: { ...p } }
    s.sites.push({ kind: 'tower', progress: 999, id: 77, x: 22, z: -7 })
    u.position = { ...p }
    d.pan(p, true)
  })
  await page.waitForFunction(() => Math.abs(window.__game.project({ x: 22, z: -10 }).x - innerWidth / 2) < 1)
  await expect(page.locator('.crown-pin.carried')).toBeVisible()
  await snap('carrier')
  await page.evaluate(() => {
    const s = window.__game.desk.state
    const u = s.war.army.find((a) => a.kind === 'scout')!
    s.war.army = [{ ...structuredClone(u), kind: 'airlift', id: s.war.next++, passengers: [u] }]
  })
  await snap('flight')
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.war.army = []
    s.workers[4]!.position = { x: 19, z: -11 }
  })
  await expect(page.locator('.crown-pin.dropped')).toBeVisible()
  await snap('loose')
  await page.getByRole('button', { name: format.title.crown }).click()
  await snap('key')
})
