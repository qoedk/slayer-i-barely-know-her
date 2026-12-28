import { test, expect } from '@playwright/test'
import { driver } from './graphics-driver'
import { factionSlug } from '../src/data/dynasty'
import { gardenRules } from '../src/data/gardens'

import { start } from '../src/sim/harbour'
import { standard } from '../src/sim/realm'
import { mapSlugs } from '../src/data/landscapes'
import { placement } from '../src/sim/settlement'

// Two legal plots across a mesh boundary, out of the way of animated
// water and low mist. Rotate the owner every map and the seed every three.
const frontiers = [
  [80, -66],
  [36, -66],
  [76, -66],
  [158, -66],
  [54, -42],
  [54, -42],
  [96, -42],
  [96, -42],
  [24, -42],
] as const
const courts = ['fae', 'pelagia', 'axiom'] as const
const api = process.env.GARDEN_GL === '1' ? 'webgl' : 'webgl2'

const field = process.env.GARDEN_MAPS === '1'
for (let i = 0; i < (field ? mapSlugs.length : courts.length); i++) {
  const court = courts[i % 3]!,
    rival = courts[(i + 1) % 3]!,
    seed = field ? [73, 981, 2027][Math.floor(i / 3)]! : 0
  const terrain = field ? i : 0,
    map = mapSlugs[terrain]!
  test(
    (field ? map + ' ' : '') + court + ' neighbouring gardens meet, then return the ground after removal',
    async ({ page }, info) => {
      const errors = await driver(page, api)
      await page.addInitScript(() => localStorage.setItem('ravenfjord.sound', 'off'))
      await page.goto('./?seed=' + seed + '&terrain=' + map + '&rival=' + rival + '&faction=' + court)
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 80000 })
      await expect(page.locator('#harbour')).toHaveAttribute('data-api', api)
      const [x, z] = field ? frontiers[i]! : ([22, -5.5] as const)
      const centre = { x, z }
      expect(await page.evaluate(() => window.__game.desk.state.realm.setup.terrain)).toBe(terrain)
      const s = start({ ...standard, terrain, faction: factionSlug(court), rival: factionSlug(rival), seed })
      s.chart.fill(255)
      for (const dx of [-3, 3]) {
        const p = { x: x + dx, z }
        expect(placement(s, p, 'house')).toBeFalsy()
        s.sites.push({ ...p, kind: 'house', progress: 999, id: s.nextSite++ })
      }
      const owner = await page.evaluate(
        ({ point, field }) => {
          const d = window.__game.desk
          if (field) {
            d.state.workers[0]!.position = { x: point.x - 3, z: point.z - 2 }
            d.state.chart.fill(255)
          }
          d.pan(point, true, 28)
          d.select([])
          return d.state.realm.setup.faction
        },
        { point: centre, field },
      )
      expect(owner).toBe(factionSlug(court))
      await page.waitForFunction((point) => {
        const g = window.__game,
          p = g.project(point)
        return Math.abs(p.x - innerWidth / 2) < 0.3 && Math.abs(g.stats().zoom - 28) < 0.01
      }, centre)
      // A subpixel Y shift at the end of a long pan can change more than
      // one in ten pixels in this narrow sample. Wait for both axes to stop.
      const anchor = await page.evaluate(async (p) => {
        let value = window.__game.project(p, 0),
          settled = 0
        for (let i = 0; i < 200; i++) {
          await new Promise((resolve) => requestAnimationFrame(resolve))
          const next = window.__game.project(p, 0)
          if (next.x === value.x && next.y === value.y) settled++
          else settled = 0
          value = next
          if (settled >= 4) return value
        }
        throw Error('The camera has not settled')
      }, centre)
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
      await info.attach('soil', {
        body: JSON.stringify({ map, court, rival, seed, centre, result }),
        contentType: 'application/json',
      })
      expect(result.oldSoil, JSON.stringify(result)).toBeGreaterThan(0.5)
      expect(result.spread).toBeGreaterThan(0.4)
      expect(result.cleared).toBeLessThan(0.1)
      expect(errors).toEqual([])
    },
  )
}
