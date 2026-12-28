import { test, expect } from '@playwright/test'
import { driver } from './graphics-driver'
import { realm, standard } from '../src/sim/realm'
import { factionSlug } from '../src/data/dynasty'

const courts = ['fae', 'pelagia', 'axiom'] as const
const api = process.env.WORKER_GL === '1' ? 'webgl' : 'webgl2'

// Use a real camera, world, skinned characters and mouse. The frontier fixture is
// independent of combat timing. The capture rules have separate simulation tests.
for (const [i, court] of courts.entries()) {
  const rival = courts[(i + 1) % courts.length]!
  test(
    court + ' workers on a foreign coast can be selected beside a changing outpost',
    async ({ page }, info) => {
      const errors = await driver(page, api)
      await page.addInitScript(() => localStorage.setItem('ravenfjord.sound', 'off'))
      await page.goto('./?seed=0&terrain=vikings&rival=' + rival + '&faction=' + court)
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 80000 })
      await expect(page.locator('#harbour')).toHaveAttribute('data-api', api)
      const capture = (key: string) => page.screenshot({ path: info.outputPath(key + '.jpg'), quality: 95 })
      const t = realm({ ...standard, mode: 2 }).towns[0]!
      const point = { x: 22, z: -8 }
      const status = await page.evaluate(
        ({ t, point }) => {
          const g = window.__game,
            d = g.desk,
            s = d.state
          d.pan(point, true, 28)
          Object.assign(t, { ...point, ally: false, outpost: true, buildings: 1 })
          t.hands = t.hands.slice(0, 5)
          t.building = { worker: 4, index: 1, left: 2000 }
          t.hands.forEach((h, j) => {
            h.position = { x: point.x + (j - 2) * 1.8, z: point.z + 5.85 }
            h.load = j < 3 ? 1 : 0
            h.path = []
            h.wait = s.tick + 3000
          })
          s.realm.towns.push(t)
          for (let j = 0; j < 6; j++) {
            const w = s.workers[j]!
            Object.assign(w, {
              position: { x: point.x + (j - 2.5) * 1.8, z: point.z - 4.65 },
              path: [],
              job: { type: 'idle' },
              pending: [],
            })
          }
          return { owner: s.realm.setup.faction, rival: s.realm.setup.rival, hands: t.hands.length }
        },
        { t, point },
      )
      expect(status).toEqual({ owner: factionSlug(court), rival: factionSlug(rival), hands: 5 })
      await page.waitForFunction((point) => {
        const g = window.__game,
          q = g.project(point)
        return (
          Math.abs(q.x - innerWidth / 2) < 1 &&
          [0, 1, 2, 3, 4, 5].every((i) => {
            const p = g.worker(i),
              target = g.project(g.desk.state.workers[i]!.position, 0.68)
            return p && Math.hypot(p.x - target.x, p.y - target.y) < 2
          })
        )
      }, point)
      const p = await page.evaluate(() => window.__game.worker(4)!)
      await page.mouse.click(p.x, p.y)
      await expect.poll(() => page.evaluate(() => window.__game.stats().selected)).toEqual([4])
      await page.mouse.dblclick(p.x, p.y)
      await expect
        .poll(() => page.evaluate(() => window.__game.stats().selected.slice().sort()))
        .toEqual([0, 1, 2, 3, 4, 5])
      // Move the tooltip off the workers before comparing silhouettes.
      await page.mouse.move(1100, 211)
      // Reset the approach after the camera settles. Otherwise the three loads
      // have already reached the hall by the close view on a slower browser.
      const showCrew = async (ally: boolean) => {
        const tick = await page.evaluate((ally) => {
          const s = window.__game.desk.state,
            t = s.realm.towns.at(-1)!
          t.ally = ally
          t.building = { worker: 4, index: 1, left: 2000 }
          for (const [j, h] of t.hands.entries()) {
            const builder = j === 4
            const x = t.x + (builder ? 5 : (j - 2) * 2.2)
            h.position = { x, z: t.z + (builder ? 4.65 : 5.65) }
            h.wait = 0
            h.path = builder ? [] : [{ x, z: t.z + 11 }]
            h.load = j < 3 ? 1 : 0
          }
          return s.tick
        }, ally)
        await page.waitForFunction((t) => window.__game.stats().tick > t + 2, tick)
      }
      for (const [frame, ally] of [false, true, false].entries()) {
        await showCrew(ally)
        expect(
          await page.evaluate(() => {
            const t = window.__game.desk.state.realm.towns.at(-1)!
            return [t.ally, t.hands.length]
          }),
        ).toEqual([ally, 5])
        await capture('coast-' + frame)
      }
      await page.evaluate((p) => window.__game.desk.pan({ x: p.x, z: p.z + 4.75 }, true, 14), point)
      await page.waitForFunction(() => Math.abs(window.__game.stats().zoom - 14) < 0.01)
      await showCrew(false)
      await capture('close')
      expect(errors).toEqual([])
    },
  )
}
