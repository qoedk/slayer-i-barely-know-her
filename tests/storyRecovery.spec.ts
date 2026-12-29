import { test, expect } from '@playwright/test'
import { fromRoute, march, play } from './storyPlay'
import { snapshot, decode } from '../src/match'
import { advance, filterCommands, order, prepare, resume, type Battle } from '../src/sim/storyBattle'
import { setupFor } from '../src/sim/stories'
import { start, step } from '../src/sim/harbour'
import { readRecord, type Checkpoint } from '../src/sim/storyRecords'
import { commander } from './storyBrowser'
import { cutOff, withdraw } from './storyFestival'
import { fightOn } from './storyRetake'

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

for (const legacy of [false, true])
  test(
    'Street retry · ' + (legacy ? 'late parade in a previous save' : 'order and posts survive both riders'),
    async ({ page }, info) => {
      test.setTimeout(155000)
      const r = { ...fromRoute('AABBABBBBBB'), owner: 'Autumn' as const }
      const key = 'ravenfjord.campaign.1.takeover'
      const errors: string[] = []
      page.on('pageerror', (e) => errors.push(e.message))
      await page.setViewportSize(legacy ? { width: 1024, height: 640 } : { width: 1280, height: 720 })
      const points: Checkpoint[] = []
      let loss: Checkpoint | undefined
      play(r, 'B', false, 60, (s, b) => {
        if (b.phase === 4 && b.pending === 'B' && b.mode === 'play' && !points.length) {
          // The fixture driver calls the inspector after a tick. Recover the
          // exact zero-tick order from the waiting scene below.
          throw Error('Missing start of confirmed order')
        }
        if (b.phase === 4 && b.mode === 'order' && !points.length) {
          const promised = structuredClone(b)
          expect(order(r, promised, 'Street', 'B')).toBe(true)
          points.push({ battle: promised, world: snapshot(s, '') })
        }
        if (b.phase === 6 && !b.elapsed && !loss) {
          points.push({ battle: structuredClone(b), world: snapshot(s, '') })
          const cp = cutOff(s, b, r, 'B', 0)
          withdraw(cp.s, cp.b, r, 0)
          while (cp.b.parade[0]!.danger < 90 && cp.b.mode === 'play' && cp.b.elapsed < 160)
            fightOn(cp.s, cp.b, r)
          expect(cp.b.parade[0]!.danger).toBe(90)
          loss = { battle: cp.b, world: snapshot(cp.s, '') }
        }
      })
      expect(points).toHaveLength(2)
      const row = readRecord(
        JSON.stringify({
          version: 1,
          run: r,
          history: [],
          revision: 'separated',
          ...loss,
          retry: points[Number(legacy)],
        }),
        r.story,
      )
      await page.goto('./?campaigns')
      await page.evaluate(({ key, row }) => localStorage.setItem(key, JSON.stringify(row)), { key, row })
      await page.reload()
      const record = async () =>
        readRecord(await page.evaluate((k) => localStorage.getItem(k)!, key), r.story)
      const { hud, button, dialog } = commander(page)
      await page.getByText(/^Continue · 12/).click()
      const retry = button('Retry checkpoint')
      await retry.waitFor({ timeout: 58000 })
      const stored = await record()
      expect(stored.run).toEqual(r)
      expect(stored.battle?.pending).toBe('B')
      expect(stored.battle?.phase).toBe(legacy ? 6 : 4)
      expect(stored.battle?.elapsed).toBe(0)
      expect(stored.world).toBe(points[Number(legacy)]!.world)
      await expect(dialog).toContainText('The processions split')
      await page.screenshot({ path: info.outputPath('loss.jpg'), type: 'jpeg', quality: 94 })
      if (legacy) {
        await expect(dialog).toContainText('eleven earlier orders')
        page.once('dialog', (d) => d.accept())
        await button('Restart chapter').click()
        await expect(page.locator('.story-film')).toHaveAttribute('data-part', 'brief', { timeout: 58000 })
        const chapter = await record()
        expect(chapter.run).toMatchObject(r)
        expect(chapter.battle?.phase).toBe(0)
        expect(chapter.battle?.pending).toBeUndefined()
      } else {
        await expect(dialog).not.toContainText('eleven earlier orders')
        await retry.click()
        await expect(hud).toHaveAttribute('data-phase', '4', { timeout: 58000 })
        await expect(hud.locator('[data-post="fringe"]')).toBeVisible()
        await expect(hud.locator('[data-post="bellsFirst"]')).toHaveCount(0)
        expect((await record()).battle?.pending).toBe('B')
      }
      await page.screenshot({ path: info.outputPath('again.jpg'), type: 'jpeg', quality: 94 })
      expect(errors).toEqual([])
    },
  )
