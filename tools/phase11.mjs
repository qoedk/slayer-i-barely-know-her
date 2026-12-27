// Optional pre-change src snapshot at output/p11/before for matched A/B rows.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
const court = process.env.COURT
const output = court ? 'output/wave/' + court : 'output/p11'
await mkdir(output, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.setDefaultTimeout(120000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  const url = server.resolvedUrls.local[0]
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(url + 'preview.html')
  const { sheets, counts } = await page.evaluate(
    async ({ before, court }) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const {
        settings: { camera: c },
      } = await import('/src/data/harbour.ts')
      const { courtFor } = await import('/src/i18n/registry.ts')
      const { factions, factionSlug } = await import('/src/data/dynasty.ts')
      const jelly = factionSlug('pelagia')
      async function load(path) {
        const { model, mount } = await import(path + '/war.ts')
        const { fjordSite } = await import(path + '/ravenfjord.ts')
        const { townBuilding } = await import(path + '/town.ts')
        return (f, k, r, small, action) => {
          if (k === 'range' || k === 'barracks')
            return f ? townBuilding(courtFor(f).art, k, 1, r) : fjordSite(k, r)
          const { rig, gear } = model(
            f === 1 && k === 'wizard' ? 'solar' : k,
            r,
            1,
            courtFor(f).art,
            0,
            small,
          )
          if (action) {
            rig.pose(0.32, path === '/src/render' && ['archer', 'mage'].includes(k) ? 'aim' : 'work', 1)
            const arm = gear.getObjectByName('throwing-arm')
            if (arm) arm.rotation.x = 1.54
          }
          if (courtFor(f).art.units === 'hippodrome' && k === 'archer') {
            rig.root.position.y = 0.66
            return mount('horse').horse.add(rig.root)
          }
          return rig.root
        }
      }
      const current = await load('/src/render'),
        old = before ? await load(court ? '/output/wave/before/render' : '/output/p11/before/render') : null
      const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      renderer.toneMapping = T.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      const sheets = {},
        counts = {}
      const kinds = ['catapult', 'mage', 'range', 'archer']
      const id = factionSlug(court)
      if (court && (id === undefined || !old)) throw Error('Need a registered court and original source')
      const rows = court
        ? [
            [id, old],
            [id, current],
          ]
        : old
          ? [
              [0, old],
              [0, current],
              [1, old],
              [1, current],
              [jelly, old],
              [jelly, current],
            ]
          : [
              [0, current],
              [1, current],
              [jelly, current],
            ]
      for (const [name, scale, w, h] of [
        ['courts', 720 / c.normal, 192, 188],
        ['play', 720 / c.normal, 192, 188],
        ['detail', 68, 492, 440],
        ['reverse', 46, 336, 300],
        ['action', 48, 358, 314],
        ['family', 720 / c.normal, 192, 188],
      ]) {
        if (court && name === 'courts') continue
        const canvas = document.createElement('canvas'),
          ctx = canvas.getContext('2d')
        const roles =
          name === 'family'
            ? ['ram', 'catapult', 'wizard', 'mage', 'range', 'barracks', 'archer', 'guard']
            : kinds
        const entries = name === 'courts' ? factions.map((f) => [f, current]) : rows
        canvas.width = w * roles.length
        canvas.height = h * entries.length
        renderer.setSize(w, h)
        for (const [j, [f, get]] of entries.entries())
          for (const [i, k] of roles.entries()) {
            const reverse = name === 'reverse',
              action = name === 'action'
            const obj = get(f, k, reverse, reverse, action)
            const scene = new T.Scene(),
              camera = new T.OrthographicCamera(
                -w / 2 / scale,
                w / 2 / scale,
                h / 2 / scale,
                -h / 2 / scale,
                0.05,
                110,
              )
            scene.background = new T.Color(reverse ? 0xc7d6d3 : action ? 0x998e69 : 0x263645)
            const sun = new T.DirectionalLight(0xffe0b3, 2.67),
              rim = new T.DirectionalLight(0xc1e8ff, 1.4)
            sun.position.set(-9, 14, 6)
            rim.position.set(1, 4, -8)
            obj.rotation.y += c.angle + (reverse ? Math.PI : action ? 1 : 0)
            scene.add(sun, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58), obj)
            const centre = new T.Box3().setFromObject(obj).getCenter(new T.Vector3())
            camera.position.set(0, Math.sin(c.pitch) * 36, Math.cos(c.pitch) * 36).add(centre)
            camera.lookAt(centre)
            renderer.render(scene, camera)
            if (name === 'play' || name === 'courts' || reverse)
              counts[[name, j, k]] = [renderer.info.render.triangles, renderer.info.render.calls]
            ctx.drawImage(renderer.domElement, i * w, j * h, w - 1, h - 1)
          }
        sheets[name] = canvas.toDataURL()
        ctx.filter = 'grayscale(1)'
        ctx.drawImage(canvas, 0, 0)
        sheets[name + '-grey'] = canvas.toDataURL()
      }
      // Verify the four HUD rows against the refreshed atlas, at native size.
      const { fjordPortraits, deltaPortraits, lakePortraits, portraits } =
        await import('/src/data/portraits.ts')
      const strip = document.createElement('canvas')
      strip.width = 384
      strip.height = court ? 256 : 768
      const pen = strip.getContext('2d')
      for (const [j, list] of (court
        ? [court === 'japan' ? portraits : lakePortraits]
        : [fjordPortraits, deltaPortraits, lakePortraits]
      ).entries()) {
        const img = new Image()
        img.src = court
          ? '/' + (court === 'japan' ? 'petal' : court === 'mexicana' ? 'lake' : court) + '-atlas.png'
          : j === 2
            ? '/pelagia-atlas.png'
            : j
              ? '/delta-atlas.png'
              : '/fjord-atlas.png'
        await img.decode()
        for (const [i, k] of kinds.entries()) {
          const row = list.indexOf(k)
          if (row < 0) throw Error('Missing portrait ' + k)
          pen.drawImage(img, 0, row * 64, 384, 64, 0, (j * 4 + i) * 64, 384, 64)
        }
      }
      sheets.icons = strip.toDataURL()
      return { sheets, counts }
    },
    { court, before: existsSync((court ? 'output/wave' : output) + '/before/render/war.ts') },
  )
  for (const [name, data] of Object.entries(sheets))
    await writeFile(output + '/' + name + '.png', Buffer.from(data.split(',')[1], 'base64'))
  await writeFile(output + '/counts.json', JSON.stringify(counts, null, 2))
  if (process.argv.includes('--match'))
    for (const faction of court ? [court] : ['vikings', 'egypt', 'pelagia']) {
      const rival = faction === 'vikings' ? 'egypt' : 'vikings'
      await page.goto(url + '?faction=' + faction + '&rival=' + rival + '&terrain=coast&seed=0')
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
      await page.evaluate(async () => {
        const { fighter } = await import('/src/sim/battle.ts')
        const d = window.__game.desk,
          s = d.state,
          w = s.war
        s.court.era = 3
        s.sites.push({ kind: 'range', id: s.nextSite++, x: 17, z: -6, progress: 999, level: 1 })
        for (let i = 0; i < 30; i++) {
          const u = fighter(['archer', 'mage', 'catapult'][i % 3], w.next++, {
            x: 21 + (i % 6) * 2.3,
            z: -10 + Math.floor(i / 6) * 2.7,
          })
          w.army.push(u)
          if (i < 3) d.soldiers.value = [...d.soldiers.value, u.id]
        }
        d.pan({ x: 22, z: -5 }, true)
      })
      await page.waitForTimeout(1400)
      await page.screenshot({ path: output + '/' + faction + '-play.png' })
      await page.evaluate(() => {
        const d = window.__game.desk
        d.click({ type: 'site', id: d.state.sites.at(-1).id }, false, false)
        for (const u of d.state.war.army) {
          u.attack = d.state.tick
          u.aim = { x: u.position.x, z: u.position.z + 6 }
        }
      })
      await page.waitForTimeout(160)
      await page.screenshot({ path: output + '/' + faction + '-shot.png' })
      for (const level of [2, 3, 0]) {
        await page.evaluate((l) => {
          const site = window.__game.desk.state.sites.at(-1)
          site.level = l || 1
          site.progress = l ? 999 : 12
        }, level)
        await page.waitForTimeout(360)
        await page.screenshot({ path: output + '/' + faction + '-level' + level + '.png' })
      }
      await page.evaluate(() => {
        const d = window.__game.desk
        // A fresh start can be five ore short of a second range.
        d.state.stock = { grain: 950, timber: 950, ore: 950 }
        d.select([4, 5])
        d.pan({ x: 36, z: -6 }, true)
        d.choose('range')
        if (d.plan.value !== 'range') throw Error('Range preview did not start')
      })
      await page.waitForTimeout(1400)
      const plot = await page.evaluate(async () => {
        const { placement, snapPlot } = await import('/src/sim/settlement.ts')
        const game = window.__game
        for (let x = 40; x >= 20; x--) {
          for (let z = -12; z < 3; z++) {
            const point = snapPlot({ x, z }, 'range', game.desk.state)
            const pos = game.project(point)
            if (pos.x > 905 || pos.x < 260 || pos.y < 292 || pos.y > 485) continue
            if (
              !placement(game.desk.state, point, 'range') &&
              document.elementFromPoint(pos.x, pos.y)?.tagName === 'CANVAS'
            )
              return pos
          }
        }
        throw Error('No visible free plot for the range')
      })
      await page.mouse.move(plot.x, plot.y)
      await page.waitForTimeout(400)
      await page.screenshot({ path: output + '/' + faction + '-ghost.png' })
    }
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await browser.close()
  await server.close()
}
