import { test, expect } from '@playwright/test'
import { breakout } from '../src/data/stories'
import { snapshot } from '../src/match'
import { readRecord } from '../src/sim/storyRecords'
import { commander, listenForEscape } from './storyBrowser'
import { fromRoute, play } from './storyPlay'

test('the captain counts each knock, including the last, through a real escape', async ({ page }, info) => {
  const r = fromRoute('AAAAABB', 5)
  const key = 'ravenfjord.campaign.1.byoc'
  let record = ''
  play(r, 'A', false, 30, (s, b) => {
    if (b.phase === 1 && b.elapsed === 0 && !record)
      record = JSON.stringify({
        version: 1,
        run: r,
        revision: 'orchestra',
        history: [],
        battle: b,
        world: snapshot(s, ''),
      })
  })
  expect(readRecord(record, r.story).battle?.held).toBe(0)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await listenForEscape(page)
  await page.addInitScript(({ key, record }) => localStorage.setItem(key, record), { key, record })
  await page.goto('./?story=byoc')
  const { hud, dialog } = commander(page)
  const signal = hud.locator('.story-trace button').filter({ hasText: 'Captain looking away' })
  await expect(signal).toHaveText(/0\/4$/, { timeout: 42000 })
  await signal.click()
  await signal.evaluate((button) => {
    const seen = new Set<string>()
    const watch = new MutationObserver(() => {
      const match = button.textContent?.match(/([1-4])\/4$/)
      if (!match) return
      seen.add(match[1]!)
      document.documentElement.dataset.counts = [...seen].join('')
      if (seen.size === 4) watch.disconnect()
    })
    watch.observe(button, { childList: true, subtree: true, characterData: true })
  })
  await hud.locator('button.story-march').first().click()
  await expect(signal).toHaveText(/[1-4]\/4$/, { timeout: 18000 })
  await page.screenshot({ path: info.outputPath('knock.jpg'), type: 'jpeg', quality: 93 })
  await expect(dialog).toBeVisible({ timeout: 12000 })
  expect(await page.evaluate(() => document.documentElement.dataset.counts)).toBe('1234')
  const knocks = await page.evaluate(() =>
    (document.documentElement.dataset.knocks ?? '').split(' ').map(Number),
  )
  expect(knocks).toHaveLength(breakout.beats)
  expect(knocks.map((tick) => tick - knocks[0]!)).toEqual([0, 16, 32, 48])
  expect(errors).toEqual([])
})
