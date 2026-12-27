import { preview } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
page.on('pageerror', console.error)
page.setDefaultTimeout(100000)
await page.addInitScript(() => {
  localStorage.setItem('ravenfjord.graphics', 'high')
  localStorage.setItem('ravenfjord.sound', 'off')
})
const data = []
const court = process.env.COURT
const folder = court ? 'output/wave/' : 'output/p11/'
const output = court ? folder + court + '/' : folder
try {
  for (const faction of court ? [court] : ['vikings', 'egypt', 'pelagia'])
    for (const build of faction === 'vikings' ? ['original', 'new'] : ['new', 'original']) {
      const server = await preview({
        build: { outDir: folder + build },
        preview: { host: '127.0.0.1', port: 0 },
      })
      try {
        await page.goto(
          server.resolvedUrls.local[0] +
            '?seed=0&terrain=coast&faction=' +
            faction +
            '&rival=' +
            (faction === 'vikings' ? 'egypt' : 'vikings'),
        )
        await page.waitForSelector('body[data-ready]', { state: 'attached' })
        await page.evaluate(() => {
          const d = window.__game.desk,
            s = d.state,
            w = s.war
          s.sites.push({ kind: 'range', id: s.nextSite++, x: 17, z: -6, progress: 999, level: 1 })
          for (let i = 0; i < 300; i++) {
            const position = { x: 20 + (i % 20) * 1.1, z: -15 + Math.floor(i / 20) * 1.25 }
            w.army.push({
              ...structuredClone(w.yrsa),
              kind: i % 10 === 0 ? 'catapult' : i % 5 === 1 ? 'mage' : 'archer',
              id: w.next++,
              position,
              home: { ...position },
              hp: 100,
              action: 'hold',
            })
          }
          d.pan({ x: 29, z: -6 }, true)
        })
        await page.waitForTimeout(2200)
        const stats = await page.evaluate(async () => {
          const game = window.__game,
            t = [],
            calls = [],
            tris = []
          for (let i = 0; i < 91; i++) {
            t.push(await new Promise((r) => requestAnimationFrame(r)))
            const s = game.stats()
            calls.push(s.calls)
            tris.push(s.triangles)
          }
          const visible = game.desk.state.war.army.filter((u) => {
            const p = game.project(u.position, 1)
            return p.x >= 0 && p.x < 1280 && p.y >= 0 && p.y < 720
          }).length
          const median = (a) => a.sort((x, y) => x - y)[45]
          return {
            visible,
            fps: 90000 / (t[90] - t[0]),
            p95: t
              .slice(1)
              .map((v, i) => v - t[i])
              .sort((a, b) => a - b)[85],
            calls: median(calls),
            triangles: median(tris),
          }
        })
        console.log(build, faction, stats)
        data.push({ build, faction, ...stats })
        await writeFile(output + 'stress.json', JSON.stringify(data, null, 2))
        await page.screenshot({ path: output + faction + build + '300.png' })
      } finally {
        await server.close()
      }
    }
} finally {
  await browser.close()
}
