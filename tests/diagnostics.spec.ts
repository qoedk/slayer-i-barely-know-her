import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js'
import { diagnosticsText as t } from '../src/i18n/diagnostics'

test('local report, shortcuts, privacy, reset and end-of-match controls', async ({ page }) => {
  const requests: string[] = []
  page.on('request', (req) => requests.push(req.url()))
  await page.goto('./?seed=0&secret=PRIVATE_TEST_TOKEN')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.keyboard.press('F3')
  const overlay = page.locator('.perf-overlay')
  await expect(overlay).toContainText('FPS')
  await page.keyboard.press('Shift+F3')
  await page.keyboard.press('p')
  await page.getByRole('button', {name:'Save game'}).click()
  await page.getByLabel('Chronicle 1').fill('PRIVATE_TEST_TOKEN')
  await page.getByRole('button', {name:'Back',exact:true}).click()
  await page.getByRole('button', {name:'Diagnostics',exact:true}).click()
  await page.locator('.match .perf-panel summary').click()
  const tick = () => page.evaluate(() => window.__game.desk.state.tick)
  const frozen = await tick()
  await page.getByLabel(t.overlay).selectOption('2')
  await expect(overlay).toContainText(t.calls)
  expect(requests.some((r) => r.includes('diagnosticReport'))).toBe(false)
  const pending = page.waitForEvent('download')
  await page.getByText(t.save, { exact: true }).click()
  const download = await pending
  const files = unzipSync(await readFile(await download.path()))
  for (const path of [
    'summary.html',
    'session.json',
    'hardware.json',
    'settings.json',
    'incidents.json',
    'errors.json',
    'timeline.csv',
    'simulation.csv',
    'rendering.csv',
    'memory.csv',
    'frames.csv',
  ])
    expect(files[path]).toBeDefined()
  const text = (path: string) => strFromU8(files[path]!)
  expect(JSON.parse(text('incidents.json')).some((e: { kind: string }) => e.kind === 'manual')).toBe(true)
  expect(JSON.parse(text('session.json')).summary.frames).toBeGreaterThan(0)
  expect(text('summary.html')).toContain('<svg')
  expect(text('summary.html')).not.toContain('<script')
  for (const path of Object.keys(files)) expect(text(path)).not.toContain('PRIVATE_TEST_TOKEN')
  expect(await tick()).toBe(frozen)
  await page.getByText(t.reset, { exact: true }).click()
  await expect(page.locator('.perf-stats')).toContainText(t.incidents + ' · 0')
  await page.getByLabel(t.monitor).uncheck()
  await expect(overlay).toHaveCount(0)
  await page.getByRole('button', {name:'Back',exact:true}).click()
  await page.getByRole('button', { name: 'Resume' }).click()
  await page.evaluate(() => {
    window.__game.desk.state.war.homeHP = 0
  })
  await expect(page.locator('.match')).toContainText('Your reign has ended')
  await page.getByRole('button', {name:'Diagnostics',exact:true}).click()
  await page.locator('.match .perf-panel summary').click()
  await expect(page.getByText(t.save, { exact: true })).toBeVisible()
  await expect(page.getByLabel(t.monitor)).not.toBeChecked()
})
