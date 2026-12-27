// Use the same assembled sites, build clipping, age decorations and draw scale as the match.
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { build } from 'vite'
const bundle = await build({
  configFile: false,
  build: {
    write: false,
    lib: { entry: 'tools/airfield-sheet.js', name: 'AirfieldSheet', formats: ['iife'] },
  },
})
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  await page.addScriptTag({ content: bundle[0].output[0].code })
  await mkdir('output/airfields', { recursive: true })
  const results = await page.evaluate(() => window.AirfieldSheet.sheets())
  for (const [name, bytes] of Object.entries(results)) {
    const file = name === 'icons' ? 'public/airfields.png' : 'output/airfields/' + name + '.jpg'
    await writeFile(file, Buffer.from(bytes.split(',')[1], 'base64'))
  }
} finally {
  await browser.close()
}
