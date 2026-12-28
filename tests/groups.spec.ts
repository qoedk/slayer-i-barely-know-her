import { test, expect, type Page } from '@playwright/test'
import { houses, allows } from '../src/data/dynasty'
import { settings } from '../src/data/harbour'
import { economy, plans, type Plan } from '../src/data/settlement'
import { troops } from '../src/data/battle'
import { campaignRules } from '../src/data/saga'

async function open(page: Page, slug = 'vikings') {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=' + slug)
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.evaluate(() => {
    const d = window.__game.desk
    d.state.court.era = 3
    d.state.stock = { grain: 3000, timber: 3000, ore: 3000 }
    d.state.realm.stone = 400
    Object.assign(d.state.workers[4]!, {
      position: { x: 26, z: -2 },
      job: { type: 'idle' },
      path: [],
      pending: [],
    })
    d.pan({ x: 25, z: -8 }, true)
  })
  await page.waitForFunction(() => Math.abs(window.__game.project({ x: 25, z: -8 }).x - innerWidth / 2) < 1)
  await page.waitForTimeout(300)
}
// The workforce interpolates each model towards its assigned position. The
// previous and new spots can both pass a broad check on the X coordinate.
async function waitForVillager(page: Page) {
  await page.waitForFunction(() => {
    const g = window.__game
    const drawn = g.worker(4)
    const target = g.project(g.desk.state.workers[4]!.position, 0.68)
    return drawn && Math.hypot(drawn.x - target.x, drawn.y - target.y) < 2
  })
}

const selectSite = async (page: Page, id: number) => {
  const p = await page.evaluate(
    (id) =>
      window.__game.project(
        window.__game.desk.state.sites.find((v) => v.id === id)!,
        1,
      ),
    id,
  )
  await page.mouse.dblclick(p.x, p.y)
}

test('group orders train in two camps, skip a full camp and apply a tower specialty once per eligible tower', async ({
  page,
}) => {
  await open(page)
  await page.evaluate(() => {
    const s = window.__game.desk.state
    for (const [i, kind] of (
      ['barracks', 'barracks', 'tower', 'tower', 'tower', 'tower'] as const
    ).entries()) {
      s.sites.push({ kind, id: i + 1, progress: i === 5 ? 1 : 999, x: 20 + 5 * (i % 3), z: i < 3 ? -12 : -5 })
    }
    s.sites[3]!.volley = 'heavy'
    s.sites[3]!.lookout = 2
    s.nextSite = 7
  })
  await page.waitForFunction(() => window.__game.desk.state.war.camp.length === 2)
  await selectSite(page, 1)
  await expect(page.locator('.property')).toContainText('× 2')
  await page.locator('[data-tech="train-guard"]').click()
  await page.waitForFunction(() => window.__game.desk.state.war.camp.every((c) => c.queue.length === 1))
  await page.evaluate(() => (window.__game.desk.state.war.camp[0]!.queue = Array(8).fill('guard')))
  await page.locator('[data-tech="train-guard"]').click()
  await page.waitForFunction(() => window.__game.desk.state.war.camp[1]!.queue.length === 2)
  expect(await page.evaluate(() => window.__game.desk.state.war.camp[0]!.queue.length)).toBe(8)
  await selectSite(page, 4)
  expect(await page.evaluate(() => window.__game.desk.siteGroup.value)).toEqual([4, 3, 5])
  await page.getByRole('button', { name: /Rapid volleys/ }).click()
  await page.waitForFunction(() => window.__game.desk.state.sites[4]!.volley === 'rapid')
  await expect(page.getByRole('button', {name: /Rapid volleys/})).toBeDisabled()
  await expect(page.getByRole('button', {name: /Heavy bolts/})).toBeDisabled()
  await page.getByRole('button', { name: /Lookout/ }).click()
  await page.waitForFunction(() => window.__game.desk.state.sites[4]!.lookout === 1)
  expect(
    await page.evaluate(() =>
      window.__game.desk.state.sites.slice(2).map((v) => [v.volley ?? '', v.lookout ?? 0]),
    ),
  ).toEqual([
    ['rapid', 1],
    ['heavy', 2],
    ['rapid', 1],
    ['', 0],
  ])
  expect(await page.evaluate(() => window.__game.desk.state.realm.stone)).toBe(
    400 - 2 * (campaignRules.volleys.cost + campaignRules.lookout.cost),
  )
})

test('wall double-click groups by type and owner, including a turret behind the War Table', async ({
  page,
}) => {
  await open(page)
  const sections = await page.evaluate(() => {
    const s = window.__game.desk.state
    s.realm.works.push(
      ...[15, 20, 25, 30, 35, 140].map((x, i) => ({
        x,
        z: -7,
        kind: 'wall' as const,
        hp: 200,
        rival: i === 4,
        arrows: i >= 2,
      })),
    )
    return s.realm.works.map((v) => window.__game.project(v, 1.6))
  })
  const at = async (i: number) => page.mouse.dblclick(sections[i]!.x, sections[i]!.y)
  await at(0)
  const panel = page.locator('.war-table')
  await expect(panel).toContainText('×2')
  await panel.getByRole('button', { name: /Arrow turret/ }).click()
  await page.waitForFunction(() => window.__game.desk.state.realm.works[1]?.arrows)
  await page.keyboard.press('Escape')
  await at(0)
  await expect(panel).toContainText('×4')
  await panel.getByRole('button', { name: /Heavy bolts/ }).click()
  await page.waitForFunction(() => window.__game.desk.state.realm.works[3]?.volley === 'heavy')
  await panel.getByRole('button', { name: /Lookout/ }).click()
  await page.waitForFunction(() => window.__game.desk.state.realm.works[3]?.lookout === 1)
  expect(await page.evaluate(() => window.__game.desk.state.realm.works.map((v) => v.lookout ?? 0))).toEqual([
    1, 1, 1, 1, 0, 0,
  ])
  expect(await page.evaluate(() => window.__game.desk.state.realm.stone)).toBe(
    400 - 2 * campaignRules.arrowCost - 4 * (campaignRules.volleys.cost + campaignRules.lookout.cost),
  )
})

test('a real drag from a building through a worker and a soldier retains both, including recall', async ({
  page,
}) => {
  await open(page)
  await page.evaluate(() => {
    const s = window.__game.desk.state
    const worker = s.workers[4]!
    Object.assign(worker, { position: { x: 24, z: -7 }, job: { type: 'idle' }, path: [], pending: [] })
    s.sites.push({ kind: 'tower', id: 10, x: 20, z: -7, progress: 999 })
    const u = structuredClone(s.war.yrsa)
    Object.assign(u, { position: { x: 26, z: -7 }, home: { x: 26, z: -7 }, id: 2468, kind: 'guard', hp: 100 })
    s.war.army.push(u)
  })
  await waitForVillager(page)
  const { start, end } = await page.evaluate(() => ({
    start: window.__game.project({ x: 20, z: -7 }, 1.6),
    end: window.__game.project({ x: 26, z: -7 }, 0.82),
  }))
  const drag = async () => {
    await page.mouse.move(start.x, start.y - 10)
    await page.mouse.down()
    await page.mouse.move(end.x + 5, end.y + 10, { steps: 4 })
    await page.mouse.up()
  }
  for (let i = 0; i < 2; i++) {
    await drag()
    expect(await page.evaluate(() => window.__game.stats().selected)).toContain(4)
    expect(await page.evaluate(() => window.__game.stats().soldiers)).toEqual([2468])
    await expect(page.locator('.desk.army')).toBeVisible()
    await page.keyboard.press('Control+4')
    await page.keyboard.press('Escape')
    await page.keyboard.press('4')
    expect(await page.evaluate(() => window.__game.stats().selected)).toContain(4)
    expect(await page.evaluate(() => window.__game.stats().soldiers)).toEqual([2468])
  }
})

test('Shift-drag from a roof adds units when either finger lifts first', async ({ page }) => {
  await open(page)
  const { roof, guard, previous } = await page.evaluate(() => {
    const g = window.__game
    const s = g.desk.state
    Object.assign(s.workers[4]!, { position: { x: 24, z: -7 } })
    s.sites.push({ kind: 'tower', id: 10, x: 20, z: -7, progress: 999 })
    for (const [id, x] of [[2468, 26], [2469, 34]] as const) {
      const u = structuredClone(s.war.yrsa)
      Object.assign(u, { position: { x, z: -7 }, home: { x, z: -7 }, id, kind: 'guard', hp: 100 })
      s.war.army.push(u)
    }
    return {
      roof: g.project({ x: 20, z: -7 }, 1.6),
      guard: g.project({ x: 26, z: -7 }, 0.82),
      previous: g.project({ x: 34, z: -7 }, 0.82),
    }
  })
  await waitForVillager(page)
  const troops = () => page.evaluate(() => [...window.__game.stats().soldiers].sort((a, b) => a - b))
  for (const shift of ['held', 'late', 'none', 'early'] as const) {
    await page.mouse.click(previous.x, previous.y)
    expect(await troops()).toEqual([2469])
    await page.mouse.move(roof.x, roof.y - 10)
    if (shift === 'early' || shift === 'held') await page.keyboard.down('Shift')
    await page.mouse.down()
    await page.mouse.move(guard.x + 5, guard.y + 10, { steps: 4 })
    if (shift === 'early') await page.keyboard.up('Shift')
    if (shift === 'late') await page.keyboard.down('Shift')
    await page.mouse.up()
    if (shift === 'held' || shift === 'late') await page.keyboard.up('Shift')
    expect(await page.evaluate(() => window.__game.stats().selected)).toContain(4)
    expect(await troops(), shift).toEqual(shift === 'none' ? [2468] : [2468, 2469])
  }
})

test('a box from a tower can graze a villager without taking the next worker', async ({ page }) => {
  await open(page)
  const roof = await page.evaluate(() => {
    const g = window.__game
    const s = g.desk.state
    Object.assign(s.workers[4]!, { position: { x: 24, z: -7 } })
    s.sites.push({ kind: 'tower', id: 10, x: 20, z: -7, progress: 999 })
    return g.project({ x: 20, z: -7 }, 1.6)
  })
  await waitForVillager(page)
  const worker = await page.evaluate(() => window.__game.worker(4)!)
  for (const [gap, expected] of [[7, [4]], [20, []]] as const) {
    await page.mouse.move(roof.x, roof.y)
    await page.mouse.down()
    await page.mouse.move(worker.x - gap, worker.y + 12, { steps: 4 })
    await page.mouse.up()
    expect(await page.evaluate(() => window.__game.stats().selected)).toEqual(expected)
  }
  // Next to another worker, a box around the centre takes priority.
  await page.evaluate(() => {
    const s = window.__game.desk.state
    Object.assign(s.workers[5]!, { position: { x: 24, z: -5.9 }, job: { type: 'idle' }, path: [] })
  })
  await page.waitForFunction(() => {
    const g = window.__game
    const other = g.worker(5)!
    const target = g.project(g.desk.state.workers[5]!.position, 0.68)
    return Math.hypot(other.x - target.x, other.y - target.y) < 2
  })
  const other = await page.evaluate(() => window.__game.worker(5)!)
  await page.mouse.move(worker.x - 6, worker.y - 5)
  await page.mouse.down()
  await page.mouse.move(worker.x + 6, other.y + 3, { steps: 4 })
  await page.mouse.up()
  expect(await page.evaluate(() => window.__game.stats().selected)).toEqual([4])
  await page.mouse.move(other.x - 6, other.y + 6)
  await page.mouse.down()
  await page.mouse.move(worker.x + 6, worker.y - 5, { steps: 4 })
  await page.mouse.up()
  expect(await page.evaluate(() => window.__game.stats().selected)).toEqual([4, 5])
})

test('disband counts a mixed group, cancels safely and never removes occupied transports', async ({
  page,
}, info) => {
  const issues: string[] = []
  page.on('pageerror', (e) => issues.push(e.message))
  await open(page, 'axiom')
  await page.setViewportSize({ width: 1024, height: 576 })
  const losses = await page.evaluate(() => {
    const d = window.__game.desk,
      s = d.state
    const unit = (id: number, x: number, kind: 'guard' | 'airlift') =>
      Object.assign(structuredClone(s.war.yrsa), {
        id,
        kind,
        hp: 100,
        position: { x, z: -7 },
        home: { x, z: -7 },
      })
    const plane = unit(2510, 27, 'airlift')
    plane.passengers = [unit(2511, 25, 'guard')]
    s.war.army.push(unit(2509, 23, 'guard'), plane)
    for (const id of [7600, 7601]) {
      s.realm.ships.push({
        kind: 0,
        id,
        x: id === 7600 ? 10 : 14,
        z: 7,
        hp: 100,
        crew: [],
        army: id === 7600 ? [unit(2512, 10, 'guard')] : [],
        path: [],
      })
    }
    d.selectUnits([4], [2509, 2510], [7600, 7601])
    s.sites.push({ kind: 'house', id: s.nextSite++, x: 30, z: -13, progress: 9999 })
    return s.war.losses
  })
  const trigger = page.locator('.desk > .disband')
  const box = page.getByRole('dialog', { name: 'Disband 3 units?' })
  await expect(trigger).toContainText('Disband 3')
  await expect(trigger).toContainText('Protected 2')
  await page.evaluate(() => document.fonts.ready.then(() => true))
  await page.screenshot({ path: info.outputPath('group.png') })
  const overflow = await page
    .locator('.desk > .act,.desk > .focus-label,.desk > .disband')
    .evaluateAll((buttons) =>
      buttons
        .filter((button) => {
          const r = button.getBoundingClientRect()
          return (
            r.left < 0 ||
            r.right > innerWidth ||
            r.top < 0 ||
            r.bottom > innerHeight ||
            button.scrollHeight > button.clientHeight + 1 ||
            button.scrollWidth > button.clientWidth + 1
          )
        })
        .map((button) => [
          button.textContent,
          button.scrollWidth - button.clientWidth,
          button.scrollHeight - button.clientHeight,
        ]),
    )
  expect.soft(overflow).toEqual([])
  await page.keyboard.press('Control+7')
  await trigger.click()
  await expect(box).toBeVisible()
  await expect(box.locator('li b')).toHaveText(['1', '1', '1'])
  await expect(box.getByRole('button', { name: 'Keep my units' })).toBeFocused()
  const frozen = await page.evaluate(() => window.__game.desk.state.tick)
  await page.keyboard.press('p')
  await page.waitForTimeout(200)
  expect(await page.evaluate(() => window.__game.desk.state.tick)).toBe(frozen)
  await page.screenshot({ path: info.outputPath('protected.png') })
  await page.keyboard.press('Escape')
  await expect(box).toHaveCount(0)
  await expect(trigger).toBeFocused()
  await page.waitForFunction((tick) => window.__game.desk.state.tick > tick, frozen)
  await trigger.click()
  await box.getByRole('button', { name: 'Keep my units' }).click()
  await expect(trigger).toContainText('Disband 3')
  await trigger.click()
  await box.getByRole('button', { name: 'Disband 3', exact: true }).click()
  await page.waitForFunction(() => window.__game.desk.state.workers[4]!.aboard === -1)
  await expect(trigger).toHaveAttribute('aria-disabled', 'true')
  await expect(trigger).toContainText('Protected 2')
  const retained = await page.evaluate(() => {
    const d = window.__game.desk,
      s = d.state
    return [
      s.war.losses,
      d.ids.value,
      d.soldiers.value,
      d.fleet.value,
      s.realm.ships.map((v) => [v.id, v.army.map((u) => u.id)]),
      s.war.army.map((u) => [u.id, u.passengers?.map((v) => v.id)]),
    ]
  })
  expect(retained).toEqual([losses, [], [2510], [7600], [[7600, [2512]]], [[2510, [2511]]]])
  // Recruit through the actual Great Hall. The new hire must not inherit
  // a saved control group just because it has the same worker slot.
  await page.evaluate(() => {
    const d = window.__game.desk
    d.select([])
    d.train(0)
  })
  await page.waitForFunction(() => window.__game.desk.state.queue === 1)
  await page.evaluate((duration) => {
    window.__game.desk.state.production[0]!.training = duration - 1
  }, economy.training * settings.tick)
  await page.waitForFunction(() => window.__game.desk.state.workers[4]!.aboard !== -1)
  await page.keyboard.press('7')
  expect(await page.evaluate(() => window.__game.desk.ids.value)).toEqual([])
  await expect(trigger).toContainText('Protected 2')
  await page.evaluate(() => {
    const d = window.__game.desk
    d.state.realm.ships.push({ kind: 0, id: 7602, x: 16, z: 7, hp: 100, crew: [], army: [], path: [] })
    d.selectFleet([7602])
  })
  await trigger.click()
  await page
    .getByRole('dialog', { name: 'Disband 1 unit?' })
    .getByRole('button', { name: 'Disband 1' })
    .click()
  await page.waitForFunction(() => window.__game.desk.state.realm.ships.length === 1)
  await expect(trigger).toHaveCount(0)
  expect(issues).toEqual([])
})

test('mixed selection lists each group separately on army, worker and boat controls', async ({ page }) => {
  await open(page)
  await page.evaluate(() => {
    const d = window.__game.desk
    const u = structuredClone(d.state.war.yrsa)
    Object.assign(u, { position: { x: 26, z: -7 }, home: { x: 26, z: -7 }, id: 2468, kind: 'guard', hp: 100 })
    d.state.war.army.push(u)
    d.state.realm.ships.push({ kind: 1, id: 7600, x: 10, z: 7, hp: 100, crew: [], army: [], path: [] })
    d.selectUnits([4], [2468], [7600])
  })
  await page.evaluate(() => document.fonts.ready.then(() => true))
  const check = async (panel: string, others: string[]) => {
    const label = page.locator('.desk.' + panel + ' > .focus-label')
    await expect(label.locator('small')).toHaveText(others)
    const ordered = await label.evaluate((el) => {
      const area = el.parentElement!.getBoundingClientRect()
      let last = area.top
      return [...el.querySelectorAll('strong, small, em')].every((child) => {
        const rect = child.getBoundingClientRect()
        const separate = rect.top >= last - 1
        last = rect.bottom
        return separate && last <= area.bottom + 1 && rect.left >= area.left && rect.right <= area.right
      })
    })
    expect(ordered, panel + ' title, counts and status each have their own line').toBe(true)
  }
  for (const [width, height] of [[1280, 720], [1024, 576]] as const) {
    await page.setViewportSize({ width, height })
    await check('army', ['Villagers ×1', 'Boats ×1'])
    await page.evaluate(() => window.__game.desk.select([4], true))
    await check('crew', ['Army ×1', 'Boats ×1'])
    await page.evaluate(() => window.__game.desk.selectFleet([7600], true))
    await check('fleet', ['Army ×1', 'Villagers ×1'])
    await page.evaluate(() => window.__game.desk.selectArmy([2468], false, true))
  }
  await page.evaluate(() => window.__game.desk.selectArmy([2468]))
  await expect(page.locator('.desk.army > .focus-label small')).toHaveCount(0)
})

for (const [index, court] of houses.entries())
  test(court.slug + ' selects national units and all building types behind roofs', async ({ page }) => {
    await open(page, court.slug)
    const kinds = [
      ...new Set(['scout' as const, ...troops.filter((k) => allows(court, k)), court.mount, court.champion]),
    ]
    const failures = await page.evaluate(
      ({ kinds, buildings, index, mount, champion }) => {
        const d = window.__game.desk
        const s = d.state
        const w = s.war
        const errors: string[] = []
        const canvas = document.querySelector('canvas#harbour')!
        const dbl = (p: { x: number; y: number }) =>
          canvas.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, clientX: p.x, clientY: p.y }))
        const same = (what: string, ids: number[], wanted: number[]) => {
          if (ids.length !== wanted.length || wanted.some((n) => !ids.includes(n)))
            errors.push(what + ' ' + ids.join(','))
        }
        if (s.realm.setup.faction !== index) errors.push('court')
        const pts = [
          { x: 22, z: -9 },
          { x: 28, z: -9 },
          { x: 28, z: -4 },
          { x: 155, z: -70 },
        ]
        const saved = s.sites
        s.sites = pts.map((p, i) => ({ ...p, kind: 'tower', id: 30 + i, progress: 999 }))
        const old = w.army
        for (const { kind, role, myth } of [
          ...kinds.map((kind) => ({ kind, role: 0, myth: false })),
          { kind: mount, role: 2, myth: false },
          { kind: champion, role: 0, myth: true },
        ]) {
          w.army = pts.map((p, i) => ({
            ...structuredClone(w.yrsa),
            kind,
            position: p,
            role: i === 2 ? 3 : role,
            myth,
            id: 100 + i,
            hp: 90,
          }))
          const p = window.__game.project(
            pts[0]!,
            ['airbow', 'bomber', 'airlift'].includes(kind) ? 3.3 : 0.82,
          )
          d.select([])
          dbl(p)
          same(kind + ' double', d.soldiers.value, [100, 101])
          d.drawBox({ x: p.x - 16, y: p.y - 5 }, { x: p.x - 4, y: p.y + 4 })
          d.releaseBox(false)
          same(kind + ' edge', d.soldiers.value, [100])
          d.selectType({ type: 'soldier', id: 100 }, false, true)
          same(kind + ' all', d.soldiers.value, [100, 101, 103])
        }
        w.army = old
        for (const kind of buildings) {
          s.sites = pts.map((p, i) => ({ ...p, kind, id: 20 + i, progress: i === 2 ? 0 : 999 }))
          dbl(d.project(pts[0]!, 1))
          same(
            kind,
            d.siteGroup.value,
            kind === 'harbour'
              ? [20, 21, 23]
              : kind === 'hall'
                ? d.siteGroup.value.filter((i) => i === 0 || i === 20 || i === 21)
                : [20, 21],
          )
          if (kind === 'hall' && !d.siteGroup.value.includes(21)) errors.push('annex')
        }
        s.sites = saved
        const ships = s.realm.ships
        for (const kind of [0, 1, 2]) {
          s.realm.ships = pts.map((p, i) => ({
            ...p,
            kind: i === 2 ? (kind + 1) % 3 : kind,
            id: i + 1,
            hp: 100,
            crew: [],
            army: [],
            path: [],
          }))
          dbl(d.project(pts[0]!, -0.45))
          same('hull' + kind, d.fleet.value, [1, 2, 4])
        }
        s.realm.ships = ships
        const p = window.__game.worker(4)!
        d.select([])
        dbl(p)
        if (!d.ids.value.includes(4)) errors.push('worker')
        d.select([])
        const press = (key: string, repeat = false) =>
          window.dispatchEvent(new KeyboardEvent('keydown', { key, repeat }))
        const stock = JSON.stringify(s.stock)
        press('h')
        if (d.plan.value !== 'house' || !d.ids.value.includes(4)) errors.push('idle fallback')
        press('q')
        if (!d.queenSelected.value || d.plan.value) errors.push('queen')
        d.select([4])
        press('b')
        press('h')
        press('h', true)
        same('builders', d.ids.value, [4])
        if (d.plan.value !== 'house' || JSON.stringify(s.stock) !== stock || s.sites.length !== saved.length)
          errors.push('preview')
        press('Escape')
        press('h')
        if (d.plan.value !== 'house') errors.push('rearm')
        return errors
      },
      { kinds, buildings: Object.keys(plans) as Plan[], index, mount: court.mount, champion: court.champion },
    )
    expect(failures).toEqual([])
  })
