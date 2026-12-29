import { expect, test, type Locator, type Page } from '@playwright/test'
import { houses } from '../src/data/dynasty'
import { seedZeroBerths as berths } from './seedZeroBerths'
import { text } from '../src/i18n/court'
import { captions } from '../src/i18n/realm'
import { transport, warship } from '../src/sim/realm'
import { courtFor } from '../src/i18n/registry'
import { ui } from '../src/i18n/strategy'
import { enrol } from '../src/sim/haus'

async function open(page: Page, faction: number, tutorial = faction === 0) {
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
    { port: berths[0]!, lesson: tutorial ? enrol() : undefined },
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
        '.desk > .act,.catch-policy button,.desk > .focus-label,.desk > .research,.desk > .property,.rally-point,.unit-jobs,.library-list,.minimap,.camera .tool,.supplies,.blueprints,.profile,.top-left,.court-key,.raid-clock,.tools,.exchange,#hud:has(.library-list) .briefings .speech,.war-report,.haus,.command-hint',
      ),
    ].filter((e) => e.offsetWidth)
    const label = (e: Element) => e.getAttribute('aria-label') || e.className
    for (const [i, e] of elements.entries()) {
      const a = e.getBoundingClientRect()
      if (a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight)
        problems.push(label(e) + ' off screen')
      if (
        e.matches('.act,.focus-label,.library-list,.catch-policy button') &&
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
    const rects = [...document.querySelectorAll('.desk > .act,.catch-policy button')].map((e) => {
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
    await page.setViewportSize({ width: 1024, height: 720 })
    await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 1 }, false, false))
    await expect(page.locator('.catch-policy button')).toHaveCount(3)
    await check(page)
    for (const [width, height] of [
      [1280, 720],
      [1366, 800],
      [1440, 900],
      [1920, 1080],
    ] as const) {
      await page.setViewportSize({ width, height })
      await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 1 }, false, false))
      await expect(acts).toHaveCount(4)
      await expect(page.locator('.catch-policy button')).toHaveCount(3)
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
  // Collection has its own button group. Choose each hull by the name
  // exposed to players, then verify the dock received that order.
  const port = page.locator('.desk.site')
  const launch = port.getByRole('button', { name: text.launch, exact: true })
  for (const kind of [transport, warship]) {
    await port.getByRole('button', { name: captions.kinds[kind]!, exact: true }).click()
    const cancel = page.locator('.unit-job button')
    await expect(cancel).toBeVisible()
    expect(await page.evaluate(() => window.__game.desk.state.sites[0]!.fleet!.hull)).toBe(kind)
    await launch.focus()
    await expect(launch).not.toHaveAttribute('aria-disabled', 'true')
    await page.keyboard.press('Enter')
    await expect(cancel).toHaveCount(2)
    await expect(launch).toHaveAttribute('aria-disabled', 'true')
    await page.keyboard.press('Enter')
    expect(await page.evaluate(() => window.__game.desk.state.production[1]!.order)).toEqual(['ship','ship'])
    expect(await check(page)).toEqual(bounds)
    await cancel.last().click()
    await expect(cancel).toHaveCount(1)
    await cancel.click()
    await expect(cancel).toHaveCount(0)
    expect(await check(page)).toEqual(bounds)
  }
  await launch.click()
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

test('one type upgrade keeps focus when the next level becomes available', async ({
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
  await expect(first).toHaveAttribute('data-tech', 'upgrade-house-3')
  await expect(first).toBeFocused()
  expect(await first.boundingBox()).toEqual(position)
  await expect(row.locator('button')).toHaveCount(1)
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

test('group orders use every free harbour and the Reading Room upgrades a whole tier', async ({ page }) => {
  await open(page, 0)
  await page.evaluate((second) => {
    const d = window.__game.desk
    const s = d.state
    s.sites.push({ ...structuredClone(s.sites[0]!), ...second, id: s.nextSite++ })
    for (let i = 0; i < 4; i++)
      s.sites.push({ ...structuredClone(s.sites.find((v) => v.id === 7)!), id: s.nextSite++ })
    d.pan({x:20,z:1.5}, true)
  }, berths[1]!)
  await page.waitForFunction(() => Math.abs(window.__game.desk.project({x:20,z:1.5}).x - innerWidth / 2) < 5)
  const [a,b] = await page.evaluate((ports) => ports.map((p) => window.__game.desk.project(p,1)), berths)
  await page.mouse.click(a!.x,a!.y)
  await page.keyboard.down('Shift')
  await page.mouse.click(b!.x,b!.y)
  await page.keyboard.up('Shift')
  expect(await page.evaluate(() => window.__game.desk.siteGroup.value)).toEqual([1,11])
  await page.mouse.dblclick(a!.x,a!.y)
  expect(await page.evaluate(() => window.__game.desk.siteGroup.value)).toEqual([1,11])
  await expect(page.locator('.property [data-tech]')).toHaveCount(0)
  const ships = page.getByRole('button', {name:'Warship',exact:true})
  await expect(ships).toContainText('×2')
  await expect(ships.locator('em')).toHaveText('130 Timber · 40 Ore')
  const before = await page.evaluate(() => window.__game.desk.state.stock)
  await page.screenshot({path:'output/orders/ports.png'})
  await ships.click()
  await page.waitForFunction(() => window.__game.desk.state.sites.filter((v) => v.fleet?.hull === 1).length === 2)
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.stock)).toMatchObject({
    timber: before.timber - 130, ore: before.ore - 40,
  })
  await page.keyboard.press('u')
  await expect(page.locator('.library-list')).toBeVisible()
  await page.locator('.catalogue-levels').filter({ hasText: ui.house }).locator('button').first().click()
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.court.projects.filter((q) => q.action === 'improve').length)).toBe(1)
  await page.screenshot({path:'output/orders/room.png'})
  await page.evaluate(() => window.__game.desk.state.court.projects[0]!.left = 1)
  await page.waitForFunction(() => window.__game.desk.state.sites.filter((v) => v.kind === 'house' && v.level === 2).length === 5)
})

test('double-click a fleet and shift-double-click a second hull type', async ({ page }) => {
  await open(page, 2)
  await page.evaluate(() => window.__game.desk.pan({ x: 35, z: 10 }, true))
  await page.waitForFunction(() => Math.abs(window.__game.desk.project({ x: 35, z: 10 }, 0).x - innerWidth / 2) < 10)
  const points = await page.evaluate(() => {
    const d = window.__game.desk
    const s = d.state
    d.select([])
    const points = []
    for (let i = 0; i < 4; i++) {
      const ship = { x: i >= 2 ? 80 + i * 3 : 35 + (i - 1.5) * 3, z: 10, id: 100 + i,
        kind: i % 2, hp: 100, army: [], crew: [], path: [] }
      s.realm.ships.push(ship)
      points.push(d.project(ship, -0.45))
    }
    return points
  })
  await page.mouse.dblclick(points[0]!.x, points[0]!.y)
  expect(await page.evaluate(() => window.__game.desk.fleet.value)).toEqual([100, 102])
  await page.keyboard.down('Shift')
  await page.mouse.dblclick(points[1]!.x, points[1]!.y)
  await page.keyboard.up('Shift')
  expect(await page.evaluate(() => window.__game.desk.fleet.value.sort())).toEqual([100, 101, 102, 103])
})

test('post archers, send them into a tower and let them out', async ({ page }) => {
  await open(page, 2)
  await page.evaluate(() => {
    const d = window.__game.desk
    const w = d.state.war
    const tower = d.state.sites.find((v) => v.kind === 'tower')!
    Object.assign(tower, { x: 19, z: -6 })
    d.pan(tower, true)
    for (let i = 0; i < 4; i++) {
      const position = { x: 24, z: -7 + i }
      w.army.push({ ...structuredClone(w.yrsa), kind: 'archer', id: w.next++, position, home: { ...position }, hp: 72 })
    }
    d.select([])
  })
  await page.waitForFunction(() => Math.abs(window.__game.desk.project({ x: 19, z: -6 }).x - innerWidth / 2) < 5)
  const [roof, edge] = await page.evaluate(() => {
    const d = window.__game.desk
    const points = d.state.war.army.map((u) => d.project(u.position, 0.82))
    return [d.project({x:19,z:-6}, 2.5), {
      x: Math.max(...points.map((p) => p.x)),
      y: Math.max(...points.map((p) => p.y)),
    }] as const
  })
  await page.mouse.move(roof.x,roof.y)
  await page.mouse.down()
  await page.mouse.move(edge.x-4,edge.y+5,{steps:4})
  await page.mouse.up()
  expect(await page.evaluate(() => window.__game.desk.soldiers.value.length)).toBe(4)
  await page.screenshot({path:'output/orders/army.png'})
  const unit = await page.evaluate(() => {
    const d = window.__game.desk
    const w = d.state.war
    const far = { x: 90, z: -6 }
    w.army.push({ ...structuredClone(w.army[0]!), id: w.next++, position: far, home: far })
    return d.project(w.army[0]!.position, .82)
  })
  await page.mouse.click(unit.x, unit.y, {clickCount: 3})
  expect(await page.evaluate(() => window.__game.desk.soldiers.value.length)).toBe(5)
  await page.evaluate(() => {
    const d = window.__game.desk
    d.state.war.army.pop()
    d.selectArmy(d.state.war.army.map((u) => u.id))
  })
  await page.locator('.desk.army').getByRole('button', { name: 'Stand your ground' }).click()
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.war.army.filter((u) => u.station).length)).toBe(4)
  await check(page)
  const point = await page.evaluate(() => window.__game.desk.project({ x: 19, z: -6 }, 1))
  await page.mouse.click(point.x, point.y, { button: 'right' })
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.sites.find((v) => v.kind === 'tower')!.garrison?.length)).toBe(4)
  await page.mouse.click(point.x, point.y)
  const leave = page.locator('.desk.site').getByRole('button', { name: 'Leave tower' })
  await expect(leave).toContainText('4/4')
  await check(page)
  await leave.click()
  await expect.poll(() => page.evaluate(() => window.__game.desk.state.war.army.length)).toBe(4)
})

test('fresh tilapia and driftwood have visible grounds and distinct harbour orders', async ({page}) => {
  await open(page, 2)
  await page.waitForFunction(() => window.__game.desk.state.sites[0]!.fleet?.waters?.length === 2)
  await page.evaluate(() => {
    const d = window.__game.desk
    const p = d.state.sites[0]!.fleet!.waters![0]!
    d.pan(p, false, 21.5)
  })
  await page.waitForFunction(() => {
    const d = window.__game.desk
    return Math.abs(d.project(d.state.sites[0]!.fleet!.waters![0]!).x - innerWidth / 2) < 3
  })
  await page.getByRole('button', {name:text.trade, exact:true}).click()
  await expect(page.getByRole('button', {name:text.trade, exact:true})).toHaveAttribute('aria-pressed','true')
  await page.mouse.move(350,150)
  await page.screenshot({path:'output/orders/grounds.png'})
  await page.locator('canvas').first().evaluate((el) => { el.style.filter = 'grayscale(1)' })
  await page.screenshot({path:'output/orders/grey.png'})
  await page.getByRole('button', {name:text.fish, exact:true}).click()
  await expect(page.getByRole('button', {name:text.fish, exact:true})).toHaveAttribute('aria-pressed','true')
})

test('Royal Library shows local buildings and cancels only the named study in its own room', async ({page}) => {
  await open(page, 2)
  await page.evaluate(() => window.__game.desk.click({ type: 'site', id: 2 }, false, false))
  const library = page.locator('.library-list')
  const row = library.locator('[data-tech="upgrade-house-2"]')
  await expect(row.locator('.voxel-icon')).toHaveCSS('background-image', /petal-atlas/)
  await expect(row.locator('.study-level')).toHaveText('Level I → II')
  await row.click()
  await library.locator('[data-tech="study-worker"]').click()
  await library.locator('[data-tech="study-boat"]').click()
  await expect(library.locator('.study-header')).toContainText('3/3')
  await expect(library.locator('option[value="6"]')).toContainText('0/3')
  await check(page)
  await library.locator('select').selectOption('6')
  const stock = () => page.evaluate(() => ({...window.__game.desk.state.stock}))
  const initial = await stock()
  await library.locator('[data-tech="study-guard"]').click()
  const cancel = library.locator('.study-cancel')
  await expect(cancel).toHaveCount(1)
  await expect(cancel).toHaveAttribute('aria-description', /Refund/)
  await cancel.click()
  await expect(cancel).toHaveCount(0)
  expect(await stock()).toEqual(initial)
  await library.locator('select').selectOption('2')
  await expect(cancel).toHaveCount(3)
  await cancel.nth(1).click()
  await expect(cancel).toHaveCount(2)
  expect(await page.evaluate(() => window.__game.desk.state.court.projects.map(j =>
    j.action === 'research' ? j.study : j.action))).toEqual(['improve','boat'])
})

test('Royal Library shows new buildings, affordability and finished levels without reopening', async ({page}) => {
  await open(page, 2)
  await page.keyboard.press('u')
  const list = page.locator('.catalogue-scroll')
  const rooms = page.locator('.library-list select')
  const house = list.locator('[data-tech="upgrade-house-2"]')
  await expect(house).toHaveAttribute('aria-disabled', 'false')
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.stock = { grain: 0, timber: 0, ore: 0 }
    s.sites.push({kind: 'store', id: s.nextSite++, x: 70, z: -12, progress: 999})
  })
  await expect(list.locator('[data-tech="upgrade-store-2"]')).toHaveCount(1, {timeout: 3000})
  await expect(house).toHaveAttribute('aria-disabled', 'true')
  await page.evaluate(() => { window.__game.desk.state.stock = { grain: 950, timber: 950, ore: 950 } })
  await expect(house).toHaveAttribute('aria-disabled', 'false')
  await house.click()
  await expect(house).toContainText(ui.queued)
  await expect(house).toHaveAttribute('aria-disabled', 'true')
  await expect(page.locator('.study-cancel')).toHaveCount(1)
  await page.evaluate(() => { window.__game.desk.state.court.projects[0]!.left = 1 })
  const next = list.locator('[data-tech="upgrade-house-3"]')
  await expect(next.locator('.study-level')).toHaveText('Level II → III')
  await expect(next).toHaveAttribute('aria-disabled', 'false')
  await expect(rooms).toHaveValue('2')
  await expect(page.locator('.study-cancel')).toHaveCount(0)
})

test('Library large text page arrows track the last row after a shorter window', async ({page}, info) => {
  await page.setViewportSize({width: 1440, height: 940})
  await open(page, 2)
  await page.keyboard.press('u')
  if (info.project.name !== 'firefox-large')
    await page.addStyleTag({ content: '.supplies b {font-size:18px!important}' })
  const list = page.locator('.catalogue-scroll')
  const forward = page.getByRole('button', { name: ui.nextPage })
  const back = page.getByRole('button', { name: ui.previousPage })
  await expect(forward).toBeVisible()
  await list.evaluate(el => { el.scrollTop = el.scrollHeight })
  await expect(forward).toHaveAttribute('aria-disabled', 'true')
  await page.setViewportSize({width: 1024, height: 576})
  const below = () => list.evaluate(el => el.scrollHeight - el.scrollTop - el.clientHeight)
  await expect.poll(below).toBeGreaterThan(1)
  await expect(forward).toHaveAttribute('aria-disabled', 'false', {timeout: 3000})
  await forward.click()
  await forward.click()
  await forward.click()
  await expect.poll(below).toBeLessThan(1)
  await expect(forward).toHaveAttribute('aria-disabled', 'true')
  await back.click()
  await expect(forward).toHaveAttribute('aria-disabled', 'false')
  await expect.poll(below).toBeGreaterThan(1)
})

const largerTextCourts = process.env.LIBRARY_COURTS === 'all' ? houses.keys() : [2]
for (const faction of largerTextCourts) test('Library large text keeps prices, jobs and controls readable for ' +
  houses[faction]!.slug, async ({ page }, info) => {
  await open(page, faction, false)
  await page.keyboard.press('u')
  const library = page.locator('.library-list')
  await library.locator('[data-tech="upgrade-house-2"]').click()
  await library.locator('[data-tech="study-worker"]').click()
  await library.locator('[data-tech="study-boat"]').click()
  await expect(library.locator('.study-cancel')).toHaveCount(3)
  await page.evaluate(() => {
    const s = window.__game.desk.state
    for (const job of s.court.projects) job.left = job.total = 12000
    s.stock = { grain: 15000, timber: 15000, ore: 15000 }
    s.realm.gold = 15000
  })
  // The production Firefox profile applies its native minimum to all text.
  // Also exercise a mid-game change and reset in the ordinary browser suite.
  await page.evaluate(() => {
    const warnings: string[] = []
    // A window error without an Error object can escape pageerror listeners.
    window.addEventListener('error', (event) => {
      if (/ResizeObserver/i.test(event.message)) warnings.push(event.message)
    })
    Reflect.set(window, 'layoutWarnings', warnings)
  })
  const sheet = info.project.name === 'firefox-large' ? null : await page.addStyleTag({ content:
    '.supplies :is(b,i,sup), .desk.site :is(button,select,em,small,span) {font-size:18px!important}',
  })
  await expect(page.locator('#hud')).toHaveAttribute('data-large-type', '')
  await expect(page.locator('.supplies strong').first()).toHaveText('9999+')
  for (const width of [1280, 1024]) {
    await page.setViewportSize({ width, height: width * 9 / 16 })
    await page.mouse.move(10, 100)
    const list = library.locator('.catalogue-scroll')
    await list.evaluate(el => { el.scrollTop = 0 })
    const back = library.getByRole('button', { name: ui.previousPage })
    const forward = library.getByRole('button', { name: ui.nextPage })
    await expect(back).toHaveAttribute('aria-disabled', 'true')
    await forward.click()
    await expect(back).toHaveAttribute('aria-disabled', 'false')
    await expect.poll(() => list.evaluate(el => el.scrollTop > 0)).toBe(true)
    await back.click()
    await expect.poll(() => list.evaluate(el => el.scrollTop)).toBe(0)
    const worker = library.locator('[data-tech="study-worker"]')
    await worker.focus()
    await expect(worker).toBeInViewport({ ratio: 0.99 })
    await worker.hover()
    await expect(page.getByRole('tooltip')).toContainText('30 Grain')
    await check(page)
    await library.locator('.study-cancel').nth(1).hover()
    await expect(page.getByRole('tooltip')).toContainText(ui.refund)
    await check(page)
    const problems = await page.evaluate(() => {
      const bad: string[] = []
      const elements = document.querySelectorAll<HTMLElement>(
        '.supplies, .supplies > *, .study-queue, .study-header, .study-slots > div, .study-name, ' +
        '.catalogue-scroll button, .catalogue-scroll small, .catalogue-scroll .study-title',
      )
      for (const el of elements) {
        if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1)
          bad.push([el.className || el.nodeName, el.textContent, el.scrollWidth, el.scrollHeight,
            el.clientWidth, el.clientHeight].join(' '))
      }
      for (const button of document.querySelectorAll('.study-queue button,.study-header select,.supplies button')) {
        const {x, y, width, height} = button.getBoundingClientRect()
        if (document.elementFromPoint(x + width / 2, y + height / 2)?.closest('button,select') !== button)
          bad.push('obscured ' + button.textContent)
      }
      return bad
    })
    expect.soft(problems, String(width)).toEqual([])
    const property = page.locator('.desk > .property')
    await property.getByRole('button', { name: text.remove }).click()
    await check(page)
    await property.getByRole('button', { name: text.keep, exact: true }).click()
    await expect(library.locator('.study-cancel')).toHaveCount(3)
  }
  await library.locator('.study-cancel').nth(1).click()
  await expect(library.locator('.study-cancel')).toHaveCount(2)
  if (sheet) {
    await sheet.evaluate(el => { el.parentNode?.removeChild(el) })
    await expect(page.locator('#hud')).not.toHaveAttribute('data-large-type', '')
    await check(page)
  }
  expect(await page.evaluate(() => Reflect.get(window, 'layoutWarnings'))).toEqual([])
})

test('Build stays on the chosen ground after a pan, across House and Harbour retries, Shift and direct clicks',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('ravenfjord.graphics','low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=vikings')
  await page.waitForSelector('body[data-ready]',{state:'attached',timeout:60000})
  const point={x:33,z:-12}
  await page.evaluate(p=>{
    const d=window.__game.desk
    d.select([4,5])
    d.state.stock={grain:900,timber:900,ore:900}
    d.state.court.era=2
    d.state.chart.fill(255)
    d.pan(p,true)
  },point)
  await page.waitForFunction(p=>Math.abs(window.__game.project(p).x-innerWidth/2)<.15,point)
  const look=()=>page.evaluate(p=>{
    const g=window.__game
    return {...g.project(p),zoom:g.stats().zoom,camera:g.stats().camera}
  },point)
  const before=await look()
  const stable=async()=>{
    for(const delay of [0,500]){
      if(delay)await page.waitForTimeout(delay)
      const now=await look()
      expect(Math.hypot(now.x-before.x,now.y-before.y),JSON.stringify({before,now})).toBeLessThan(1)
      expect(now.zoom).toBeCloseTo(before.zoom,4)
    }
  }
  const button=(name:string)=>page.getByRole('button',{name,exact:true}).first()
  await button(ui.build).click()
  await stable()
  await button(ui.harbour).click()
  await stable()
  await page.mouse.click(before.x,before.y)
  expect(await page.evaluate(()=>window.__game.desk.plan.value)).toBe('harbour')
  expect(await page.evaluate(()=>window.__game.desk.state.sites.length)).toBe(0)
  await stable()
  await page.keyboard.press('Escape')
  await button(ui.house).click()
  await stable()
  expect(await page.evaluate(()=>window.__game.stats().selected)).toEqual([4,5])
  await page.keyboard.down('Shift')
  await page.mouse.click(before.x,before.y)
  await page.waitForFunction(()=>window.__game.desk.state.sites.length===1)
  await stable()
  await page.keyboard.up('Shift')
  const details=await page.evaluate(()=>{
    const d=window.__game.desk
    return {jobs:d.state.workers.slice(4).map(w=>w.job.type),site:d.state.sites[0],stock:d.state.stock}
  })
  expect(details.jobs).toEqual(['build','build'])
  expect(details.site).toMatchObject({...point,kind:'house'})
  await page.mouse.click(before.x,before.y)
  await stable()
  expect(await page.evaluate(()=>window.__game.desk.siteId.value)).toBe(details.site!.id)
  await page.keyboard.press('h')
  if(await page.evaluate(()=>!window.__game.desk.plan.value)){
    await page.evaluate(()=>window.__game.desk.select([4]))
    await page.keyboard.press('h')
  }
  await page.mouse.click(before.x,before.y)
  await stable()
  expect(await page.evaluate(()=>window.__game.desk.state.sites.length)).toBe(1)
  expect(await page.evaluate(()=>window.__game.desk.plan.value)).toBe('house')
  await page.keyboard.press('Escape')
  await stable()
})

for (const width of [1280, 1024]) {
  test('Library keyboard orders, refunds and a completion during Cancel at ' + width, async ({ page, browserName }) => {
    const next = browserName === 'webkit' && process.platform === 'darwin' ? 'Alt+Tab' : 'Tab'
    await page.setViewportSize({ width, height: width * 9 / 16 })
    await open(page, 2)
    await page.keyboard.press('u')
    const library = page.locator('.library-list')
    const rooms = library.locator('select')
    const cancel = library.locator('.study-cancel')
    const jobs = () => page.evaluate(() =>
      window.__game.desk.state.court.projects.map((p) => p.action === 'research' ? p.study : p.action))
    await expect(rooms).toHaveValue('2')
    const tab = async (target: Locator, reverse = false) => {
      for (let i = 0; i < 80; i++) {
        if (await target.evaluate((button) => button === document.activeElement)) break
        await page.keyboard.press(reverse ? 'Shift+' + next : next)
      }
      await expect(target).toBeFocused()
      await expect.poll(() => target.evaluate((button) => {
        const b = button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2))
      })).toBe(true)
    }
    await tab(rooms)
    // The native menu uses OS-level keys on macOS. Its built-in letter
    // search cycles Room 2 and Room 6 without leaving the document.
    await page.keyboard.press('r')
    await expect(rooms).toHaveValue('6')
    const stock = () => page.evaluate(() => ({ ...window.__game.desk.state.stock }))
    const before = await stock()
    const worker = library.locator('[data-tech="study-worker"]')
    const readHint = async (label: string) => {
      // Firefox may deliver the catalogue scroll after focus has already
      // moved to the fixed queue. Inspect the hint after that layout pass.
      await page.evaluate(() => new Promise<void>(resolve =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
      await expect(page.getByRole('tooltip')).toContainText(label)
    }
    await tab(worker)
    await readHint('30 Grain')
    await page.keyboard.press('Space')
    await expect(cancel).toHaveCount(1)
    await expect(worker).toBeFocused()
    await tab(cancel.first(), true)
    await expect(cancel.first()).toHaveAttribute('aria-description', /Refund/)
    await readHint(ui.refund)
    await page.keyboard.press('Enter')
    await expect(cancel).toHaveCount(0)
    expect(await stock()).toEqual(before)
    await tab(rooms, true)
    await page.keyboard.press('r')
    await expect(rooms).toHaveValue('2')
    for (const [i, key] of ['worker', 'boat', 'guard'].entries()) {
      const row = library.locator('[data-tech="study-' + key + '"]')
      await tab(row)
      await page.keyboard.press('Enter')
      await expect(cancel).toHaveCount(i + 1)
      // Let the test, not the browser's rendering speed, decide when work completes.
      await page.evaluate(() => {
        for (const job of window.__game.desk.state.court.projects) job.left = job.total = 12000
      })
    }
    expect(await jobs()).toEqual(['worker', 'boat', 'guard'])
    await tab(cancel.nth(1), true)
    const target = await cancel.nth(1).boundingBox()
    expect(target).not.toBeNull()
    await page.mouse.move(target!.x + target!.width / 2, target!.y + target!.height / 2)
    await page.mouse.down()
    await page.evaluate(() => { window.__game.desk.state.court.projects[0]!.left = 1 })
    await expect(cancel).toHaveCount(2)
    const tick = await page.evaluate(() => window.__game.desk.state.tick)
    await page.mouse.up()
    await page.waitForFunction((t) => window.__game.desk.state.tick > t + 3, tick)
    expect(await jobs()).toEqual(['boat', 'guard'])
    await cancel.nth(1).click()
    await expect(cancel).toHaveCount(1)
    expect(await jobs()).toEqual(['boat'])
  })
}

test('harbour collection assigns boats per dock and shows mixed settings after a reload', async ({
  page,
}, info) => {
  const issues: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  await open(page, 18, false)
  const policy = page.getByRole('group', { name: text.collection })
  const choose = (name: string) => policy.getByRole('button', { name, exact: true })
  const launch = page.getByRole('button', { name: text.launch, exact: true })
  const point = { x: 20, z: 1.5 }
  await page.evaluate(
    ({ port, point }) => {
      const d = window.__game.desk,
        s = d.state
      s.sites[0]!.level = 2
      s.sites.push({
        kind: 'harbour',
        id: s.nextSite++,
        ...port,
        progress: 999,
        level: 2,
        fleet: { trips: [], build: 0, trade: false },
      })
      d.pan(point, true)
    },
    { port: berths[1]!, point },
  )
  const view = async () => {
    await page.waitForFunction((p) => Math.abs(window.__game.desk.project(p).x - innerWidth / 2) < 5, point)
    return page.evaluate((ports) => ports.map((p) => window.__game.desk.project(p, 1)), berths)
  }
  const [a, b] = await view()
  await expect(choose(text.fish)).toHaveAttribute('aria-pressed', 'true')
  await choose(text.balanced).focus()
  await page.keyboard.press('Enter')
  await expect(choose(text.balanced)).toHaveAttribute('aria-pressed', 'true')
  for (let i = 1; i <= 2; i++) {
    await launch.click()
    await page.waitForFunction(() => !!window.__game.desk.state.sites[0]!.fleet!.build)
    await page.evaluate(() => (window.__game.desk.state.sites[0]!.fleet!.build = 1))
    await page.waitForFunction((n) => window.__game.desk.state.realm.ships.length === n, i)
  }
  await expect(page.locator('.desk > .focus-label')).toContainText('Fish 1 · Wood 1')
  await page.mouse.move(350, 150)
  await check(page)
  await page.screenshot({ path: info.outputPath('balanced.jpg') })
  await page.mouse.click(b!.x, b!.y)
  await expect(choose(text.fish)).toHaveAttribute('aria-pressed', 'true')
  await choose(text.trade).click()
  await expect(choose(text.trade)).toHaveAttribute('aria-pressed', 'true')
  await launch.click()
  await page.waitForFunction(() => !!window.__game.desk.state.sites.at(-1)!.fleet!.build)
  await page.evaluate(() => (window.__game.desk.state.sites.at(-1)!.fleet!.build = 1))
  await page.waitForFunction(() => window.__game.desk.state.realm.ships.length === 3)
  await page.mouse.dblclick(a!.x, a!.y)
  await expect(choose(text.trade)).toHaveAttribute('aria-pressed', 'mixed')
  await expect(choose(text.balanced)).toHaveAttribute('aria-pressed', 'mixed')
  await expect(page.locator('.desk > .focus-label')).toContainText('Fish 1 · Wood 2')
  await page.mouse.move(350, 150)
  await page.screenshot({ path: info.outputPath('mixed.jpg') })
  await page.keyboard.press('p')
  const button = (name: string) => page.locator('.match').getByRole('button', { name, exact: true }).first()
  await button('Save game').click()
  await page.getByLabel('Chronicle 1').fill('Two harbours')
  await button('Save').click()
  await expect(button('Saved')).toBeVisible()
  await button('Back').click()
  await button('Load game').click()
  await button('Load').click()
  await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const settings = await page.evaluate((p) => {
    const d = window.__game.desk
    d.pan(p, true)
    return d.state.sites
      .filter((v) => v.fleet)
      .map((v) => (v.fleet!.balanced ? 'balanced' : v.fleet!.trade ? 'wood' : 'fish'))
  }, point)
  expect(settings).toEqual(['balanced', 'wood'])
  const [again] = await view()
  await page.mouse.dblclick(again!.x, again!.y)
  await expect(choose(text.balanced)).toHaveAttribute('aria-pressed', 'mixed')
  await choose(text.trade).click()
  await expect(page.locator('.desk > .focus-label')).toContainText('Fish 0 · Wood 3')
  await expect(choose(text.trade)).toHaveAttribute('aria-pressed', 'true')
  await choose(text.fish).click()
  await expect(page.locator('.desk > .focus-label')).toContainText('Fish 3 · Wood 0')
  await page.mouse.move(350, 150)
  await page.setViewportSize({ width: 1024, height: 720 })
  await check(page)
  await page.screenshot({ path: info.outputPath('two-ports.jpg') })
  expect(issues).toEqual([])
})
