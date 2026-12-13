import { chromium } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(-800))
  })
  await page.goto('http://127.0.0.1:5187/')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  async function shot(name) {
    await page.waitForTimeout(330)
    await page.screenshot({ path: join(tmpdir(), 'slayer-' + name + '.png') })
    const { jobs, selected, sites, stock, x, z, forts } = await page.evaluate(() => window.__game.stats())
    console.log(name, { jobs, selected, sites, stock, x, z, forts })
  }
  const click = (name) => page.getByRole('button', { name, exact: true }).first().click({ timeout: 4000 })
  if (process.argv.includes('farm')) {
    await page.keyboard.press('b')
    await click('Farm')
    await page.waitForTimeout(1550)
    const p = await page.evaluate(() => window.__game.project({ x: 19, z: -5 }))
    await page.mouse.move(p.x, p.y)
    await shot('site')
    await page.mouse.click(p.x, p.y)
    await page.waitForFunction(() => window.__game.stats().sites[0]?.progress > 50)
    await shot('beams')
    await page.waitForFunction(() => window.__game.stats().sites[0]?.progress >= 200)
    await shot('farm')
  } else {
    await page.keyboard.press('m')
    await click('Form party')
    await shot('coast')
    const rect = await page.locator('#chart').boundingBox()
    await page.mouse.click(rect.x + (rect.width * 72) / 228, rect.y + (rect.height * 96) / 128, {
      button: 'right',
    })
    await page.waitForFunction(() => window.__game.stats().x > 30, null, { timeout: 50000 })
    await shot('trail')
    await page.waitForFunction(() => window.__game.stats().x > 49, null, { timeout: 50000 })
    await shot('outpost')
    await page.waitForFunction(() => window.__game.stats().forts[0], null, { timeout: 18000 })
    await shot('claim')
  }
} finally {
  await browser.close()
}
