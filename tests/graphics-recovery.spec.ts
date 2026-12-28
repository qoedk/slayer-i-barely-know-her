import { expect, test, type Page } from '@playwright/test'
import { en } from '../src/i18n/en'
import { format } from '../src/i18n/modes'

import { driver } from './graphics-driver'

const quick = './?battle=crown&seed=73&terrain=vikings&faction=vikings&rival=egypt'

async function start(page: Page, errors: string[]) {
  await page.waitForSelector('body[data-ready], dialog.restore-game', { state: 'attached', timeout: 60000 })
  expect(errors).toEqual([])
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true')
}

async function lose(page: Page) {
  await page.locator('#harbour').evaluate((node: HTMLCanvasElement) => {
    const gl = node.getContext(node.dataset.api as 'webgl' | 'webgl2') as WebGLRenderingContext
    const ext = gl.getExtension('WEBGL_lose_context')!
    Reflect.set(window, 'resumeDriver', () => ext.restoreContext())
    ext.loseContext()
  })
  await expect(page.locator('dialog.restore-game')).toContainText(en.lost)
}

async function restore(page: Page) {
  await page.evaluate(() => Reflect.get(window, 'resumeDriver')())
  await expect(page.locator('dialog.restore-game')).toHaveCount(0, { timeout: 35000 })
}

for (const api of ['webgl', 'webgl2'] as const) {
  test(
    api + ' draws a harbour, picks a worker and resumes a paid order once through a real context loss',
    async ({ page }, info) => {
      test.setTimeout(180000)
      const errors = await driver(page, api)
      const chunks: string[] = []
      page.on('request', (req) => {
        if (/legacy-renderer|three-webgl1/.test(req.url())) chunks.push(req.url())
      })
      await page.goto(quick)
      await start(page, errors)
      const canvas = page.locator('#harbour')
      await expect(canvas).toHaveAttribute('data-api', api)
      const details = await canvas.evaluate((el: HTMLCanvasElement) => {
        const gl = el.getContext(el.dataset.api as 'webgl' | 'webgl2') as WebGLRenderingContext
        return {
          version: String(gl.getParameter(gl.VERSION)),
          size: Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)),
          attributes: Number(gl.getParameter(gl.MAX_VERTEX_ATTRIBS)),
          extensions: gl.getSupportedExtensions(),
        }
      })
      await info.attach('driver', { body: JSON.stringify(details), contentType: 'application/json' })
      expect(details.version).toContain(api === 'webgl' ? 'WebGL 1.0' : 'WebGL 2.0')
      expect(chunks.length > 0).toBe(api === 'webgl')
      const stats = () => page.evaluate(() => window.__game.stats())
      const p = await page.evaluate(() => window.__game.worker(4)!)
      await page.mouse.click(p.x, p.y)
      expect((await stats()).selected).toEqual([4])
      await page.screenshot({ path: info.outputPath(api + '-before.png') })
      const initial = await page.evaluate(() => {
        const d = window.__game.desk,
          s = d.state
        s.sites.push({ kind: 'house', x: 19, z: -5, id: 1, progress: 999 })
        s.nextSite = 2
        s.stock.grain = 300
        d.train(0)
        return s.workers.length
      })
      await expect.poll(async () => (await stats()).queue).toBe(1)
      await lose(page)
      const frozen = await stats()
      expect(frozen.stock.grain).toBe(275)
      const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('ravenfjord.saga.2.4')!).state)
      expect([stored.tick, stored.queue, stored.realm.setup.seed]).toEqual([frozen.tick, 1, 73])
      await page.keyboard.press('n')
      await page.waitForTimeout(500)
      expect((await stats()).tick).toBe(frozen.tick)
      await restore(page)
      await expect.poll(async () => (await stats()).tick).toBeGreaterThan(frozen.tick + 3)
      const resumed = await stats()
      expect(resumed.stock.grain).toBe(275)
      expect(resumed.jobs.length + resumed.queue).toBe(initial + 1)
      await page.screenshot({ path: info.outputPath(api + '-after.png') })
      await page.keyboard.press('p')
      await expect(page.getByRole('button', { name: 'Resume', exact: true })).toBeVisible()
      await page.waitForTimeout(350)
      const paused = await stats()
      await lose(page)
      await restore(page)
      await page.waitForTimeout(350)
      expect((await stats()).tick).toBe(paused.tick)
      await page.getByRole('button', { name: 'Resume', exact: true }).click()
      await page.getByRole('button', { name: format.find, exact: true }).click()
      await expect(page.locator('.snatch')).toBeVisible()
      await expect.poll(async () => (await stats()).tick).toBeGreaterThan(paused.tick)
      expect(errors).toEqual([])
    },
  )
}

for (const api of ['webgl2', 'webgl', 'no-depth'] as const) {
  test(api + ' Safe draws a playable harbour', async ({ page }) => {
    const errors = await driver(page, api)
    await page.goto(quick + (api === 'no-depth' ? '' : '&safe'))
    await start(page, errors)
    await expect.poll(() => page.evaluate(() => window.__game.stats().tick)).toBeGreaterThan(2)
    expect(await page.evaluate(() => window.__game.stats().graphics)).toBe('safe')
    await page.screenshot({path: 'test-results/safe-' + api + '.png'})
    expect(errors).toEqual([])
  })
}

for (const api of ['unavailable'] as const) {
  test(api + ' explains unsupported graphics without overwriting a save', async ({ page }) => {
    await driver(page, api)
    await page.addInitScript(() => localStorage.setItem('ravenfjord.saga.2.4', 'retain'))
    await page.goto(quick)
    await expect(page.locator('dialog.restore-game')).toContainText(en.error, { timeout: 35000 })
    await page.locator('dialog.restore-game button').last().click()
    await page.waitForURL(/\?menu/)
    expect(await page.evaluate(() => localStorage.getItem('ravenfjord.saga.2.4'))).toBe('retain')
  })
}

for (const both of [true, false]) test('shader rejection retries WebGL 1, both fail ' + both, async ({ page }) => {
  await driver(page, 'webgl2')
  await page.addInitScript((both) => {
    if (both) {
      const ext = WebGLRenderingContext.prototype.getExtension
      WebGLRenderingContext.prototype.getExtension = function (id: string) {
        return id === 'ANGLE_instanced_arrays' ? null : Reflect.apply(ext, this, [id])
      }
    }
    localStorage.setItem('ravenfjord.saga.2.4', 'retain')
    const source = WebGL2RenderingContext.prototype.shaderSource
    WebGL2RenderingContext.prototype.shaderSource = function (shader, code) {
      return source.call(this, shader, code + '\n#error test driver rejection\n')
    }
  }, both)
  await page.goto(quick)
  if (!both) {
    await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', {timeout: 65000})
    await expect(page.locator('#harbour')).toHaveAttribute('data-api', 'webgl')
    expect(await page.evaluate(() => window.__game.desk.state.realm.setup)).toMatchObject({seed: 73, battle: 'crown'})
    return
  }
  await expect(page.locator('dialog.restore-game')).toContainText('test driver rejection', { timeout: 55000 })
  await expect(page.locator('dialog.restore-game')).toContainText('WebGL 1: ANGLE_instanced_arrays')
  expect(await page.evaluate(() => localStorage.getItem('ravenfjord.saga.2.4'))).toBe('retain')
})

test('interrupted engine download retries the exact same battle', async ({ page }) => {
  test.setTimeout(120000)
  const errors = await driver(page, 'webgl2')
  // The production preload and module import may issue separate requests.
  // Keep the entire asset offline until the user actually chooses to retry.
  const engine = /\/(?:src\/main\.tsx|assets\/main-[\w-]+\.js)(?:\?.*)?$/
  await page.route(engine, (route) => route.abort())
  await page.goto(quick)
  const retry = page.getByRole('button', { name: en.retry, exact: true })
  await expect(retry).toBeVisible({ timeout: 30000 })
  await page.unroute(engine)
  const url = page.url()
  errors.length = 0
  await retry.click()
  await page.waitForURL((u) => u.href !== url)
  await start(page, errors)
  const setup = await page.evaluate(() => window.__game.desk.state.realm.setup)
  expect(setup).toMatchObject({ seed: 73, battle: 'crown', faction: 0, rival: 1 })
})

test('WebGL 1 completes an unmodified crown duel on the Sound through normal scout orders', async ({
  page,
}, info) => {
  test.setTimeout(280000)
  const errors = await driver(page, 'webgl')
  await page.goto('./?menu')
  const ticket = await page.evaluate(() => {
    const id = crypto.randomUUID()
    const setup = {
      seed: 73,
      terrain: 6,
      faction: 0,
      rival: 1,
      battle: 'crown',
      mode: 0,
      temper: 2,
      personality: 0,
      speed: 3,
      patron: 0,
    }
    sessionStorage.setItem('ravenfjord.saga.2.launch.' + id, JSON.stringify({ setup }))
    return './?game=' + id
  })
  await page.goto(ticket)
  await start(page, errors)
  await expect(page.locator('#harbour')).toHaveAttribute('data-api', 'webgl')
  const scout = page.getByRole('button', { name: format.find, exact: true })
  await scout.click()
  // The starting stands are public. Use the same march order as a map click,
  // wait to see the crown and use the normal X shortcut to steal and return.
  await page.evaluate(() => {
    const d = window.__game.desk
    d.march(d.state.contest!.crowns[1]!.stand)
  })
  await page.waitForFunction(
    () => {
      const s = window.__game.desk.state
      // A scout can see the stand well before it enters the defenders'
      // range. Issuing X at the last seven tiles can miss the whole opening.
      return !!s.contest!.crowns[1]!.seen.player
    },
    undefined,
    { timeout: 100000 },
  )
  await page.keyboard.press('x')
  await page.waitForFunction(() => window.__game.desk.state.war.army
    .some(u => u.kind === 'scout' && u.snatch === 'main'), undefined, { timeout: 5000 })
  await page.waitForFunction(
    () => window.__game.desk.state.contest!.crowns[1]!.state.status === 'carried',
    undefined,
    { timeout: 100000 },
  )
  await page.keyboard.press('x')
  await scout.click()
  await page.screenshot({ path: info.outputPath('return.png') })
  await expect(page.getByRole('dialog')).toContainText(format.result.victory, { timeout: 130000 })
  const result = await page.evaluate(() => window.__game.desk.state.contest!.result)
  expect(result).toMatchObject({ outcome: 'victory', reason: 'score' })
  await info.attach('duel result', { body: JSON.stringify(result), contentType: 'application/json' })
  await page.screenshot({ path: info.outputPath('win.png') })
  await page.getByRole('button', { name: 'View aftermath' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(errors).toEqual([])
})

for (const api of ['webgl', 'webgl2'] as const) {
  test(
    api + ' renders aircraft, ships, a captured hall and pause changes from close to strategic zoom',
    async ({ page }, info) => {
      test.setTimeout(180000)
      const errors = await driver(page, api)
      await page.addInitScript(() => {
        let draws = 0
        for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
          const draw = proto.drawElements
          proto.drawElements = function (...args) {
            draws++
            draw.apply(this, args)
          }
        }
        Object.defineProperty(window, 'draws', { get: () => draws })
      })
      await page.goto('./?seed=0&terrain=coast&faction=vikings&rival=egypt')
      await start(page, errors)
      const snap = async (name: string) => {
        await page.waitForTimeout(500)
        await page.screenshot({ path: info.outputPath(api + '-' + name + '.png') })
      }
      const sail = { x: 22, z: 9 }
      await page.evaluate((p) => {
        const d = window.__game.desk,
          s = d.state,
          w = s.war
        const u = w.yrsa
        s.realm.ships.push({ ...p, id: 971, kind: 0, hp: 100, army: [], crew: [], path: [] })
        w.army.push({ ...structuredClone(u), kind: 'bomber', position: { x: 18, z: 5 }, id: 972, hp: 91 })
        s.sites.push({ x: 21, z: 1, kind: 'library', id: 10, progress: 999 })
        s.nextSite = 11
        d.pan({ x: 21, z: 5 }, true)
      }, sail)
      await page.waitForFunction(
        () => Math.abs(window.__game.project({ x: 21, z: 5 }).x - innerWidth / 2) < 2,
      )
      const sea = await page.evaluate((p) => window.__game.project(p, -0.45), sail)
      await page.mouse.click(sea.x, sea.y)
      expect(await page.evaluate(() => window.__game.desk.fleet.value)).toEqual([971])
      await snap('sea')
      const plane = await page.evaluate(() =>
        window.__game.project(window.__game.desk.state.war.army.find((a) => a.id === 972)!.position, 3.3),
      )
      await page.mouse.click(plane.x, plane.y)
      expect(await page.evaluate(() => window.__game.desk.soldiers.value)).toEqual([972])
      for (const n of [16, 34, 28]) {
        await page.evaluate((n) => window.__game.desk.pan({ x: 21, z: 5 }, true, n), n)
        await page.waitForFunction((n) => Math.abs(window.__game.stats().zoom - n) < 0.1, n)
        await snap('zoom' + n)
      }
      await page.keyboard.press('Escape')
      await page.keyboard.press('r')
      await page.waitForFunction(() => window.__game.stats().rival)
      await snap('rival')
      // Hold the match open after occupation so the new owner and regalia draw.
      await page.evaluate(() => {
        const s = window.__game.desk.state,
          w = s.war
        s.captured = true
        s.northLevel = 2
        s.verdict = 'tribute'
        w.town.hall = 0
        w.town.sites = []
        w.guards = []
        w.hilda.hp = 0
        w.aggressive = false
      })
      await snap('captured')
      await page.keyboard.press('p')
      await page.getByRole('button', { name: 'Options', exact: true }).click()
      const readings = () =>
        page.evaluate(() => [window.__game.stats().tick, Number(Reflect.get(window, 'draws'))])
      await page.waitForTimeout(350)
      const frozen = await readings()
      await page.waitForTimeout(500)
      expect(await readings()).toEqual(frozen)
      await page
        .getByRole('group', { name: en.graphics })
        .getByRole('button', { name: en.medium, exact: true })
        .click()
      await expect.poll(async () => (await readings())[1]).toBeGreaterThan(frozen[1]!)
      const painted = await readings()
      await page.setViewportSize({ width: 1400, height: 800 })
      await expect.poll(async () => (await readings())[1]).toBeGreaterThan(painted[1]!)
      await snap('options')
      const idle = await readings()
      expect(idle[0]).toBe(frozen[0])
      await page.waitForTimeout(600)
      expect(await readings()).toEqual(idle)
      await page.keyboard.press('Escape')
      await page.getByRole('button', { name: 'Resume', exact: true }).click()
      await expect.poll(async () => (await readings())[0]).toBeGreaterThan(frozen[0]!)
      expect(errors).toEqual([])
    },
  )
}

for (const api of ['webgl2', 'webgl', 'no-depth'] as const) {
  test('Xbox ' + api + ' renders and keeps selection', async ({page}) => {
    const errors = await driver(page, api)
    await page.goto(quick + '&xbox')
    await start(page, errors)
    expect(await page.evaluate(() => window.__game.stats().graphics)).toBe('xbox')
    await expect(page.locator('#harbour')).toHaveAttribute('data-api', api === 'webgl2' ? 'webgl2' : 'webgl')
    const p = await page.evaluate(() => window.__game.worker(4)!)
    await page.mouse.click(p.x, p.y)
    await expect.poll(() => page.evaluate(() => window.__game.stats().selected)).toEqual([4])
    expect(errors).toEqual([])
  })
}

test('Xbox identifies the fog pass and failed stage even with empty driver logs', async ({page}) => {
  await page.addInitScript(() => {
    for (const gl of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      const original = gl.shaderSource
      gl.shaderSource = function(shader, code) {
        original.call(this, shader, code.includes('uniform mat4 chartMatrix') ? code + '\n#error reject\n' : code)
      }
      gl.getShaderInfoLog = gl.getProgramInfoLog = () => ''
    }
  })
  await page.goto(quick + '&xbox')
  const box = page.locator('dialog.restore-game')
  for (const version of [2, 1]) {
    await expect(box).toContainText('WebGL ' + version + ': Fog / XboxFog', {timeout: 60000})
  }
  await expect(box).toContainText('Vertex OK, fragment failed, link failed')
  await expect(box).toContainText('Context active')
})
