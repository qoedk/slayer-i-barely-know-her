import { expect, test } from '@playwright/test'
import { fighter } from '../src/sim/battle'
import { handKey } from '../src/sim/courtCombat'
import { ui } from '../src/i18n/strategy'
import { melee } from '../src/data/battle'

for (const [faction, rival, terrain] of [
  ['vikings', 'egypt', 'vikings'],
  ['pelagia', 'axiom', 'egypt'],
  ['axiom', 'japan', 'japan'],
])
  test('a visible worker can be targeted in front of a building in ' + rival, async ({ page }, info) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
    await page.goto('./?seed=0&terrain=' + terrain + '&rival=' + rival + '&faction=' + faction)
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
    const at = { x: 25, z: -8 }
    const builder = await page.evaluate(
      ({ at, unit }) => {
        const d = window.__game.desk,
          s = d.state,
          w = s.war,
          t = w.town
        const index = t.builderIndex
        t.stock = { grain: 0, timber: 0, ore: 0 }
        t.sites = [{ kind: 'house', id: 19, ...at, progress: 9999 }]
        t.built = 99
        Object.assign(t.hands[index]!, { position: { x: at.x, z: at.z + 1.6 }, path: [] })
        w.army.push(unit)
        d.selectArmy([unit.id])
        d.pan(at, true)
        s.chart.fill(255)
        return index
      },
      { at, unit: fighter('archer', 7751, { x: 16, z: -6 }) },
    )
    await page.waitForFunction((at) => Math.abs(window.__game.project(at).x - innerWidth / 2) < 0.1, at)
    await page.waitForTimeout(300)
    const target = await page.evaluate((i) => {
      const d = window.__game.desk,
        p = window.__game.project(d.state.war.town.hands[i]!.position, 0.68)
      const hit = d.hit(p.x, p.y)
      return { p, hit, label: hit && d.label(hit) }
    }, builder)
    expect(target.hit).toEqual({ type: 'enemy', id: handKey('main', builder) })
    expect(target.label).toContain(ui.enemyWorker)
    expect(target.label).toContain(String(melee.villagerHP))
    await page.mouse.move(target.p.x, target.p.y)
    await page.waitForTimeout(200)
    await page.screenshot({ path: info.outputPath('enemy-worker.jpg') })
    await page.mouse.click(target.p.x, target.p.y, { button: 'right' })
    await page.waitForFunction(
      (id) => window.__game.desk.state.war.army.find((a) => a.id === 7751)?.focus === id,
      handKey('main', builder),
    )
    await page.waitForFunction((i) => window.__game.desk.state.war.town.hands[i]?.down, builder, {
      timeout: 25000,
    })
    const result = await page.evaluate(() => {
      const w = window.__game.desk.state.war
      return {
        lost: w.defeated,
        building: w.town.sites[0]?.loss ?? 0,
        selected: window.__game.desk.soldiers.value,
      }
    })
    expect(result).toEqual({ lost: 1, building: 0, selected: [7751] })
    expect(errors).toEqual([])
  })
