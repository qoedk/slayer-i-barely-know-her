import { test, expect } from '@playwright/test'
import { en } from '../src/i18n/en'
import { driver } from './graphics-driver'

for (const [code, api, seed] of [
  ['x', 'webgl2', 73],
  ['w1', 'webgl', 73],
  ['x1S42', 'webgl', 42],
] as const) {
  test(
    'console shortcut ' + code + ' keeps the short address through checkpoint reload',
    async ({ page }) => {
      test.setTimeout(150000)
      const errors = await driver(page, 'webgl2')
      await page.goto('./?' + code)
      const ready = async () => {
        await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
        expect(new URL(page.url()).search).toBe('?' + code.toLowerCase())
        await expect(page.locator('#harbour')).toHaveAttribute('data-api', api)
        expect(await page.evaluate(() => window.__game.stats().graphics)).toBe('xbox')
        expect(await page.evaluate(() => window.__game.desk.state.realm.setup.seed)).toBe(seed)
        expect(await page.evaluate(() => localStorage.getItem('ravenfjord.graphics'))).toBe('low')
        expect(errors).toEqual([])
      }
      await ready()
      const id = await page.evaluate(() => history.state.gameId)
      await expect.poll(() => page.evaluate(() => window.__game.stats().tick)).toBeGreaterThan(10)
      await page.reload()
      await ready()
      expect(await page.evaluate(() => history.state.gameId)).toBe(id)
      expect(await page.evaluate(() => window.__game.stats().tick)).toBeGreaterThan(10)
    },
  )
}

test('Xbox tries browser defaults when the explicit context request fails', async ({ page }) => {
  await page.addInitScript(() => {
    const native = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      api: string,
      ...args: unknown[]
    ) {
      if (this.id === 'harbour' && args.length) return null
      return Reflect.apply(native, this, [api, ...args])
    } as typeof native
  })
  await page.goto('./?xS87')
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
  await expect(page.locator('#harbour')).toHaveAttribute('data-api', 'webgl2')
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup.seed)).toBe(87)
})

test('WebGL disabled on Xbox shows one driver report and Try again keeps the exact short launch', async ({
  page,
}) => {
  test.setTimeout(120000)
  await page.addInitScript(() => {
    if (sessionStorage.getItem('restored')) return
    localStorage.setItem('ravenfjord.saga.2.4', 'retain')
    const native = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      api: string,
      ...args: unknown[]
    ) {
      if (this.id === 'harbour') {
        this.dispatchEvent(
          new WebGLContextEvent('webglcontextcreationerror', {
            statusMessage: 'GL_RENDERER = Disabled, BindToCurrentSequence failed',
          }),
        )
        return null
      }
      return Reflect.apply(native, this, [api, ...args])
    } as typeof native
  })
  await page.goto('./?W1S42')
  const box = page.locator('dialog.restore-game')
  await expect(box).toContainText(en.graphicsDisabled, { timeout: 45000 })
  const text = await box.innerText()
  expect(text).not.toContain('BindToCurrentSequence failed')
  expect(text).toContain('GL1-CONTEXT')
  expect(text).not.toContain('WebGL 2')
  await box.locator('summary').click()
  const report = await box.locator('pre').innerText()
  expect(report.match(/BindToCurrentSequence failed/g)).toHaveLength(1)
  expect(report).not.toContain('WebGL 2')
  await box.locator('summary').click()
  expect(await page.evaluate(() => localStorage.getItem('ravenfjord.saga.2.4'))).toBe('retain')
  await page.screenshot({ path: 'test-results/console-disabled.png' })
  await page.evaluate(() => sessionStorage.setItem('restored', 'yes'))
  await box.getByRole('button', { name: en.retry }).click()
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
  expect(new URL(page.url()).search).toBe('?w1s42')
  await expect(page.locator('#harbour')).toHaveAttribute('data-api', 'webgl')
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup.seed)).toBe(42)
})

test('automatic Xbox retry shortens the new ticket and keeps the seed', async ({ page }) => {
  await page.addInitScript(() => {
    const source = WebGL2RenderingContext.prototype.shaderSource
    WebGL2RenderingContext.prototype.shaderSource = function (shader, code) {
      return source.call(this, shader, code + '\n#error reject first driver\n')
    }
  })
  await page.goto('./?xS981')
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 65000 })
  expect(new URL(page.url()).search).toBe('?w1s981')
  await expect(page.locator('#harbour')).toHaveAttribute('data-api', 'webgl')
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup.seed)).toBe(981)
})

test('reloading a stale short address does not launch a new game over a different checkpoint', async ({
  page,
}) => {
  await page.goto('./?x')
  await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
  const id = await page.evaluate(() => {
    const current = history.state.gameId
    history.replaceState({ ...history.state, gameId: 'stale' }, '')
    return current
  })
  await page.reload()
  await expect(page).toHaveURL(/\?menu$/)
  await expect(page.locator('#harbour')).toHaveCount(0)
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('ravenfjord.saga.2.4')!).gameId)).toBe(id)
})
