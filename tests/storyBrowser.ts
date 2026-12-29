import { expect, type Page } from '@playwright/test'

// Listen for each effect's high transient without replacing the oscillator,
// its envelope or the real audio output. Separate the film from live orders.
export async function listenForEscape(page: Page) {
  await page.addInitScript(() => {
    const pitch = AudioParam.prototype.setValueAtTime
    AudioParam.prototype.setValueAtTime = function (hz, at) {
      if (hz === 1177 || hz === 1530 || hz === 570) {
        const log = document.documentElement.dataset
        const shot = document.querySelector<HTMLCanvasElement>('.story-film canvas')?.dataset.shot
        if (shot === 'backTurned' && hz === 1177) log.turns = (log.turns ?? '') + '+'
        if (shot === 'gunsHome' && hz === 1530) log.shots = (log.shots ?? '') + '+'
        if (shot === 'auntFires' && hz === 1530) log.ranging = (log.ranging ?? '') + '+'
        if (shot === 'secondBar' && (hz === 1177 || hz === 1530))
          log.brass = (log.brass ?? '') + (hz === 1177 ? 'K' : 'C')
        if (shot === 'cutRibbon' && hz === 1177) log.ribbon = (log.ribbon ?? '') + '+'
        if (shot === 'hollow' && hz === 1177) log.clap = (log.clap ?? '') + '+'
        if ((shot === 'fringe' || shot === 'coveredBells') && hz === 1177)
          log.wedges = (log.wedges ?? '') + '+'
        if (shot === 'perfect' && hz === 1177) log.key = (log.key ?? '') + '+'
        if (shot === 'drawers' && hz === 1177) log.landing = (log.landing ?? '') + '+'
        if (shot === 'cancel' && hz === 1177) log.postmark = (log.postmark ?? '') + '+'
        if (shot === 'samePatch' && hz === 1530) log.sail = (log.sail ?? '') + '+'
        if (shot === 'rhythm' && hz === 1177) log.rail = (log.rail ?? '') + '+'
        if ((shot === 'rescue' || shot === 'auntOverboard') && hz === 570)
          log.splashes = (log.splashes ?? '') + '+'
        if (!shot && hz === 1177 && window.__game)
          log.knocks = (log.knocks ? log.knocks + ' ' : '') + window.__game.stats().tick
      }
      return pitch.call(this, hz, at)
    }
  })
}

export function commander(page: Page) {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  const hud = page.locator('aside.chronicle.orders')
  const dialog = page.locator('dialog.dispatch')
  async function pace(value = '2×') {
    await hud.locator('button.story-march').first().waitFor({ timeout: 20000 })
    await page.keyboard.press('p')
    await button(value).click({ timeout: 3500 })
    await expect(button(value)).toHaveAttribute('aria-pressed', 'true')
    await button('Continue').click()
  }
  async function choose(index: number) {
    await page.locator('dialog section button[aria-pressed]').nth(index).click()
    await button('Confirm order').click()
    await button('Confirm order').waitFor({ state: 'detached', timeout: 12000 })
  }
  async function control(capture?: (phase: string) => Promise<void>) {
    const phase = await hud.getAttribute('data-phase')
    const current = page.locator('aside.chronicle.orders[data-phase="' + phase + '"]')
    const march = current.locator('button.story-march')
    const count = await march.count()
    for (let i = 0; i < count; i++) {
      if (!(await current.isVisible())) return
      try {
        await march.nth(i).click({ timeout: 2600 })
      } catch (e) {
        if (await current.isVisible()) throw e
      }
    }
    if (capture && phase) {
      await page.waitForTimeout(1000)
      await capture(phase)
    }
    // Deal with losses in the field just as the player would. An enemy can
    // dislodge a posted guard after the first company reaches its flag.
    for (let n = 0; n < 16; n++) {
      try {
        await current.waitFor({ state: 'detached', timeout: 5100 })
        return
      } catch (e) {
        if (!(e instanceof Error && e.name === 'TimeoutError')) throw e
      }
      if (!(await current.isVisible())) return
      const missing = current.locator('.story-trace button.warning').filter({ hasText: 'Recover' })
      if (await missing.count()) await missing.first().click({ timeout: 1400 })
      else if (n > 0) {
        const unoccupied = current.locator('.story-target[data-held="open"] button.story-march')
        const free = await unoccupied.count()
        if (free && (await current.isVisible())) {
          try {
            await unoccupied.first().click({ timeout: 1400 })
          } catch (e) {
            if ((await current.isVisible()) && (await unoccupied.count())) throw e
          }
        }
      }
    }
    throw Error('Objective still active after reinforcements ' + (await hud.innerText()))
  }
  return { button, hud, dialog, pace, choose, control }
}
