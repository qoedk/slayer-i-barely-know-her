// node tools/command-review.mjs previous/dist dist output/directory
// Read each full set of styles from the actual build, including the national theme.
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const [before, after, folder] = process.argv.slice(2)
if (!folder) throw Error('Supply both builds and an output folder')
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
const pairs = []
try {
  for (const outDir of [before, after]) {
    const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
    try {
      for (const nation of ['vikings', 'fae', 'pelagia', 'axiom']) {
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
        await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
        await page.goto(
          server.resolvedUrls.local[0] + '?seed=9&faction=' + nation + '&rival=japan&terrain=egypt',
        )
        await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
        const part = async (target, key) => {
          const image = await target.screenshot({
            path: join(folder, nation + '-' + key + (before === outDir ? '-before' : '-after') + '.png'),
          })
          pairs.push({
            key,
            nation,
            before: before === outDir,
            src: 'data:image/png;base64,' + image.toString('base64'),
          })
        }
        await page.locator('.realm-toggle').click()
        const table = page.locator('.war-table')
        await table.locator('nav button').nth(2).click()
        const post = table.getByRole('button', { name: 'Stand your ground', exact: true })
        if ((await post.getAttribute('aria-pressed')) !== 'true') await post.click()
        await page.mouse.move(600, 280)
        await table.locator('[aria-pressed=true]').filter({ hasText: 'Stand your ground' }).waitFor()
        await part(post, 'army')
        await page.locator('.realm-toggle').click()
        await page.locator('.realm-toggle').blur()
        await page.keyboard.press('f')
        await page.keyboard.press('Space')
        await part(page.locator('.tailor button[aria-pressed=true]').first(), 'wardrobe')
        await page.keyboard.press('Escape')
        await page.keyboard.press('l')
        await page.mouse.move(20, 30)
        await part(page.locator('.tree-ages .current'), 'age')
        await page.locator('.tree-columns [data-node="study-worker"]').click()
        await page.mouse.move(20, 30)
        await part(page.locator('.tree-columns [aria-pressed=true]'), 'study')
        await page.close()
        console.log(outDir, nation)
      }
    } finally {
      await server.close()
    }
  }
  const sheet = await browser.newPage({ viewport: { width: 1280, height: 1060 } })
  await sheet.setContent(
    '<style>body{background:#10232f;color:#fff4d8;font:17px Georgia;margin:20px}section{display:grid;grid-template-columns:130px 160px 125px 270px 260px;gap:12px;align-items:center;padding:6px 12px;width:973px}section:nth-child(odd){background:#233949}section.grey{filter:grayscale(100%)}h2{font-size:22px;font-weight:normal;margin:9px 12px}img{border-radius:4px}</style><main></main>',
  )
  const main = sheet.locator('main')
  await main.evaluate(async (el, pairs) => {
    for (const grey of [false, true]) {
      const h = document.createElement('h2')
      h.textContent = grey ? 'Without colour' : 'War Table, wardrobe and research at playing size'
      el.append(h)
      for (const n of [...new Set(pairs.map((p) => p.nation))])
        for (const old of [true, false]) {
          const row = document.createElement('section')
          if (grey) row.className = 'grey'
          row.textContent = n + (old ? '  ·  before' : '  ·  after')
          for (const p of pairs.filter((p) => p.nation === n && p.before === old)) {
            const img = new Image()
            img.src = p.src
            row.append(img)
            await img.decode()
          }
          el.append(row)
        }
    }
    el.style.width = '1010px'
  }, pairs)
  await main.screenshot({ path: join(folder, 'review.jpg'), quality: 95 })
} finally {
  await browser.close()
}
