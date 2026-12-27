import { test, expect, type Page } from '@playwright/test'
import { controlText as t } from '../src/i18n/keys'
import { en } from '../src/i18n/en'

const point = { x: 33, z: -12 }
const stats = (page: Page) => page.evaluate(() => window.__game.stats())
const plan = (page: Page) => page.evaluate(() => window.__game.desk.plan.value)
const pan = async (page: Page) => {
  await page.evaluate((p) => window.__game.desk.pan(p, true), point)
  await page.waitForFunction((p) => Math.abs(window.__game.project(p).x - innerWidth / 2) < 0.1, point)
}
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).first()
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
})
test('key conflicts, clear, reset, modal ownership, local persistence and pause wakeup', async ({
  page,
}, info) => {
  const prefs = async () => {
    await page.keyboard.press('p')
    await button(page, 'Options').click()
    await page.getByText('Keyboard & mouse', { exact: true }).click()
  }
  const exit = async () => {
    await page.keyboard.press('Escape')
    await expect(button(page, 'Resume')).toBeVisible()
    await page.keyboard.press('p')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
  await prefs()
  const frozen = (await stats(page)).tick
  const house = button(page, t.actions.house)
  await house.click()
  await expect(house).toBeFocused()
  await page.keyboard.press('q')
  await expect(page.locator('.bindings [role=status]')).toHaveText(t.conflict + t.actions.queen)
  await expect(house).toHaveText(t.capture)
  await page.screenshot({ path: info.outputPath('keys.png') })
  await page.keyboard.press('Escape')
  await expect(house).toHaveText('H')
  await button(page, t.clear + ' ' + t.actions.house).click()
  await expect(house).toHaveText(t.empty)
  await house.click()
  await page.keyboard.press('z')
  await expect(house).toHaveText('Z')
  await page.getByText(t.camera, { exact: true }).click()
  const drag = page.getByRole('slider', { name: t.speed.drag })
  await drag.fill('1.5')
  await page.keyboard.press('p')
  expect((await stats(page)).tick).toBe(frozen)
  await exit()
  await expect.poll(async () => (await stats(page)).tick).toBeGreaterThan(frozen)
  await page.keyboard.press('h')
  expect(await plan(page)).toBeUndefined()
  await page.keyboard.press('z')
  expect(await plan(page)).toBe('house')
  await page.reload()
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.keyboard.press('z')
  expect(await plan(page)).toBe('house')
  await prefs()
  await expect(house).toHaveText('Z')
  await page.getByText(t.camera, { exact: true }).click()
  await expect(drag).toHaveValue('1.5')
  await button(page, t.reset).click()
  await expect(house).toHaveText('H')
  await exit()
  await page.keyboard.press('q')
  await page.keyboard.press('h')
  expect(await plan(page)).toBe('house')
  await page.keyboard.press('p')
  await button(page, 'Save game').click()
  await page.getByLabel('Chronicle 1').fill('q')
  await page.keyboard.type('hpl')
  await expect(page.getByLabel('Chronicle 1')).toHaveValue('qhpl')
  expect(await plan(page)).toBe('house')
})
test('Q selects once, repeat and interrupted pairs stay put, deliberate double press and F centre, pan releases follow', async ({
  page,
}) => {
  await pan(page)
  const before = await stats(page)
  const stable = async () => {
    await page.waitForTimeout(500)
    expect((await stats(page)).camera[0]).toBeCloseTo(before.camera[0]!, 2)
  }
  await page.keyboard.down('q')
  await page.keyboard.down('q')
  await page.keyboard.up('q')
  expect((await stats(page)).queenSelected).toBe(true)
  await stable()
  await page.evaluate(() => {
    for (const key of ['q', 'j', 'q']) window.dispatchEvent(new KeyboardEvent('keydown', { key }))
  })
  await stable()
  await page.evaluate(() => {
    for (const key of ['q', 'q']) window.dispatchEvent(new KeyboardEvent('keydown', { key }))
  })
  const atQueen = async () =>
    await page.waitForFunction(
      () => Math.abs(window.__game.project(window.__game.desk.state.position).x - innerWidth / 2) < 1,
    )
  await atQueen()
  await page.mouse.move(640, 360)
  await page.mouse.wheel(250, 10)
  await expect.poll(async () => (await stats(page)).camera[0]!).toBeGreaterThan(5)
  await page.waitForTimeout(400)
  const moved = (await stats(page)).camera[0]!
  await page.evaluate(() => (window.__game.desk.state.position.x += 4))
  await page.waitForTimeout(500)
  expect((await stats(page)).camera[0]).toBeCloseTo(moved, 2)
  await page.keyboard.press('h')
  await page.keyboard.press('f')
  expect((await stats(page)).queenSelected).toBe(true)
  await atQueen()
  await pan(page)
  await button(page, en.centre).click()
  await atQueen()
})
test('Queen on transport or recovering, no accidental placement or repeating paid orders', async ({
  page,
}) => {
  await page.evaluate(() => {
    const d = window.__game.desk
    d.select([4])
    d.state.stock = { grain: 950, ore: 950, timber: 0 }
  })
  await page.keyboard.press('h')
  expect(await plan(page)).toBeUndefined()
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.stock.timber = 900
    s.sites.push({ kind: 'house', id: 900, x: 30, z: -9, progress: 999 })
  })
  await page.keyboard.down('n')
  await page.keyboard.down('n')
  await page.keyboard.up('n')
  await expect.poll(async () => (await stats(page)).queue).toBe(1)
  await page.waitForTimeout(450)
  expect((await stats(page)).queue).toBe(1)
  await page.evaluate(() => {
    const d = window.__game.desk
    const s = d.state
    s.realm.ships.push({ kind: 1, id: 7600, x: 10, z: 7, queen: true, hp: 100, crew: [], army: [], path: [] })
    s.aboard = 7600
  })
  await page.keyboard.press('q')
  await expect(page.locator('.speech')).toHaveText(t.aboard)
  expect(await page.evaluate(() => window.__game.desk.fleet.value)).toEqual([7600])
  expect(await page.evaluate(() => window.__game.desk.state.aboard)).toBe(7600)
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.aboard = 0
    s.war.yrsa.hp = 0
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'q' }))
  })
  await expect(page.locator('.speech')).toHaveText(t.recovering)
})
test('pan inertia remains pan on entering placement, HUD and blur stop edges', async ({ page }) => {
  await pan(page)
  const before = await stats(page)
  await page.evaluate(() => {
    const canvas = document.querySelector('#harbour')!
    const wheel = (x: number, y: number) =>
      canvas.dispatchEvent(new WheelEvent('wheel', { clientX: 440, clientY: 240, deltaX: x, deltaY: y }))
    wheel(28, 15)
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'h' }))
    wheel(0, 120)
  })
  await expect.poll(async () => (await stats(page)).camera[2]!).toBeGreaterThan(before.camera[2]! + 4)
  expect((await stats(page)).zoom).toBeCloseTo(before.zoom, 2)
  await page.keyboard.press('Escape')
  await page.mouse.move(640, 360)
  // Let easing finish in simulation frames. On a loaded machine a separate trip
  // through Playwright to blur the page can outlast the edge activation delay.
  await page.evaluate(async () => {
    const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()))
    for (let i = 0; i < 180; i++) {
      const [x, , z] = window.__game.stats().camera
      await frame()
      const current = window.__game.stats().camera
      if (current[0] === x && current[2] === z) break
    }
    window.addEventListener('pointermove', () => window.dispatchEvent(new Event('blur')), { once: true })
  })
  const p = await stats(page)
  await page.mouse.move(1, 360)
  await page.waitForTimeout(650)
  expect((await stats(page)).camera[0]).toBeCloseTo(p.camera[0]!, 2)
  // The same exposed edge without blur must actually pan.
  await page.mouse.move(2, 360)
  await expect.poll(async () => (await stats(page)).camera[0]!).toBeLessThan(p.camera[0]! - 0.1)
})
