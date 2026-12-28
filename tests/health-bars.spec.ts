import { test, expect } from '@playwright/test'
import { healthLayers } from '../src/data/graphics'
import { fighter } from '../src/sim/battle'

test('health bars follow a crowd without intercepting commands or revealing hidden enemies', async ({
  page,
  browserName,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=0&terrain=vikings&rival=egypt&faction=vikings')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const { enter, leave } = healthLayers
  await page.evaluate(
    (group) => {
      const d = window.__game.desk
      d.pan({ x: 16, z: -6 }, true, 28)
      d.state.war.army = group
      d.state.war.guards = []
      d.state.sites.push({ kind: 'house', id: d.state.nextSite++, x: 5, z: -3, progress: 10 })
    },
    Array.from({ length: enter + 20 }, (_, i) =>
      fighter('guard', 5000 + i, { x: 11 + (i % 12) * 0.9, z: -10 + Math.floor(i / 12) }),
    ),
  )
  await expect.poll(() => page.evaluate(() => Math.round(window.__game.stats().zoom))).toBe(28)
  await page.waitForFunction(() => Math.abs(window.__game.project({ x: 16, z: -6 }).x - innerWidth / 2) < 0.1)
  const bars = page.locator('.work-pin.health')
  const check = async (count: number, layered: boolean) => {
    await page.evaluate((count) => {
      const d = window.__game.desk
      d.selectArmy(d.state.war.army.slice(0, count).map((u) => u.id))
      d.markers()
    }, count)
    await expect(bars).toHaveCount(count)
    await expect(page.locator('.work-pin.health.layered')).toHaveCount(layered ? count : 0)
    const hint = layered && browserName !== 'firefox' ? 'transform' : 'auto'
    await expect(bars.first()).toHaveCSS('will-change', hint)
    const result = await bars.evaluateAll((elements) => {
      const pins = window.__game.desk.pins.value.filter((p) => p.health && !p.label)
      return elements.every((el, i) => {
        const pin = pins[i]!
        const r = el.getBoundingClientRect(),
          style = getComputedStyle(el)
        return (
          Math.abs(r.x + r.width / 2 - pin.x) <= 1 &&
          Math.abs(r.y + r.height / 2 - pin.y) <= 1 &&
          style.pointerEvents === 'none' &&
          style.boxShadow !== 'none' &&
          style.willChange === getComputedStyle(elements[0]!).willChange &&
          el.querySelector('i')?.style.width === '100%'
        )
      })
    })
    expect(result).toBe(true)
  }
  await check(enter - 1, false)
  await check(enter, true)
  await check(leave, true)
  await check(leave - 1, false)
  await check(enter + 20, true)
  await expect(page.locator('.work-pin:not(.health)').first()).toHaveCSS('will-change', 'auto')

  // Sample the visibility path in one task before a simulation tick can reveal a rival.
  const sight = await page.evaluate(
    (rival) => {
      const d = window.__game.desk
      const u = d.state.war.army[0]!
      u.hp /= 2
      d.state.war.army[1]!.hp = 1
      d.state.war.army[2]!.hp--
      rival.hp /= 4
      d.state.war.guards = [rival]
      const reads = [true, false].map((hidden) => {
        rival.hidden = hidden
        d.markers()
        return d.pins.value.filter((p) => p.key === 'u' + rival.id).map((p) => p.progress)
      })
      return reads
    },
    fighter('guard', 6000, { x: 27, z: -11 }),
  )
  expect(sight).toEqual([[], [0.25]])
  const enemy = page.locator('.work-pin.health.hostile')
  await expect(enemy).toHaveCount(1)
  await expect(enemy.locator('i')).toHaveCSS('background-color', 'rgb(252, 119, 106)')
  await expect(bars.first().locator('i')).toHaveCSS('background-color', 'rgb(114, 235, 205)')
  await expect(bars.first().locator('i')).toHaveAttribute('style', /50%/)
  await expect(enemy.locator('i')).toHaveAttribute('style', /25%/)
  const lengths = await bars.evaluateAll((elements) =>
    elements.slice(1, 4).map((el) => {
      const fill = el.querySelector('i')!
      return [fill.getBoundingClientRect().width, fill.parentElement!.getBoundingClientRect().width]
    }),
  )
  const width = lengths[0]![1]!
  expect(lengths).toEqual([
    [1, width],
    [width - 1, width],
    [width, width],
  ])
  await page.evaluate(() => {
    const d = window.__game.desk
    d.state.war.guards = []
    d.markers()
  })
  const point = await bars.nth(40).boundingBox()
  expect(point).toBeTruthy()
  await page.mouse.click(point!.x + point!.width / 2, point!.y + point!.height / 2, { button: 'right' })
  await expect
    .poll(() => page.evaluate(() => window.__game.stats().army.some((u) => u.action === 'move')))
    .toBe(true)
  expect(errors).toEqual([])
})
