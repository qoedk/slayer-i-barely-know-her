import { profilePasses } from './pass-profile.mjs'
import { execFileSync } from 'node:child_process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { mkdir, readdir, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { cpus, totalmem, release } from 'node:os'

const [, , outDir = 'dist', output = 'test-results/performance'] = process.argv
await mkdir(output, { recursive: true })
const assets = {}
for (const path of await readdir(outDir, { recursive: true })) {
  const file = await stat(join(outDir, path))
  if (file.isFile()) assets[path] = file.size
}
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
const game = (terrain = 'coast') => url + '?seed=0&faction=vikings&rival=vikings&terrain=' + terrain
const results = {
  cpu: cpus()[0]?.model,
  ram: totalmem(),
  os: release(),
  platform: process.platform,
  quality: process.env.QUALITY ?? 'high',
  assets,
  scenes: {},
}
let browser
try {
  browser = await chromium.launch({
    channel: process.env.PW_BROWSER ?? 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
  })
  results.browser = browser.version()
  results.sampleMs = Number(process.env.SAMPLE_MS ?? (process.argv.includes('--full') ? 15000 : 3000))
  results.viewport = { width: 1280, height: 720 }
  const page = await browser.newPage({ viewport: results.viewport })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const session = await page.context().newCDPSession(page)
  await page.addInitScript((mode) => {
    localStorage.setItem('ravenfjord.graphics', mode)
    localStorage.setItem('ravenfjord.sound', 'off')
  }, process.env.QUALITY ?? 'high')
  await page.goto(url + '?menu')
  await page.waitForSelector('dialog[open]')
  results.menu = await page.evaluate(() => ({
    ms: performance.now(),
    bytes: performance
      .getEntriesByType('resource')
      .filter((e) => e.name.endsWith('.js'))
      .reduce((n, e) => n + e.encodedBodySize, 0),
  }))
  await session.send('Network.clearBrowserCache')
  for (const load of ['cold', 'warm']) {
    await page.goto(game())
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
    results[load] = await page.evaluate(() => performance.now())
  }
  results.gpu = await page.evaluate(() => {
    const gl = document.querySelector('canvas[data-engine]').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
  })
  function skirmish() {
    const { desk } = window.__game,
      w = desk.state.war
    w.army.length = w.guards.length = 0
    for (const enemy of [false, true])
      for (let i = 0; i < 60; i++) {
        const position = {
          x: 14 + (i % 10) * 0.82,
          z: -6 + (enemy ? -1 : 1) * (0.8 + Math.floor(i / 10) * 0.72),
        }
        const u = {
          ...structuredClone(w.yrsa),
          kind: i < 40 ? 'guard' : 'archer',
          id: w.next++,
          position,
          home: { ...position },
          hp: i < 40 ? 110 : 72,
          raid: enemy,
        }
        ;(enemy ? w.guards : w.army).push(u)
      }
    desk.pan({ x: 18, z: -6 }, true)
  }
  function march({ starts, crossing } = {}) {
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
        hp: crossing || !starts ? 110 : 70,
      })
    }
    if (!crossing) {
      desk.soldiers.value = ids
      desk.march(starts ? { x: 113, z: -58 } : { x: 39, z: -6 })
    }
    desk.soldiers.value = []
    if (starts && !crossing) desk.rally()
  }
  for (const name of process.env.VISUAL_ONLY
    ? []
    : [
        'harbour',
        'overview',
        'studio',
        'return',
        'march300',
        'forest300',
        'battle',
        ...(process.env.CROSSING || process.argv.includes('--full') ? ['crossing'] : []),
      ].filter((name) => !process.env.SCENES || process.env.SCENES.split(',').includes(name))) {
    if (name === 'battle') {
      await page.goto(game())
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      await page.evaluate(skirmish)
    }
    if (name === 'forest300' || name === 'crossing') {
      const starts = JSON.parse(execFileSync('bun', ['tools/forest.ts'], { encoding: 'utf8' }))
      await page.goto(game())
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      await page.evaluate(march, { starts, crossing: name === 'crossing' })
      if (name === 'crossing')
        await page.evaluate(() => {
          const { desk } = window.__game
          function track() {
            let left = Infinity,
              right = -Infinity,
              top = Infinity,
              bottom = -Infinity
            for (const {
              position: { x, z },
            } of desk.state.war.army) {
              left = Math.min(left, x)
              right = Math.max(right, x)
              top = Math.min(top, z)
              bottom = Math.max(bottom, z)
            }
            desk.pan({ x: (left + right) / 2, z: (top + bottom) / 2 }, true, 68)
            requestAnimationFrame(track)
          }
          track()
        })
    }
    if (name === 'march300') await page.evaluate(march)
    await page.evaluate((name) => {
      if (name === 'overview') window.__game.overview()
      if (name === 'studio' || name === 'return') window.__game.portrait()
    }, name)
    await page.waitForTimeout(1200)
    if (process.env.PROFILE) {
      await session.send('Profiler.enable')
      await session.send('Profiler.start')
    }
    const sample = await page.evaluate(
      async ({ duration, crossing }) => {
        const times = [],
          g = window.__game,
          startTick = g.desk.state.tick
        const seen = () =>
          g.desk.state.war.army.filter((u) => {
            const p = g.project(u.position, 1)
            return p.x >= 0 && p.x < innerWidth && p.y >= 0 && p.y < innerHeight
          }).length
        const visibleStart = seen()
        let minimum = visibleStart
        await new Promise((resolve) => {
          function frame(now) {
            times.push(now)
            if (crossing) {
              minimum = Math.min(minimum, seen())
              // Start after camera warm-up. A single column stretches the length of the map.
              if (times.length === 1) {
                const { desk } = g
                const ids = desk.state.war.army.map((u) => u.id)
                for (let i = 0; i < 5; i++) {
                  desk.soldiers.value = ids.slice(i * 60, i * 60 + 60)
                  desk.march({ x: 109 + 10 * i, z: -58 })
                }
                desk.soldiers.value = []
              }
            }
            if (
              crossing
                ? now - times[0] < 120000 &&
                  g.desk.state.tick - startTick < 1200 &&
                  (g.desk.state.tick - startTick < 5 || g.desk.state.war.army.some((u) => u.moving))
                : now - times[0] < duration
            )
              requestAnimationFrame(frame)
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
          across: crossing ? g.desk.state.war.army.filter((u) => u.position.x > 95).length : undefined,
          visibleStart,
          minimum: crossing ? minimum : undefined,
          visibleEnd: seen(),
          ticks: tick - startTick,
          losses: g.desk.state.war.losses,
          kills: g.desk.state.war.defeated,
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
      { duration: results.sampleMs, crossing: name === 'crossing' },
    )
    if (
      name === 'crossing' &&
      (sample.minimum !== 300 || sample.across !== 300 || sample.visibleEnd !== 300 || sample.moving)
    )
      console.warn('Incomplete crossing or units out of frame', sample)
    if (name.endsWith('300') && sample.army !== 300) throw Error('Unexpected crowd size in ' + name)
    if (process.env.PROFILE) {
      const { profile } = await session.send('Profiler.stop')
      await writeFile(join(output, name + '.cpuprofile'), JSON.stringify(profile))
      await session.send('Profiler.disable')
    }
    sample.heapBytes = (await session.send('Runtime.getHeapUsage')).usedSize
    await session.send('HeapProfiler.collectGarbage')
    sample.retained = (await session.send('Runtime.getHeapUsage')).usedSize
    results.scenes[name] = sample
    console.log(name, sample)
    await writeFile(join(output, 'report.json'), JSON.stringify(results, null, 2))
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
  for (const terrain of process.env.TIMING_ONLY
    ? []
    : ['coast', 'delta', ...(process.env.REVIEW ? ['egypt', 'japan', 'mexicana'] : [])]) {
    const court = !['coast', 'delta'].includes(terrain)
    await page.goto(court ? game().replaceAll('vikings', terrain) : game(terrain))
    await page.waitForSelector('#harbour', { state: 'attached' })
    await page.evaluate(() => {
      document.querySelector('#revision').textContent = 'Benchmark'
      window.advance()
    })
    await page.evaluate(() => document.fonts.ready)
    for (const scene of [
      'town',
      'portrait',
      'march300',
      ...(process.env.REVIEW ? ['close', 'wide', 'mixed'] : []),
    ]) {
      if (scene === 'march300') {
        await page.evaluate(() => window.__game.portrait(false))
        await page.evaluate(march)
      }
      const snapshot = await page.evaluate((scene) => {
        const { desk, lens } = window.__game
        if (scene === 'close') lens(-9)
        if (scene === 'wide') lens(24)
        if (scene === 'mixed') {
          lens(-12.5)
          for (const [i, u] of desk.state.war.army.entries()) {
            u.kind = ['guard', 'archer', 'berserker'][i % 3]
            u.hp = [110, 72, 162][i % 3]
          }
          desk.pan({ x: 7, z: -4 }, true, 21.5)
        }
        if (scene === 'portrait') window.__game.portrait()
        for (let i = 0; i < 8; i++) window.advance()
        return window.__game.stats()
      }, scene)
      const base = join(output, terrain + '-' + scene)
      await writeFile(base + '.json', JSON.stringify(snapshot, null, 2))
      await page.screenshot({ path: base + '.png', animations: 'disabled' })
      if (
        process.env.PASSES &&
        terrain === 'coast' &&
        scene === (process.env.REVIEW ? 'mixed' : 'march300')
      ) {
        results.passes = await page.evaluate(profilePasses)
      }
    }
  }
  if (process.env.REPEAT) {
    await page.goto(game())
    await page.waitForSelector('#harbour', { state: 'attached' })
    await page.evaluate(() => window.advance())
    results.rounds = []
    for (let i = 0; i < Number(process.env.REPEAT); i++) {
      await page.evaluate(skirmish)
      await page.evaluate(() => {
        for (let n = 0; n < 28; n++) window.advance()
      })
      if (!i) await page.screenshot({ path: join(output, 'combat.png') })
      await page.evaluate(() => {
        const w = window.__game.desk.state.war
        w.army.length = w.guards.length = 0
        for (let n = 0; n < 42; n++) window.advance()
      })
      await session.send('HeapProfiler.collectGarbage')
      results.rounds.push((await session.send('Runtime.getHeapUsage')).usedSize)
    }
  }
  if (errors.length) throw Error(errors.join('\n'))
  await writeFile(join(output, 'report.json'), JSON.stringify(results, null, 2))
} finally {
  await browser?.close()
  await server.close()
}
