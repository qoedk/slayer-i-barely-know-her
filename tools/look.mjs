import { chromium } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({
    viewport: { width: Number(process.env.WIDTH ?? 1440), height: Number(process.env.HEIGHT ?? 900) },
  })
  page.on('console', (m) => {
    if (['warning', 'error'].includes(m.type())) console.log(m.text().slice(-1900))
  })
  page.on('pageerror', (e) => console.log(e))
  await page.goto(process.env.GAME_URL ?? 'http://127.0.0.1:5187/')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  await page.waitForTimeout(650)
  async function shot(name) {
    const path = join(
      process.env.OUTPUT ?? tmpdir(),
      'slayer-' + name.replace(/[^0-9A-Za-z_-]/g, '_') + '.png',
    )
    await page.screenshot({ path, timeout: 30000 })
    console.log(path, await page.evaluate(() => window.__game.stats()))
  }
  await shot('view')
  for (const cmd of process.argv.slice(2)) {
    await page.keyboard.press(cmd)
    await page.waitForTimeout(2800)
    await shot(cmd)
  }
} finally {
  await browser.close()
}
