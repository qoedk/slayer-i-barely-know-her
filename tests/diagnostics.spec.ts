import { test, expect } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { unzipSync, strFromU8 } from 'three/addons/libs/fflate.module.js'
import { format } from '../src/i18n/modes'
import { diagnosticsText as t } from '../src/i18n/diagnostics'

test('local report, shortcuts, privacy, reset and end-of-match controls', async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async () => {
          throw Error('Clipboard disabled')
        },
      },
    })
  })
  await page.goto('./?seed=0&battle=crown&faction=fae&rival=egypt&secret=PRIVATE_TEST_TOKEN')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.keyboard.press('F3')
  const overlay = page.locator('.perf-overlay')
  await expect(overlay).toContainText('FPS')
  await page.keyboard.press('Shift+F3')
  await page.keyboard.press('p')
  await page.getByRole('button', { name: 'Save game' }).click()
  await page.getByLabel('Chronicle 1').fill('PRIVATE_TEST_TOKEN')
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await page.getByRole('button', { name: 'Diagnostics', exact: true }).click()
  await page.locator('.match .perf-panel summary').click()
  const tick = () => page.evaluate(() => window.__game.desk.state.tick)
  const frozen = await tick()
  await page.getByLabel(t.overlay).selectOption('2')
  await expect(overlay).toContainText(t.calls)
  await page.getByText(t.prepare, { exact: true }).click()
  const draft = page.getByLabel(t.draft)
  const report = await draft.inputValue()
  expect(report).toContain('Snatch Her Weave')
  expect(report).toContain('Seed · 0')
  expect(report).not.toMatch(/PRIVATE_TEST_TOKEN|https?:|@|ravenfjord\.saga|zip|Macintosh/i)
  await expect(page.getByLabel(t.hardware)).not.toBeChecked()
  const link = page.getByRole('link', { name: t.issues })
  expect(await link.getAttribute('href')).toBe(
    'https://github.com/qoedk/slayer-i-barely-know-her/issues/new?template=gameplay.md',
  )
  await page.getByRole('button', { name: t.copy }).click()
  await expect(page.getByText(t.manual)).toBeVisible()
  expect(await draft.evaluate((el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart)).toBe(
    report.length,
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.screenshot({ path: info.outputPath('draft.png') })
  await page.getByText(t.prepare, { exact: true }).click()
  // A deployment can remove the old build's assets during a long match.
  await page.context().setOffline(true)
  const pending = page.waitForEvent('download')
  await page.getByText(t.save, { exact: true }).click()
  const download = await pending
  expect(download.suggestedFilename()).toMatch(/^Slayer-Performance-\d{4}-\d{2}-\d{2}\.zip$/)
  const files = unzipSync(await readFile(await download.path()))
  expect(strFromU8(files['summary.html']!)).toContain('Slayer… I Barely Know Her! · Performance report')
  await page.context().setOffline(false)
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
  const session = JSON.parse(text('session.json'))
  expect(report).toContain('Match ID · ' + session.matchId)
  expect(report).toContain('Build · ' + session.version)
  expect(JSON.parse(text('hardware.json'))).toEqual({ included: false })
  await page.getByLabel(t.hardware).check()
  const full = page.waitForEvent('download')
  await page.getByText(t.save, { exact: true }).click()
  const hardware = unzipSync(await readFile(await (await full).path()))
  expect(JSON.parse(strFromU8(hardware['hardware.json']!)).webgl).toMatch(/^WebGL /)
  expect(text('summary.html')).toContain('<svg')
  expect(text('summary.html')).not.toContain('<script')
  for (const path of Object.keys(files)) expect(text(path)).not.toContain('PRIVATE_TEST_TOKEN')
  expect(await tick()).toBe(frozen)
  await page.getByText(t.reset, { exact: true }).click()
  await expect(page.locator('.perf-stats')).toContainText(t.incidents + ' · 0')
  await page.getByLabel(t.monitor).uncheck()
  await expect(overlay).toHaveCount(0)
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await page.getByRole('button', { name: 'Resume' }).click()
  await page.evaluate(() => {
    window.__game.desk.state.war.homeHP = 0
  })
  await expect(page.locator('.match')).toContainText(format.result.defeat)
  await expect(page.locator('.match')).toContainText(format.ends.elimination.defeat)
  await expect(page.locator('.match')).not.toContainText(format.ends.elimination.victory)
  await page.getByRole('button', { name: 'Diagnostics', exact: true }).click()
  await page.locator('.match .perf-panel summary').click()
  await expect(page.getByText(t.save, { exact: true })).toBeVisible()
  await expect(page.getByLabel(t.monitor)).not.toBeChecked()
})
