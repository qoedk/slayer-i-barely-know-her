// Run from the repository root with node tools/storyScreen.mjs.
// Review an unlabelled reel, then check against the ID index in the log.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
const posters = process.argv[2] === '--posters'
const folder = posters ? 'public/stories' : (process.argv[2] ?? 'playwright-report/campaigns/review')
await mkdir(folder, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.setDefaultTimeout(180000)
  page.on('pageerror', console.error)
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  await page.exposeFunction('saveSheet', async (name, url) => {
    await writeFile(
      folder + '/' + name + (posters ? '.webp' : '.jpg'),
      Buffer.from(url.split(',')[1], 'base64'),
    )
    console.log(name)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') console.log(m.text().slice(0, 200))
  })
  await page.evaluate(
    async ({ posters, filter, times, hero, friend, owner, orders, width, height, angle, grey, cutaway }) => {
      const { project } = await import('/src/render/storyCinema.ts')
      const { direction } = await import('/src/render/storyDirection.ts')
      const { createRenderer } = await import('/src/render/backend.ts')
      const { crownShots } = await import('/src/render/storyCrown.ts')
      const canvas = document.createElement('canvas'),
        renderer = await createRenderer(canvas)
      if (posters) {
        for (const story of ['byoc', 'takeover']) {
          const screen = project(renderer, {
            story,
            orders: '',
            seed: 188,
            hero: 0,
            friend: 1,
            rival: 2,
            owner: 'Both',
          })
          screen.size(1120, 480)
          screen.cut(story === 'byoc' ? 'supperPoster' : 'gardenPoster')
          screen.draw(2.911)
          await window.saveSheet(story, canvas.toDataURL('image/webp', 0.94))
          screen.close()
        }
        renderer.dispose()
        return
      }
      const sheet = document.createElement('canvas')
      const ctx = sheet.getContext('2d')
      if (angle || cutaway) {
        // Matched QA view. Rotate the real camera about each shot's own
        // point of interest without adding inspection controls to the game.
        const { Company } = await import('/src/render/storyStage.ts')
        const look = Company.prototype.look
        Company.prototype.look = function (w, x, y, z, pitch, azimuth = 0) {
          look.call(this, w, x, y, z, pitch, azimuth + angle)
          if (cutaway) for (const [k, v] of this.stock) if (k.startsWith('background.')) v.visible = false
        }
      }
      const cols = times.length > 1 ? times.length : 3,
        rows = 4
      sheet.width = width * cols
      sheet.height = height * rows
      if (grey) ctx.filter = 'grayscale(100%)'
      const caption = []
      let page = 0,
        cell = 0
      const flush = async () => {
        await window.saveSheet(
          'reel' + String(page++).padStart(2, '0') + '-' + caption.join('-'),
          sheet.toDataURL('image/jpeg', 0.92),
        )
        caption.length = cell = 0
        ctx.clearRect(0, 0, sheet.width, sheet.height)
      }
      const names = Object.keys(direction).filter((k) => new RegExp(filter).test(k))
      const byocEnd = [
        'mourning',
        'landing',
        'firstRecall',
        'armyHarbour',
        'threeMasts',
        'cushion',
        'twoPlaces',
      ]
      for (const byoc of [true, false]) {
        const run = {
          story: byoc ? 'byoc' : 'takeover',
          orders: (orders.length <= (byoc ? 8 : 12) && orders) || (byoc ? 'BAAAABB' : 'AAABAAAABBB'),
          seed: 298784,
          hero,
          friend,
          rival: [4, 0, 2].find((i) => i !== hero && i !== friend),
          owner,
        }
        const screen = project(renderer, run)
        screen.size(width, height, 2)
        const list = Object.keys(direction)
        for (const name of names) {
          if (
            byoc !==
            (Boolean(crownShots[name]) ||
              byocEnd.includes(name) ||
              (list.indexOf('coffinEntry') >= 0 &&
                list.indexOf(name) >= list.indexOf('coffinEntry') &&
                list.indexOf(name) <= list.indexOf('dance')))
          )
            continue
          try {
            screen.cut(name)
            caption.push(name)
            for (const time of times) {
              screen.draw(time)
              ctx.drawImage(canvas, (cell % cols) * width, Math.floor(cell / cols) * height, width, height)
              if (++cell === cols * rows) await flush()
            }
          } catch (e) {
            throw Error(name + ' ' + e.stack)
          }
        }
        screen.close()
        if (cell) await flush()
      }
      renderer.dispose()
    },
    {
      posters,
      filter: process.argv[3] || '.',
      times: (process.argv[4] || '4.7').split(',').map(Number),
      hero: Number(process.env.HERO || 0),
      friend: Number(process.env.FRIEND || 1),
      owner: process.env.OWNER || 'Both',
      orders: process.env.ORDERS || '',
      width: Number(process.env.WIDTH || 420),
      height: Number(process.env.HEIGHT || 190),
      angle: Number(process.env.ANGLE || 0),
      grey: process.env.GREY === '1',
      cutaway: process.env.CUTAWAY === '1',
    },
  )
} finally {
  await browser.close()
  await server.close()
}
