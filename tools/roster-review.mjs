// COURT=morocco node tools/roster-review.mjs --match --menus
// Copy the comparison revision's src tree to output/next/before first.
// The snapshot needs a tsconfig.json using jsxImportSource "preact" for TSX dependencies.
// --jobs includes residents, cargo, tool and hammer poses in the same WebGL session.
// --workers-only limits portrait updates to the workers row and includes --jobs.
// --menus also refreshes this court's rows in the three shared command sheets.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
const court = process.env.COURT
const workersOnly = process.argv.includes('--workers-only')
const output = court ? 'output/next/' + court + (workersOnly ? '-workers' : '') : 'output/p11'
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
  const { sheets, counts, atlas, menuRows } = await page.evaluate(
    async ({ court, menus, jobs, workersOnly }) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const {
        settings: { camera: c },
      } = await import('/src/data/harbour.ts')
      const { courtFor, courts } = await import('/src/i18n/registry.ts')
      const { houses, factionSlug } = await import('/src/data/dynasty.ts')
      const { mountedUnit } = await import('/src/selection.ts')
      const rows = await import('/src/data/portraits.ts')
      const id = factionSlug(court),
        owner = houses[id].id,
        art = courtFor(id).art,
        style = art.architecture
      const { frames } = await import('/src/data/voxels.ts')
      const atlas = { vikings: 'fjord', egypt: 'delta', japan: 'petal', mexicana: 'lake' }[court] ?? court
      const portraits =
        { fjord: rows.fjordPortraits, delta: rows.deltaPortraits, petal: rows.portraits }[atlas] ??
        rows.lakePortraits
      const locked = ['range', 'archer', 'catapult', 'mage']
      const civilians = ['workers', 'porter', 'baker', 'weaver', 'carpenter', 'child']
      const references = ['vikings', 'fae', 'axiom']
      const keys = workersOnly ? [...civilians, 'guard', 'archer', 'mage', ...references] : [
        ...portraits.filter((k) => court !== 'japan' || !['hippo', 'fjord'].includes(k)),
        ...['patrol', 'valkyrie', 'herbalist'].filter((k) => !portraits.includes(k)),
        'hangar',
        'airbow',
        'bomber',
        'airlift',
        'boathouse',
        'capital',
        'satellite',
        'stoneWall',
        'turret',
        'porter',
        'baker',
        'weaver',
        'carpenter',
        ...(jobs ? ['child'] : []),
      ]
      async function factory(path) {
        const { model, mount } = await import(path + '/war.ts')
        const { settlement } = await import(path + '/homestead.ts')
        const { townBuilding } = await import(path + '/town.ts')
        const { rampart, segment, makeHull } = await import(path + '/realms.ts')
        const { makeVillager } = await import(path + '/villagers.ts')
        const { flyer } = await import(path + '/flight.ts')
        const sites = [settlement(style, false), settlement(style, true)]
        return (key, rival = false, action = false) => {
          const site = sites[Number(rival)][key]
          if (site) return site.clone()
          if (['boathouse', 'satellite', 'capital'].includes(key))
            return townBuilding(
              art,
              key === 'satellite' ? 'house' : key === 'capital' ? 'hall' : key,
              2,
              rival,
            )
          if (workersOnly && references.includes(key)) {
            const owner = courtFor(factionSlug(key)).art
            const actor = makeVillager('porter', 1, true, owner.villagers, false, owner.architecture)
            if (action) actor.pose(0.32, 'carry', 1)
            return actor.root
          }
          if (civilians.includes(key)) {
            const actor = makeVillager(
              key === 'workers' ? 'fisher' : key,
              1,
              key !== 'child',
              art.villagers,
              false,
              style,
              rival,
            )
            if (typeof action === 'object')
              actor.animate(action.time, action.pose, 0, action.load, action.hammer, true, action.tool)
            else if (action) actor.pose(0.32, key === 'carpenter' || key === 'workers' ? 'work' : 'carry', 1)
            return actor.root
          }
          if (['airbow', 'bomber', 'airlift'].includes(key)) return flyer(owner, key, rival, art)
          if (['wall', 'gate', 'stoneWall', 'turret'].includes(key))
            return rampart(
              5,
              key === 'stoneWall',
              key === 'gate',
              key === 'turret',
              style === 'keep',
              style === 'courtyard',
              style === 'terrace',
              style,
            )
          if (['road', 'bridge', 'temple'].includes(key))
            return segment(key, style === 'keep', style === 'courtyard', style === 'terrace', style)
          if (['ferry', 'fish', 'warship'].includes(key))
            return makeHull(art.ships, ['ferry', 'warship', 'fish'].indexOf(key))
          const role = { herbalist: 1, mounted: 2, patrol: 3, valkyrie: 4, chariot: 2 }[key] ?? 0
          const special = ['fae', 'pelagia', 'axiom'].includes(court)
          const k =
            role === 1
              ? 'seer'
              : role === 3
                ? 'archer'
                : role === 2 && (special || court === 'egypt')
                  ? 'chariot'
                  : role
                    ? 'berserker'
                    : ['fjord', 'sika', 'hippo', 'jaguar'].includes(key)
                      ? 'scout'
                      : key
          const { rig } = model(k, rival, 1, art, role, rival)
          if (action) rig.pose(0.32, 'work', 1)
          const actor = rig.root
          actor.traverse((o) => {
            if (o.isSprite) o.visible = false
          })
          if (mountedUnit(art.units, k, role)) {
            const elephant = court === 'india' && k === 'berserker' && !role
            const beast = mount(
              elephant ? 'elephant' : k === 'scout' || role === 3 ? art.scout : special ? court : 'horse',
            ).horse
            actor.position.y = elephant ? 1.53 : beast.name === 'hippo' ? 0.82 : 0.66
            if (elephant) {
              actor.scale.divideScalar(beast.scale.x)
              actor.position.y /= beast.scale.y
            }
            if (k === 'chariot' && court === 'egypt') actor.position.set(0, 0.63, -1.55)
            return beast.add(actor)
          }
          return actor
        }
      }
      const old = await factory('/output/next/before/render'),
        fresh = await factory('/src/render')
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      const canvas = (w, h) => {
        const a = document.createElement('canvas')
        a.width = w
        a.height = h
        return a
      }
      const sheets = {},
        counts = {}
      const cols = 6,
        lines = Math.ceil(keys.length / cols)
      const img = new Image()
      img.src = '/' + atlas + '-atlas.png'
      await img.decode()
      const sheet = canvas(img.width, img.height),
        pen = sheet.getContext('2d')
      pen.drawImage(img, 0, 0)
      const scene = new T.Scene(),
        sun = new T.DirectionalLight(0xffeed9, 2.4)
      sun.position.set(3, 8, 5)
      scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffdddd, 2.2))
      const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 180)
      function draw(o, pitch, yaw, zoom, icon = false) {
        const center = new T.Box3().setFromObject(o).getCenter(new T.Vector3())
        cam.position
          .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
          .multiplyScalar(52)
          .add(center)
        cam.lookAt(center)
        cam.updateMatrixWorld()
        if (icon) {
          const box = new T.Box3(),
            v = new T.Vector3()
          o.traverseVisible((p) => {
            if (!p.isMesh) return
            const a = p.geometry.attributes.position,
              m = new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse, p.matrixWorld)
            for (let i = 0; i < a.count; i++) box.expandByPoint(v.fromBufferAttribute(a, i).applyMatrix4(m))
          })
          const d = box.getSize(v),
            width = Math.max(d.x, d.y)
          if (!width) throw Error('empty portrait')
          zoom = 1.86 / width
          const focus = box.getCenter(v)
          cam.position.add(new T.Vector3(focus.x, focus.y, 0).applyQuaternion(cam.quaternion))
        }
        cam.zoom = zoom
        cam.updateProjectionMatrix()
        scene.add(o)
        renderer.render(scene, cam)
        scene.remove(o)
        return [renderer.info.render.triangles, renderer.info.render.calls]
      }
      renderer.setSize(64, 64)
      for (const [row, key] of portraits.entries()) {
        if (locked.includes(key) || !keys.includes(key) || (workersOnly && key !== 'workers')) continue
        pen.clearRect(0, row * 64, 384, 64)
        const o = fresh(key)
        for (let j = 0; j < frames; j++) {
          draw(
            o,
            key in courtFor(id).units ? 0.24 : 0.51,
            0.51 - 0.36 * Math.sin((2 * Math.PI * j) / frames),
            1,
            true,
          )
          pen.drawImage(renderer.domElement, j * 64, row * 64)
        }
      }
      sheets.atlas = sheet.toDataURL()
      // Airframe rows follow the aircraft catalogue. Buildings use the court registry.
      // Paint only the requested owner's row, keeping the other courts intact.
      const menuRows = {}
      if (menus) {
        const { airframes, wings } = await import('/src/data/flight.ts')
        const buildings = courts.map((entry) => entry.id)
        const strip = canvas(96 * 5, 96)
        let column = 0
        for (const [file, ids, keys] of [
          ['reading-rooms', buildings, ['library']],
          ['airfields', buildings, ['hangar']],
          ['air-wings', Object.keys(airframes), wings],
        ]) {
          const row = ids.indexOf(owner)
          const base = new Image()
          base.src = '/' + file + '.png'
          await base.decode()
          if (row < 0 || base.width !== 96 * keys.length || base.height !== 96 * ids.length)
            throw Error('Unexpected layout for ' + file)
          const dest = canvas(base.width, base.height)
          const ctx = dest.getContext('2d')
          ctx.drawImage(base, 0, 0)
          ctx.clearRect(0, 96 * row, base.width, 96)
          if (file === 'airfields') {
            scene.clear()
            const key = new T.DirectionalLight(0xffe0b3, 2.67)
            const rim = new T.DirectionalLight(0xc1e8ff, 1.4)
            key.position.set(-9, 14, 6)
            rim.position.set(1, 4, -8)
            scene.add(key, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
            renderer.toneMapping = T.ACESFilmicToneMapping
            renderer.toneMappingExposure = 1.05
          }
          renderer.setSize(288, 288)
          for (const [j, key] of keys.entries()) {
            const model = fresh(key)
            const ground = model.getObjectByName('court-ground')
            if (ground) ground.visible = false
            const [pitch, angle] =
              key === 'library'
                ? [Math.atan2(11, Math.hypot(4, 8)), Math.atan2(4, 8)]
                : key === 'hangar'
                  ? [c.pitch, c.angle]
                  : [0.44, 0.54]
            draw(model, pitch, angle, 1, true)
            ctx.drawImage(renderer.domElement, j * 96, row * 96, 96, 96)
          }
          strip.getContext('2d').drawImage(dest, 0, row * 96, base.width, 96, column * 96, 0, base.width, 96)
          column += keys.length
          menuRows[file] = row
          sheets[file] = dest.toDataURL()
        }
        sheets.menus = strip.toDataURL()
        scene.clear()
        scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffdddd, 2.2))
        renderer.toneMappingExposure = 1
      }
      renderer.toneMapping = T.ACESFilmicToneMapping
      for (const [name, size] of [
        ['play', 160],
        ['detail', 236],
        ['reverse', 144],
      ]) {
        const a = canvas(cols * size * 2, lines * (size + 22)),
          ctx = a.getContext('2d')
        ctx.fillStyle = '#192532'
        ctx.fillRect(0, 0, a.width, a.height)
        ctx.font = 'bold 14px sans-serif'
        const reverse = name === 'reverse'
        scene.background = new T.Color(reverse ? 0xc7d6d3 : 0x263645)
        renderer.setSize(size, size)
        for (const [i, key] of keys.entries()) {
          const pair = [old(key, reverse, reverse), fresh(key, reverse, reverse)]
          const width = Math.max(
            ...pair.map((o) => new T.Box3().setFromObject(o).getSize(new T.Vector3()).length()),
          )
          const zoom =
            name === 'detail' ? 2.41 / width : Math.min((2 * (720 / c.normal)) / size, 2.32 / width)
          const x = (i % cols) * size * 2,
            y = Math.floor(i / cols) * (size + 22)
          for (const [j, obj] of pair.entries()) {
            const metrics = draw(obj, c.pitch, -c.angle + (reverse ? Math.PI + 0.56 : 0), zoom)
            if (name === 'play') counts[key + j] = metrics
            ctx.drawImage(renderer.domElement, x + j * size, y, size - 1, size - 1)
          }
          ctx.fillStyle = locked.includes(key) ? '#84dda1' : '#fff'
          ctx.fillText(key + '   ·   before   /   after', x + 6, y + size + 15)
        }
        sheets[name] = a.toDataURL()
        if (name === 'play') {
          ctx.fillStyle = '#192532'
          for (let i = 0; i < lines; i++) ctx.fillRect(0, i * (size + 22) + size, a.width, 22)
          ctx.filter = 'grayscale(1)'
          ctx.drawImage(a, 0, 0)
          sheets.grey = a.toDataURL()
        }
      }
      if (jobs) {
        const poses = [
          ['Timber', 'porter', { pose: 'carry', load: 'timber' }],
          ['Grain', 'baker', { pose: 'carry', load: 'grain' }],
          ['Ore', 'weaver', { pose: 'carry', load: 'ore' }],
          ['Building', 'carpenter', { pose: 'work', hammer: true }],
          ['Chopping', 'porter', { pose: 'work', tool: 'timber' }],
          ['Hoeing', 'baker', { pose: 'work', tool: 'grain' }],
          ['Mining', 'weaver', { pose: 'work', tool: 'ore' }],
          ['Fishing', 'workers', { pose: 'fish' }],
          ['Running', 'child', { pose: 'walk' }],
        ]
        const size = 192,
          row = size * 2 + 32,
          a = canvas(6 * size, 3 * row),
          ctx = a.getContext('2d')
        ctx.fillStyle = '#192532'
        ctx.fillRect(0, 0, a.width, a.height)
        ctx.font = 'bold 15px sans-serif'
        renderer.setSize(size, size)
        for (const [i, [name, key, pose]] of poses.entries()) {
          const x = (i % 3) * size * 2,
            y = Math.floor(i / 3) * row
          ctx.fillStyle = '#fff'
          ctx.fillText(name + '    ·    before    /    after', x + 12, y + 22)
          for (const [j, time] of [0.12, 0.42].entries()) {
            scene.background = new T.Color(j ? 0xc7d6d3 : 0x263645)
            for (const [k, make] of [old, fresh].entries()) {
              const actor = make(key, !!j, { ...pose, time })
              draw(actor, 0.43, j ? Math.PI + 0.6 : pose.pose === 'work' ? 0.83 : -0.46, 0.97)
              ctx.drawImage(renderer.domElement, x + k * size, y + 32 + j * size, size - 1, size - 1)
            }
          }
        }
        sheets.jobs = a.toDataURL()
        if (workersOnly) {
          // A frontal sequence makes it possible to spot a tool cutting through the face mid-stroke.
          const motions = [
            ...poses.filter(([, , action]) => action.pose === 'work'),
            ['Greeting', 'carpenter', { pose: 'wave', hammer: true }],
            ['Celebration', 'child', { pose: 'celebrate' }],
          ]
          const strip = canvas(6 * size, 2 * motions.length * size)
          const paint = strip.getContext('2d')
          for (const [i, [, key, pose]] of motions.entries()) {
            for (const [k, make] of [old, fresh].entries()) {
              scene.background = new T.Color(k ? 0x263645 : 0x192532)
              for (let j = 0; j < 6; j++) {
                const actor = make(key, false, { ...pose, time: j * 0.11 })
                draw(actor, 0.34, 0.15, 0.92)
                paint.drawImage(renderer.domElement, j * size, (2 * i + k) * size)
              }
            }
          }
          sheets.strokes = strip.toDataURL()
        }
      }
      // Release the sheet renderer before opening the match on this page.
      renderer.dispose()
      renderer.forceContextLoss()
      return { sheets, counts, atlas, menuRows }
    },
    {
      court,
      workersOnly,
      menus: !workersOnly && process.argv.includes('--menus'),
      jobs: workersOnly || process.argv.includes('--jobs'),
    },
  )
  for (const [name, data] of Object.entries(sheets))
    await writeFile(output + '/' + name + '.png', Buffer.from(data.split(',')[1], 'base64'))
  await writeFile(output + '/counts.json', JSON.stringify(counts, null, 2))
  await writeFile('public/' + atlas + '-atlas.png', Buffer.from(sheets.atlas.split(',')[1], 'base64'))
  await writeFile(output + '/menuRows.json', JSON.stringify(menuRows))
  for (const file of Object.keys(menuRows))
    await writeFile('public/' + file + '.png', Buffer.from(sheets[file].split(',')[1], 'base64'))
  await page.addInitScript(() => {
    localStorage.setItem('ravenfjord.graphics', 'low')
    localStorage.setItem('ravenfjord.sound', 'off')
  })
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
        s.sites.push({ kind: 'forge', id: s.nextSite++, x: 17, z: -6, progress: 999, level: 1 })
        for (let i = 0; i < 30; i++) {
          const u = fighter(['guard', 'ram', 'seer', 'warden', 'witch', 'berserker'][i % 6], w.next++, {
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
        // A fresh start can be five ore short of a second forge.
        d.state.stock = { grain: 950, timber: 950, ore: 950 }
        d.select([4, 5])
        d.pan({ x: 36, z: -6 }, true)
        d.choose('forge')
        if (d.plan.value !== 'forge') throw Error('Forge preview did not start')
      })
      await page.waitForTimeout(1400)
      const plot = await page.evaluate(async () => {
        const { placement, snapPlot } = await import('/src/sim/settlement.ts')
        const game = window.__game
        for (let x = 40; x >= 20; x--) {
          for (let z = -12; z < 3; z++) {
            const point = snapPlot({ x, z }, 'forge', game.desk.state)
            const pos = game.project(point)
            if (pos.x > 905 || pos.x < 260 || pos.y < 292 || pos.y > 485) continue
            if (
              !placement(game.desk.state, point, 'forge') &&
              document.elementFromPoint(pos.x, pos.y)?.tagName === 'CANVAS'
            )
              return pos
          }
        }
        throw Error('No visible free plot for the forge')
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
