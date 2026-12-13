import { chromium } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(-800))
  })
  page.on('pageerror', console.error)
  await page.goto(process.env.GAME_URL ?? 'http://127.0.0.1:5187/')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const shot = async (name) => {
    await page.waitForTimeout(1400)
    await page.screenshot({ path: join(tmpdir(), 'slayer-' + name + '.png'), timeout: 60000 })
    const { guards, army, tick, hall, frameCount, triangles } = await page.evaluate(() =>
      window.__game.stats(),
    )
    console.log(name, { guards, tick, hall, frameCount, triangles, army: army.length })
  }
  // Fast forward only the economy, using the same orders and prices as the UI.
  await page.evaluate(async () => {
    const s = window.__game.desk.state
    const { step } = await import('/src/sim/harbour.ts')
    const wait = (seconds) => {
      for (let i = 0; i < 20 * seconds; i++) step(s)
    }
    step(s, [{ type: 'place', ids: [4, 5], kind: 'barracks', target: { x: 19, z: -5 } }])
    wait(12)
    step(s, [
      { type: 'gather', ids: [4, 5], resource: 'grain' },
      { type: 'gather', ids: [3], resource: 'ore' },
    ])
    wait(70)
    step(
      s,
      Array.from({ length: 8 }, (_, i) => ({
        type: 'enlist',
        site: 1,
        kind: i % 3 === 2 ? 'seer' : 'guard',
      })),
    )
    wait(125)
    window.__game.visit()
  })
  await page.waitForTimeout(3000)
  await shot('frostholm')
  await page.evaluate(() => window.__game.desk.camp())
  await shot('barracks')
  await page.keyboard.press('t')
  await page.getByRole('button', { name: 'March on Frostholm' }).click()
  await page.waitForFunction(() => window.__game.desk.state.war.contact, null, { timeout: 60000 })
  await page.evaluate(() => window.__game.lens(-6))
  await shot('battle')
  await page.waitForFunction(() => window.__game.stats().hall === 0, null, { timeout: 60000 })
  await shot('victory')
} finally {
  await browser.close()
}
