import { test, expect } from '@playwright/test'
import { houses } from '../src/data/dynasty'
import { text } from '../src/i18n/court'
import { fighter } from '../src/sim/battle'
import { driver } from './graphics-driver'
import { fitting, spanRatios, wardrobeView } from '../src/data/wardrobe'
import { writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'

const old = JSON.parse(
  gunzipSync(readFileSync(new URL('./fixtures/b8486d3-queens.json.gz', import.meta.url))).toString(),
) as { revision: string; records: Record<string, unknown> }
const api = process.env.ROYAL_GL === '1' ? 'webgl' : 'webgl2'

// The same court in both seats, on someone else's terrain. The wardrobe
// previews must never advance either throne or put the player's beard on a rival.
for (const [index, court] of houses.entries()) {
  test(court.id + ' retains an earlier Legend wardrobe and saved stance', async ({ page }, info) => {
    test.setTimeout(120000)
    const errors = await driver(page, api)
    expect(old.revision.startsWith('b8486d3')).toBe(true)
    const raw = JSON.stringify(old.records[court.id])
    expect(raw).toBeTruthy()
    await page.addInitScript((raw) => {
      localStorage.setItem('ravenfjord.saga.2.1', raw)
      sessionStorage.setItem('ravenfjord.saga.2.launch.legacy-royal', JSON.stringify({ slot: 1 }))
    }, raw)
    await page.goto('./?game=legacy-royal')
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
    await expect(page.locator('#harbour')).toHaveAttribute('data-api', api)
    await page.waitForFunction(() => window.__game.desk.state.tick > 101)
    const restored = await page.evaluate(() => {
      const s = window.__game.desk.state
      return {
        court: s.realm.setup.faction,
        age: s.court.era,
        style: s.court.profile,
        stance: s.realm.stance,
      }
    })
    expect(restored).toMatchObject({
      court: index,
      age: 3,
      stance: 1,
      style: {
        name: 'North Star',
        pronouns: 'they',
        style: 'seer',
        wig: 'silver',
        gown: 'wine',
        beard: true,
      },
    })
    await page.keyboard.press('f')
    await page.keyboard.press('Space')
    await expect(page.locator('.tailor')).toBeVisible()
    await page.waitForFunction(() => window.__game.stats().age === 3)
    await page.waitForTimeout(1000)
    await page.screenshot({ path: info.outputPath('old.jpg'), quality: 90 })
    expect(errors).toEqual([])
  })
  test(court.id + ' both thrones, wardrobe, selection, return and saved Legend', async ({ page }, info) => {
    test.setTimeout(180000)
    const errors = await driver(page, api)
    const terrain = index === 2 ? 'egypt' : 'japan'
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto('./?seed=9&faction=' + court.slug + '&rival=' + court.slug + '&terrain=' + terrain)
    const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
    const capture = (file: string) => page.screenshot({ path: info.outputPath(file + '.jpg'), quality: 90 })
    const medal = (rival = false) =>
      page.evaluate(
        (rival) => document.documentElement.style.getPropertyValue(rival ? '--rival-medal' : '--medal'),
        rival,
      )
    const atHome = () =>
      page.evaluate(() => {
        const { state: s } = window.__game.desk
        return [s.realm.setup.faction, s.realm.setup.rival, s.court.era, s.war.town.era]
      })
    await ready()
    expect(await atHome()).toEqual([index, index, 0, 0])
    await expect(page.locator('#harbour')).toHaveAttribute('data-api', api)
    const startupMs = await page.evaluate(() => performance.now())
    const sample = (ms: number) =>
      page.evaluate(async (ms) => {
        const now = performance.now()
        const frames: number[] = []
        const start = window.__game.stats()
        let last = now,
          count = start.frameCount
        while (performance.now() - now < ms) {
          await new Promise(requestAnimationFrame)
          const n = window.__game.stats().frameCount
          if (n !== count) {
            const t = performance.now()
            frames.push(t - last)
            last = t
            count = n
          }
        }
        const { geometries, textures, calls, triangles, frameCount } = window.__game.stats()
        const duration = performance.now() - now
        frames.sort((a, b) => a - b)
        return {
          duration,
          count: frameCount - start.frameCount,
          calls,
          triangles,
          geometries,
          textures,
          p95: frames[Math.floor(frames.length * 0.95)],
          peak: frames.at(-1),
        }
      }, ms)
    const rivalPics = new Set<string>([await medal(true)])
    const homePics = new Set<string>()
    await page.keyboard.press('f')
    await page.keyboard.press('Space')
    await expect(page.locator('.tailor')).toBeVisible()
    const headings = page.locator('.tailor h3')
    const trim = court.id === 'axiom' ? text.metalwork : court.id === 'pelagia' ? text.filaments : text.hair
    const finish = court.id === 'axiom' ? text.enamel : court.id === 'pelagia' ? text.lights : text.look
    await expect(headings.filter({ hasText: trim })).toHaveCount(1)
    await expect(headings.filter({ hasText: finish })).toHaveCount(1)
    const toggle = page.getByRole('button', { name: text.beard, exact: true })
    if ((await toggle.getAttribute('aria-pressed')) === 'true') await toggle.click()
    for (const n of [0, 1, 2, 3]) {
      const stage = page.locator('.ages button').nth(n)
      await stage.click()
      await expect(stage).toHaveAttribute('aria-pressed', 'true')
      await page.waitForFunction((n) => window.__game.stats().age === n, n)
      await expect.poll(async () => homePics.has(await medal())).toBe(false)
      homePics.add(await medal())
      await page.waitForTimeout(n === 3 ? 1680 : 660)
      await expect
        .poll(async () => page.evaluate(() => window.__game.stats().zoom))
        .toBeCloseTo(fitting(court.id, n as 0 | 1 | 2 | 3)[1], 1)
      await capture('wardrobe-' + n)
    }
    const wardrobe = await sample(1000)
    expect(wardrobe.count).toBeGreaterThan(0)
    const clean = await medal()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await expect.poll(() => medal()).not.toBe(clean)
    expect(rivalPics.has(await medal(true))).toBe(true)
    await page.waitForTimeout(740)
    await capture('bearded')
    const bearded = await sample(500)
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'false')
    await page.waitForTimeout(360)
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-pressed', 'true')
    await page.waitForTimeout(500)
    const again = await sample(400)
    // Switching the beard disposes every cached outfit. Revisiting the same
    // Legend should not keep the previous figure's meshes or material maps.
    expect(again.geometries).toBeLessThanOrEqual(bearded.geometries + 1)
    expect(again.textures).toBeLessThanOrEqual(bearded.textures + 1)
    // Project the whole turning radius, including the tail, against the real wardrobe controls.
    for (const [width, height] of [[1280, 720], [1024, 768], [1280, 640]] as const) {
      await page.setViewportSize({ width, height })
      const fit = wardrobeView(court.id, 3, width, height)
      await page.waitForFunction(
        (fit) => {
          const { camera, zoom } = window.__game.stats()
          return Math.abs(camera[0]! - fit.x) < 0.01 && Math.abs(zoom - fit.height) < 0.01
        },
        fit,
        { timeout: 15000 },
      )
      const panel = await page.locator('.tailor').boundingBox()
      const { camera, zoom } = await page.evaluate(() => window.__game.stats())
      const centre = width / 2 - (camera[0]! * height) / zoom
      const radius = (spanRatios[3] * fitting(court.id, 3)[1] * height) / (2 * zoom)
      expect(centre - radius).toBeGreaterThan(panel!.x + panel!.width + 6)
      expect(centre + radius).toBeLessThan(width - 6)
      if (width === 1024) {
        await page.mouse.move(655, 350)
        await page.mouse.down()
        await page.mouse.move(870, 350, { steps: 8 })
        await page.mouse.up()
        await capture('narrow')
      }
    }
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.keyboard.press('Escape')
    await page.waitForFunction(() => window.__game.stats().age === 0)
    expect(await atHome()).toEqual([index, index, 0, 0])
    // Use real battle rigs among troops at normal zoom.
    await page.evaluate(
      (army) => {
        const d = window.__game.desk,
          s = d.state
        for (const unit of army) {
          unit.id = s.war.next++
          unit.position.x += s.position.x
          unit.position.z += s.position.z
          unit.home = { ...unit.position }
          s.war.army.push(unit)
        }
      },
      Array.from({ length: 10 }, (_, i) =>
        fighter(i % 2 ? 'archer' : 'guard', 300 + i, { x: (i < 5 ? -1 : 1) * (2 + (i % 5)), z: 2 - (i % 3) }),
      ),
    )
    await page.keyboard.press('q')
    await page.keyboard.press('f')
    await page.waitForTimeout(680)
    await expect.poll(() => page.evaluate(() => window.__game.stats().queenSelected)).toBe(true)
    await capture('playing-0')
    for (const stage of [1, 2, 3] as const) {
      await page.evaluate((n) => {
        const s = window.__game.desk.state
        s.court.era = n
      }, stage)
      await page.waitForFunction((n) => window.__game.stats().age === n, stage)
      await page.waitForTimeout(stage === 3 ? 1670 : 800)
      await capture('playing-' + stage)
    }
    const crowd = await sample(1200)
    expect(crowd.count).toBeGreaterThan(0)
    await writeFile(
      info.outputPath('frames.json'),
      JSON.stringify({ id: court.id, api, startupMs, wardrobe, bearded, again, crowd }, null, 2),
    )
    expect(homePics.size).toBe(4)
    // Match generation can move the enemy throne to another quadrant.
    await page.keyboard.press('r')
    await page.waitForFunction(() => window.__game.stats().rival, undefined, { timeout: 20000 })
    await page.waitForTimeout(770)
    // The rival town is culled off-camera. Visit it before checking its medals.
    await capture('rival-0')
    for (const stage of [1, 2, 3]) {
      await page.evaluate((n) => (window.__game.desk.state.war.town.era = n), stage)
      await expect.poll(async () => rivalPics.has(await medal(true))).toBe(false)
      rivalPics.add(await medal(true))
      await page.waitForTimeout(510)
      await capture('rival-' + stage)
    }
    expect(rivalPics.size).toBe(4)
    await page.keyboard.press('f')
    await page.evaluate(() => {
      const w = window.__game.desk.state.war
      w.yrsa.hp = 0
      w.yrsaReturn = 12
    })
    await page.waitForFunction(() => window.__game.desk.state.war.yrsa.hp > 0)
    await page.keyboard.press('q')
    await page.keyboard.press('f')
    await page.waitForTimeout(1260)
    await capture('returned')
    const button = (name: string) => page.locator('.match').getByRole('button', { name, exact: true }).first()
    await page.keyboard.press('p')
    await button('Save game').click()
    await page.getByLabel('Chronicle 1').fill('Legend ' + court.id)
    await button('Save').click()
    await expect(button('Saved')).toBeVisible()
    await button('Back').click()
    await button('Load game').click()
    await button('Load').click()
    await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
    await ready()
    expect(await atHome()).toEqual([index, index, 3, 3])
    await expect.poll(() => page.evaluate(() => window.__game.stats().age)).toBe(3)
    expect(await page.evaluate(() => window.__game.desk.state.court.profile.beard)).toBe(true)
    await page.keyboard.press('f')
    await page.waitForTimeout(1100)
    await capture('restored')
    await page.keyboard.press('p')
    await button('New skirmish').click()
    const other = (index + 1) % houses.length
    await page.getByLabel('Civilisation', { exact: true }).selectOption(String(other))
    await button('Start new match').click()
    await Promise.all([page.waitForEvent('load'), button('Confirm').click()])
    await ready()
    expect(await page.evaluate(() => window.__game.desk.state.realm.setup.faction)).toBe(other)
    expect(await page.evaluate(() => window.__game.desk.state.court.era)).toBe(0)
    expect(homePics.has(await medal())).toBe(false)
    expect(errors).toEqual([])
  })
}
