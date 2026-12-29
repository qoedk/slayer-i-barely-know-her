import { plans } from '../src/data/settlement'
import { settings } from '../src/data/harbour'
import { dynastyText } from '../src/i18n/dynasty'
import { test, expect } from '@playwright/test'
import type { play } from '../src/game'
import { town } from '../src/i18n/town'
import { ui } from '../src/i18n/strategy'
import { coast } from '../src/i18n/coast'
import { en } from '../src/i18n/en'
declare global {
  interface Window {
    __game: ReturnType<typeof play>
  }
}

test('Ravenfjord and the royal wardrobe', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const btn = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const stats = () => page.evaluate(() => window.__game.stats())
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  expect((await stats()).triangles).toBeGreaterThan(10000)
  expect((await stats()).pitch).toBeGreaterThan(0.9)
  const greet = async (name: keyof typeof town) => {
    const p = await page.evaluate((key) => window.__game.locate(key), name)
    if (!p) throw new Error('missing actor: ' + name)
    await page.mouse.move(p.x, p.y)
    await expect(page.locator('.hover')).toHaveText(town[name][0])
    await page.mouse.click(p.x, p.y)
  }
  await greet('goose')
  await expect(page.getByRole('status')).toContainText('Honk')
  await greet('cat')
  await expect(page.getByRole('status')).toContainText('Prrrr')
  await greet('fish')
  await expect(page.getByRole('status')).toContainText('Delivered today')
  await page.keyboard.press('v')
  await expect.poll(async () => (await stats()).pitch).toBeLessThan(0.62)
  await btn(en.strategy).click()
  await expect.poll(async () => (await stats()).zoom).toBeGreaterThan(21.3)
  // Selection is separate from the wardrobe.
  const hero = await page.evaluate(() => window.__game.project({ x: 0, z: 2.4 }, 1.26))
  expect((await stats()).queenSelected).toBe(false)
  await page.mouse.click(hero.x, hero.y)
  await expect(btn(en.inspect)).toBeVisible()
  expect((await stats()).inspect).toBe(false)
  await page.mouse.dblclick(hero.x, hero.y)
  await expect(btn(en.return)).toBeVisible()
  const facing = (await stats()).turn
  await page.mouse.move(640, 300)
  await page.mouse.down()
  await page.mouse.move(750, 300, { steps: 4 })
  await page.mouse.up()
  expect((await stats()).turn).toBeGreaterThan(facing)
  for (const name of en.ages) {
    await btn(name).click()
    await expect(btn(name)).toHaveAttribute('aria-pressed', 'true')
  }
  await page.keyboard.press('Escape')
  await expect(btn(en.inspect)).toBeVisible()
  await page.keyboard.press('1')
  await expect.poll(async () => (await stats()).age).toBe(0)
  // Target the eastern and western piers at the initial camera, without moving the camera.
  await page.waitForTimeout(1400)
  const east = await page.evaluate(() => window.__game.project({ x: 6.8, z: 2.7 }))
  await page.mouse.click(east.x, east.y, { button: 'right' })
  await expect.poll(async () => (await stats()).x).toBeGreaterThan(6.5)
  await expect.poll(async () => (await stats()).path).toBe(0)
  await page.keyboard.press('Escape')
  await page.waitForTimeout(1000)
  const west = await page.evaluate(() => window.__game.project({ x: -8, z: 2.4 }))
  await page.mouse.click(west.x, west.y)
  await page.mouse.click(west.x, west.y, { button: 'right' })
  await page.waitForTimeout(300)
  expect((await stats()).queenSelected).toBe(false)
  expect((await stats()).path).toBe(0)
  expect((await stats()).x).toBeGreaterThan(6.5)
  const queen = await page.evaluate(() => window.__game.project({ x: 6.8, z: 2.7 }, 1.26))
  await page.mouse.click(queen.x, queen.y)
  await page.mouse.click(west.x, west.y, { button: 'right' })
  await expect.poll(async () => (await stats()).x).toBeLessThan(-7.7)
  await expect.poll(async () => (await stats()).path).toBe(0)
  await btn(en.zoomIn).click()
  await expect.poll(async () => (await stats()).zoom).toBeLessThan(settings.camera.normal - 1.5)
  await btn(en.centre).click()
  await btn(en.mute).click()
  await btn(en.sound).click()
  await btn(en.guide).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.keyboard.press('y')
  await expect(page.locator('.desk')).not.toBeVisible()
  await page.keyboard.press('y')
  await expect(btn(en.inspect)).toBeVisible()
  await expect.poll(async () => (await stats()).supplies.fish).toBeGreaterThan(0)
  // Wait for the bobber to settle before the second cast. Use a real pointer
  // event so that the little handline stays playable at strategy scale.
  await page.keyboard.press('Escape')
  await page.keyboard.press('Home')
  await page.waitForTimeout(1500)
  await page.waitForFunction(() => {
    const t = window.__game.stats().tick % 400
    return t >= 290 && t < 330
  })
  await greet('float')
  await expect.poll(async () => (await stats()).supplies.assisted).toBe(true)
  expect(errors).toEqual([])
})

test('select, assign, build and train from the Great Hall', async ({ page }) => {
  const stats = () => page.evaluate(() => window.__game.stats())
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const click = (name: string) => page.getByRole('button', { name, exact: true }).first().click()
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  const [a, b] = await page.evaluate(() => [window.__game.worker(4)!, window.__game.worker(5)!] as const)
  await page.mouse.click(a.x, a.y)
  expect((await stats()).selected).toEqual([4])
  await page.keyboard.down('Shift')
  await page.mouse.click(b.x, b.y)
  await page.keyboard.up('Shift')
  expect((await stats()).selected).toEqual([4, 5])
  await page.keyboard.press('Escape')
  // A wide margin also encloses the neighbours in the six-worker starting formation.
  await page.mouse.move(Math.min(a.x, b.x) - 5, Math.min(a.y, b.y) - 5)
  await page.mouse.down()
  await page.mouse.move(Math.max(a.x, b.x) + 5, Math.max(a.y, b.y) + 5, { steps: 5 })
  await page.mouse.up()
  expect((await stats()).selected).toEqual([4, 5])
  const p = await page.evaluate(() => window.__game.project({ x: 20, z: -11 }, 0.6))
  await page.mouse.click(p.x, p.y, { button: 'right' })
  await expect.poll(async () => (await stats()).jobs.slice(4)).toEqual(['gather', 'gather'])
  await expect.poll(async () => (await stats()).stock.ore, { timeout: 35000 }).toBeGreaterThan(0)
  await click(ui.build)
  await click(ui.house)
  await page.waitForTimeout(1600)
  const plot = await page.evaluate(() => window.__game.project({ x: 19, z: -5 }))
  await page.mouse.click(plot.x, plot.y)
  await expect.poll(async () => (await stats()).sites[0]?.kind).toBe('house')
  await expect.poll(async () => (await stats()).jobs.slice(4), { timeout: 32000 }).toEqual(['idle', 'idle'])
  await click(ui.population)
  await click(ui.train)
  await expect.poll(async () => (await stats()).jobs.length, { timeout: 22000 }).toBe(7)
  expect(errors).toEqual([])
})

test('form a party, scout, capture a post and return the camera home', async ({ page }) => {
  const stats = () => page.evaluate(() => window.__game.stats())
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  const before = await stats()
  await page.keyboard.press('m')
  await page.getByRole('button', { name: coast.party }).click()
  const bounds = (await page.locator('#chart').boundingBox())!
  await page.mouse.click(bounds.x + (bounds.width * 72) / 228, bounds.y + (bounds.height * 96) / 128, {
    button: 'right',
  })
  expect((await stats()).regional).toBe(false)
  await expect.poll(async () => (await stats()).forts[0], { timeout: 70000 }).toBe(true)
  expect((await stats()).explored).toBeGreaterThan(before.explored)
  expect((await stats()).taken[0]).toBe(true)
  await page.keyboard.press('Home')
  await expect.poll(async () => (await stats()).camera[0]!).toBeLessThan(10)
  expect(errors).toEqual([])
})

import { warText } from '../src/i18n/battle'
test('build Barracks, train troops, inspect Hilda and send the army into battle', async ({ page }) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const stats = () => page.evaluate(() => window.__game.stats())
  const click = (name: string) => page.getByRole('button', { name, exact: true }).first().click()
  await page.goto('./?seed=0&faction=vikings&rival=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  await page.keyboard.press('b')
  await click(ui.barracks)
  await page.waitForTimeout(1600)
  const p = await page.evaluate(() => window.__game.project({ x: 19, z: -5 }))
  await page.mouse.click(p.x, p.y)
  await expect.poll(async () => (await stats()).sites[0]?.kind).toBe('barracks')
  await expect.poll(async () => (await stats()).jobs.slice(4), { timeout: 32000 }).toEqual(['idle', 'idle'])
  const site = await page.evaluate(() => window.__game.project({ x: 19, z: -5 }, 1.42))
  await page.mouse.click(site.x, site.y)
  await expect(page.getByRole('button', { name: warText.seer })).toHaveAttribute('aria-disabled', 'true')
  await click(warText.guard)
  await click(warText.guard)
  const queued = page.getByRole('button', { name: ui.cancel + ' ' + warText.guard, exact: true })
  await expect(queued).toHaveCount(2)
  await queued.last().click()
  await expect(queued).toHaveCount(1)
  await expect.poll(async () => (await stats()).army.length).toBe(1)
  await page.keyboard.press('t')
  expect((await stats()).soldiers).toHaveLength(1)
  await page.keyboard.press('r')
  await expect(page.locator('.location h1')).toHaveText(warText.town)
  await expect(page.locator('.location small')).toHaveText(warText.name)
  await click(warText.attack)
  await expect.poll(async () => (await stats()).army[0]?.action).toBe('attack')
  await page.waitForFunction(() => window.__game.desk.state.war.contact, null, { timeout: 105000 })
  expect((await stats()).x).toBeCloseTo(0)
  expect(errors).toEqual([])
})

test('two-axis scroll, pinch anchor, neutral map orders and Shift-click after building', async ({ page }) => {
  const stats = () => page.evaluate(() => window.__game.stats())
  const btn = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  const start = await stats()
  await expect(btn(en.inspect)).toHaveCount(0)
  await btn(en.guide).click()
  await btn(en.pan).click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await page.mouse.move(640, 360)
  await page.mouse.wheel(85, -44)
  await expect.poll(async () => (await stats()).camera[0]!).toBeGreaterThan(start.camera[0]! + 2)
  await expect.poll(async () => (await stats()).camera[2]!).toBeLessThan(start.camera[2]! - 1)
  expect((await stats()).zoom).toBeCloseTo(start.zoom)
  await page.waitForTimeout(400)
  const project = () => page.evaluate(() => window.__game.project({ x: 15, z: -4 }))
  const p = await project()
  const wheel = async (ctrlKey: boolean, deltaY: number) =>
    page
      .locator('#harbour')
      .dispatchEvent('wheel', { clientX: p.x, clientY: p.y, ctrlKey, deltaY, cancelable: true })
  await wheel(true, -30)
  await expect.poll(async () => (await stats()).zoom).toBeLessThan(start.zoom * .8)
  const after = await project()
  expect(Math.hypot(after.x - p.x, after.y - p.y)).toBeLessThan(2)
  expect((await stats()).pitch).toBeCloseTo(start.pitch, 3)
  await page.evaluate(({ x, y }) => {
    const canvas = document.querySelector('#harbour')!
    for (const [type, scale] of [
      ['gesturestart', 1],
      ['gesturechange', 0.9],
      ['gesturechange', 0.8],
      ['gestureend', 0.8],
    ] as const)
      canvas.dispatchEvent(
        Object.assign(new Event(type, { cancelable: true }), { clientX: x, clientY: y, scale }),
      )
  }, p)
  await expect.poll(async () => (await stats()).zoom).toBeGreaterThan(19.8)
  await page.keyboard.press('f')
  expect((await stats()).queenSelected).toBe(true)
  await page.keyboard.press('Escape')
  await page.keyboard.press('m')
  await expect(page.locator('.atlas footer strong')).toHaveText(en.noSelection)
  await page.locator('#chart').click({ button: 'right' })
  expect((await stats()).path).toBe(0)
  await page.keyboard.press('Home')
  await page.keyboard.press('b')
  await btn(ui.house).click()
  await page.waitForTimeout(1600)
  const plot = await page.evaluate(() => window.__game.project({ x: 19, z: -5 }))
  const trees = await page.evaluate(() => window.__game.project({ x: 14, z: -9.5 }, 1.4))
  await page.mouse.click(plot.x, plot.y)
  await page.keyboard.down('Shift')
  await page.mouse.click(trees.x, trees.y)
  await page.keyboard.up('Shift')
  await expect(page.locator('.upcoming')).toContainText(ui.timber)
  expect((await stats()).jobs.slice(4)).toEqual(['build', 'build'])
  await expect
    .poll(async () => (await stats()).jobs.slice(4), { timeout: 25000 })
    .toEqual(['gather', 'gather'])
  await expect(page.locator('.upcoming')).toHaveCount(0)
  await btn(ui.ore).click({ modifiers: ['Shift'] })
  await expect(page.locator('.upcoming')).toContainText(ui.ore)
  await btn(ui.stop).click()
  await expect(page.locator('.upcoming')).toHaveCount(0)
  expect((await stats()).queenSelected).toBe(false)
  expect(errors).toEqual([])
})

test('edge, drag and physical-wheel panning with graphics choices', async ({ page }) => {
  const stats = () => page.evaluate(() => window.__game.stats())
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })

  const start = await stats()
  await page.mouse.move(1, 360)
  await expect.poll(async () => (await stats()).camera[0]!).toBeLessThan(start.camera[0]! - 0.4)
  await page.mouse.move(640, 360)

  const beforeRight = await stats()
  await page.mouse.down({ button: 'right' })
  await page.mouse.move(730, 360, { steps: 4 })
  await page.mouse.up({ button: 'right' })
  await expect.poll(async () => (await stats()).camera[0]!).toBeLessThan(beforeRight.camera[0]! - 0.5)

  const beforeMiddle = await stats()
  await page.mouse.down({ button: 'middle' })
  await page.mouse.move(730, 410, { steps: 4 })
  await page.mouse.up({ button: 'middle' })
  await expect.poll(async () => (await stats()).camera[2]!).toBeLessThan(beforeMiddle.camera[2]! - 0.3)
  const beforeSpace = await stats()
  await page.keyboard.down('Space')
  await page.mouse.down()
  await page.mouse.move(600, 410, { steps: 4 })
  await page.mouse.up()
  await page.keyboard.up('Space')
  await expect.poll(async () => (await stats()).camera[0]!).toBeGreaterThan(beforeSpace.camera[0]! + 1)
  expect((await stats()).inspect).toBe(false)
  await page.keyboard.press('Space')
  expect((await stats()).inspect).toBe(true)
  await page.keyboard.press('Space')

  await page.getByRole('button', { name: en.guide }).click()
  const scroll = page.getByRole('group', { name: en.scroll })
  await page.getByRole('checkbox', { name: en.edgeScroll }).uncheck()
  await scroll.getByRole('button', { name: en.pan }).click()
  await page.keyboard.press('Escape')
  const beforeWheel = await stats()
  await page.locator('#harbour').dispatchEvent('wheel', {
    clientX: 640,
    clientY: 360,
    deltaMode: 1,
    deltaY: 3,
    cancelable: true,
  })
  await expect.poll(async () => (await stats()).camera[2]!).toBeGreaterThan(beforeWheel.camera[2]! + 0.4)
  expect((await stats()).zoom).toBeCloseTo(beforeWheel.zoom)
  await page.locator('#harbour').dispatchEvent('wheel', { shiftKey: true, deltaMode: 1, deltaY: 3 })
  await expect.poll(async () => (await stats()).camera[0]!).toBeGreaterThan(beforeWheel.camera[0]! + 1)
  await page.mouse.move(1, 360)
  await page.waitForTimeout(600)
  expect((await stats()).camera[0]!).toBeGreaterThan(beforeWheel.camera[0]! + 1)

  await page.getByRole('button', { name: en.guide }).click()
  const graphics = page.getByRole('group', { name: en.graphics })
  const project = () => page.evaluate(() => window.__game.project({ x: 5, z: 0 }))
  const before = await project()
  expect((await stats()).graphics).toBe('high')
  for (const mode of ['low', 'medium', 'high'] as const) {
    await graphics.getByRole('button', { name: en[mode] }).click()
    await expect(graphics.getByRole('button', { name: en[mode] })).toHaveAttribute('aria-pressed', 'true')
    expect((await stats()).graphics).toBe(mode)
    const after = await project()
    expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeLessThan(1)
  }
  expect(await page.evaluate(() => localStorage.getItem('ravenfjord.graphics'))).toBe('high')
  expect(errors).toEqual([])
})

import { text } from '../src/i18n/court'
import { seedZeroBerths as berths } from './seedZeroBerths'

test('Royal Court, working port, upgrades, demolition and saved queen', async ({ page }) => {
  test.setTimeout(180000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const btn = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const stats = () => page.evaluate(() => window.__game.stats())
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0')
  await ready()
  // Isolate controls from the length of the initial gathering round.
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.stock = { grain: 500, timber: 500, ore: 300 }
    s.sites.push(
      { kind: 'house', id: 10, x: 33, z: -18, progress: 999 },
      { kind: 'yard', id: 11, x: 39, z: -18, progress: 999 },
    )
    s.nextSite = 12
  })
  await page.keyboard.press('c')
  const raids = page.getByRole('checkbox')
  await expect(raids).toBeChecked()
  await expect(page.locator('.raid-clock')).toBeVisible()
  await raids.uncheck()
  await raids.focus()
  await page.keyboard.press('Escape')
  await expect(page.locator('.council')).toBeHidden()
  await page.keyboard.press('c')
  await expect(raids).not.toBeChecked()
  await page.locator('.advance').click()
  await expect(page.locator('.advance')).toContainText(text.error.busy)
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.court.ceremony = 1
    s.sites = []
  })
  await page.keyboard.press('Escape')
  await page.keyboard.press('b')
  await btn(ui.harbour).click()
  await page.waitForTimeout(1400)
  const berth = berths[0]!
  const site = await page.evaluate((p) => window.__game.project(p), berth)
  await page.mouse.click(site.x, site.y)
  await expect.poll(async () => (await stats()).sites[0]?.kind).toBe('harbour')
  // Check real builder arrival and completion without waiting through the full construction timer.
  await page.evaluate((lastTick) => {
    const site = window.__game.desk.state.sites[0]!
    if (!site.fleet) site.progress = lastTick
  }, plans.harbour.seconds * settings.tick - 1)
  await expect.poll(async () => (await stats()).sites[0]?.fleet?.trips.length, { timeout: 35000 }).toBe(0)
  const roof = await page.evaluate((p) => window.__game.project(p, 1.3), berth)
  await page.mouse.click(roof.x, roof.y)
  await btn(text.launch).click()
  await page.waitForFunction(() => !!window.__game.desk.state.sites[0]?.fleet?.build)
  await page.evaluate(() => (window.__game.desk.state.sites[0]!.fleet!.build = 1))
  await expect
    .poll(() => page.evaluate(() => window.__game.desk.state.realm.ships.length), { timeout: 35000 })
    .toBe(1)
  await btn(text.trade).click()
  await expect.poll(async () => (await stats()).sites[0]?.fleet?.trade).toBe(true)
  await expect.poll(async () => (await stats()).age).toBe(1)
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.sites.push({kind:'library', id:s.nextSite++, x:33, z:-18, progress:999})
  })
  await page.keyboard.press('u')
  await page.locator('[data-tech="upgrade-harbour-2"]').click()
  await expect(page.locator('.study-queue progress')).toBeVisible()
  await page.evaluate(() => {
    window.__game.desk.state.court.projects[0]!.left = 1
  })
  await expect.poll(async () => (await stats()).sites[0]?.level).toBe(2)
  await page.evaluate(() => {
    const d = window.__game.desk
    d.click({type:'site', id:d.state.sites[0]!.id}, false, false)
  })
  await btn(text.remove).click()
  await btn(text.keep).click()
  expect((await stats()).sites.length).toBe(2)
  await btn(text.remove).click()
  await btn(text.confirm).click()
  await expect.poll(async () => (await stats()).sites.length).toBe(1)
  await btn(text.open).click()
  await expect(btn(text.study + ' ' + text.boat)).toHaveCount(0)
  await expect(page.locator('.study-queue')).toHaveCount(0)
  await btn(text.openWardrobe).click()
  await btn(text.roll).click()
  await page.getByLabel(text.name).fill('Móðir of Fjords')
  await btn(text.he).click()
  await btn(text.beard).click()
  await btn(text.raven).click()
  await btn(text.persona.seer).click()
  const silk = page.getByRole('button', { name: /Mulberry/ })
  await silk.click()
  await expect(silk).toHaveAttribute('aria-pressed', 'true')
  await btn(en.ages[3]!).click()
  await page.keyboard.press('Escape')
  await expect.poll(async () => (await stats()).age).toBe(1)
  await page.reload()
  await ready()
  const { profile, era } = await page.evaluate(() => window.__game.desk.state.court)
  expect(profile).toMatchObject({
    name: 'Móðir of Fjords',
    gown: 'wine',
    beard: false,
    style: 'seer',
    pronouns: 'he',
    wig: 'raven',
    renown: 0,
  })
  expect(era).toBe(1)
  expect(errors).toEqual([])
})

test('pause, named save, load, defeat, restart and victory', async ({ page }) => {
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const button = (name: string) => page.locator('.match').getByRole('button', { name, exact: true }).first()
  const reload = async (name: string) => {
    await button(name).click()
    await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
    await ready()
  }
  await page.goto('./?seed=0')
  await ready()
  await page.keyboard.press('Escape')
  await expect(button('Resume')).toBeVisible()
  const tick = () => page.evaluate(() => window.__game.desk.state.tick)
  const frozen = await tick()
  await page.waitForTimeout(400)
  expect(await tick()).toBe(frozen)
  await page.evaluate(() => {
    window.__game.desk.state.war.homeHP = 960
  })
  await button('Save game').click()
  await page.getByLabel('Chronicle 1').fill('Storm watch')
  await button('Save').click()
  await expect(button('Saved')).toBeVisible()
  await button('Back').click()
  await button('Resume').click()
  await page.evaluate(() => {
    window.__game.desk.state.stock.ore = 5555
  })
  await page.keyboard.press('p')
  await button('Load game').click()
  await reload('Load')
  expect(await page.evaluate(() => window.__game.desk.state.stock.ore)).toBeLessThan(5555)
  await expect(page.locator('.raid-clock')).toContainText('Last stand · double volleys · 960/1920')
  await page.evaluate(() => {
    window.__game.desk.state.war.homeHP = 0
  })
  await expect(page.locator('.match')).toContainText('Your reign has ended')
  await button('Load game').click()
  await expect(page.locator('.match')).toContainText('Storm watch')
  await button('Back').click()
  await reload('Restart match')
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.war.town.hall = 0
    s.captured = true
  })
  await page.getByRole('button', { name: /Banish her/ }).click()
  await expect(page.locator('.match')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.resolved)).toBe(true)
})

test('rally points, war table and a seeded team match', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  const btn = (name: string | RegExp) =>
    page.getByRole('button', { name, exact: typeof name === 'string' }).first()
  await page.goto('./?seed=0')
  await ready()
  await expect(page.locator('.supplies > div').filter({ hasText: 'Villagers' }).locator('strong')).toHaveText('6')
  await expect(btn('Army').locator('strong')).toHaveText('0')
  await btn('Population').click()
  await btn(/Set rally point/).click()
  await page.mouse.click(670, 370)
  await expect(btn('Clear rally point')).toBeVisible()
  await expect(page.locator('.work-pin').filter({ hasText: 'Rally point' })).toHaveCount(1)
  await btn('Clear rally point').click()
  await expect(btn('Clear rally point')).toHaveCount(0)
  await page.mouse.click(615, 398, { button: 'right' })
  await expect(btn('Clear rally point')).toBeVisible()
  await btn(/War table/).click()
  await page.locator('.war-table nav button').nth(2).click()
  await btn('Patrol').click()
  await expect(btn('Patrol')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await page.keyboard.press('p')
  await page.getByText('New skirmish', { exact: true }).click()
  await page.getByText('Advanced settings').click()
  const seed = page.getByRole('spinbutton', { name: /Map seed/ })
  await seed.click()
  expect((await seed.boundingBox())!.width).toBeGreaterThan(70)
  await page.keyboard.press('Backspace')
  await expect(seed).toHaveValue('')
  await page.keyboard.type('0')
  await seed.press('Tab')
  await expect(seed).toHaveValue('0')
  await seed.click()
  await page.keyboard.type('981234')
  await expect(seed).toHaveValue('981234')
  await page.getByRole('combobox', { name: 'Players', exact: true }).selectOption('2')
  await btn('Start new match').click()
  await Promise.all([page.waitForEvent('load'), btn('Confirm').click()])
  await ready()
  expect(await page.evaluate(() => window.__game.desk.state.realm.towns.map((t) => t.ally))).toEqual([
    false,
    true,
  ])
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup.seed)).toBe(981234)
  expect(errors).toEqual([])
})

test('double-click selects only visible villagers or matching soldiers', async ({ page }) => {
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.evaluate(() => {
    const far = window.__game.desk.state.workers[3]!
    far.job = { type: 'idle' }
    far.path = []
    far.position = { x: 143, z: -70 }
  })
  await page.waitForTimeout(300)
  const p = await page.evaluate(() => window.__game.worker(4)!)
  await page.mouse.dblclick(p.x, p.y)
  const selected = await page.evaluate(() => window.__game.stats().selected)
  expect(selected).toEqual(expect.arrayContaining([4, 5]))
  expect(selected).not.toContain(3)
  await page.keyboard.press('Escape')
  const { point, ids, guards, second } = await page.evaluate(() => {
    const game = window.__game,
      w = game.desk.state.war
    function add(kind: 'guard' | 'archer', x: number, role?: number) {
      const u = structuredClone(w.yrsa)
      Object.assign(u, { kind, id: w.next++, position: { x, z: -4 }, home: { x, z: -4 }, role, hp: 70 })
      w.army.push(u)
      return u.id
    }
    const ids = [add('archer', -5), add('archer', -2)]
    const guards = [add('guard', 2), add('guard', 3.5)]
    add('archer', 5, 3)
    add('archer', 143)
    return { point: game.project({ x: -5, z: -4 }, 0.82), ids, guards, second: game.project({ x: 2, z: -4 }, 0.82) }
  })
  await page.mouse.dblclick(point.x, point.y)
  expect(await page.evaluate(() => window.__game.stats().soldiers)).toEqual(ids)
  await page.keyboard.down('Shift')
  await page.mouse.dblclick(second.x, second.y)
  await page.keyboard.up('Shift')
  expect(await page.evaluate(() => window.__game.stats().soldiers)).toEqual([...ids, ...guards])
})

test('guilds, visible building groups, cavalry and demolition', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const btn = (name: string) => page.getByRole('button', { name, exact: true }).first()
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.keyboard.press('f')
  expect(await page.evaluate(() => window.__game.stats().queenSelected)).toBe(true)
  await page.keyboard.press('Escape')
  await page.keyboard.press('b')
  for (const n of ['Wall', 'Gate', ui.library, ui.forge, ui.sanctum]) await expect(btn(n)).toBeVisible()
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    const d = window.__game.desk,
      s = d.state
    s.court.era = 2
    s.realm.gold = 100
    s.stock = { grain: 900, timber: 900, ore: 900 }
    const types = ['library', 'forge', 'sanctum', 'barracks', 'barracks', 'house', 'barracks'] as const
    types.forEach((kind, i) =>
      s.sites.push({
        kind,
        id: i + 1,
        x: i === 6 ? 143 : 15 + 5 * (i % 3),
        z: i === 6 ? -70 : i < 3 ? -12 : -5,
        progress: 999,
      }),
    )
    s.nextSite = 8
    d.pan({ x: 20, z: -8 }, true)
  })
  // Wait for the new camera position before projecting a clickable roof.
  await page.evaluate(async () => {
    let last = Infinity
    for (let i = 0; i < 120; i++) {
      await new Promise(requestAnimationFrame)
      const x = window.__game.project(window.__game.desk.state.sites[0]!, 1).x
      if (Math.abs(x - last) < 0.2 && x > 0 && x < innerWidth) break
      last = x
    }
  })
  const pick = async (id: number, dbl = false) => {
    const p = await page.evaluate(
      (id) => window.__game.project(window.__game.desk.state.sites[id - 1]!, 1),
      id,
    )
    if (dbl) await page.mouse.dblclick(p.x, p.y)
    else await page.mouse.click(p.x, p.y)
  }
  await pick(1)
  await expect(page.locator('.library-list')).toBeVisible()
  await expect(page.locator('.library-list .study-queue')).toContainText('0/3')
  await page.locator('.library-list button').filter({ hasText: ui.house }).click()
  await expect(page.locator('.library-list .study-queue')).toContainText('1/3')
  await page.waitForFunction(() => window.__game.desk.state.court.projects.length === 1)
  await page.evaluate(() => {
    window.__game.desk.state.court.projects[0]!.left = 1
  })
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.sites[5]!.level)).toBe(2)
  // Close the expanded catalogue before clicking the forge roof behind it.
  await page.keyboard.press('Escape')
  await expect(page.locator('.library-list')).toBeHidden()
  await pick(2)
  await btn('Armour · 0/5').click()
  await expect(page.locator('.study-queue progress')).toBeVisible()
  await page.evaluate(() => {
    window.__game.desk.state.court.projects[0]!.left = 1
  })
  await expect(btn('Armour · 1/5')).toBeVisible()
  await pick(3)
  await btn(warText.mage).click()
  await expect
    .poll(() => page.evaluate(() => window.__game.desk.state.war.camp.find((c) => c.site === 3)?.queue[0]))
    .toBe('mage')
  await btn(ui.cancel + ' ' + warText.mage).click()
  await expect
    .poll(() =>
      page.evaluate(() => window.__game.desk.state.war.camp.find((c) => c.site === 3)?.queue.length),
    )
    .toBe(0)
  await pick(4, true)
  expect(await page.evaluate(() => window.__game.desk.siteGroup.value)).toEqual([4, 5])
  await btn('Cavalry').click()
  await expect
    .poll(() => page.evaluate(() => window.__game.desk.state.war.army.some((u) => u.role === 2)), {
      timeout: 40000,
    })
    .toBe(true)
  await pick(6)
  await btn('Tear down').click()
  await btn('Confirm demolition').click()
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.sites.some((v) => v.id === 6))).toBe(false)
  expect(errors).toEqual([])
})

test('Egypt quick start and confirmed faction switches', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.goto('./?seed=0&faction=egypt')
  for (const [index, egypt] of [true, false, true].entries()) {
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
    await expect(page.locator('.location h1')).toHaveText(egypt ? 'Sun Court' : 'Ravenfjord')
    expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe(
      egypt ? 'NeverTitties' : '',
    )
    if (index === 2) break
    await button('Pause game').click()
    await button('New skirmish').click()
    await page.getByText('Switch sides').click()
    await button(egypt ? 'Play as The Fjordashians' : 'Play as The Nile Queens').click()
    await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
  }
})

test('Sun Delta and coast support both sides of the Viking and Egyptian duel', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.goto('./?seed=0&faction=vikings&terrain=delta')
  for (const [i, [faction, terrain]] of ([[0, 1], [1, 1], [0, 0], [1, 0]] as const).entries()) {
    if (i) {
      await button('Pause game').click()
      await page.getByText('New skirmish', { exact: true }).click()
      await page.getByRole('combobox', { name: 'Civilisation', exact: true }).selectOption(String(faction))
      await page.getByRole('combobox', { name: 'Terrain', exact: true }).selectOption(String(terrain))
      await button('Start new match').click()
      await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
    }
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
    expect(await page.evaluate(() => window.__game.desk.state.realm.setup)).toMatchObject({
      faction, rival: 1 - faction, terrain,
    })
    await page.keyboard.press('r')
    await expect(page.locator('.location h1')).toHaveText(faction ? 'Frostholm' : 'Sun Court')
    await expect(page.locator('.location small')).toHaveText(faction ? 'Hilda Grudge' : 'NeverTitties')
    await expect(page.locator('.war-report')).toContainText(faction ? 'Great Hall' : 'Palace')
  }
  expect(errors).toEqual([])
})

test('research countdown, unit cancellation, placement zoom and frozen aftermath', async ({ page }) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const stats = () => page.evaluate(() => window.__game.stats())
  await page.evaluate(() => {
    const d = window.__game.desk,
      s = d.state
    s.court.era = 2
    s.stock = { grain: 900, timber: 900, ore: 900 }
    s.sites.push(
      { kind: 'library', id: 1, x: 19, z: -12, progress: 999 },
      { kind: 'house', id: 2, x: 23, z: -12, progress: 999 },
      { kind: 'workshop', id: 3, x: 28, z: -12, progress: 999 },
    )
    s.nextSite = 4
    d.click({ type: 'site', id: 1 }, false, false)
  })
  await page.locator('.library-list button').filter({ hasText: ui.house }).click()
  const room = page.locator('.library-list')
  await room.getByRole('button', { name: text.study + ' ' + text.boat }).click()
  await expect(room.locator('progress')).toBeVisible()
  await room.getByRole('button', { name: text.study + ' ' + text.worker }).click()
  await expect(room.locator('.study-queue')).toContainText('3/3')
  // House II occupies the first library slot until the upgrade finishes.
  await page.evaluate(() => {
    window.__game.desk.state.court.projects[0]!.left = 1
  })
  await expect(room.locator('.study-queue')).toContainText('2/3')
  await room.getByRole('button', { name: dynastyText.branches[0]! }).click()
  await expect(room.locator('.study-queue')).toContainText('3/3')
  await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 3 }, false, false))
  await page.getByRole('button', { name: dynastyText.engines + ' · 0/3' }).click()
  await expect(page.locator('.study-queue')).toContainText(dynastyText.engines)
  await expect(page.locator('.study-queue progress')).toBeVisible()
  await page.evaluate(() => window.__game.desk.openHall())
  await expect(page.locator('.study-queue')).toHaveCount(0)
  await page.getByRole('button', { name: ui.train, exact: true }).first().click()
  await page.locator('.unit-job button').first().click()
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.queue)).toBe(0)
  await page.evaluate(() => {
    const d = window.__game.desk
    d.select([4])
    d.choose('house')
  })
  await page.waitForTimeout(1500)
  const zoom = (await stats()).zoom
  await page
    .locator('#harbour')
    .dispatchEvent('wheel', { clientX: 630, clientY: 390, deltaY: -150, cancelable: true })
  await expect.poll(async () => (await stats()).zoom).toBeLessThan(zoom - 0.5)
  await page.evaluate(() => {
    window.__game.desk.state.war.homeHP = 0
  })
  await page.getByRole('button', { name: 'View aftermath' }).click()
  const tick = await page.evaluate(() => window.__game.desk.state.tick)
  const camera = (await stats()).camera[0]!
  await page.keyboard.down('d')
  await expect.poll(async () => (await stats()).camera[0]!).toBeGreaterThan(camera + 0.5)
  await page.keyboard.up('d')
  expect(await page.evaluate(() => window.__game.desk.state.tick)).toBe(tick)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(errors).toEqual([])
})

test('Japan fields one court on either side of every map', async ({ page }) => {
  test.setTimeout(180000)
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  for (const terrain of ['coast', 'delta', 'japan']) {
    await page.goto('./?seed=0&faction=japan&rival=egypt&terrain=' + terrain)
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
    await expect(page.locator('.location h1')).toHaveText('Petal Bay')
    expect(await page.evaluate(() => window.__game.desk.state.court.profile.name)).toBe('Yumi First')
    const p = await page.evaluate(() => window.__game.locate('goose')!)
    await page.mouse.move(p.x, p.y)
    await expect(page.locator('.hover')).toContainText('Lord Loosebill')
    // The new Japanese royal pier starts east of the classic Viking deck.
    const hero = await page.evaluate(() => window.__game.project(window.__game.desk.state.position, 1.26))
    await page.mouse.dblclick(hero.x, hero.y)
    for (const name of en.ages) await page.getByRole('button', { name, exact: true }).first().click()
    await expect(page.locator('body')).toContainText('A fan for all seasons')
    await page.goto('./?seed=0&faction=vikings&rival=japan&terrain=' + terrain)
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
    await page.keyboard.press('r')
    await expect(page.locator('.location h1')).toHaveText('Petal Bay')
    await expect(page.locator('.location small')).toHaveText('Yumi First')
    await expect(page.locator('.war-report')).toContainText('Castle')
  }
  expect(errors).toEqual([])
})

import { fighter } from '../src/sim/battle'
test('Petal Bay crossings and the Paper tower order', async ({page})=>{
  const errors:string[]=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto('./?seed=0&faction=japan&rival=japan&terrain=japan')
  await page.waitForSelector('body[data-ready]',{state:'attached',timeout:45000})
  const agent=fighter('seer',740,{x:85,z:-52})
  await page.evaluate(u=>{
    const d=window.__game.desk
    d.state.war.army.push(u)
    d.selectArmy([u.id])
  },agent)
  expect(await page.evaluate(()=>window.__game.desk.state.realm.setup.terrain)).toBe(2)
  await page.keyboard.press('m')
  const chart=page.locator('#chart')
  await expect(chart).toBeVisible()
  const bounds=(await chart.boundingBox())!
  await page.mouse.click(bounds.x+bounds.width*100/228,bounds.y+bounds.height*62/128)
  await expect(page.getByText('Hidden',{exact:true})).toBeVisible({timeout:30000})
  const tower=page.getByRole('button',{name:'Paper tower'})
  await tower.click()
  await expect(tower).toHaveAttribute('aria-disabled','true')
  expect(await page.evaluate(()=>window.__game.desk.state.war.ruse.tower?.hits)).toBe(3)
  expect(errors).toEqual([])
})

test('fresh matches roll starts and a shifted village keeps its camera, queen and harbour', async ({ page }) => {
  test.setTimeout(150000)
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 50000 })
  await page.goto('./')
  await page.getByRole('button', {name:'Skip intro'}).click()
  await page.getByRole('button', {name:'New skirmish'}).click()
  await page.getByRole('button', {name:'Start new match'}).click()
  await ready()
  const seed = await page.evaluate(() => window.__game.desk.state.realm.setup.seed)
  expect(seed).toBeGreaterThan(0)
  await page.goto('./?seed=9&terrain=japan&faction=japan')
  await ready()
  const queen = await page.evaluate(() => {
    const game = window.__game
    const s = game.desk.state
    s.stock = { grain: 500, timber: 500, ore: 300 }
    return { ...s.position, enemy: s.war.hilda.position.x, screen: game.project(s.position, 1.26) }
  })
  expect(queen.x).toBeGreaterThan(99)
  expect(queen.z).toBeLessThan(-50)
  expect(queen.enemy).toBeLessThan(99)
  await page.mouse.click(queen.screen.x, queen.screen.y)
  await expect.poll(() => page.evaluate(() => window.__game.stats().queenSelected)).toBe(true)
  await page.keyboard.press('b')
  await page.getByRole('button', { name: 'Wharf', exact: true }).click()
  await page.waitForTimeout(1400)
  const p = await page.evaluate(({x,z}) => window.__game.project({ x: x + 16.5, z: z - 0.9 }), queen)
  await page.mouse.click(p.x, p.y)
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.sites[0]?.facing)).toBe(0)
  await page.reload()
  await ready()
  expect(await page.evaluate(() => window.__game.desk.state.position)).toEqual({ x: queen.x, z: queen.z })
})

for (const [slug, terrain, title, x, z] of [
  ['downs', 3, 'The Bronze Downs', 94, -37],
  ['canopy', 4, 'The Midnight Canopy', 85, -38],
  ['jade', 5, 'The Jade Stair', 104, -47],
  ['sound', 6, 'Blossom Sound', 153, -31],
  ['gardens', 7, 'The Monsoon Gardens', 103, -69],
  ['mount', 8, 'The Mistbound Mount', 100, -70],
] as const) {
  test('landscape and chart for ' + title, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', err => errors.push(err.message))
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
    await page.goto('./?terrain=' + slug + '&seed=42')
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 50000 })
    expect(await page.evaluate(() => window.__game.desk.state.realm.setup.terrain)).toBe(terrain)
    // Show the entire region in the test capture so shoreline and pass geometry can be reviewed.
    await page.evaluate(() => {
      const s = window.__game.desk.state
      s.chart.fill(255)
      s.memory.fill(255)
    })
    await page.keyboard.press('m')
    const chart = page.locator('#chart')
    await expect(chart).toHaveAttribute('aria-label', title)
    await chart.screenshot({path: info.outputPath(slug + '-chart.png')})
    const bounds = (await chart.boundingBox())!
    await page.mouse.click(bounds.x + (x + 15) * bounds.width / 228, bounds.y + (z + 114) * bounds.height / 128)
    await expect(page.locator('.location h1')).toHaveText(title)
    if (terrain >= 6) {
      const zoom = page.getByRole('button', { name: en.zoomOut, exact: true })
      await zoom.click({ clickCount: 3 })
      await page.mouse.move(330, 260)
    }
    await page.waitForTimeout(1400)
    const titleBox = (await page.locator('.location h1').boundingBox())!
    const stock = (await page.locator('.supplies').boundingBox())!
    expect(titleBox.x + titleBox.width).toBeLessThan(stock.x)
    await page.screenshot({path: info.outputPath(slug + '.png')})
    await page.keyboard.press('p')
    await page.getByText('New skirmish', {exact: true}).click()
    await expect(page.getByRole('combobox', {name:'Terrain',exact:true})).toHaveValue(String(terrain))
    expect(errors).toEqual([])
  })
}

const towerGame = './?battle=strategic&seed=141162&terrain=mount&faction=axiom&rival=mali'
for (const [level, temper] of [
  ['medium', 2],
  ['hard', 3],
] as const) {
  test('tower map starts on ' + level + ' and preserves the level on reload', async ({ page }) => {
    await page.goto(towerGame + '&difficulty=' + level)
    for (let visit = 0; visit < 2; visit++) {
      if (visit) await page.reload()
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 80000 })
      await page.waitForFunction(() => window.__game.desk.state.tick > 10)
      const state = await page.evaluate(() => {
        const s = window.__game.desk.state
        return { setup: s.realm.setup, difficulty: s.war.difficulty, aggressive: s.war.aggressive }
      })
      expect(state.setup).toMatchObject({ seed: 141162, faction: 19, rival: 16, terrain: 8, temper })
      expect(state.difficulty).toBe(temper)
      expect(state.aggressive).toBe(true)
      expect(new URL(page.url()).searchParams.has('difficulty')).toBe(false)
    }
  })
}

test('tower map logs both difficulty changes and the live rival economy in the download', async ({ page }) => {
  const { readFile } = await import('node:fs/promises')
  const { saga } = await import('../src/i18n/saga')
  await page.goto(towerGame)
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 80000 })
  await page.waitForFunction(() => window.__game.desk.state.tick > 10)
  const setup = { seed: 141162, faction: 19, rival: 16, terrain: 8, battle: 'strategic', temper: 1 }
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup)).toMatchObject(setup)
  await page.keyboard.press('c')
  for (const difficulty of [2, 3]) {
    const button = page.locator('.council').getByRole('button', { name: saga.modes[difficulty]! })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await page.waitForFunction((d) => window.__game.desk.state.war.difficulty === d, difficulty)
  }
  await page.keyboard.press('Escape')
  await expect(page.locator('.council')).toBeHidden()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Diagnostics', exact: true }).click()
  await page.locator('.match .play-log summary').click()
  const ready = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Download play log' }).click()
  const file = await ready
  expect(file.suggestedFilename()).toMatch(/^Slayer-Playlog-\d{4}-\d{2}-\d{2}\.json$/)
  const log = JSON.parse((await readFile(await file.path(), 'utf8'))).matches.at(-1)
  expect(log.setup).toMatchObject(setup)
  expect(log.difficulty).toBe(3)
  expect(log.rivalActivity.latest.difficulty).toBe(3)
  expect(log.rivalActivity.events.filter((e: { type: string }) => e.type === 'difficulty')).toMatchObject([
    { from: 1, to: 2 },
    { from: 2, to: 3 },
  ])
  const { grain, timber, ore } = log.economy.rival.stock.closing
  expect(log.rivalActivity.latest.stock).toMatchObject({ grain, timber, ore })
  expect(log.rivalActivity.counts.transaction).toBeGreaterThan(0)
})

test('play log keeps performance after a new match and the ZIP identifies the same run', async ({page}) => {
  const {readFile} = await import('node:fs/promises')
  const {unzipSync, strFromU8} = await import('three/addons/libs/fflate.module.js')
  const download = async (label:string) => {
    const ready = page.waitForEvent('download')
    await page.getByRole('button',{name:label}).click()
    return readFile(await (await ready).path())
  }
  await page.goto('./?seed=0')
  await page.waitForSelector('body[data-ready]', {state:'attached',timeout:45000})
  await page.waitForFunction(()=>window.__game.desk.state.tick > 10)
  await page.keyboard.press('Escape')
  await page.getByRole('button', {name:'Diagnostics',exact:true}).click()
  await page.locator('.match .perf-panel summary').click()
  const archive = unzipSync(await download('Download performance report'))
  const session = JSON.parse(strFromU8(archive['session.json']!))
  const history = JSON.parse(strFromU8(archive['match-performance.json']!))
  expect(history.summary.frames).toBeGreaterThan(0)
  expect(history.timeline.length).toBeGreaterThan(0)
  await page.reload()
  await page.waitForSelector('body[data-ready]', {state:'attached',timeout:45000})
  await page.keyboard.press('Escape')
  await page.getByRole('button', {name:'Diagnostics',exact:true}).click()
  await page.locator('.match .play-log summary').click()
  const {matches} = JSON.parse((await download('Download play log')).toString())
  const previous = matches.find((m: { id: number }) => m.id === session.matchId)
  expect(matches.at(-1).id).not.toBe(session.matchId)
  expect(previous.performance.summary.frames).toBe(history.summary.frames)
  expect(previous.performance.timeline).toEqual(history.timeline)
  expect(previous.version).toBe(2)
  expect(previous.rivalActivity.version).toBe(1)
  expect(previous.rivalActivity.latest.tick).toBeGreaterThan(10)
  expect(previous.rivalActivity.latest.nextOutpost.decision).toBeTruthy()
  expect(previous.rivalActivity.counts.outpostDecision).toBeGreaterThan(0)
  expect(previous.rivalActivity.events.some((event: { type: string }) => event.type === 'decision')).toBe(true)
  expect(Object.values(previous.rivalActivity.decisionTicks).some((n) => Number(n) > 0)).toBe(true)
  expect(previous.insights.rivalScoutGrain).toBeGreaterThanOrEqual(0)
  expect(previous.rivalActivity.latest.stock.grain).toBe(previous.economy.rival.stock.closing.grain)
  expect(matches.at(-1).rivalActivity.latest.tick).toBeGreaterThanOrEqual(matches.at(-1).startTick)
})
