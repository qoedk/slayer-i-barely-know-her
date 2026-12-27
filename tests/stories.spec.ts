import { test, expect } from '@playwright/test'
for (const story of ['byoc', 'takeover'])
  test('Campaign checkpoint ' + story, async ({ page }, info) => {
    test.setTimeout(150000)
    page.on('pageerror', (e) => console.error(e.message))
    const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
    await page.goto('./?menu')
    await page.screenshot({ path: info.outputPath('home.png') })
    await button('Campaigns').click()
    await page.locator('article').first().waitFor()
    await page.screenshot({ path: info.outputPath('library.png') })
    await page
      .getByText('New campaign', { exact: true })
      .nth(story === 'byoc' ? 0 : 1)
      .click()
    await button('Begin').click()
    await button('Skip scene').waitFor({ timeout: 60000 })
    await page.screenshot({ path: info.outputPath('brief.png') })
    await button('Skip scene').click()
    if (story === 'takeover') {
      await page.locator('dialog section button').first().click()
      await button('Confirm order').click()
    }
    await button('March').click()
    await page.waitForTimeout(1400)
    await page.screenshot({ path: info.outputPath('field.png') })
    // Escape closes the selected army first. P opens the pause menu even
    // if the selected unit was lost between frames.
    await page.keyboard.press('Escape')
    if (!(await button('Campaign menu').isVisible())) await page.keyboard.press('p')
    await button('Campaign menu').click({ timeout: 10000 })
    await page.getByText(/Continue · 1/).click()
    await button('March').waitFor({ timeout: 60000 })
    await expect(page.locator('.orders')).toBeVisible()
    expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /saga\.2\.\d/.test(k)))).toEqual(
      [],
    )
  })

// A browser fixture starts from a legitimate prefix. Every field command uses the HUD.
for (const [route, title] of Object.entries({
  BAAAABB: 'The rightful ruler',
  AAAAABB: 'First-class postage',
  AABAABB: 'The last boat',
  AAAAAAABBBB: 'Miss Conquest',
  AAAAAAAABBB: 'First out, last bow',
  AAABAAAABBB: 'There goes the neighbourhood',
})) {
  for (const tactic of [0, 1])
    test('Finale ' + route + ' ' + tactic, async ({ page }, info) => {
      test.setTimeout(240000)
      const story = route.length === 7 ? 'byoc' : 'takeover'
      await page.goto('./?campaigns')
      await page.evaluate(
        ({ route, story }) =>
          localStorage.setItem(
            'ravenfjord.campaign.1.' + story,
            JSON.stringify({
              version: 1,
              revision: 'fixture',
              history: [],
              run: { story, hero: 2, friend: 1, rival: 0, owner: 'Both', seed: 9, orders: route },
            }),
          ),
        { route, story },
      )
      await page.reload()
      await page.getByText(/^Continue ·/).click()
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      await button('Skip scene').waitFor({ timeout: 65000 })
      await button('Skip scene').click()
      const hud = page.locator('.chronicle.orders')
      let chosen = false
      for (let i = 0; i < 15; i++) {
        await page.locator('.chronicle.orders,dialog.dispatch').first().waitFor()
        if (await button('Confirm order').count()) {
          await page.locator('dialog section button').nth(tactic).click()
          await button('Confirm order').click()
          chosen = true
          continue
        }
        if (await page.locator('dialog.dispatch').count()) break
        const phase = await hud.getAttribute('data-phase')
        for (const march of await button('March').all()) await march.click()
        await page.waitForTimeout(1200)
        if (chosen) await page.screenshot({ path: info.outputPath('battle' + phase + '.png') })
        await page
          .locator('.chronicle.orders[data-phase="' + phase + '"]')
          .waitFor({ state: 'detached', timeout: 45000 })
      }
      await expect(page.locator('dialog.dispatch h2')).toHaveText(title)
      await expect(page.locator('dialog.dispatch')).toContainText('Chapter won')
      expect(chosen).toBe(true)
      while (await button('Next').count()) await button('Next').click()
      await page.waitForTimeout(500)
      await page.screenshot({ path: info.outputPath('last.png') })
      await button('Campaigns').click()
      await expect(page.getByText('Ending archive')).toBeVisible()
    })
}
