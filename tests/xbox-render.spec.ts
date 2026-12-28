import { expect, test } from '@playwright/test'
import { text } from '../src/i18n/court'
import { en } from '../src/i18n/en'
import { driver } from './graphics-driver'

for (const api of ['webgl2', 'webgl', 'no-depth'] as const) {
  test(
    'Xbox ' + api + ' plays and changes outfits without large shaders or GPU portraits',
    async ({ page }) => {
      const errors = await driver(page, api)
      await page.addInitScript(() => {
        for (const gl of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
          const original = gl.shaderSource
          gl.shaderSource = function (shader, code) {
            // A regression guard on our own source size, not a WebGL limit.
            const refuse = code.length > 2048 || code.includes('SHADER_NAME XboxScene')
            original.call(this, shader, refuse ? code + '\n#error old shader\n' : code)
          }
          gl.readPixels = () => {
            throw Error('Xbox portraits must not read the GPU')
          }
        }
      })
      await page.goto('./?x')
      await expect(page.locator('body')).toHaveAttribute('data-ready', 'true', { timeout: 60000 })
      await expect(page.locator('#harbour')).toHaveAttribute(
        'data-api',
        api === 'webgl2' ? 'webgl2' : 'webgl',
      )
      const portrait = (key = '--medal') =>
        page.evaluate((name) => document.documentElement.style.getPropertyValue(name), key)
      const hearth = await portrait()
      const rival = await portrait('--rival-medal')
      for (const icon of [hearth, rival]) {
        expect(icon).toContain('data:image/png;base64,')
        expect(icon.length).toBeGreaterThan(3000)
      }
      expect(hearth === rival).toBe(false)
      await page.keyboard.press('f')
      await page.keyboard.press('Space')
      await page.locator('.ages button').last().click()
      await page.waitForFunction(() => window.__game.stats().age === 3)
      const legend = await portrait()
      expect(legend === hearth).toBe(false)
      await page.getByRole('button', { name: text.beard, exact: true }).click()
      await expect.poll(async () => (await portrait()) !== legend).toBe(true)
      expect((await portrait('--rival-medal')) === rival).toBe(true)
      await page.keyboard.press('Escape')
      await expect.poll(() => page.evaluate(() => window.__game.stats().inspect)).toBe(false)
      const tick = await page.evaluate(() => window.__game.stats().tick)
      await page.waitForFunction((start) => window.__game.stats().tick > start + 4, tick)
      await expect(page.locator('dialog.restore-game')).toHaveCount(0)
      expect(errors).toEqual([])
    },
  )
}

test('Xbox identifies a failure in both scene stages with no logs and protects Continue', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('ravenfjord.saga.2.4', 'retain')
    for (const gl of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
      const original = gl.shaderSource
      gl.shaderSource = function (shader, code) {
        original.call(this, shader, code + '\n#error test rejection\n')
        // Leave the same pending INVALID_VALUE seen on Xbox WebGL 1.
        // This unrelated call must not obscure the stage and link failures.
        if (gl === WebGLRenderingContext.prototype) this.viewport(0, 0, -1, 1)
      }
      gl.getShaderInfoLog = gl.getProgramInfoLog = () => ''
    }
  })
  await page.goto('./?x')
  const box = page.locator('dialog.restore-game')
  for (const version of [2, 1]) {
    await expect(box).toContainText('WebGL ' + version + ': Harbour / Xbox', { timeout: 60000 })
  }
  await expect(box).toContainText('Vertex failed, fragment failed, link failed')
  await expect(box).toContainText(en.graphicsShaderHelp)
  await expect(box).not.toContainText(en.graphicsUpgrade)
  await expect(box.getByRole('button', { name: en.retry })).toBeInViewport({ ratio: 1 })
  const status = box.locator('.shader-state')
  await expect(status).toContainText('Context active, GL 0x0501 (INVALID_VALUE)')
  await expect(status).toContainText(en.shader.basicFail)
  await expect(box.locator('pre')).toContainText('Context active, GL 0x0000')
  await expect(box.locator('samp')).toContainText('GL1-SHADER')
  expect(new URL(page.url()).search).toBe('?w1')
  expect(await page.evaluate(() => localStorage.getItem('ravenfjord.saga.2.4'))).toBe('retain')
  await page.screenshot({ path: 'test-results/xbox-stage-errors.png' })
})
