import { expect, test } from '@playwright/test'
import { geography } from '../src/data/geography'
import { rules } from '../src/data/expansion'
import { settings } from '../src/data/harbour'
import { meadow } from '../src/data/settlement'
import { raidHint, text } from '../src/i18n/court'
import { en } from '../src/i18n/en'
import { courtFor } from '../src/i18n/registry'
import { slotKey, snapshot } from '../src/match'
import { fighter } from '../src/sim/battle'
import { start, step } from '../src/sim/harbour'
import { landing } from '../src/sim/paths'
import { standard } from '../src/sim/realm'
import { centre } from '../src/sim/terrain'
import { driver } from './graphics-driver'

test('Hall warnings survive routine news and locate the danger without sending the selection', async ({
  page,
}) => {
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&battle=raids&difficulty=medium&faction=vikings&rival=egypt')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  await page.waitForFunction(() => window.__game.desk.state.tick > 10)
  const alert = page.locator('button.raid-clock')
  await expect(alert).toHaveCount(0)
  const target = await page.evaluate(() => {
    const { desk } = window.__game
    const s = desk.state
    desk.select([0])
    // Use a real guard order, leaving the camera over a different part of the map.
    const u = structuredClone(s.war.hilda)
    u.kind = 'guard'
    u.id = s.war.next++
    u.raid = true
    const at = { ...s.workers[0]!.position }
    u.operation = { started: s.tick, size: 1, objective: { kind: 'raid', at } }
    s.war.guards.push(u)
    s.war.events.push('raid')
    desk.pan({ x: 42, z: -35 }, true)
    return at
  })
  await expect(alert).toContainText(text.operations.raid)
  await expect(alert).toContainText(text.showTarget)
  await expect(alert).toHaveAccessibleDescription(raidHint(false))
  await page.evaluate(() => {
    const s = window.__game.desk.state
    s.sites.push({ kind: 'house', id: s.nextSite++, x: 19, z: -7, progress: 9999 })
  })
  await expect(page.locator('.speech')).toBeVisible()
  await expect(alert).toContainText(text.operations.raid)
  await alert.click()
  async function centred(point: { x: number; z: number }) {
    await expect
      .poll(() =>
        page.evaluate((point) => {
          const p = window.__game.project(point, 1)
          return Math.hypot(p.x - innerWidth / 2, p.y - innerHeight / 2)
        }, point),
      )
      .toBeLessThan(35)
  }
  await centred(target)
  const sound = page.getByRole('button', { name: en.sound, exact: true })
  const mute = page.getByRole('button', { name: en.mute, exact: true })
  if (await mute.isVisible()) await mute.click()
  const expiry = settings.tick * rules.hallWarningSeconds
  for (const [width, height] of [
    [1024, 576],
    [1280, 720],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height })
    if (width === 1280) await sound.click()
    await expect(width === 1024 ? sound : mute).toBeVisible()
    await page.evaluate(() => {
      const game = window.__game
      const s = game.desk.state
      s.war.homeHP = 960
      s.war.homeHit = s.tick
      game.desk.pan({ x: 42, z: -35 }, true)
      game.say('Construction complete')
    })
    await expect(alert).toContainText(text.hallAttack)
    await expect(alert).toContainText(text.lastStand + ' · 960/1920')
    await expect(page.locator('.raid-announcement')).toHaveText(text.hallAttack)
    expect(
      await alert.evaluate((a) => {
        const r = a.getBoundingClientRect()
        const other = document.querySelectorAll('#hud .court-key,#hud .tools,#hud .minimap,#hud .desk > .act')
        return (
          r.left >= 0 &&
          r.top >= 0 &&
          r.right <= innerWidth &&
          r.bottom <= innerHeight &&
          a.scrollWidth <= a.clientWidth + 1 &&
          ![...other].some((e) => {
            const b = e.getBoundingClientRect()
            return (
              b.width &&
              b.height &&
              r.left < b.right &&
              r.right > b.left &&
              r.top < b.bottom &&
              r.bottom > b.top
            )
          })
        )
      }),
    ).toBe(true)
    await page.screenshot({ path: test.info().outputPath('hall-' + width + '.jpg'), quality: 87 })
    if (width === 1280) await alert.press('Enter')
    else await alert.click()
    await centred(geography.fjord.hall)
    expect(await page.evaluate(() => window.__game.stats().selected)).toEqual([0])
    // Low health must never suppress all subsequent raids.
    await page.evaluate((old) => {
      const s = window.__game.desk.state
      s.war.homeHit = s.tick - old
      s.war.guards.find((u) => u.operation)!.operation!.objective = {
        kind: 'raid',
        at: { ...s.workers[0]!.position },
      }
    }, expiry)
    await expect(alert).toContainText(text.operations.raid)
    await expect(alert).toContainText(text.lastStand)
    await expect(alert).toContainText(text.showTarget)
    await expect(page.locator('.raid-announcement')).toHaveText(text.operations.raid)
    const map = await page.locator('.minimap').first().boundingBox()
    const box = await alert.boundingBox()
    expect(box!.y + box!.height).toBeLessThan(map!.y)
    if (width === 1024) await page.screenshot({ path: test.info().outputPath('later-raid.jpg'), quality: 87 })
  }
  // A known capital can already be visible. Use a genuinely unseen cell.
  const hidden = await page.evaluate(() => window.__game.desk.state.chart.findIndex((v) => v === 0))
  expect(hidden).toBeGreaterThanOrEqual(0)
  await page.evaluate((at) => {
    const s = window.__game.desk.state
    s.war.guards.find((u) => u.operation)!.operation!.objective = { kind: 'siege', at }
    window.__game.desk.pan({ x: 42, z: -35 }, true)
  }, centre(hidden))
  await expect(alert).toContainText(text.operations.siege)
  await expect(alert).toContainText(text.showHall)
  await alert.click()
  await centred(geography.fjord.hall)
  await page.evaluate((old) => {
    const s = window.__game.desk.state
    s.war.homeHit = s.tick - old
    s.war.homeHP = 1800
    const g = s.war.guards.find((u) => u.operation)!
    g.operation!.objective = { kind: 'invasion', at: { x: 45, z: -60 }, court: 'main' }
  }, expiry)
  await expect(alert).toHaveCount(0)
  await expect(page.locator('.raid-announcement')).toHaveText('')
  expect(errors).toEqual([])
})

test('a saved Hard breach locates the Amazon Hall and only the defence order moves its reserve', async ({
  page,
}) => {
  test.setTimeout(150000)
  const errors = await driver(page, 'webgl2')
  const s = start({
    ...standard,
    faction: 14,
    rival: 19,
    terrain: 4,
    seed: 2027,
    starts: 2,
    waterfront: 1,
    battle: 'raids',
    temper: 3,
  })
  const w = s.war
  const half = rules.homeHP * rules.lastStand
  s.tick = 11
  s.hallLevel = 2
  s.court.era = 2
  s.position = { x: meadow.drop.x - 16, z: meadow.drop.z }
  w.homeHP = half + rules.hallDamagePerSecond[1]!
  // Let combat set the warning and spend this second's shared budget.
  // Remove the attackers before saving so that no later hit can refresh it.
  w.guards = Array.from({ length: 6 }, () => {
    const enemy = fighter('archer', w.next++, meadow.drop)
    enemy.raid = true
    return enemy
  })
  step(s)
  expect(w.homeHP).toBe(half)
  expect(w.homeHit).toBe(s.tick - 1)
  w.guards = []
  const origin = landing({ x: meadow.gate.x - 1, z: meadow.gate.z }, s.sites).target
  const reserve = fighter('guard', w.next++, origin)
  w.army.push(reserve)
  const hall = { ...meadow.hall }
  const door = { ...meadow.drop }
  await page.addInitScript(
    ({ key, raw }) => {
      localStorage.setItem('ravenfjord.sound', 'off')
      localStorage.setItem(key, raw)
      sessionStorage.setItem('ravenfjord.saga.2.launch.defence', JSON.stringify({ slot: 1 }))
    },
    { key: slotKey(1), raw: snapshot(s, 'Guard the door') },
  )
  await page.goto('./?game=defence')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
  const warning = page.locator('button.raid-clock')
  await expect(warning).toContainText(text.hallAttack)
  await expect(warning).toContainText(text.lastStand + ' · ' + half + '/' + rules.homeHP)
  const initial = await page.evaluate((id) => {
    const d = window.__game.desk
    d.selectArmy([id], true)
    return [d.state.war.difficulty, d.state.war.homeHit, d.state.hallLevel, d.tracking.value]
  }, reserve.id)
  expect(initial).toEqual([3, w.homeHit, 2, true])
  await warning.press('Enter')
  await expect
    .poll(() =>
      page.evaluate((hall) => {
        const p = window.__game.project(hall, 1)
        return Math.hypot(p.x - innerWidth / 2, p.y - innerHeight / 2)
      }, hall),
    )
    .toBeLessThan(35)
  await expect(page.locator('.raid-announcement')).toHaveText(text.lastStand, { timeout: 35000 })
  await expect(warning).toContainText(text.showHall)
  const orderName = courtFor(s.realm.setup.faction).copy.textDefend
  const hint = await warning.getAttribute('title')
  expect(hint).toContain(orderName)
  await expect(warning).toHaveAccessibleDescription(hint!)
  expect(
    await page.evaluate(() => {
      const d = window.__game.desk
      const unit = d.state.war.army[0]!
      return [d.soldiers.value, d.tracking.value, unit.action, unit.position, d.state.war.homeHP]
    }),
  ).toEqual([[reserve.id], false, 'hold', origin, half])
  const defend = page.locator('.desk.army').getByRole('button', {
    name: orderName,
    exact: true,
  })
  await expect(defend).toBeVisible()
  await defend.click()
  await expect
    .poll(
      () =>
        page.evaluate((door) => {
          const u = window.__game.desk.state.war.army[0]!
          return (
            u.action === 'hold' && !!u.station && Math.hypot(u.position.x - door.x, u.position.z - door.z) < 2
          )
        }, door),
      { timeout: 30000 },
    )
    .toBe(true)
  expect(errors).toEqual([])
})
