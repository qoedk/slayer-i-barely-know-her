// Render the shipped geometry, including the national crew and weapon fittings.
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { build } from 'vite'
const bundle = await build({
  configFile: false,
  build: { write: false, lib: { entry: 'tools/air-sheet.js', name: 'AirSheet', formats: ['iife'] } },
})
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  await page.addScriptTag({ content: bundle[0].output[0].code })
  await mkdir('output/air', { recursive: true })
  for (const view of ['playing', 'rear', 'detail', 'motion', 'icons']) {
    const result = await page.evaluate((v) => window.AirSheet.sheet(v), view)
    await writeFile(
      view === 'icons' ? 'public/air-wings.png' : 'output/air/' + view + '.jpg',
      Buffer.from(result.split(',')[1], 'base64'),
    )
  }
} finally {
  await browser.close()
}
