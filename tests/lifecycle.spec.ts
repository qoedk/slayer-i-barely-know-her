import { test, expect, type Page } from '@playwright/test'
import { en } from '../src/i18n/en'
import { resumeSlot, slotKey } from '../src/match'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function open(page: Page) {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?battle=strategic&seed=981&terrain=vikings&faction=vikings&rival=egypt')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
}

test('fullscreen entry and exit preserve selection and return keyboard control', async ({ page }) => {
  await open(page)
  const enabled = await page.evaluate(() => document.fullscreenEnabled)
  if (!enabled) {
    await expect(button(page, en.full)).toHaveCount(0)
    return
  }
  await page.keyboard.press('q')
  await button(page, en.full).click()
  await expect(button(page, en.exitFull)).toBeVisible()
  expect(await page.evaluate(() => document.fullscreenElement === document.documentElement)).toBe(true)
  await button(page, en.exitFull).click()
  await expect(button(page, en.full)).toBeVisible()
  expect(await page.evaluate(() => !document.fullscreenElement && window.__game.stats().queenSelected)).toBe(
    true,
  )
  await page.keyboard.press('h')
  expect(await page.evaluate(() => window.__game.desk.plan.value)).toBe('house')
})

test('a refused fullscreen request reports the problem and leaves the match playable', async ({
  page,
}, info) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    Object.defineProperty(document, 'fullscreenEnabled', { value: true })
    Element.prototype.requestFullscreen = async () => {
      throw new DOMException('Denied', 'NotAllowedError')
    }
  })
  await open(page)
  await button(page, en.full).click()
  await expect(page.getByRole('status').filter({ hasText: /full screen/i })).toBeVisible({ timeout: 4000 })
  await expect(button(page, en.full)).toBeVisible()
  await page.screenshot({ path: info.outputPath('full-blocked.png') })
  await page.keyboard.press('q')
  expect(await page.evaluate(() => window.__game.stats().queenSelected)).toBe(true)
  expect(errors).toEqual([])
})

test('returning to a paused tab preserves its checkpoint and accepts the first order', async ({ page }) => {
  await open(page)
  const key = slotKey(resumeSlot)
  await page.keyboard.press('p')
  await expect(button(page, 'Resume')).toBeVisible()
  const frozen = await page.evaluate(() => window.__game.stats().tick)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { value: true, configurable: true })
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('blur'))
  })
  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).state, key)
  expect(saved.tick).toBe(frozen)
  expect(saved.realm.setup).toMatchObject({ seed: 981, battle: 'strategic' })
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('focus'))
  })
  await page.waitForTimeout(300)
  expect(await page.evaluate(() => window.__game.stats().tick)).toBe(frozen)
  await button(page, 'Resume').click()
  await page.keyboard.press('q')
  expect(await page.evaluate(() => window.__game.stats().queenSelected)).toBe(true)
  await page.waitForFunction((t) => window.__game.stats().tick > t, frozen)
  await page.reload()
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
  expect(await page.evaluate(() => window.__game.stats().tick)).toBeGreaterThanOrEqual(frozen)
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup.seed)).toBe(981)
})
