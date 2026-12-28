// node tools/garden-review.mjs ../bench/PREVIOUS
// Compare released assets with two extents. Only this local review server varies
// the tuning constant. The shipped game has no command to override it.
import { strict as assert } from 'node:assert'
import { chromium } from '@playwright/test'
import { createServer, preview } from 'vite'
import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const previous = process.argv[2]
assert(previous, 'Supply a built earlier game')
const old = await preview({ build: { outDir: previous }, preview: { host: '127.0.0.1', port: 0 } })
const next = await createServer({
  server: { host: '127.0.0.1', port: 0, open: false, hmr: false },
  plugins: [
    {
      name: 'garden-measurement',
      enforce: 'pre',
      transform(code, id) {
        if (!id.endsWith('/src/data/gardens.ts')) return
        const varied = code.replace(/extra: 0\.(35|5),/, 'extra: globalThis.gardenTest,')
        assert.notEqual(varied, code)
        return { code: varied, map: null }
      },
    },
  ],
})
await next.listen()
const dir = 'output/gardens'
await mkdir(dir, { recursive: true })
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
const names = ['Dandy Lions', 'Higher Jellies', 'Motherboard']
const courts = ['fae', 'pelagia', 'axiom']
const results = []
try {
  if (!process.argv.includes('--sheets-only')) {
    for (const [i, court] of courts.entries()) {
      for (const [key, extra] of [
        ['old', 0],
        ['short', 0.35],
        ['wide', 0.5],
      ]) {
        const b = extra ? next : old
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
        const errors = []
        page.on('pageerror', (err) => errors.push(err.message))
        page.on('console', (m) => {
          if (m.type() === 'error') errors.push(m.text().slice(0, 200))
        })
        try {
          await page.addInitScript((extra) => {
            let seed = 42,
              time = 0,
              queue = []
            Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
            window.gardenTest = extra
            window.requestAnimationFrame = (fn) => queue.push(fn)
            window.advance = (n = 1) => {
              while (n--) {
                const q = queue
                queue = []
                time += 50
                for (const f of q) f(time)
              }
            }
            localStorage.setItem('ravenfjord.graphics', 'low')
            localStorage.setItem('ravenfjord.sound', 'off')
          }, extra)
          await page.goto(
            b.resolvedUrls.local[0] +
              '?seed=0&terrain=vikings&rival=' +
              courts[(i + 1) % 3] +
              '&faction=' +
              court,
          )
          await page.waitForSelector('#harbour', { state: 'attached', timeout: 60000 })
          await page.evaluate(() => window.advance())
          await page.waitForFunction(() => !!window.__game, undefined, { polling: 50 })
          await page.evaluate(() => document.fonts.ready.then(() => true))
          const init = await page.evaluate(async (extra) => {
            const g = window.__game,
              d = g.desk,
              s = d.state
            if (extra) {
              const { gardenRules } = await import('/src/data/gardens.ts')
              if (gardenRules.extra !== extra) throw Error('Incorrect garden coverage')
            }
            window.advance(21)
            d.pan({ x: 22, z: -5.5 }, true, 28)
            window.advance(32)
            d.select([])
            const points = [
              { x: 19, z: -5.5 },
              { x: 25, z: -5.5 },
            ]
            const rejected = []
            if (extra) {
              const { placement } = await import('/src/sim/settlement.ts')
              for (const p of points) {
                const why = placement(s, p, 'house')
                if (why) rejected.push(why)
              }
            }
            const make = (p) => ({ ...p, kind: 'house', id: s.nextSite++, progress: 65 })
            const plots = points.map(make)
            window.houses = plots
            s.sites.push(...plots)
            window.advance(8)
            return {
              zoom: g.stats().zoom,
              rejected,
              projected: points.map((p) => g.project(p, 0)),
              tick: s.tick,
              api: document.getElementById('harbour').dataset.api,
            }
          }, extra)
          assert.equal(init.zoom, 28)
          assert.deepEqual(init.rejected, [])
          const shot = async (label) => {
            await page.screenshot({ path: join(dir, court + '-' + key + '-' + label + '.png') })
          }
          await shot('frame')
          const samples = []
          for (const seconds of [0, 5, 10, 15, 20]) {
            const stage = await page.evaluate((seconds) => {
              const g = window.__game,
                s = g.desk.state
              const base = 80
              s.tick = base + 20 * seconds
              for (const plot of window.houses) Object.assign(plot, { progress: 999, rooted: base })
              window.advance(2)
              return {
                tick: s.tick,
                zoom: g.stats().zoom,
                positions: window.houses.map((h) => g.project(h, 0)),
              }
            }, seconds)
            samples.push(stage)
            await shot(String(seconds))
          }
          await page.evaluate(() => {
            const d = window.__game.desk
            d.pan({ x: 22, z: -5.5 }, true, 14)
            window.advance(32)
          })
          await shot('close')
          if (extra === 0.5) {
            for (const level of [2, 3]) {
              await page.evaluate((level) => {
                window.houses[1].level = level
                window.advance(18)
              }, level)
              await shot('level' + level)
            }
          }
          await page.evaluate(() => {
            const g = window.__game,
              s = g.desk.state
            s.sites = s.sites.filter((q) => q.id !== window.houses[1].id)
            g.desk.pan({ x: 22, z: -5.5 }, true, 28)
            window.advance(56)
          })
          await shot('cleared')
          await page.evaluate(() => {
            const d = window.__game.desk,
              s = d.state
            s.sites = s.sites.filter((q) => q.id !== window.houses[0].id)
            window.advance(56)
          })
          await shot('empty')
          await page.evaluate(() => {
            const d = window.__game.desk
            d.pan({ x: 0, z: -4 }, true, 28)
            window.advance(32)
          })
          await shot('port')
          await page.evaluate(() => {
            const d = window.__game.desk
            d.pan({ x: 22, z: -5.5 }, true, 28)
            window.advance(32)
            d.plan.value = 'house'
          })
          await page.mouse.move(init.projected[0].x, init.projected[0].y)
          await page.evaluate(() => window.advance(4))
          await shot('ghost')
          await page.mouse.move(1100, 211)
          await page.evaluate(() => {
            const d = window.__game.desk,
              s = d.state
            d.plan.value = undefined
            const v = { x: 22, z: -5.5, kind: 'house', id: 871, progress: 999, rooted: 0 }
            s.war.town.sites.push(v)
            window.foe = v
            s.workers[0].position = { x: 22, z: -9 }
            s.chart.fill(255)
            window.advance(12)
          })
          await shot('enemy')
          await page.evaluate(() => {
            const s = window.__game.desk.state
            s.war.town.sites = s.war.town.sites.filter((q) => q.id !== 871)
            window.advance(12)
            s.war.town.sites.push({ ...window.foe, rooted: s.tick })
            window.advance(8)
          })
          await shot('rebuilt')
          if (key === 'wide') {
            await page.evaluate(async () => {
              const { realm, standard } = await import('/src/sim/realm.ts')
              const d = window.__game.desk,
                s = d.state
              s.war.town.sites = s.war.town.sites.filter((q) => q.id !== 871)
              const t = realm({ ...standard, mode: 2 }).towns[0]
              Object.assign(t, { x: 22, z: -8, ally: false, outpost: true, buildings: 2, garden: [0, 0, 0] })
              t.hands = []
              s.realm.towns.push(t)
              window.annex = t
              d.pan(t, true, 28)
              s.chart.fill(255)
              window.advance(56)
            })
            await shot('frontier')
            await page.evaluate(() => {
              const s = window.__game.desk.state
              Object.assign(window.annex, { ally: true, garden: [s.tick, s.tick, s.tick] })
              window.advance(4)
            })
            await shot('changed')
            await page.evaluate(() => {
              window.annex.garden = [0, 0, 0]
              window.advance(6)
            })
            await shot('occupied')
          }
          assert.deepEqual(errors, [])
          results.push({ court, key, extra, init, samples })
          console.log(
            court,
            key,
            init.zoom,
            init.api,
            samples.map((q) => q.tick),
          )
        } finally {
          await page.close()
        }
      }
    }
    await writeFile(join(dir, 'readings.json'), JSON.stringify(results, null, 2))
    for (let i = 0; i < results.length; i += 3)
      for (const step of [1, 2]) assert.deepEqual(results[i].samples, results[i + step].samples)
  }
  const page = await browser.newPage()
  const panels = [
    [
      'reach',
      [
        ['old', '20', 'Earlier'],
        ['short', '20', '35% beyond the plot'],
        ['wide', '20', '50% beyond the plot'],
      ],
      [390, 204, 500, 304],
    ],
    [
      'growth',
      [
        ['wide', 'frame', 'Scaffold'],
        ['wide', '0', 'Just finished'],
        ['wide', '10', 'Halfway'],
        ['wide', '20', 'Mature'],
      ],
      [440, 219, 400, 282],
    ],
    [
      'detail',
      [
        ['short', 'close', '35% at close zoom'],
        ['wide', 'close', '50% at close zoom'],
      ],
      [226, 158, 763, 382],
    ],
    [
      'loss',
      [
        ['wide', '20', 'Both houses'],
        ['wide', 'cleared', 'One remaining'],
        ['wide', 'empty', 'Empty plot'],
      ],
      [390, 204, 500, 304],
    ],
    [
      'shore',
      [
        ['old', 'port', 'Earlier harbour'],
        ['short', 'port', '35% at the quay'],
        ['wide', 'port', '50% at the quay'],
      ],
      [316, 141, 650, 408],
    ],
    [
      'frontier',
      [
        ['wide', 'frontier', 'Rival town'],
        ['wide', 'changed', 'Owner switched'],
        ['wide', 'occupied', 'New ground'],
      ],
      [355, 169, 570, 398],
    ],
    [
      'placement',
      [
        ['old', 'ghost', 'Earlier preview'],
        ['wide', 'ghost', 'Preview'],
        ['wide', 'frame', 'Building'],
        ['wide', '0', 'Complete'],
      ],
      [449, 223, 352, 272],
    ],
    [
      'rebuild',
      [
        ['wide', 'enemy', 'Rival house'],
        ['old', 'rebuilt', 'Earlier replacement'],
        ['wide', 'rebuilt', 'New replacement'],
      ],
      [480, 190, 320, 290],
    ],
    [
      'upgrades',
      [
        ['wide', 'close', 'Level 1'],
        ['wide', 'level2', 'Level 2'],
        ['wide', 'level3', 'Level 3'],
      ],
      [489, 162, 500, 375],
    ],
  ]
  for (const [key, columns, cut] of panels) {
    const images = []
    for (const court of courts) {
      const rows = []
      for (const [variant, frame] of columns) {
        const path = join(dir, court + '-' + variant + '-' + frame + '.png')
        rows.push('data:image/png;base64,' + (await readFile(path)).toString('base64'))
      }
      images.push(rows)
    }
    const output = await page.evaluate(
      async ({ images, names, cut, labels }) => {
        const [x, y, w, h] = cut,
          bar = 42
        const c = document.createElement('canvas'),
          g = c.getContext('2d')
        c.width = (w + 6) * labels.length + 10
        c.height = (h + bar) * names.length + 10
        g.fillStyle = '#111924'
        g.fillRect(0, 0, c.width, c.height)
        g.font = '600 17px system-ui'
        for (const [i, row] of images.entries()) {
          for (const [j, data] of row.entries()) {
            const origin = 8 + j * (w + 6),
              top = i * (h + bar)
            const image = new Image()
            image.src = data
            await image.decode()
            g.fillStyle = j === row.length - 1 ? '#91ebd3' : '#ffedcd'
            g.fillText(names[i] + '   ·   ' + labels[j], origin + 5, top + 27)
            g.drawImage(image, x, y, w, h, origin, top + bar, w, h)
          }
        }
        const colour = c.toDataURL('image/jpeg', 0.895)
        g.globalCompositeOperation = 'saturation'
        g.fillStyle = 'black'
        g.fillRect(0, 0, c.width, c.height)
        g.globalCompositeOperation = 'source-over'
        g.fillStyle = '#141414'
        for (let i = 0; i < names.length; i++) g.fillRect(0, i * (h + bar), c.width, bar)
        return { colour, plain: c.toDataURL('image/jpeg', 0.88) }
      },
      { images, names, cut, labels: columns.map((p) => p[2]) },
    )
    for (const [variant, src] of Object.entries(output))
      await writeFile(
        join(dir, key + (variant === 'plain' ? '-plain' : '') + '.jpg'),
        Buffer.from(src.split(',')[1], 'base64'),
      )
  }
} finally {
  await browser.close()
  await next.close()
  await old.close()
}
