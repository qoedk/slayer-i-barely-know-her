import { expect, test } from '@playwright/test'
import { houses } from '../src/data/dynasty'
import { gowns } from '../src/data/expansion'
import { finishes, trims } from '../src/data/wardrobe'
import { text } from '../src/i18n/court'
import { courtFor } from '../src/i18n/registry'
import { profileKey } from '../src/profile'

for (const [index, court] of houses.entries()) {
  test(court.id + ' rolls local names, buys both finishes and can switch back for free', async ({ page }, info) => {
    const { queen } = courtFor(index)
    const expected = new Set([queen.name, ...queen.rolls])
    const key = profileKey(index)
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.addInitScript(({ key, renown }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ renown }))
    }, { key, renown: gowns.wine + gowns.aurora })
    const rival = court.id === 'axiom' ? 'mali' : 'axiom'
    await page.goto('./?battle=raids&seed=2027&terrain=canopy&difficulty=hard&faction=' + court.slug + '&rival=' + rival)
    const ready = () => page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 90000 })
    await ready()
    expect(await page.evaluate(() => window.__game.desk.state.realm.setup.faction)).toBe(index)
    const open = async () => {
      await page.keyboard.press('f')
      await page.keyboard.press('Space')
      await expect(page.locator('.tailor')).toBeVisible()
    }
    await open()
    const name = page.getByLabel(text.name, { exact: true })
    await expect(name).toHaveValue(queen.name)
    const roll = page.getByRole('button', { name: text.roll, exact: true })
    await name.fill('Custom Name')
    for (let i = 0; i < 6; i++) {
      const current = await name.inputValue()
      await roll.click()
      await expect(name).not.toHaveValue(current)
      expect(expected.has(await name.inputValue())).toBe(true)
    }
    const last = await name.inputValue()
    const medal = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--rival-medal'))
    const other = await medal()
    const portrait = () => page.evaluate(() => document.documentElement.style.getPropertyValue('--medal'))
    const palette = trims[court.id === 'pelagia' || court.id === 'axiom' ? court.id : 'hair']
    const rgb = (ink: number) => 'rgb(' + [ink >> 16, ink >> 8 & 255, ink & 255].join(', ') + ')'
    const shades = new Set<string>()
    for (const wig of ['copper', 'silver', 'raven'] as const) {
      const button = page.locator('.tailor button:has(i.' + wig + ')')
      await expect(button.locator('i')).toHaveCSS('background-color', rgb(palette[wig]))
      if (wig === 'raven') await expect(button).toContainText(courtFor(index).copy.textRaven)
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(async () => shades.has(await portrait())).toBe(false)
      shades.add(await portrait())
    }
    const pick = (gown: keyof typeof gowns) => page.locator('.finishes button:has(i.' + gown + ')')
    await expect(pick('fjord')).toContainText(text.wearing)
    await expect(pick('wine')).toContainText(text.unlockCost)
    await expect(pick('aurora')).toContainText(text.unlockCost)
    for (const gown of ['wine', 'aurora', 'fjord', 'wine'] as const) {
      const button = pick(gown)
      await expect(button).toContainText(queen.gowns[gown])
      const ink = finishes[queen.design.regalia][gown]
      await expect(button.locator('i')).toHaveCSS('background-color', rgb(ink))
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      await expect(button).toContainText(text.wearing)
      await expect(button.locator('small')).toHaveCSS('color', await button.evaluate(el => getComputedStyle(el).color))
      if (gown !== 'fjord') await expect(pick('fjord')).toContainText(text.wear)
      if (court.id === 'amazons' || court.id === 'pelagia' || court.id === 'axiom' || court.id === 'fae') {
        await page.waitForTimeout(800)
        await page.screenshot({ path: info.outputPath(gown + '.jpg'), quality: 90 })
      }
    }
    await expect.poll(async () => page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), key))
      .toMatchObject({ name: last, wig: 'raven', renown: 0, gown: 'wine', owned: ['fjord', 'wine', 'aurora'] })
    expect(await medal()).toBe(other)
    const overflow = await page.locator('.finishes').evaluate(el => el.scrollWidth - el.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    if (court.id === 'amazons' || court.id === 'axiom') {
      await page.keyboard.press('Escape')
      await page.reload()
      await ready()
      await open()
      await expect(name).toHaveValue(last)
      await expect(pick('wine')).toHaveAttribute('aria-pressed', 'true')
      await pick('aurora').click()
      await expect(pick('aurora')).toHaveAttribute('aria-pressed', 'true')
    }
    expect(errors).toEqual([])
  })
}
