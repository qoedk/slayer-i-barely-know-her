// Run from the repository with node tools/check-offline.mjs path/to/Ravenfjord.pyz
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { chromium } from '@playwright/test'

const archive = process.argv[2]
assert(archive?.endsWith('.pyz'), 'Provide a built Ravenfjord archive')
const child = spawn('python3', [archive], { stdio: ['ignore', 'pipe', 'inherit'] })
let browser
try {
  const started = await Promise.race([
    once(child.stdout, 'data').then(([data]) => String(data)),
    once(child, 'exit').then(() => ''),
  ])
  const url = 'http://127.0.0.1:49287/'
  assert(started.includes(url), 'The local game could not start')
  browser = await chromium.launch({
    channel: process.env.PW_BROWSER ?? 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const failures = []
  const loaded = new Set()
  await page.route('**/*', (route) => {
    const location = new URL(route.request().url())
    if (location.origin !== new URL(url).origin) {
      failures.push('external request')
      return route.abort()
    }
    loaded.add(location.pathname)
    return route.continue()
  })
  page.on('pageerror', (err) => failures.push(err.message))
  page.on('response', (res) => {
    if (res.status() >= 400) failures.push(res.status())
  })
  await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
  await page.goto(url)
  // The Library requests these only when the player opens a campaign.
  for (const story of ['byoc', 'takeover']) {
    const cover = await page.evaluate(async (id) => {
      const response = await fetch('./stories/' + id + '.webp')
      const image = await createImageBitmap(await response.blob())
      const valid = image.width > 0 && image.height > 0
      image.close()
      return [response.status, response.headers.get('Content-Type'), valid]
    }, story)
    assert.deepEqual(cover, [200, 'image/webp', true], story + ' cover')
  }
  await page.waitForFunction(() => !!document.querySelector('video')?.currentTime)
  await page.getByRole('button', { name: 'New skirmish' }).waitFor()
  await page.getByRole('button', { name: 'Cloud saves', exact: true }).click()
  assert(await page.evaluate(() => !!globalThis.crypto?.subtle))
  await page.locator('.privacy-note').waitFor()
  const ready = () => page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 90000 })
  await page.goto(url + '?battle=crown&seed=73&faction=fae&rival=egypt')
  await ready()
  await page.getByRole('button', { name: 'Find my scout' }).click()
  await page.locator('.snatch').waitFor()
  const state = () =>
    page.evaluate(() => {
      const s = window.__game.desk.state
      return [s.realm.setup.battle, s.realm.setup.faction, s.realm.setup.seed, s.tick]
    })
  await page.keyboard.press('p')
  await page.getByRole('button', { name: 'Resume', exact: true }).waitFor()
  const before = await state()
  await page.reload()
  await ready()
  const after = await state()
  assert.deepEqual(after.slice(0, 3), ['crown', 17, 73])
  assert(after[3] >= before[3])
  assert(loaded.has('/music/fae.mp3'))
  assert.deepEqual(await page.context().cookies(), [])
  assert.deepEqual(failures, [])
  console.log('Offline campaign covers, film, vault, score and match restored', before, after, loaded.size, 'local resources')
  if (process.argv.includes('--travel')) {
    await browser.close()
    browser = undefined
    const { travel } = await import('./vault-trip.mjs')
    await travel(url, process.argv.includes('--live'))
  }
} finally {
  await browser?.close()
  child.kill('SIGINT')
}
