import { profilePasses, profileStartup } from './pass-profile.mjs'
import { execFileSync } from 'node:child_process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { cpus, totalmem, release, loadavg } from 'node:os'

const [, , outDir = 'dist', output = 'test-results/performance'] = process.argv
await mkdir(output, { recursive: true })
const matched = process.env.MATCH_OPENINGS
  ? JSON.parse(await readFile(process.env.MATCH_OPENINGS, 'utf8'))
  : null
const assets = {}
for (const path of await readdir(outDir, { recursive: true })) {
  const file = await stat(join(outDir, path))
  if (file.isFile()) assets[path] = file.size
}
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
const game = (terrain = 'coast') => url + '?seed=0&faction=vikings&rival=vikings&terrain=' + terrain
const results = {
  started: new Date().toISOString(),
  startingLoad: loadavg()[0],
  opening: matched?.source,
  matchedStance: process.env.MATCH_STANCE === '1',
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
  // One old-format opening per scenario, selected through the ordinary
  // launch ticket. Leave the normal benchmark URLs alone outside this mode.
  async function enter(label = 'coast') {
    if (!matched) {
      const court = !['coast', 'delta'].includes(label)
      return page.goto(court ? game().replaceAll('vikings', label) : game(label))
    }
    const id = await page.evaluate((raw) => {
      const id = crypto.randomUUID()
      localStorage.setItem('ravenfjord.saga.2.1', raw)
      sessionStorage.setItem('ravenfjord.saga.2.launch.' + id, JSON.stringify({ slot: 1 }))
      return id
    }, matched.slots[label])
    return page.goto(url + '?game=' + id)
  }
  function position() {
    window.__game.desk.pan({ x: 7, z: -4 }, true, 28)
  }
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const session = await page.context().newCDPSession(page)
  await session.send('Performance.enable')
  const taskMs = async () => {
    const { metrics } = await session.send('Performance.getMetrics')
    return metrics.find((v) => v.name === 'TaskDuration').value * 1000
  }
  results.hint = process.env.POWER_HINT ?? 'as-shipped'
  await page.addInitScript(
    ({ mode, hint, matchedStance }) => {
      window.matchTestStance = matchedStance
      if (hint !== 'as-shipped') {
        const current = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (type, options, ...args) {
          if (this.id === 'harbour' && type === 'webgl2') options = { ...options, powerPreference: hint }
          return current.call(this, type, options, ...args)
        }
      }
      localStorage.setItem('ravenfjord.graphics', mode)
      localStorage.setItem('ravenfjord.sound', 'off')
    },
    { mode: process.env.QUALITY ?? 'high', hint: results.hint, matchedStance: results.matchedStance },
  )
  await page.goto(url + '?menu')
  await page.waitForSelector('dialog[open]')
  results.revision = await page.locator('#revision').textContent()
  results.menu = await page.evaluate(() => ({
    ms: performance.now(),
    bytes: performance
      .getEntriesByType('resource')
      .filter((e) => e.name.endsWith('.js'))
      .reduce((n, e) => n + e.encodedBodySize, 0),
  }))
  const launch = process.env.LAUNCH_PROFILE ? await page.addInitScript(profileStartup) : undefined
  if (launch) results.launch = {}
  await session.send('Network.clearBrowserCache')
  for (const load of ['cold', 'warm']) {
    await enter()
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
    results[load] = await page.evaluate(() => performance.now())
    if (launch) {
      const sample = await page.evaluate(() => window.startupSample)
      if (!sample?.programs || !sample.shaders) throw Error('Missing opening shader measurements')
      results.launch[load] = sample
    }
  }
  await launch?.dispose()
  if (matched) await page.evaluate(position)
  const context = await page.evaluate(() => {
    const gl = document.querySelector('#harbour').getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    return {
      gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      contextPreference: gl.getContextAttributes()?.powerPreference ?? null,
    }
  })
  Object.assign(results, context)
  function skirmish() {
    const { desk } = window.__game,
      w = desk.state.war
    // Compare the same synthetic formation as the old build, without
    // changing the production match default or issuing a real user order.
    if (window.matchTestStance) desk.state.realm.stance = 1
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
    desk.pan({ x: 18, z: -6 }, true, window.matchTestStance ? 28 : undefined)
  }
  const meadow =
    matched && !process.env.TIMING_ONLY
      ? JSON.parse(execFileSync('bun', ['tools/forest.ts', '--meadow'], { encoding: 'utf8' }))
      : undefined
  function march({ starts, crossing, meadow, size = 300 } = {}) {
    // Synthetic crowd in this throwaway browser context only. Use the normal march order.
    const { desk } = window.__game
    const w = desk.state.war
    if (window.matchTestStance) desk.state.realm.stance = 1
    const ids = []
    for (let i = 0; i < size; i++) {
      const position = starts?.[i] ??
        meadow?.[i] ?? {
          x: -7 + (i % 20) * 0.75,
          z: -9 + Math.floor(i / 20) * 0.65,
        }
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
    if (meadow) desk.pan({ x: 19, z: -7 }, true, 28)
  }
  const requested = process.env.SCENES?.split(',')
  const formations = requested?.filter((s) => s.startsWith('forest')) ?? ['forest300']
  for (const id of formations)
    if (!/^forest[1-9]\d{0,2}$/.test(id) || Number(id.slice(6)) > 300)
      throw Error('Use a formation of 1 to 300 troops')
  for (const name of process.env.VISUAL_ONLY
    ? []
    : [
        'harbour',
        'overview',
        'studio',
        'return',
        'march300',
        ...formations,
        'battle',
        ...(process.argv.includes('--full') || requested?.includes('zoom') ? ['zoom'] : []),
        ...(process.env.CROSSING || process.argv.includes('--full') ? ['crossing'] : []),
      ].filter((name) => !requested || requested.includes(name))) {
    if (name === 'battle' || name === 'zoom') {
      await enter()
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      if (name === 'battle') await page.evaluate(skirmish)
      else if (matched) await page.evaluate(position)
    }
    const forest = name.startsWith('forest') ? Number(name.slice(6)) : 0
    if (forest || name === 'crossing') {
      const starts = JSON.parse(execFileSync('bun', ['tools/forest.ts'], { encoding: 'utf8' }))
      const peaceful = name === 'crossing' && process.env.PEACEFUL_CROSSING === '1'
      if (peaceful && !matched) throw Error('The peaceful crossing needs a matched opening')
      await enter(peaceful ? 'idle' : 'coast')
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      if (matched) await page.evaluate(position)
      await page.evaluate(march, { starts, size: forest || 300, crossing: name === 'crossing' })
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
    if (name === 'march300') await page.evaluate(march, { meadow })
    await page.evaluate((name) => {
      if (name === 'overview') window.__game.overview()
      if (name === 'studio' || name === 'return') window.__game.portrait()
    }, name)
    await page.waitForTimeout(1200)
    if (process.env.PROFILE) {
      await session.send('Profiler.enable')
      await session.send('Profiler.start')
    }
    const startCpu = await taskMs()
    const sample = await page.evaluate(
      async ({ duration, crossing, zooming, peaceful }) => {
        let peakHeap = 0,
          lastZoom = -1
        const times = [],
          g = window.__game,
          startTick = g.desk.state.tick
        const seen = () =>
          g.desk.state.war.army.filter((u) => {
            const p = g.project(u.position, 1)
            return p.x >= 0 && p.x < innerWidth && p.y >= 0 && p.y < innerHeight
          }).length
        const visibleStart = seen()
        const healthBars = () => document.querySelectorAll('.work-pin.health').length
        const layers = () => document.querySelectorAll('.work-pin.health.layered').length
        const barsStart = healthBars(),
          hintedStart = layers()
        let minimum = visibleStart
        await new Promise((resolve) => {
          function frame(now) {
            times.push(now)
            if (times.length % 12 === 1)
              peakHeap = Math.max(peakHeap, performance.memory?.usedJSHeapSize || 0)
            if (zooming) {
              const step = Math.floor((now - times[0]) / 125)
              if (step !== lastZoom) {
                lastZoom = step
                g.lens(step % 16 < 8 ? -2 : 2)
              }
            }
            if (crossing) {
              minimum = Math.min(minimum, seen())
              // Start after camera warm-up. A single column stretches the length of the map.
              if (times.length === 1) {
                const { desk } = g
                const ids = desk.state.war.army.map((u) => u.id)
                for (let i = 0; i < 5; i++) {
                  desk.soldiers.value = ids.slice(i * 60, i * 60 + 60)
                  // Keep Attack-move clear of the Egyptian workers even on Peaceful.
                  desk.march({ x: peaceful ? 105 + 8 * i : 109 + 10 * i, z: -58 })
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
        const { calls, triangles, tick, graphics, inspect, zoom, camera } = window.__game.stats()
        return {
          zoom,
          camera,
          stance: g.desk.state.realm.stance,
          rival: g.desk.state.realm.setup.rival,
          temper: g.desk.state.realm.setup.temper,
          battle: g.desk.state.realm.setup.battle ?? 'raids',
          army: window.__game.desk.state.war.army.length,
          across: crossing ? g.desk.state.war.army.filter((u) => u.position.x > 95).length : undefined,
          visibleStart,
          barsStart,
          hintedStart,
          barsEnd: healthBars(),
          hintedEnd: layers(),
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
          p99: ms[Math.ceil(ms.length * 0.99) - 1],
          worst: ms.at(-1),
          over50: ms.filter((v) => v > 50).length,
          freezes: ms.filter((v) => v >= 500).length,
          peakHeap: peakHeap || null,
          durationMs: times.at(-1) - times[0],
        }
      },
      {
        duration: results.sampleMs,
        crossing: name === 'crossing',
        zooming: name === 'zoom',
        peaceful: process.env.PEACEFUL_CROSSING === '1',
      },
    )
    sample.browserTaskMs = (await taskMs()) - startCpu
    sample.hostLoad = loadavg()[0]
    if (results.matchedStance && (forest || name === 'battle' || name === 'crossing') && sample.stance !== 1)
      throw Error('Opening stance differs in ' + name)
    if (
      name === 'crossing' &&
      (sample.minimum !== 300 || sample.across !== 300 || sample.visibleEnd !== 300 || sample.moving)
    )
      console.warn('Incomplete crossing or units out of frame', sample)
    if (
      name === 'crossing' &&
      process.env.PEACEFUL_CROSSING === '1' &&
      (sample.temper !== 0 ||
        sample.rival !== 1 ||
        sample.minimum !== 300 ||
        sample.across !== 300 ||
        sample.visibleEnd !== 300 ||
        sample.moving ||
        sample.losses ||
        sample.kills)
    )
      throw Error('Expected the entire peaceful formation to arrive together. Sample ' + JSON.stringify(sample))
    if ((forest || name === 'march300') && sample.army !== (forest || 300))
      throw Error('Unexpected crowd size in ' + name)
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
    await enter(terrain)
    await page.waitForSelector('#harbour', { state: 'attached' })
    await page.evaluate(() => {
      document.querySelector('#revision').textContent = 'Benchmark'
      window.advance()
    })
    if (matched) {
      await page.waitForFunction(() => !!window.__game, undefined, { polling: 50 })
      await page.evaluate(position)
    }
    await page.evaluate(() => document.fonts.ready)
    for (const scene of [
      'town',
      'portrait',
      'march300',
      ...(process.env.REVIEW ? ['close', 'wide', 'mixed'] : []),
    ]) {
      if (scene === 'march300') {
        await page.evaluate(() => window.__game.portrait(false))
        await page.evaluate(march, { meadow })
      }
      const snapshot = await page.evaluate(
        async ({ scene, matched }) => {
          const { desk, lens } = window.__game
          if (scene === 'close') lens(-9)
          if (scene === 'wide') lens(24)
          if (scene === 'mixed') {
            lens(-12.5)
            for (const [i, u] of desk.state.war.army.entries()) {
              u.kind = ['guard', 'archer', 'berserker'][i % 3]
              u.hp = [110, 72, 162][i % 3]
            }
            desk.pan(matched ? { x: 19, z: -7 } : { x: 7, z: -4 }, true, 21.5)
          }
          if (scene === 'portrait') window.__game.portrait()
          for (let i = 0; i < 8; i++) window.advance()
          const frame = window.__game.stats()
          // This is a throwaway seeded match. Keep exact poses alongside
          // the render counters so the GPU comparison can reject a changed scene.
          frame.units = desk.state.war.army.map((u) => [u.id, u.kind, u.position.x, u.position.z, u.hp])
          frame.crew = desk.state.workers.map((u) => [u.id, u.position.x, u.position.z, u.job.type])
          frame.stance = desk.state.realm.stance
          if (matched) {
            // Capture the rendered map before the browser composites the HUD.
            // All readbacks are confined to this untimed fixed-clock run.
            const context = document.querySelector('#harbour').getContext('webgl2')
            const width = context.drawingBufferWidth
            const height = context.drawingBufferHeight
            const data = new Uint8Array(width * height * 4)
            context.readPixels(0, 0, width, height, context.RGBA, context.UNSIGNED_BYTE, data)
            const pixels = new Uint32Array(data.buffer)
            if (pixels.every((value) => value === pixels[0])) throw Error('Empty frame for ' + scene)
            const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', data))
            frame.pixelDigest = Array.from(digest, (n) => n.toString(16).padStart(2, '0')).join('')
          }
          return frame
        },
        { scene, matched: !!matched },
      )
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
  // Profile each pass on its own fixed-clock opening, after the reference
  // images. Queries and the small lens changes must never enter the FPS run.
  if (process.env.PASSES && process.env.REVIEW && matched && !process.env.TIMING_ONLY) {
    results.extraPasses = {}
    for (const scene of ['harbour', 'forest300', 'battle']) {
      await enter()
      await page.waitForSelector('#harbour', { state: 'attached' })
      await page.evaluate(() => window.advance())
      await page.waitForFunction(() => !!window.__game, undefined, { polling: 50 })
      if (scene === 'battle') await page.evaluate(skirmish)
      else await page.evaluate(position)
      if (scene === 'forest300') {
        const starts = JSON.parse(execFileSync('bun', ['tools/forest.ts'], { encoding: 'utf8' }))
        await page.evaluate(march, { starts })
      }
      const state = await page.evaluate(() => {
        for (let n = 0; n < 24; n++) window.advance()
        const { desk, stats } = window.__game
        const { zoom, tick, camera } = stats()
        const army = desk.state.war.army
        const rival = desk.state.war.guards
        return { zoom, tick, camera, allies: army.length, rivals: rival.length }
      })
      const passes = await page.evaluate(profilePasses)
      if (!passes.length || (scene === 'forest300' && state.allies !== 300))
        throw Error('Missing draw pass or troops for ' + scene)
      results.extraPasses[scene] = { ...state, passes }
    }
  }
  if (process.env.REPEAT) {
    await enter()
    await page.waitForSelector('#harbour', { state: 'attached' })
    await page.evaluate(() => window.advance())
    await page.waitForFunction(() => !!window.__game, undefined, { polling: 50 })
    results.rounds = []
    results.resources = []
    for (let i = 0; i < Number(process.env.REPEAT); i++) {
      await page.evaluate(skirmish)
      const engaged = await page.evaluate(() => {
        const { desk } = window.__game
        const w = desk.state.war
        if (w.army.length !== 60 || w.guards.length !== 60) throw Error('Expected 120 fighters')
        const start = desk.state.tick
        for (let n = 0; n < 28; n++) window.advance()
        if (desk.state.tick <= start) throw Error('Combat stopped')
        return { allies: w.army.length, rivals: w.guards.length }
      })
      if (!i) await page.screenshot({ path: join(output, 'combat.png') })
      await page.evaluate(() => {
        const w = window.__game.desk.state.war
        w.army.length = w.guards.length = 0
        for (let n = 0; n < 42; n++) window.advance()
      })
      await session.send('HeapProfiler.collectGarbage')
      const heap = (await session.send('Runtime.getHeapUsage')).usedSize
      results.rounds.push(heap)
      const resources = await page.evaluate(() => {
        const { tick, geometries, textures } = window.__game.stats()
        return { tick, geometries, textures }
      })
      results.resources.push({ round: i + 1, ...engaged, ...resources, heap })
    }
  }
  if (errors.length) throw Error(errors.join('\n'))
  results.finished = new Date().toISOString()
  results.complete = true
  await writeFile(join(output, 'report.json'), JSON.stringify(results, null, 2))
} finally {
  await browser?.close()
  await server.close()
}
