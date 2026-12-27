import { expect, test } from '@playwright/test'
import { courts } from '../src/i18n/registry'
import { neighbourLabel, harbourReply } from '../src/i18n/animals'
import { houses } from '../src/data/dynasty'

test('harbour labels stay visible in ordinary and clean mode and both pet lines are reachable', async ({
  page,
}, info) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    localStorage.setItem(
      'ravenfjord.saga.2.clean',
      new URL(location.href).searchParams.has('cleanTest') ? 'yes' : 'no',
    )
    localStorage.setItem('ravenfjord.graphics', 'low')
  })
  for (const [index, clean] of [
    [0, false],
    [17, false],
    [18, true],
    [19, true],
  ] as const) {
    const c = courts[index]!
    await page.goto(
      './?seed=0&terrain=coast&faction=' + houses[index]!.slug + '&rival=egypt' + (clean ? '&cleanTest' : ''),
    )
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
    const target = await page.evaluate(() => window.__game.locate('goose')!)
    await page.mouse.move(target.x, target.y)
    const tooltip = page.locator('.hover')
    await expect(tooltip).toHaveText(neighbourLabel(c.id, 'goose', c.town.goose[0], clean))
    const rect = await tooltip.boundingBox()
    expect(rect!.x).toBeGreaterThanOrEqual(0)
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(page.viewportSize()!.width)
    for (const i of [0, 1]) {
      await page.mouse.click(target.x, target.y)
      await expect(page.locator('.speech')).toHaveText(harbourReply(c.id, 'goose', c.town.goose, clean, i))
      await page.waitForTimeout(330)
    }
    await page.screenshot({ path: info.outputPath(c.id + '-pet.png') })
  }
  expect(errors).toEqual([])
})
