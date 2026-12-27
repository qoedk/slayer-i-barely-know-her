import { test, expect, type Locator, type Page } from '@playwright/test'
import { fighter } from '../src/sim/battle'
import type { Point } from '../src/data/harbour'

const canvas = '#harbour'
const right = { button: 'right' } as const
const at = { x: 25, z: -8 }
const pos = { x: 640, y: 360 }
const secondary = { bubbles: true, cancelable: true, button: 2, clientX: pos.x, clientY: pos.y }
// Playwright dispatches contextmenu as a generic Event, losing the button and position.
const menu = (target: Locator, init: typeof secondary & { shiftKey?: boolean }) =>
  target.evaluate((el, init) => el.dispatchEvent(new MouseEvent('contextmenu', init)), init)
const orders = (page: Page) =>
  page.evaluate(() => JSON.parse(document.body.dataset.calls!) as (Point & { append: boolean })[])
const camera = (page: Page) => page.evaluate(() => window.__game.stats().camera)
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.evaluate(
    ({ unit, at }) => {
      const d = window.__game.desk
      d.pan(at, true)
      d.state.war.army.push(unit)
      d.selectArmy([unit.id])
      const original = d.march
      const calls: (Point & { append: boolean })[] = []
      document.body.dataset.calls = '[]'
      d.march = (p, append = false) => {
        calls.push({ x: p.x, z: p.z, append })
        document.body.dataset.calls = JSON.stringify(calls)
        original(p, append)
      }
    },
    { unit: fighter('guard', 2468, { x: 19, z: -6 }), at },
  )
  await page.waitForFunction((at) => Math.abs(window.__game.project(at).x - innerWidth / 2) < 0.1, at)
  await page.waitForTimeout(300)
})

test('secondary clicks tolerate drift and queue once per gesture, even if Control lifts first', async ({
  page,
}) => {
  const before = await camera(page)
  await page.mouse.click(pos.x, pos.y, right)
  expect(await orders(page)).toHaveLength(1)
  await page.waitForFunction(
    () => window.__game.desk.state.war.army.find((u) => u.id === 2468)!.position.x > 19.1,
  )
  await page.keyboard.down('Shift')
  await page.mouse.down(right)
  await page.mouse.move(pos.x + 9, pos.y - 5, { steps: 3 })
  await page.mouse.up(right)
  await page.keyboard.up('Shift')
  const [first, second, extra] = await orders(page)
  expect(first?.append).toBe(false)
  expect(second).toEqual({ ...first, append: true })
  expect(extra).toBeUndefined()
  await page.mouse.move(pos.x - 115, pos.y)
  await page.keyboard.down('Control')
  await page.mouse.down()
  await page.keyboard.up('Control')
  await page.mouse.up()
  expect(await orders(page)).toHaveLength(3)
  await page.mouse.click(pos.x, pos.y, right)
  await page.mouse.click(pos.x, pos.y, right)
  expect(await orders(page)).toHaveLength(5)
  expect(await camera(page)).toEqual(before)
})

test('right pan, early menu, lost capture, late echoes and pause keep separate meanings', async ({
  page,
}) => {
  const field = page.locator(canvas)
  const before = await camera(page)
  await page.mouse.move(pos.x, pos.y)
  await page.mouse.down(right)
  await menu(field, secondary)
  await page.mouse.move(pos.x + 80, pos.y, { steps: 4 })
  await page.mouse.up(right)
  await menu(field, secondary)
  await expect.poll(() => camera(page)).not.toEqual(before)
  expect(await orders(page)).toEqual([])
  await page.mouse.move(pos.x, pos.y)
  await page.evaluate(() =>
    document.querySelector('#harbour')!.addEventListener(
      'pointerdown',
      (event) => {
        const e = event as PointerEvent
        document.body.dataset.press = String(e.pointerId)
      },
      { once: true },
    ),
  )
  await page.mouse.down(right)
  await menu(field, secondary)
  await field.evaluate((el) =>
    el.dispatchEvent(
      new PointerEvent('lostpointercapture', {
        pointerId: Number(document.body.dataset.press),
        clientX: 640,
        clientY: 360,
      }),
    ),
  )
  expect(await orders(page)).toHaveLength(1)
  await page.mouse.up(right)
  expect(await orders(page)).toHaveLength(1)
  await page.keyboard.press('p')
  await menu(field, { ...secondary, clientX: 450 })
  expect(await orders(page)).toHaveLength(1)
})

test('menu-only and auxiliary-only orders work on terrain and on the minimap without duplicates', async ({
  page,
}) => {
  const field = page.locator(canvas)
  await menu(field, secondary)
  expect(await orders(page)).toHaveLength(1)
  await field.dispatchEvent('auxclick', secondary)
  expect(await orders(page)).toHaveLength(1)
  await menu(field, { ...secondary, shiftKey: true })
  expect((await orders(page)).map((o) => o.append)).toEqual([false, true])
  await field.dispatchEvent('auxclick', { ...secondary, clientX: 500 })
  expect(await orders(page)).toHaveLength(3)
  const chart = page.locator('#chart')
  const box = (await chart.boundingBox())!
  const here = { ...secondary, clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 }
  await menu(chart, here)
  await chart.dispatchEvent('auxclick', here)
  expect(await orders(page)).toHaveLength(4)
  await page.mouse.click(here.clientX, here.clientY, right)
  expect(await orders(page)).toHaveLength(5)
  await page.keyboard.press('m')
  await expect(page.locator('.atlas #chart')).toBeVisible()
  await page.mouse.move(pos.x, pos.y)
  await page.mouse.down(right)
  await expect(page.locator('.atlas')).toHaveCount(0)
  await page.waitForTimeout(650)
  await menu(field, secondary)
  expect(await orders(page)).toHaveLength(6)
  await page.mouse.up(right)
  expect(await orders(page)).toHaveLength(6)
  await page.mouse.click(pos.x, pos.y, right)
  expect(await orders(page)).toHaveLength(7)
})
