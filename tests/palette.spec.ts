import { test, expect } from '@playwright/test'
import { courts } from '../src/i18n/registry'
import { courtPalette } from '../src/theme'
import { captions } from '../src/i18n/realm'

test('all twenty palettes keep commands, wardrobe and research selections readable', async ({
  page,
}, info) => {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto('./?seed=9&faction=pelagia&rival=japan&terrain=egypt')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
  const palettes = courts.map((c) => ({ id: c.id, paper: courtPalette(c.theme) }))
  const review = async (name: string, selectors: string[]) => {
    const samples = await page.evaluate(
      ({ palettes, selectors }) => {
        const root = document.documentElement
        const original = root.style.cssText
        const results: { court: string; selector: string; ratio: number }[] = []
        try {
          for (const { id, paper } of palettes) {
            for (const [key, value] of Object.entries(paper)) root.style.setProperty('--' + key, value)
            for (const selector of selectors) {
              const el = document.querySelector<HTMLElement>(selector)
              if (!el) throw Error(selector)
              const bg = getComputedStyle(el.closest('button')!).backgroundColor
              const fg = getComputedStyle(el).color
              const y = (rgb: string) => {
                const channels = rgb
                  .match(/\d+/g)!
                  .map(Number)
                  .map((n) => n / 255)
                  .map((v) => (v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
                return 0.05 + 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
              }
              const ratio = y(fg) / y(bg)
              results.push({ court: id, selector, ratio: Math.max(ratio, 1 / ratio) })
            }
          }
        } finally {
          root.style.cssText = original
        }
        return results
      },
      { palettes, selectors },
    )
    expect(samples.length).toBe(courts.length * selectors.length)
    expect(samples.filter((s) => !(s.ratio >= 4.5))).toEqual([])
    await info.attach(name + '-contrast', { body: JSON.stringify(samples), contentType: 'application/json' })
    await page.screenshot({ path: info.outputPath(name + '.jpg') })
  }
  await page.locator('.realm-toggle').click()
  const table = page.locator('.war-table')
  await table.locator('nav button').nth(2).click()
  await expect(table.getByRole('button', { name: captions.stand, exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await page.mouse.move(600, 330)
  await review('army', [
    '.war-table nav button[aria-pressed=true]',
    '.war-table nav button[aria-pressed=false]',
  ])
  await page.locator('.realm-toggle').click()
  await page.locator('.realm-toggle').blur()
  await page.keyboard.press('f')
  await page.keyboard.press('Space')
  await expect(page.locator('.tailor')).toBeVisible()
  await page.waitForTimeout(770)
  await review('royal', ['.tailor button[aria-pressed=true]', '.tailor button[aria-pressed=false]'])
  await page.keyboard.press('Escape')
  await page.keyboard.press('l')
  await expect(page.locator('.tech-tree')).toBeVisible()
  await page.locator('.tree-columns [data-node="study-worker"]').click()
  await page.mouse.move(20, 30)
  await review('library', [
    '.tree-ages .current',
    '.tree-ages .current small',
    '.tree-ages .current svg',
    '.tree-columns button[aria-pressed=true]',
    '.tree-columns button[aria-pressed=true] small',
  ])
})
