import { test, expect, type BrowserContext, type Page } from '@playwright/test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { format } from '../src/i18n/modes'
import { start } from '../src/sim/harbour'
import { snapshot, slotKey, resumeSlot } from '../src/match'

// Close the whole browser and reopen the same disposable profile. This is
// deliberately separate from reloading a tab or seeding storageState.
test('first lesson, named save, browser restart, live crown result and rematch', async ({
  playwright,
  browserName,
  channel,
  baseURL,
  viewport,
  launchOptions,
}, info) => {
  test.setTimeout(480000)
  const profile = await mkdtemp(join(tmpdir(), 'ravenfjord-restart-'))
  let session: BrowserContext | undefined
  let page!: Page
  const errors: string[] = []
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
  const setup = () => page.evaluate(() => window.__game.desk.state.realm.setup)
  const visit = async () => {
    session = await playwright[browserName].launchPersistentContext(profile, {
      ...launchOptions,
      channel,
      baseURL,
      viewport,
    })
    page = session.pages()[0] ?? (await session.newPage())
    page.setDefaultTimeout(30000)
    page.on('pageerror', (e) => errors.push(e.message))
    await page.goto('./')
    await expect(button('New skirmish')).toBeVisible({ timeout: 30000 })
  }
  try {
    await visit()
    await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0)
    await button('Options').click()
    await button('Low').click()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: /Haus of Tutorials/ }).click()
    await page.getByRole('button', { name: /The original tour/ }).click()
    await ready()
    const card = page.locator('.haus')
    await card.getByText('Pick a villager').click()
    await page.locator('.desk.crew').getByText('Timber', { exact: true }).first().click()
    await card.getByText('Next lesson').click()
    await expect(card).toContainText('royal bed')
    await page.keyboard.press('p')
    await button('Main menu').click()
    await button('Confirm').click()
    await button('New skirmish').click()
    await page.getByLabel('Civilisation', { exact: true }).selectOption('0')
    await page.getByLabel('Rival court', { exact: true }).selectOption('1')
    await page.getByLabel('Terrain', { exact: true }).selectOption('6')
    await page.getByLabel('Players', { exact: true }).selectOption('0')
    await page.getByLabel('Rival difficulty', { exact: true }).selectOption('2')
    await page.getByLabel('Rival style', { exact: true }).selectOption('0')
    await page.getByRole('radio', { name: format.title.crown }).check()
    await page.locator('.draft summary').click()
    await page.getByLabel(/Map seed/).fill('73')
    await button('Start new match').click()
    await ready()
    const first = await setup()
    expect(first).toMatchObject({
      battle: 'crown',
      mode: 0,
      seed: 73,
      terrain: 6,
      temper: 2,
      faction: 0,
      rival: 1,
    })
    await button(format.find).click()
    await page.evaluate(() => {
      const d = window.__game.desk
      d.march(d.state.contest!.crowns[1]!.stand)
    })
    await page.waitForFunction(() =>
      window.__game.desk.state.war.army.some((u) => u.kind === 'scout' && u.path.length),
    )
    await page.keyboard.press('p')
    await button('Save game').click()
    const checkpoint = await page.evaluate(() => window.__game.stats().tick)
    await page.getByLabel('Chronicle 1').fill('Voyage')
    await button('Save').click()
    await expect(button('Saved')).toBeVisible()
    await session!.close()
    session = undefined
    await visit()
    await page.screenshot({ path: info.outputPath('restored-title.png') })
    await expect(page.getByRole('button', { name: /Continue/ })).toContainText('Voyage')
    await page.getByRole('button', { name: /Continue.*Voyage/ }).click()
    await ready()
    expect(await setup()).toEqual(first)
    expect(await page.evaluate(() => window.__game.stats().tick)).toBeGreaterThanOrEqual(checkpoint)
    await button(format.find).click()
    await page.waitForFunction(() => !!window.__game.desk.state.contest!.crowns[1]!.seen.player, undefined, {
      timeout: 140000,
    })
    await page.keyboard.press('x')
    await page.waitForFunction(
      () => window.__game.desk.state.contest!.crowns[1]!.state.status === 'carried',
      undefined,
      { timeout: 100000 },
    )
    await page.keyboard.press('x')
    await expect(page.getByRole('dialog')).toContainText(format.result.victory, { timeout: 155000 })
    const result = await page.evaluate(() => window.__game.desk.state.contest!.result)
    expect(result).toMatchObject({ outcome: 'victory', reason: 'score' })
    await info.attach('restored game', {
      body: JSON.stringify({ checkpoint, first, result }),
      contentType: 'application/json',
    })
    await page.screenshot({ path: info.outputPath('voyage.png') })
    await button('Restart match').click()
    await button('Confirm').click()
    await ready()
    expect(await setup()).toEqual(first)
    await expect(button(format.find)).toBeVisible()
    expect(
      await page.evaluate(() => window.__game.desk.state.contest!.crowns.map((c) => c.state.status)),
    ).toEqual(['home', 'home'])
    expect(errors).toEqual([])
  } catch (error) {
    if (page && !page.isClosed())
      await page.screenshot({ path: info.outputPath('restart-failure.png'), timeout: 6000 }).catch(() => {})
    throw error
  } finally {
    await session?.close()
    await rm(profile, { recursive: true, force: true })
  }
})

test('Continue favours a more recent local save of the same game after an abrupt close', async ({ page }) => {
  const game = start()
  const make = (name: string, id: string | undefined, time: number, tick: number) => {
    const data = JSON.parse(snapshot(game, name, id))
    data.time = time
    data.state.tick = tick
    return JSON.stringify(data)
  }
  await page.goto('./?menu')
  const rows = [
    [slotKey(resumeSlot), make('Old checkpoint', 'A', 200, 23)],
    [slotKey(1), make('My save', 'A', 300, 202)],
    [slotKey(2), make('Other tab', 'B', 400, 456)],
    [slotKey(3), make('Imported game', undefined, 500, 532)],
  ] as const
  await page.evaluate((rows) => rows.forEach(([key, value]) => localStorage.setItem(key, value)), rows)
  await page.reload()
  const next = page.getByRole('button', { name: /Continue/ })
  await expect(next).toContainText('My save', { timeout: 5000 })
  const swap = async (slot: number, raw: string) => {
    await page.evaluate(([k, v]) => localStorage.setItem(k!, v!), [slotKey(slot), raw])
    await page.reload()
  }
  await swap(0, make('Fresh autosave', 'A', 350, 320))
  await expect(next).toContainText('Fresh autosave')
  await swap(resumeSlot, make('After the save', 'A', 380, 448))
  await expect(next).toContainText('After the save')
  await swap(resumeSlot, make('Classic', '', 100, 1))
  await expect(next).toContainText('Classic')
})
