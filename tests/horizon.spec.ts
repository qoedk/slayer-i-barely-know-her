import { test, expect } from '@playwright/test'

test('Sun Court portrait, personas, palette and four wardrobe ages', async ({ page }, info) => {
  test.setTimeout(150000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto('./?faction=egypt&terrain=delta')
  await page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 90000 })
  expect(await page.locator('html').evaluate((el) => el.style.getPropertyValue('--accent'))).toBe('#954816')
  await page.keyboard.press('f')
  const portrait = page.locator('.portrait')
  await expect(portrait).toHaveCSS('background-image', /data:image\/png/)
  await expect(page.locator('.profile')).toContainText('The Architect')
  await expect(page.locator('.location')).toContainText('Sun Court')
  await page.screenshot({ path: info.outputPath('harbour.png') })
  await page.keyboard.press('Space')
  const dresser = page.locator('.tailor')
  await expect(dresser).toContainText('The Living Landmark')
  await expect(dresser).not.toContainText(/Valkyrie|Fjord|Aurora|Yrsa/)
  await expect(dresser).toContainText('Lapis')
  const faces = new Set<string>()
  for (const [i, title] of ['Hearth', 'Banner', 'Crown', 'Legend'].entries()) {
    const age = page.locator('.ages button').nth(i)
    await expect(age).toContainText(title)
    await age.click()
    await expect(age).toHaveAttribute('aria-pressed', 'true')
    await page.waitForTimeout(650)
    faces.add(await portrait.evaluate((el) => getComputedStyle(el).backgroundImage))
    await page.screenshot({ path: info.outputPath(title + '.png') })
  }
  expect(faces.size).toBe(4)
  expect(errors).toEqual([])
})
