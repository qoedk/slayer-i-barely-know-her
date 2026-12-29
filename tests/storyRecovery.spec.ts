import { test, expect } from '@playwright/test'
import { fromRoute, march, play } from './storyPlay'
import { snapshot, decode } from '../src/match'
import { advance, filterCommands, order, prepare, resume, type Battle } from '../src/sim/storyBattle'
import { setupFor } from '../src/sim/stories'
import { start, step } from '../src/sim/harbour'
import { readRecord, type Checkpoint } from '../src/sim/storyRecords'
import { commander } from './storyBrowser'

test('Find objective follows the old cavalry post in a five-stop escape', async ({ page }, info) => {
  test.setTimeout(110000)
  const r = fromRoute('AAAABAA', 5)
  const s = start(setupFor(r))
  const b = prepare(s, r)
  resume(r, b)
  // The earlier escape has neither the prison gate nor its extra stop.
  delete b.breakout
  delete b.entry
  delete b.control
  while (b.phase < 3 && s.tick < 3000 && b.mode !== 'lost') {
    if (b.mode === 'order') {
      expect(order(r, b, b.scenario, 'A')).toBe(true)
      continue
    }
    const commands = b.elapsed === 30 ? march(s, r, b) : []
    filterCommands(s, b, commands)
    step(s, commands)
    advance(s, r, b)
  }
  expect(b.phase).toBe(3)
  expect(b.pending).toBe('A')
  s.realm.setup.speed = 0
  const record = JSON.stringify({
    version: 1,
    run: r,
    revision: 'five-stop',
    history: [],
    battle: b,
    world: snapshot(s, ''),
  })
  expect(readRecord(record, r.story).battle?.phase).toBe(3)
  const key = 'ravenfjord.campaign.1.byoc'
  await page.addInitScript(({ key, record }) => localStorage.setItem(key, record), { key, record })
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('./?story=byoc')
  const { hud } = commander(page)
  const cavalry = hud.locator('[data-post="cavalry"]')
  await expect(cavalry).toBeVisible({ timeout: 42000 })
  // Begin off screen. The modern third stop would take us to the battery.
  const old = { x: 63, z: -12 }
  await page.evaluate(() => window.__game.desk.pan({ x: 35, z: -36 }, true))
  await page.waitForFunction((p) => Math.abs(window.__game.project(p).x - innerWidth / 2) > 140, old)
  await page.keyboard.press('r')
  await page.waitForFunction((p) => Math.abs(window.__game.project(p).x - innerWidth / 2) < 3, old, {
    timeout: 8500,
  })
  await page.screenshot({ path: info.outputPath('old-cavalry.jpg'), type: 'jpeg', quality: 94 })
  await cavalry.locator('button.story-march').click()
  await expect(hud.locator('[data-post="quay"]')).toBeVisible({ timeout: 35000 })
  expect(errors).toEqual([])
})

test('Timed loss, real retry, interrupted order and chapter restart', async ({ page }, info) => {
  test.setTimeout(180000)
  const r = fromRoute('AABAAAAABBB', 9)
  const key = 'ravenfjord.campaign.1.takeover'
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const points: Checkpoint[] = []
  // Reach Ready through ordinary play. Hold the army there until twenty-five
  // ticks remain. The saved retry has not started the deadline yet.
  play(r, 'A', false, 15, (s, b) => {
    if (b.phase === 2 && b.elapsed === 0 && !points.length)
      points.push({ world: snapshot(s, ''), battle: structuredClone(b) })
  })
  const retry = points[0]!
  const b: Battle = structuredClone(retry.battle)
  const s = decode(retry.world).state
  for (let i = 0; i < 575; i++) {
    step(s)
    advance(s, r, b)
  }
  expect(b.mode).toBe('play')
  const row = readRecord(
    JSON.stringify({
      version: 1,
      run: r,
      revision: 'deadline',
      history: [],
      battle: b,
      world: snapshot(s, ''),
      retry,
    }),
    r.story,
  )
  await page.goto('./?campaigns')
  await page.evaluate(({ key, row }) => localStorage.setItem(key, JSON.stringify(row)), { key, row })
  await page.reload()
  const record = async () => readRecord(await page.evaluate((k) => localStorage.getItem(k)!, key), r.story)
  const { hud, button, dialog, control } = commander(page)
  await page.getByText(/^Continue · 10/).click()
  const again = button('Retry checkpoint')
  await again.waitFor({ timeout: 58000 })
  const atLoss = await record()
  expect(atLoss.history).toEqual([])
  expect(atLoss.run.orders).toBe(r.orders)
  expect(atLoss.battle?.elapsed).toBe(0)
  expect(atLoss.battle?.phase).toBe(2)
  await page.screenshot({ path: info.outputPath('loss.png') })
  await again.click()
  await hud.waitFor({ timeout: 58000 })
  await control(async () => page.screenshot({ path: info.outputPath('retry.png') }).then(() => {}))
  const pick = dialog.locator('section button[aria-pressed]').last()
  await expect(pick).toBeVisible()
  await pick.click()
  await page.keyboard.press('Escape')
  await expect(button('Confirm order')).toBeDisabled()
  await pick.click()
  await page.reload()
  await expect(pick).toBeVisible({ timeout: 58000 })
  await expect(button('Confirm order')).toBeDisabled()
  expect((await record()).run.orders).toBe(r.orders)
  await pick.click()
  await button('Confirm order').evaluate((node: HTMLButtonElement) => {
    node.click()
    node.click()
  })
  await expect(dialog).toContainText('Chapter won')
  expect((await record()).run.orders).toBe(r.orders + 'B')
  await page.reload()
  await expect(dialog).toContainText('Chapter won', { timeout: 58000 })
  expect((await record()).run.orders).toBe(r.orders + 'B')
  if (await button('Skip scene').count()) await button('Skip scene').click()
  else await button('Next chapter').click()
  await expect(dialog).toContainText('Chapter 11', { timeout: 58000 })
  await button('Skip scene').click()
  await hud.waitFor()
  await page.keyboard.press('p')
  page.once('dialog', (d) => d.accept())
  await button('Restart chapter').click()
  await expect(page.locator('.story-film')).toHaveAttribute('data-part', 'brief', { timeout: 58000 })
  const reopened = await record()
  expect(reopened.run.orders).toBe(r.orders + 'B')
  expect(reopened.run.owner).toBe(r.owner)
  expect(reopened.run.seed).toBe(r.seed)
  expect(reopened.battle?.phase).toBe(0)
  expect(reopened.battle?.pending).toBeUndefined()
  expect(errors).toEqual([])
})
