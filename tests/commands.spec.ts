import { expect, test, type Page } from '@playwright/test'
import { houses } from '../src/data/dynasty'
import { berths } from '../src/data/expansion'
import { text } from '../src/i18n/court'
import { courtFor } from '../src/i18n/registry'
import { ui } from '../src/i18n/strategy'
import { enrol } from '../src/sim/haus'

async function open(page: Page, faction: number) {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=' + houses[faction]!.slug)
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const actual = await page.evaluate(
    ({ port, lesson }) => {
      const d = window.__game.desk,
        s = d.state
      s.court.era = 2
      s.stock = { grain: 950, timber: 950, ore: 950 }
      s.sites.push(
        { kind: 'harbour', id: 1, ...port, progress: 999, fleet: { trips: [], build: 0, trade: false } },
        { kind: 'library', id: 2, x: 19, z: -12, progress: 999 },
        { kind: 'barracks', id: 3, x: 25, z: -12, progress: 999 },
        { kind: 'workshop', id: 4, x: 31, z: -12, progress: 999 },
        { kind: 'forge', id: 5, x: 37, z: -12, progress: 999 },
        { kind: 'library', id: 6, x: 43, z: -12, progress: 999 },
        { kind: 'house', id: 7, x: 49, z: -12, progress: 999 },
        { kind: 'farm', id: 8, x: 54, z: -12, progress: 999 },
        { kind: 'tower', id: 9, x: 59, z: -12, progress: 999 },
        { kind: 'sanctum', id: 10, x: 64, z: -12, progress: 999 },
      )
      s.nextSite = 11
      if (lesson) {
        s.realm.setup.tutorial = 1
        s.lesson = lesson
      }
      d.click({ type: 'site', id: 1 }, false, false)
      return s.realm.setup.faction
    },
    { port: berths[0]!, lesson: faction === 0 ? enrol() : undefined },
  )
  expect(actual).toBe(faction)
  await page.locator('.desk.site > .act').first().waitFor()
  await page.evaluate(() => document.fonts.ready.then(() => true))
}

async function check(page: Page) {
  const result = await page.evaluate(() => {
    const problems: string[] = []
    const elements = [
      ...document.querySelectorAll<HTMLElement>(
        '.desk > .act,.desk > .focus-label,.desk > .research,.desk > .property,.rally-point,.unit-jobs,.library-list,.minimap,.camera .tool,.supplies,.blueprints,.profile,.top-left,.court-key,.raid-clock,.tools,.exchange,.war-report,.haus,.command-hint',
      ),
    ].filter((e) => e.offsetWidth)
    const label = (e: Element) => e.getAttribute('aria-label') || e.className
    for (const [i, e] of elements.entries()) {
      const a = e.getBoundingClientRect()
      if (a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight)
        problems.push(label(e) + ' off screen')
      if (
        e.matches('.act,.focus-label,.library-list') &&
        (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1)
      )
        problems.push(
          label(e) +
            ' overflow ' +
            e.scrollWidth +
            '×' +
            e.scrollHeight +
            ' in ' +
            e.clientWidth +
            '×' +
            e.clientHeight,
        )
      for (const f of elements.slice(i + 1)) {
        const b = f.getBoundingClientRect()
        if (
          Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 &&
          Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1
        )
          problems.push(label(e) + ' overlaps ' + label(f))
      }
    }
    const rects = [...document.querySelectorAll('.desk > .act')].map((e) => {
      const { left, right, top, bottom } = e.getBoundingClientRect()
      if (document.elementFromPoint((left + right) / 2, (top + bottom) / 2)?.closest('button') !== e)
        problems.push(label(e) + ' obscured')
      return [left, right, top, bottom]
    })
    return { problems, rects }
  })
  expect.soft(result.problems).toEqual([])
  return result.rects
}

for (const [faction, house] of houses.entries()) {
  test(house.slug + ' commands keep their targets as production changes', async ({ page }) => {
    test.setTimeout(180000)
    await open(page, faction)
    const acts = page.locator('.desk > .act')
    const cancel = page.locator('.unit-job button')
    for (const [width, height] of [
      [1280, 720],
      [1366, 800],
      [1440, 900],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 1 }, false, false))
      await expect(acts).toHaveCount(5)
      const bounds = await check(page)
      const parked = await acts.nth(1).getAttribute('aria-label')
      const timber = await page.evaluate(() => window.__game.desk.state.stock.timber)
      await acts.first().click()
      await expect(cancel).toBeVisible()
      await cancel.hover()
      await expect(page.getByRole('tooltip')).toContainText(ui.refund)
      await acts.nth(1).hover()
      expect(await check(page)).toEqual(bounds)
      expect(
        await page.evaluate(() => document.querySelector('.desk > button:hover')?.getAttribute('aria-label')),
      ).toBe(parked)
      await cancel.click()
      await expect(cancel).toHaveCount(0)
      expect(await check(page)).toEqual(bounds)
      expect(await page.evaluate(() => window.__game.desk.state.stock.timber)).toBe(timber)
      for (const id of [2, 3, 4, 5, 8, 9, 10, 0]) {
        await page.evaluate((id) => {
          const d = window.__game.desk
          if (id) d.click({ type: 'site', id }, false, false)
          else d.openHall()
        }, id)
        await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))
        await check(page)
      }
      const hall = await check(page)
      await acts.nth(1).click()
      await expect(cancel).toBeVisible()
      await expect(cancel).toHaveAccessibleName(ui.cancel + ' ' + text.worker + ' 1')
      expect(await check(page)).toEqual(hall)
      await cancel.click()
      await expect(cancel).toHaveCount(0)
      expect(await check(page)).toEqual(hall)
      await page.keyboard.press('b')
      const plans = page.locator('.blueprints')
      await expect(plans).toBeVisible()
      await check(page)
      expect(
        await plans.evaluate((menu) => {
          const map = document.querySelector('.minimap')!.getBoundingClientRect()
          const frame = menu.parentElement!.getBoundingClientRect()
          return (
            menu.scrollHeight <= menu.clientHeight &&
            menu.scrollWidth <= menu.clientWidth &&
            frame.right + 8 <= map.left
          )
        }),
      ).toBe(true)
      await page.keyboard.press('Escape')
      await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 2 }, false, false))
      const list = page.locator('.catalogue-scroll')
      await list.evaluate((el) => {
        el.scrollTop = 270
      })
      await check(page)
      expect(
        await list.evaluate((el) => {
          const box = el.getBoundingClientRect()
          return [...el.querySelectorAll('button')].every((button) => {
            const r = button.getBoundingClientRect()
            return (
              r.bottom <= box.top + 1 ||
              r.top >= box.bottom - 1 ||
              (r.top >= box.top - 1 && r.bottom <= box.bottom + 1)
            )
          })
        }),
      ).toBe(true)
    }
  })
}

test('studies retain benefits, position and focus across parallel queues', async ({ page }) => {
  await open(page, 1)
  await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 2 }, false, false))
  const cards = page.locator('.library-list .research').first().locator('button')
  await cards.first().waitFor()
  const benefit = await cards.first().locator('small').first().innerText()
  const titles = await cards.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
  await cards.first().click()
  await cards.nth(1).click()
  await cards.nth(2).click()
  await expect(page.locator('.study-queue')).toContainText('3/3')
  await expect(cards.first()).toContainText(text.active)
  await cards.nth(1).focus()
  const position = await cards.nth(1).boundingBox()
  const scroll = () => page.locator('.catalogue-scroll').evaluate((el) => el.scrollTop)
  const offset = await scroll()
  await page.evaluate(() => {
    const d = window.__game.desk
    d.change({ action: 'research', study: 'guard', library: 6 })
    d.change({ action: 'engines', site: 4 })
    d.state.court.projects[0]!.left = 1
  })
  await expect(cards.first()).toContainText(text.researched)
  await expect(cards.first()).toContainText(benefit)
  await expect(cards.nth(1)).toBeFocused()
  expect(await cards.nth(1).boundingBox()).toEqual(position)
  expect(await scroll()).toBe(offset)
  expect(await cards.evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))).toEqual(titles)
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.court.projects.length)).toBe(4)
  await check(page)
})

test('hulls, blocked actions and mixed queues preserve the command bar', async ({ page }) => {
  await open(page, 2)
  const acts = page.locator('.desk > .act')
  const bounds = await check(page)
  for (const index of [2, 3]) {
    await acts.nth(index).click()
    const cancel = page.locator('.unit-job button')
    await expect(cancel).toBeVisible()
    await acts.first().focus()
    await expect(acts.first()).toHaveAttribute('aria-disabled', 'true')
    await page.keyboard.press('Enter')
    expect(await page.evaluate(() => window.__game.desk.state.production[1]!.order)).toEqual(['ship'])
    expect(await check(page)).toEqual(bounds)
    await cancel.click()
    await expect(cancel).toHaveCount(0)
    expect(await check(page)).toEqual(bounds)
  }
  await acts.first().click()
  await page.locator('.unit-job button').waitFor()
  await page.evaluate(() => (window.__game.desk.state.sites[0]!.fleet!.build = 2))
  await expect(page.locator('.unit-jobs')).toHaveCount(0)
  expect(await check(page)).toEqual(bounds)
  await page.evaluate(() => window.__game.desk.openHall())
  const hall = await check(page)
  await acts.nth(1).click()
  await acts.nth(2).click()
  await acts.nth(1).click()
  const jobs = page.locator('.unit-job')
  await expect(jobs).toHaveCount(3)
  await page.locator('.queue-size').click()
  await expect(page.locator('.queue-size')).toHaveAttribute('aria-expanded', 'true')
  await check(page)
  await jobs.nth(1).locator('button').click()
  await expect(jobs).toHaveCount(2)
  expect(await page.evaluate(() => window.__game.desk.state.production[0]!.order)).toEqual([
    'worker',
    'worker',
  ])
  expect(await check(page)).toEqual(hall)
})

test('the last building leaves its level without moving focus or adjacent catalogue rows', async ({
  page,
}) => {
  await open(page, 0)
  await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 2 }, false, false))
  const row = page.locator('.catalogue-levels').filter({ hasText: ui.house })
  const first = row.locator('button').first()
  await first.click()
  await expect(first).toContainText(ui.queued)
  const position = await first.boundingBox()
  await page.evaluate(() => (window.__game.desk.state.court.projects[0]!.left = 1))
  await expect(first).toHaveClass('empty-level')
  await first.hover()
  await expect(first).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(first).toHaveCSS('filter', 'none')
  await expect(first).toBeFocused()
  expect(await first.boundingBox()).toEqual(position)
  await expect(row.locator('button').nth(1)).toContainText(ui.house)
})

test('research and production are still in order after loading a named save', async ({ page }) => {
  await open(page, 2)
  await page.evaluate(() => {
    const d = window.__game.desk
    d.change({ action: 'research', study: 'worker', library: 2 })
    d.change({ action: 'research', study: 'boat', library: 2 })
    d.train()
    d.scout()
  })
  await page.waitForFunction(() => window.__game.desk.state.production[0]?.order.length === 2)
  const button = (name: string) => page.locator('.match').getByRole('button', { name, exact: true }).first()
  await page.keyboard.press('p')
  await button('Save game').click()
  await page.getByLabel('Chronicle 1').fill('Queue check')
  await button('Save').click()
  await expect(button('Saved')).toBeVisible()
  await button('Back').click()
  await button('Load game').click()
  await button('Load').click()
  await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.evaluate(() => window.__game.desk.openHall())
  await expect(page.locator('.unit-job')).toHaveCount(2)
  await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 2 }, false, false))
  const cards = page.locator('.library-list .research').first().locator('button')
  await expect(cards.first()).toContainText(text.active)
  await expect(cards.nth(1)).toContainText(ui.queued)
  await check(page)
  await page.locator('.tree-entry').click()
  await expect(page.locator('[data-node="study-worker"]')).toHaveAttribute('data-state', 'working')
  await expect(page.locator('[data-node="study-boat"]')).toHaveAttribute('data-state', 'queued')
})

test('technology tree follows independent rooms, cancellation and permanent choices', async ({ page }) => {
  await open(page, 1)
  await page.evaluate(() => {
    const d = window.__game.desk
    d.change({ action: 'research', library: 2, study: 'worker' })
    d.change({ action: 'research', library: 2, study: 'boat' })
    d.change({ action: 'research', library: 2, study: 'queen' })
    d.change({ action: 'research', library: 6, study: 'guard' })
    d.change({ action: 'armour', site: 5 })
    d.change({ action: 'melee', site: 5 })
    d.state.realm.path.tech = [0]
    d.state.realm.path.skills = [1]
  })
  await page.waitForFunction(() => {
    const jobs = window.__game.desk.state.court.projects
    if (jobs.length !== 6) return false
    // Keep jobs active until the test explicitly completes one, even on a slow renderer.
    for (const job of jobs) job.left = job.total = 12000
    return true
  })
  const snapshot = () =>
    page.evaluate(() => {
      const d = window.__game.desk
      return [d.panel.value, d.siteId.value, d.state.stock.ore, d.state.court.projects.length]
    })
  const before = await snapshot()
  await page.keyboard.press('l')
  const tree = page.locator('.tech-tree')
  const node = (key: string) => tree.locator('[data-node="' + key + '"]')
  await expect(tree).toBeVisible()
  await expect(node('study-worker')).toHaveAttribute('data-state', 'working')
  await expect(node('study-guard')).toHaveAttribute('data-state', 'working')
  await expect(node('study-boat')).toContainText(ui.queued + ' · 2')
  await expect(node('study-ram')).toHaveAttribute('data-state', 'available')
  await expect(node('melee1')).toHaveAttribute('data-state', 'queued')
  await expect(node('branch-1')).toHaveAttribute('data-state', 'excluded')
  await expect(node('power-0')).toHaveAttribute('data-state', 'excluded')
  await node('study-worker').click()
  await expect(tree.locator('[data-site="2"]')).toContainText('3/3')
  await expect(tree.locator('[data-site="6"]')).toContainText('1/3')
  expect(await snapshot()).toEqual(before)
  const target = await node('study-boat').boundingBox()
  await page.evaluate(() => {
    const d = window.__game.desk
    d.change({ action: 'cancelSpecialist', task: 'armour', site: 5 })
    d.state.court.projects[0]!.left = 1
  })
  await expect(node('study-worker')).toHaveAttribute('data-state', 'completed')
  await expect(node('study-boat')).toHaveAttribute('data-state', 'working')
  await expect(node('melee1')).toHaveAttribute('data-state', 'working')
  expect(await node('study-boat').boundingBox()).toEqual(target)
  await tree.locator('[data-site="6"] button').click()
  await expect(tree).toHaveCount(0)
  expect(await page.evaluate(() => window.__game.desk.siteId.value)).toBe(6)
  await expect(page.locator('[data-tech="study-worker"]')).toBeFocused()
})

test('the tree opens the chosen plan without spending or placing it', async ({ page }) => {
  await open(page, 2)
  await page.evaluate(() => window.__game.desk.select([0]))
  const stock = () => page.evaluate(() => window.__game.desk.state.stock)
  const before = await stock()
  await page.keyboard.press('c')
  await page.locator('.council header button').first().click()
  await page.keyboard.press('Escape')
  await expect(page.locator('.council')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.keyboard.press('l')
  const tree = page.locator('.tech-tree')
  await tree.locator('input').fill(courtFor(2).buildings.store)
  await tree.locator('input').press('Enter')
  await expect(tree.locator('[data-node="build-store"]')).toHaveAttribute('aria-pressed', 'true')
  await tree.locator('.tree-link').click()
  await expect(tree).toHaveCount(0)
  expect(await page.evaluate(() => window.__game.desk.plan.value)).toBe('store')
  // Residents can deliver grain and timber while browsing. The store also costs ore.
  const after = await stock()
  expect(after.ore).toBe(before.ore)
  expect(after.timber).toBeGreaterThanOrEqual(before.timber)
  expect(after.grain).toBeGreaterThanOrEqual(before.grain)
})
