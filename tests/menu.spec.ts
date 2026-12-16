import { expect, test } from '@playwright/test'

test('cinematic, setup, shared settings, pause and continue', async ({ page }, info) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
  const tick = () => page.evaluate(() => window.__game.desk.state.tick)
  await page.goto('./')
  await expect(button('Skip intro')).toBeVisible()
  await page.waitForFunction(() => !!document.querySelector('video')?.currentTime)
  await page.waitForTimeout(1400)
  await page.screenshot({path:info.outputPath('opening.png')})
  await expect(button('New skirmish')).toBeVisible({ timeout: 8000 })
  await expect(page.locator('#harbour')).toHaveCount(0)
  await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0)
  await button('Options').click()
  await page.getByLabel('Game sound').uncheck()
  await page.getByRole('slider', { name: 'Queen voice' }).fill('0.35')
  await expect(page.getByRole('slider', { name: 'Music volume' })).toHaveValue('0.4')
  await page.getByRole('slider', { name: 'Music volume' }).fill('0.15')
  await button('Medium').click()
  await page.keyboard.press('Escape')
  await expect(button('Options')).toBeFocused()
  await button('New skirmish').click()
  await page.getByLabel('Civilisation', { exact: true }).selectOption('2')
  await page.getByLabel('Terrain', { exact: true }).selectOption('1')
  await button('Back').click()
  await button('New skirmish').click()
  await expect(page.getByLabel('Terrain', { exact: true })).toHaveValue('1')
  await button('Start new match').click()
  await ready()
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup)).toMatchObject({
    faction: 2,
    terrain: 1,
  })
  await page.keyboard.press('p')
  await expect(button('Resume')).toBeVisible()
  const frozen = await tick()
  await button('Options').click()
  await expect(page.getByLabel('Game sound')).not.toBeChecked()
  await expect(page.getByRole('slider', { name: 'Queen voice' })).toHaveValue('0.35')
  await expect(page.getByRole('slider', { name: 'Music volume' })).toHaveValue('0.15')
  await expect(button('Medium')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(button('Resume')).toBeVisible()
  expect(await tick()).toBe(frozen)
  await button('Save game').click()
  await page.getByLabel('Chronicle 1').fill('Petal')
  await button('Save').click()
  await expect(button('Saved')).toBeVisible()
  await button('Back').click()
  await button('Main menu').click()
  await page.keyboard.press('Escape')
  await expect(button('Resume')).toBeVisible()
  await button('Main menu').click()
  await button('Confirm').click()
  await page.getByRole('button', { name: /Continue.*Petal/ }).click()
  await ready()
  expect(await page.evaluate(() => window.__game.desk.state.realm.setup)).toMatchObject({
    faction: 2,
    terrain: 1,
  })
})

test('reduced motion, skip, empty saves and credits', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('./')
  await expect(page.getByRole('button', { name: 'Skip intro' })).toBeVisible()
  await expect(page.locator('video')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Load game' }).click()
  await expect(page.getByText('No saved matches in this browser.')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Credits' }).click()
  await expect(page.getByText(/ElevenLabs/)).toBeVisible()
})

test('root ignores old launch data and Continue restores an unnamed early match', async ({ page }, info) => {
  const ready = () => page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const skip = page.getByRole('button', { name: 'Skip intro' })
  await page.goto('./?seed=9&terrain=japan&faction=japan')
  await ready()
  await expect(page).toHaveURL(/\?game=/)
  await page.keyboard.press('p')
  const tick = await page.evaluate(() => {
    const state = window.__game.desk.state
    state.stock.ore = 4321
    sessionStorage.setItem('ravenfjord.saga.2.options', JSON.stringify(state.realm.setup))
    sessionStorage.setItem('ravenfjord.saga.2.pending', '1')
    return state.tick
  })
  await page.goto('./')
  await expect(skip).toBeVisible()
  await page.reload()
  await expect(skip).toBeVisible()
  await skip.click()
  await expect(page.locator('#harbour')).toHaveCount(0)
  await page.screenshot({path:info.outputPath('continue.png')})
  await page.getByRole('button', { name: /Continue/ }).click()
  await ready()
  await expect(page).toHaveURL(/\?game=/)
  expect(await page.evaluate(() => window.__game.desk.state.stock.ore)).toBe(4321)
  expect(await page.evaluate(() => window.__game.desk.state.tick)).toBeGreaterThanOrEqual(tick)
  await page.reload()
  await ready()
  expect(await page.evaluate(() => window.__game.desk.state.stock.ore)).toBe(4321)
  await page.goto('./?game=unknown')
  await expect(page.getByRole('button', { name: 'New skirmish' })).toBeVisible()
  await expect(page.locator('#harbour')).toHaveCount(0)
})

test('blocked music falls back to silent video and a user gesture', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play
    let blocked = true
    HTMLMediaElement.prototype.play = function () {
      if (blocked && !this.muted) {
        blocked = false
        return Promise.reject(new DOMException('Gesture required', 'NotAllowedError'))
      }
      return play.call(this)
    }
  })
  await page.goto('./')
  await page.getByRole('button', { name: 'Play music' }).click()
  await expect(page.locator('video')).toHaveJSProperty('muted', false)
  await page.waitForFunction(() => !!document.querySelector('video')?.currentTime)
  await page.getByRole('button', { name: 'Mute music' }).click()
  await expect(page.locator('video')).toHaveJSProperty('muted', true)
  await page.keyboard.press('Escape')
  await expect(page.locator('video')).toHaveCount(0)
})
