import { execFileSync } from 'node:child_process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const [, , outDir = 'dist', output = 'test-results/performance'] = process.argv
await mkdir(output, { recursive: true })
const assets = {}
for (const path of await readdir(outDir, { recursive: true })) {
  const file = await stat(join(outDir, path))
  if (file.isFile()) assets[path] = file.size
}
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
const results = { assets, scenes: {} }
let browser
try {
  browser = await chromium.launch({
    channel: process.env.PW_BROWSER ?? 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
  })
  results.browser = browser.version()
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const session = await page.context().newCDPSession(page)
  for (const load of ['cold', 'warm']) {
    await page.goto(url)
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
    results[load] = await page.evaluate(() => performance.now())
  }
  results.gpu = await page.evaluate(() => {
    const gl = document.querySelector('canvas[data-engine]').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
  })
  function march(starts) {
    // Synthetic crowd in this throwaway browser context only. Use the normal march order.
    const { desk } = window.__game
    const w = desk.state.war
    const ids = []
    for (let i = 0; i < 300; i++) {
      const position = starts?.[i] ?? { x: -7 + (i % 20) * 0.75, z: -9 + Math.floor(i / 20) * 0.65 }
      const id = w.next++
      ids.push(id)
      w.army.push({
        ...structuredClone(w.yrsa),
        kind: 'guard',
        id,
        position,
        home: { ...position },
        hp: 70,
      })
    }
    desk.soldiers.value = ids
    desk.march(starts ? { x: 113, z: -58 } : { x: 39, z: -6 })
    desk.soldiers.value = []
    if (starts) desk.rally()
  }
  for (const name of ['harbour', 'overview', 'studio', 'return', 'march300', 'forest300']) {
    if (name === 'forest300') {
      const starts = JSON.parse(execFileSync('bun', ['tools/forest.ts'], { encoding: 'utf8' }))
      await page.goto(url + '?faction=vikings&terrain=coast')
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      await page.evaluate(march, starts)
    }
    if (name === 'march300') await page.evaluate(march)
    await page.evaluate((name) => {
      if (name === 'overview') window.__game.overview()
      if (name === 'studio' || name === 'return') window.__game.portrait()
    }, name)
    await page.waitForTimeout(1200)
    const sample = await page.evaluate(
      async (duration) => {
        const times = []
        await new Promise((resolve) => {
          function frame(now) {
            times.push(now)
            if (now - times[0] < duration) requestAnimationFrame(frame)
            else resolve()
          }
          requestAnimationFrame(frame)
        })
        const ms = times
          .slice(1)
          .map((t, i) => t - times[i])
          .sort((a, b) => a - b)
        const { calls, triangles, tick, graphics, inspect } = window.__game.stats()
        return {
          army: window.__game.desk.state.war.army.length,
          moving: window.__game.desk.state.war.army.filter((u) => u.moving).length,
          calls,
          triangles,
          tick,
          graphics,
          inspect,
          frames: ms.length,
          fps: (1000 * ms.length) / (times.at(-1) - times[0]),
          p50: ms[Math.floor(ms.length / 2)],
          p95: ms[Math.ceil(ms.length * 0.95) - 1],
        }
      },
      Number(process.env.SAMPLE_MS ?? 3000),
    )
    if (name.endsWith('300') && sample.army !== 300) throw Error('Unexpected crowd size in ' + name)
    sample.heapBytes = (await session.send('Runtime.getHeapUsage')).usedSize
    results.scenes[name] = sample
    console.log(name, sample)
  }
  // Separate fixed-clock runs so screenshot capture cannot skew timing.
  await page.addInitScript(() => {
    let seed = 42,
      queue = [],
      time = 0
    Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
    window.requestAnimationFrame = (fn) => queue.push(fn)
    window.advance = () => {
      const callbacks = queue
      queue = []
      time += 50
      for (const callback of callbacks) callback(time)
    }
  })
  for (const terrain of ['coast', 'delta']) {
    await page.goto(url + '?faction=vikings&terrain=' + terrain)
    await page.evaluate(() => {
      document.querySelector('#revision').textContent = 'Benchmark'
      window.advance()
    })
    await page.evaluate(() => document.fonts.ready)
    for (const scene of ['town', 'portrait', 'march300']) {
      if (scene === 'march300') {
        await page.evaluate(() => window.__game.portrait(false))
        await page.evaluate(march)
      }
      const snapshot = await page.evaluate((scene) => {
        if (scene === 'portrait') window.__game.portrait()
        for (let i = 0; i < 8; i++) window.advance()
        return window.__game.stats()
      }, scene)
      const base = join(output, terrain + '-' + scene)
      await writeFile(base + '.json', JSON.stringify(snapshot, null, 2))
      await page.screenshot({ path: base + '.png', animations: 'disabled' })
    }
  }
  if (errors.length) throw Error(errors.join('\n'))
  await writeFile(join(output, 'report.json'), JSON.stringify(results, null, 2))
} finally {
  await browser?.close()
  await server.close()
}
