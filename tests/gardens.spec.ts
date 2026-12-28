import { test, expect } from '@playwright/test'
import { driver } from './graphics-driver'
import { factionSlug } from '../src/data/dynasty'
import { gardenRules } from '../src/data/gardens'

const courts = ['fae', 'pelagia', 'axiom'] as const
const api = process.env.GARDEN_GL === '1' ? 'webgl' : 'webgl2'

for (const [i, court] of courts.entries()) {
  test(court + ' neighbouring gardens meet, then return the ground after removal', async ({ page }, info) => {
    const errors = await driver(page, api)
    await page.addInitScript(() => localStorage.setItem('ravenfjord.sound', 'off'))
    await page.goto(
      './?seed=0&terrain=vikings&rival=' + courts[(i + 1) % courts.length] + '&faction=' + court,
    )
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 80000 })
    await expect(page.locator('#harbour')).toHaveAttribute('data-api', api)
    const centre = { x: 22, z: -5.5 }
    const owner = await page.evaluate((point) => {
      const d = window.__game.desk
      d.pan(point, true, 28)
      d.select([])
      return d.state.realm.setup.faction
    }, centre)
    expect(owner).toBe(factionSlug(court))
    await page.waitForFunction((point) => {
      const g = window.__game,
        p = g.project(point)
      return Math.abs(p.x - innerWidth / 2) < 0.3 && Math.abs(g.stats().zoom - 28) < 0.01
    }, centre)
    const anchor = await page.evaluate((p) => window.__game.project(p, 0), centre)
    // Test the strip between the two doorways in actual rendered pixels. Avoid
    // the roofs and shadows by sampling on the near half of the two plots.
    const clip = { x: Math.round(anchor.x) - 7, y: Math.round(anchor.y) + 4, width: 14, height: 34 }
    const strip = async (tag: string) => {
      await page.screenshot({ path: info.outputPath(tag + '.jpg'), quality: 95 })
      return (await page.screenshot({ clip, scale: 'css' })).toString('base64')
    }
    const ready = async () => {
      const now = await page.evaluate(() => window.__game.desk.state.tick)
      await page.waitForFunction((t) => window.__game.desk.state.tick >= t + 9, now)
    }
    const bare = await strip('bare')
    const ids = await page.evaluate((p) => {
      const s = window.__game.desk.state
      return [-3, 3].map((dx) => {
        const id = s.nextSite++
        s.sites.push({ x: p.x + dx, z: p.z, id, kind: 'house', progress: 999, rooted: s.tick })
        return id
      })
    }, centre)
    await ready()
    const fresh = await strip('new')
    await page.evaluate(
      ({ ids, ticks }) => {
        const s = window.__game.desk.state
        for (const site of s.sites) if (ids.includes(site.id)) site.rooted = Math.max(0, s.tick - ticks)
        if (s.tick < ticks) s.tick = ticks
      },
      { ids, ticks: gardenRules.ticks },
    )
    await ready()
    const mature = await strip('grown')
    await page.evaluate((ids) => {
      const s = window.__game.desk.state
      s.sites = s.sites.filter((q) => !ids.includes(q.id))
    }, ids)
    await page.waitForFunction(
      (t) => window.__game.desk.state.tick > t + 45,
      await page.evaluate(() => window.__game.desk.state.tick),
    )
    const cleared = await strip('cleared')
    const result = await page.evaluate(
      async (samples) => {
        const [a, b, c, d] = await Promise.all(
          samples.map(async (sample) => {
            const image = new Image()
            image.src = 'data:image/png;base64,' + sample
            await image.decode()
            const canvas = document.createElement('canvas')
            canvas.width = image.width
            canvas.height = image.height
            const ctx = canvas.getContext('2d')!
            ctx.drawImage(image, 0, 0)
            return ctx.getImageData(0, 0, image.width, image.height).data
          }),
        )
        function changed(x: Uint8ClampedArray, y: Uint8ClampedArray) {
          let n = 0
          for (let p = 0; p < x.length; p += 4)
            if (
              Math.abs(x[p]! - y[p]!) + Math.abs(x[p + 1]! - y[p + 1]!) + Math.abs(x[p + 2]! - y[p + 2]!) >
              30
            )
              n++
          return n / (x.length / 4)
        }
        return {
          newSoil: changed(a!, b!),
          oldSoil: changed(a!, c!),
          spread: changed(b!, c!),
          cleared: changed(a!, d!),
        }
      },
      [bare, fresh, mature, cleared],
    )
    await info.attach('soil', { body: JSON.stringify(result), contentType: 'application/json' })
    expect(result.oldSoil, JSON.stringify(result)).toBeGreaterThan(0.5)
    expect(result.spread).toBeGreaterThan(0.4)
    expect(result.cleared).toBeLessThan(0.1)
    expect(errors).toEqual([])
  })
}
