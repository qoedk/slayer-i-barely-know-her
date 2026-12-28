// Local production assets and disposable browser contexts only.
// node tools/laptop-profile.mjs dist output/folder [idle|fae|atlantis] [seconds] [as-shipped|default] [--mac-ac|--mac-battery] [--meter-stage=pause]
import { nextReading, powerBetween, readMeter } from './mac-power.mjs'
import { chromium } from '@playwright/test'
import { preview } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'
import { loadavg } from 'node:os'
import { strict as assert } from 'node:assert'

const [, , outDir = 'dist', output = 'test-results/laptop', scene = 'idle', length, hint = 'as-shipped'] =
  process.argv
const ac = process.argv.includes('--mac-ac')
const battery = process.argv.includes('--mac-battery')
if (ac && battery) throw Error('Choose a single Mac power source')
const source = battery ? 'battery' : ac ? 'ac' : undefined
// To limit time on battery, a single stage can span a meter interval
// while the rest keep the short, matched wall-clock durations.
const stage = process.argv.find((s) => s.startsWith('--meter-stage='))?.split('=')[1]
if (
  stage !== undefined &&
  (!source || scene !== 'idle' || !['menu', 'harbour', 'pause', 'options', 'resumed'].includes(stage))
)
  throw Error('Unknown power measurement stage')
const matched =
  scene === 'idle' && process.env.MATCH_OPENINGS
    ? JSON.parse(await readFile(process.env.MATCH_OPENINGS, 'utf8'))
    : null
const seconds = Number(length ?? (scene === 'idle' ? 8 : 3600))
if (
  !['idle', 'fae', 'atlantis'].includes(scene) ||
  !['as-shipped', 'default'].includes(hint) ||
  !Number.isFinite(seconds) ||
  seconds <= 0
)
  throw Error('Invalid scene, duration or GPU hint')
await mkdir(output, { recursive: true })
const server = await preview({ build: { outDir }, preview: { host: '127.0.0.1', port: 0 } })
const url = server.resolvedUrls.local[0]
const graphics = process.env.QUALITY ?? 'medium'
const report = {
  started: new Date().toISOString(),
  startingLoad: loadavg()[0],
  source,
  stage,
  scene,
  seconds,
  hint,
  graphics,
  viewport: { width: 1280, height: 720 },
  errors: [],
  windows: [],
}
const save = () => writeFile(join(output, 'measurements.json'), JSON.stringify(report, null, 2))
// For the optional Mac runs, sample only the isolated test instance.
// Keep process IDs in memory. Report the largest renderer and GPU process
// separately because adding resident sets would double-count shared pages.
async function resident(session) {
  const { processInfo } = await session.send('SystemInfo.getProcessInfo')
  const ids = processInfo.filter((p) => ['renderer', 'gpu'].includes(p.type.toLowerCase())).map((p) => p.id)
  if (!ids.length || !ids.every((id) => Number.isSafeInteger(id) && id > 0)) return {}
  const rows = execFileSync('/bin/ps', ['-p', ids.join(','), '-o', 'pid=,rss='], { encoding: 'utf8' })
  const sizes = new Map(
    rows
      .trim()
      .split('\n')
      .map((line) => line.trim().split(/\s+/).map(Number)),
  )
  const peak = (type) =>
    Math.max(
      0,
      ...processInfo.filter((p) => p.type.toLowerCase() === type).map((p) => sizes.get(p.id) || 0),
    ) / 1024 || null
  return { rendererMiB: peak('renderer'), gpuProcessMiB: peak('gpu') }
}

let browser
try {
  browser = await chromium.launch({
    channel: process.env.PW_BROWSER ?? 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
  })
  const page = await browser.newPage({ viewport: report.viewport })
  report.browser = browser.version()
  page.on('pageerror', (e) => report.errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') report.errors.push(m.text().slice(0, 200))
  })
  const monitor = source && scene !== 'idle' ? await browser.newBrowserCDPSession() : null
  const session = await page.context().newCDPSession(page)
  await session.send('Performance.enable')
  await page.addInitScript(
    ({ graphics, hint }) => {
      localStorage.setItem('ravenfjord.graphics', graphics)
      // Count only frames the page asks for. The measurement harness uses
      // the unwrapped browser callback for its input latency probe.
      const native = requestAnimationFrame.bind(window)
      const probe = (window.laptop = {
        native,
        wakes: 0,
        loops: 0,
        audio: null,
        last: 0,
        stalls: [],
        peak: 0,
      })
      window.requestAnimationFrame = (callback) =>
        native((now) => {
          // After reloading a long match, compare the checkpoint with
          // live data before the very first simulation update.
          if (window.expectedSlot && !probe.restore && window.__game) {
            const saved = window.expectedSlot
            const s = window.__game.desk.state
            const equal = (read) => JSON.stringify(read(s)) === JSON.stringify(read(saved.state))
            // Compare the entire persisted state too. Only the two typed
            // maps use a different JSON representation. The game discards
            // transient popups and audio events when it takes a snapshot.
            const restored = {
              ...s,
              chart: Array.from(s.chart),
              memory: Array.from(s.memory),
              notices: [],
              war: { ...s.war, events: [] },
            }
            const keys = new Set([...Object.keys(saved.state), ...Object.keys(restored)])
            probe.restoreDifferences = [...keys].filter(
              (key) => JSON.stringify(restored[key]) !== JSON.stringify(saved.state[key]),
            )
            probe.restore = {
              tick: saved.state.tick,
              completeState: probe.restoreDifferences.length === 0,
              sameMatch: saved.gameId === new URL(location.href).searchParams.get('game'),
              sameTick: saved.state.tick === s.tick,
              setup: equal((g) => g.realm.setup),
              resources: equal((g) => g.stock),
              deposits: equal((g) => g.nodes.map((n) => [n.kind, n.amount, n.recover])),
              workers: equal((g) => g.workers.map((u) => [u.id, u.position, u.job, u.hp, u.cargo])),
              army: equal((g) =>
                g.war.army.map((u) => [
                  u.id,
                  u.kind,
                  u.position,
                  u.hp,
                  u.action,
                  u.path,
                  u.pending,
                  u.station,
                ]),
              ),
              stance: equal((g) => g.realm.stance),
            }
            window.expectedSlot = null
          }
          probe.wakes++
          if (probe.last && now > probe.last) probe.stalls.push(now - probe.last)
          probe.last = now
          if (probe.wakes % 30 === 0)
            probe.peak = Math.max(probe.peak, performance.memory?.usedJSHeapSize ?? 0)
          callback(now)
          if (probe.watchArmy && probe.wakes % 30 === 0) {
            const g = window.__game
            const count = g.desk.state.war.army.filter((u) => {
              const { x, y } = g.project(u.position, 1)
              return x >= 0 && x < innerWidth && y >= 0 && y < innerHeight
            }).length
            probe.minimum = Math.min(probe.minimum ?? count, count)
          }
        })
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.loop && this.loopStart > 0) {
          probe.audio = this.context
          probe.loops++
        }
        return start.apply(this, args)
      }
      if (hint === 'default') {
        const get = HTMLCanvasElement.prototype.getContext
        HTMLCanvasElement.prototype.getContext = function (id, options, ...args) {
          if (this.id === 'harbour' && id === 'webgl2') options = { ...options, powerPreference: 'default' }
          return get.call(this, id, options, ...args)
        }
      }
    },
    { graphics, hint },
  )
  async function snapshot() {
    const { metrics } = await session.send('Performance.getMetrics')
    const m = Object.fromEntries(metrics.map((v) => [v.name, v.value]))
    const reading = await page.evaluate(() => {
      const p = window.laptop,
        g = window.__game,
        s = g?.desk.state
      const stats = g?.stats()
      const intervals = p.stalls.splice(0).sort((a, b) => a - b)
      const percentile = (f) => intervals[Math.ceil(intervals.length * f) - 1] ?? null
      const peak = p.peak
      const minimum = p.minimum ?? null
      p.peak = 0
      p.minimum = undefined
      // Exclude the gap between samples (a pause, navigation or screenshot).
      p.last = 0
      return {
        ms: performance.now(),
        wakes: p.wakes,
        minimum,
        loops: p.loops,
        audio: p.audio?.currentTime ?? null,
        sound: p.audio?.state,
        tick: s?.tick ?? 0,
        frames: stats?.frameCount ?? 0,
        stock: stats?.stock,
        army: s?.war.army.length,
        active: s?.war.army.filter((u) => u.path.length).length,
        left: s?.war.army.length ? Math.min(...s.war.army.map((u) => u.position.x)) : null,
        right: s?.war.army.length ? Math.max(...s.war.army.map((u) => u.position.x)) : null,
        workers: s?.workers.map((u) => u.job.type),
        zoom: stats?.zoom,
        camera: stats?.camera,
        calls: stats?.calls,
        triangles: stats?.triangles,
        geometries: stats?.geometries,
        textures: stats?.textures,
        peakHeap: peak || null,
        p50: percentile(0.5),
        p95: percentile(0.95),
        p99: percentile(0.99),
        worst: intervals.at(-1) ?? null,
        over50: intervals.filter((v) => v > 50).length,
        freezes: intervals.filter((v) => v >= 500).length,
      }
    })
    return { ...reading, hostLoad: loadavg()[0], heap: m.JSHeapUsedSize, taskMs: 1000 * m.TaskDuration }
  }
  // Short energy trials start and end on a meter update. Long trials keep
  // their ordinary 30-second windows and retain whole meter intervals
  // inside the match. Losing that power source invalidates only the energy estimate.
  const mean = battery ? 'meanBattery' : 'meanAC'
  let previous, first
  function sampleLongSession() {
    if (!source || scene === 'idle' || report.meterError) return
    try {
      const current = readMeter(source)
      if (previous && current.count !== previous.count) {
        if (first) report[mean] = powerBetween(first, current)
        else first = current
      }
      previous = current
    } catch (e) {
      report.meterError = e.message
      delete report[mean]
      console.warn('Stopped reading power', source, report.meterError)
    }
  }
  async function measure(label, duration) {
    const start =
      source && scene === 'idle' && (!stage || label === stage)
        ? await nextReading(readMeter(source))
        : undefined
    const from = await snapshot()
    let power
    if (start) {
      // Some power-source changes trigger an extra, short update.
      const end = await nextReading(start, 50)
      power = powerBetween(start, end)
      console.log(source, label, power.seconds, power.readings, power.watts)
    } else await page.waitForTimeout(duration * 1000)
    const to = await snapshot()
    sampleLongSession()
    if (monitor && !report.noResidentData) {
      try {
        Object.assign(to, await resident(monitor))
      } catch {
        report.noResidentData = true
      }
    }
    const delta = Object.fromEntries(
      ['wakes', 'tick', 'frames', 'taskMs', 'ms', 'audio'].map((k) => [
        k,
        to[k] === null ? null : to[k] - from[k],
      ]),
    )
    report.windows.push({ label, delta, to, power })
    console.log(
      label,
      Math.round(delta.ms),
      delta.tick,
      delta.wakes,
      Math.round(delta.taskMs),
      Math.round(to.heap / 1e6),
    )
    await save()
    assert.deepEqual(report.errors, [])
    return delta
  }
  await page.goto(url + '?menu')
  await page.waitForSelector('dialog[open]')
  report.revision = await page.locator('#revision').textContent()
  report.menuReadyMs = await page.evaluate(() => performance.now())
  if (scene === 'idle') await measure('menu', seconds)
  const fixture = matched
    ? { raw: matched.slots.idle }
    : scene === 'idle'
      ? null
      : JSON.parse(execFileSync('bun', ['tools/soak.ts', scene], { encoding: 'utf8' }))
  const ticket = await page.evaluate(
    ({ name, fixture }) => {
      const id = crypto.randomUUID()
      const setup = {
        seed: name === 'idle' ? 0 : 981,
        mode: 0,
        temper: 0,
        speed: 1,
        personality: 0,
        patron: 0,
        faction: name === 'fae' ? 17 : name === 'atlantis' ? 7 : 0,
        rival: 1,
        terrain: name === 'fae' ? 4 : 0,
      }
      if (fixture) localStorage.setItem('ravenfjord.saga.2.1', fixture.raw)
      sessionStorage.setItem(
        'ravenfjord.saga.2.launch.' + id,
        JSON.stringify(fixture ? { slot: 1 } : { setup }),
      )
      return '?game=' + id
    },
    { name: scene, fixture },
  )
  await page.goto(url + ticket)
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 120000 })
  if (matched) {
    report.opening = matched.source
    await page.evaluate(() => window.__game.desk.pan({ x: 7, z: -4 }, true, 28))
    // The old camera starts at 21.5 and eases towards the common span.
    await page.waitForFunction(() => Math.abs(window.__game.stats().zoom - 28) < 0.0005)
    await page.waitForTimeout(1200)
  }
  report.start = await snapshot()
  if (matched) assert.ok(Math.abs(report.start.zoom - 28) < 0.001)
  report.contextPreference = await page.evaluate(
    () =>
      document.querySelector('#harbour').getContext('webgl2')?.getContextAttributes()?.powerPreference ??
      null,
  )
  await page.evaluate(() => document.fonts.ready.then(() => true))
  await page.mouse.click(556, 302)
  await page.waitForFunction(() => window.laptop.audio?.state === 'running', undefined, { timeout: 60000 })
  const setup = await page.evaluate(() => window.__game.desk.state.realm.setup)
  report.setup = setup
  if (scene === 'idle') {
    await measure('harbour', seconds)
    const samples = []
    for (const id of [4, 5, 4, 5, 4, 5]) {
      // Record from delivery of the pointer event until the next rendered
      // frame that shows exactly this selection. Excludes display scanout.
      const spot = await page.evaluate((id) => {
        const { native } = window.laptop,
          g = window.__game
        window.laptop.clicked = new Promise((resolve) => {
          addEventListener(
            'pointerdown',
            (e) => {
              const before = g.stats().frameCount
              const poll = () => {
                const now = g.stats()
                if (now.frameCount > before && now.selected.length === 1 && now.selected[0] === id)
                  resolve(performance.now() - e.timeStamp)
                else if (performance.now() - e.timeStamp > 2500) resolve(null)
                else native(poll)
              }
              native(poll)
            },
            { once: true, capture: true },
          )
        })
        return g.worker(id)
      }, id)
      await page.mouse.click(spot.x, spot.y)
      samples.push(await page.evaluate(() => window.laptop.clicked))
      console.log(
        'input',
        id,
        spot,
        samples.at(-1),
        await page.evaluate(() => window.__game.stats().selected),
      )
      if (samples.length === 1) await page.screenshot({ path: join(output, 'worker.png') })
      await page.waitForTimeout(400)
    }
    report.inputMs = samples
    await page.keyboard.press('p')
    await page.getByRole('button', { name: 'Resume', exact: true }).waitFor()
    await page.waitForTimeout(700)
    assert.equal((await measure('pause', seconds)).tick, 0)
    await page.getByRole('button', { name: 'Options', exact: true }).click()
    await page.waitForTimeout(500)
    assert.equal((await measure('options', seconds)).tick, 0)
    await page.getByRole('button', { name: 'Back', exact: true }).click()
    const before = await snapshot()
    await page.getByRole('button', { name: 'Resume', exact: true }).click()
    await page.waitForFunction((t) => window.__game.desk.state.tick > t, before.tick)
    report.resumeMs = (await snapshot()).ms - before.ms
    assert.ok((await measure('resumed', seconds)).tick > 0)
  } else {
    sampleLongSession()
    await runLong(page, scene, seconds, measure, fixture.goals)
    await page.screenshot({ path: join(output, 'end.png') })
    await page.keyboard.press('p')
    await page.waitForSelector('.match[open]')
    const final = await snapshot()
    report.final = final
    await page.getByRole('button', { name: 'Resume', exact: true }).click()
    await page.waitForFunction((t) => window.__game.desk.state.tick > t, final.tick)
    await page.addInitScript(() => {
      window.expectedSlot = JSON.parse(localStorage.getItem('ravenfjord.saga.2.4'))
    })
    await page.reload()
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
    report.restored = await snapshot()
    const back = await page.evaluate(() => window.__game.desk.state.realm.setup)
    assert.deepEqual(back, setup)
    report.checkpoint = await page.evaluate(() => window.laptop.restore)
    report.changedFields = await page.evaluate(() => window.laptop.restoreDifferences)
    assert.ok(report.checkpoint?.tick >= final.tick, 'Expected a current saved game on reload')
    assert.deepEqual(report.changedFields, [], 'Saved state changed before the first tick')
    assert.ok(report.restored.tick >= report.checkpoint.tick)
    for (const [field, matches] of Object.entries(report.checkpoint))
      if (field !== 'tick') assert.equal(matches, true, 'Reload mismatch for ' + field)
    assert.equal(report.windows.length, Math.ceil(seconds / 30))
    assert.equal(final.loops, 1)
    assert.equal(final.sound, 'running')
    assert.ok(report.windows.every(({ to }) => to.loops === 1 && to.sound === 'running'))
    if (scene === 'atlantis' && seconds >= 120) {
      for (const resource of ['grain', 'timber', 'ore']) {
        assert.ok(final.stock[resource] > report.start.stock[resource], resource + ' did not grow')
        assert.ok(report.restored.stock[resource] >= report.start.stock[resource])
      }
      if (seconds >= 3600) assert.ok(final.stock.timber > report.windows[59].to.stock.timber)
    } else if (scene === 'fae') {
      assert.equal(report.start.army, 52)
      assert.equal(final.army, report.start.army)
      const midpoint = (fixture.goals[0].x + fixture.goals[1].x) / 2
      report.crossings = report.windows.filter(({ to }, i) =>
        i % 2 ? to.right < midpoint : to.left > midpoint,
      ).length
      assert.equal(report.restored.army, final.army)
      if (seconds === 3600) assert.equal(report.crossings, 120, 'Formation did not complete every crossing')
    }
  }
  assert.deepEqual(report.errors, [])
  report.finished = new Date().toISOString()
  report.complete = true
} finally {
  await save()
  await browser?.close()
  await server.close()
}

async function runLong(page, scene, seconds, measure, goals) {
  if (scene === 'atlantis') {
    await page.evaluate(() => {
      const d = window.__game.desk
      const ids = d.state.workers.map((w) => w.id)
      for (const [i, res] of ['grain', 'timber', 'ore', 'timber'].entries()) {
        d.select([ids[i]])
        d.gather(res)
      }
      d.select([])
    })
    await page.waitForFunction(() => window.__game.desk.state.workers.some((w) => w.job.type === 'gather'))
  }
  if (scene === 'fae') {
    await page.evaluate(() => {
      const d = window.__game.desk
      d.rally()
      d.pan(d.formation(), true, 34)
      d.rally()
    })
    await page.waitForFunction(() => {
      const g = window.__game
      const p = g.project(g.desk.formation(), 1)
      return Math.abs(p.x - innerWidth / 2) < 10 && Math.abs(p.y - innerHeight / 2) < 20
    })
    await page.evaluate(() => {
      window.laptop.watchArmy = true
    })
  }
  // Exclude the time spent issuing orders, taking screenshots and
  // writing results from the requested duration of measured play.
  for (let i = 0; i < Math.ceil(seconds / 30); i++) {
    if (scene === 'atlantis' && i === 60) {
      // The first grove is finite. Ask the same workers to return to
      // timber once it has had time to regrow, with full stores.
      await page.evaluate(() => {
        const d = window.__game.desk
        d.select([d.state.workers[1].id, d.state.workers[3].id])
        d.gather('timber')
        d.select([])
      })
    }
    if (scene === 'fae') {
      const size = await page.evaluate(
        (goal) => {
          const d = window.__game.desk
          // A march releases tracking. Use the same command as the
          // army shortcut to keep following the formation in play.
          d.march(goal)
          d.rally()
          return d.soldiers.value.length
        },
        goals[(i + 1) % 2],
      )
      assert.equal(size, 52)
      await page.waitForFunction(() => window.__game.desk.state.war.army.some((u) => u.path.length))
    }
    const duration = Math.min(30, seconds - i * 30)
    const sample = await measure('play-' + (i + 1), duration)
    assert.ok(sample.tick > 0)
    if (i === 0) await page.screenshot({ path: join(output, 'in-game.png') })
  }
}
