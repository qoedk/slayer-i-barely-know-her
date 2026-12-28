// Compare the previous renderer with the working copy. See docs/FANTASY_WORKERS.md.
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'

const output = 'output/workers'
await mkdir(output, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, open: false } })
await server.listen()
const browser = await chromium.launch({
  channel: 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  const film = process.argv.includes('--film')
  if (film) {
    await mkdir(output + '/frames', { recursive: true })
    await page.exposeFunction('saveWorkers', async (n, data) => {
      if (!Number.isInteger(n) || n < 0 || n >= 144) throw Error('Unexpected frame')
      await writeFile(
        output + '/frames/' + String(n).padStart(3, '0') + '.png',
        Buffer.from(data.split(',')[1], 'base64'),
      )
    })
  }
  const result = await page.evaluate(async (film) => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { makeVillager: old } = await import('/output/workers/before/src/render/villagers.ts')
    const { makeVillager: current } = await import('/src/render/villagers.ts')
    const { courtFor } = await import('/src/i18n/registry.ts')
    const { gameTitle } = await import('/src/i18n/title.ts')
    const { factionSlug } = await import('/src/data/dynasty.ts')
    const { settings } = await import('/src/data/harbour.ts')
    const { lakePortraits } = await import('/src/data/portraits.ts')
    const { frames } = await import('/src/data/voxels.ts')
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const light = new T.DirectionalLight(0xffe0b3, 2.67)
    light.position.set(-9, 14, 6)
    const rim = new T.DirectionalLight(0xc1e8ff, 1.4)
    rim.position.set(1, 4, -8)
    const scene = new T.Scene()
    scene.add(light, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
    const { pitch, normal, distance } = settings.camera
    const people = ['vikings', 'fae', 'pelagia', 'axiom']
    const courts = people.map((key) => courtFor(factionSlug(key)))
    const names = ['Ravenfjord', 'Dandy Lions', 'Higher Jellies', 'Motherboard']
    const action = [
      ['Idle', 'fisher', 'idle'],
      ['Rear', 'fisher', 'walk', undefined, false, 3.14],
      ['Build', 'carpenter', 'work', undefined, true, -0.75],
      ['Timber', 'porter', 'carry', 'timber'],
      ['Grain', 'baker', 'carry', 'grain', false, 0.9],
      ['Ore', 'weaver', 'carry', 'ore', false, 2.8],
      ['Fell', 'porter', 'work', 'timber', false, -1.08],
      ['Mine', 'weaver', 'work', 'ore', false, 0.97],
      ['Reap', 'baker', 'work', 'grain', false, -0.82],
    ]
    const images = {},
      records = []
    function canvas(w, h) {
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      return c
    }
    function draw(root, pixels, scale, angle) {
      const span = pixels / scale
      const cam = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.05, 110)
      cam.position.set(0, 0.72 + distance * Math.sin(pitch), distance * Math.cos(pitch))
      cam.lookAt(0, 0.72, 0)
      root.rotation.y = angle
      cam.updateProjectionMatrix()
      scene.add(root)
      renderer.render(scene, cam)
      scene.remove(root)
      return renderer.domElement
    }
    function person(i, make, role, seed = 4) {
      const { villagers, architecture } = courts[i].art
      return make(role, seed, true, villagers, false, architecture)
    }
    const workers = courts.map((_, i) =>
      [old, current].map((make) => action.map(([, role]) => person(i, make, role))),
    )
    for (const [size, scale, description] of [
      [74, 720 / normal, 'Playing zoom · 1280 × 720, span 28'],
      [176, 76, 'Close detail · same scale for every worker'],
    ]) {
      const cell = size === 74 ? 104 : size,
        left = 206
      const sheet = canvas(left + action.length * cell + 12, 82 + 8 * cell + 10)
      const g = sheet.getContext('2d')
      renderer.setSize(size, size, false)
      g.fillStyle = '#111924'
      g.fillRect(0, 0, sheet.width, sheet.height)
      g.fillStyle = '#f8dd9e'
      g.font = '600 22px system-ui'
      g.fillText(description, 16, 30)
      g.font = '600 15px system-ui'
      g.textAlign = 'center'
      action.forEach(([label], i) => g.fillText(label, left + (i + 0.5) * cell, 63))
      for (const [i, title] of names.entries()) {
        for (const [k, actors] of workers[i].entries()) {
          const y = 78 + (i * 2 + k) * cell
          g.fillStyle = i % 2 ? '#25313d' : '#1b2533'
          g.fillRect(12, y, sheet.width - 24, cell)
          if (k === 1) {
            g.fillStyle = '#344554'
            g.fillRect(left, y, sheet.width - left - 14, 1)
          }
          g.textAlign = 'left'
          g.font = '600 17px system-ui'
          g.fillStyle = '#fff3d0'
          g.fillText(title, 24, y + cell / 2 - 5)
          g.font = '14px system-ui'
          g.fillStyle = k ? '#8fe9ce' : '#c3cad4'
          g.fillText(
            i ? (k ? 'Updated' : 'Earlier') : k ? 'Control after' : 'Control before',
            24,
            y + cell / 2 + 17,
          )
          for (const [j, actor] of actors.entries()) {
            const [, role, pose, material, build, angle = 0.35] = action[j]
            const at = pose === 'work' ? 0.302 : 0.51
            actor.animate(
              at,
              pose,
              0,
              pose === 'carry' ? material : undefined,
              !!build,
              true,
              pose === 'work' ? material : undefined,
            )
            const c = draw(actor.root, size, scale, angle)
            g.drawImage(c, left + j * cell + (cell - size) / 2, y + (cell - size) / 2)
            records.push({
              court: people[i],
              candidate: !!k,
              role,
              pose,
              size,
              calls: renderer.info.render.calls,
              triangles: renderer.info.render.triangles,
            })
          }
        }
      }
      const key = size === 74 ? 'playing' : 'detail'
      images[key] = sheet.toDataURL('image/png')
      g.globalCompositeOperation = 'saturation'
      g.fillStyle = '#000'
      g.fillRect(0, 0, sheet.width, sheet.height)
      g.globalCompositeOperation = 'source-over'
      g.fillStyle = '#161616'
      g.fillRect(0, 0, left, sheet.height)
      g.fillRect(0, 0, sheet.width, 78)
      images[key + '-plain'] = sheet.toDataURL('image/png')
    }
    // A mirror match uses the same outfit on each side. Keep the occupation,
    // cargo, age and pose identical and vary only the allegiance.
    const teams = canvas(1140, 68 + 3 * 144)
    const brush = teams.getContext('2d')
    brush.fillStyle = '#111924'
    brush.fillRect(0, 0, teams.width, teams.height)
    brush.fillStyle = '#f8dd9e'
    brush.font = '600 19px system-ui'
    brush.fillText('Mirror match    /    friendly then rival in each pair', 18, 28)
    brush.font = '600 14px system-ui'
    for (const [j, label] of [
      'Timber at span 28',
      'Ore at span 28',
      'Porter from the front',
      'Weaver from behind',
    ].entries()) {
      brush.textAlign = 'center'
      brush.fillText(label, 180 + 240 * j + 120, 54)
    }
    for (const i of [1, 2, 3]) {
      const { villagers, architecture } = courts[i].art
      const y = 68 + 144 * (i - 1)
      brush.fillStyle = i % 2 ? '#25313d' : '#1b2533'
      brush.fillRect(10, y, teams.width - 20, 140)
      brush.fillStyle = '#ffedcd'
      brush.textAlign = 'left'
      brush.font = '600 17px system-ui'
      brush.fillText(names[i], 18, y + 75)
      for (let j = 0; j < 4; j++)
        for (const rival of [false, true]) {
          const actor = current(j % 2 ? 'weaver' : 'porter', 4, true, villagers, false, architecture, rival)
          actor.animate(1.2, 'carry', 0, j % 2 ? 'ore' : 'timber')
          renderer.setSize(120, 120, false)
          const angle = (j % 2 ? Math.PI : 0) + 0.4
          brush.drawImage(
            draw(actor.root, 120, j < 2 ? 720 / normal : 62, angle),
            180 + j * 240 + 120 * Number(rival),
            y + 9,
          )
        }
    }
    images['teams'] = teams.toDataURL()
    // Put the silhouette beside a guard and archer. The last two shots test
    // civilians scaled by the port’s own resident settings.
    const { model } = await import('/src/render/war.ts')
    const columns = ['Lift', 'Strike', 'Logs', 'Ore', 'Fish', 'Child', 'Archer', 'Guard']
    const details = [1, 2, 3].map((i) => {
      const resident = (role) =>
        current(role, 4, false, courts[i].art.villagers, false, courts[i].art.architecture)
      const soldier = (k) => model(k, true, 4, courts[i].art).rig
      return [
        person(i, current, 'carpenter'),
        person(i, current, 'carpenter'),
        person(i, current, 'porter'),
        person(i, current, 'weaver'),
        resident('fisher'),
        resident('child'),
        soldier('archer'),
        soldier('guard'),
      ]
    })
    // Windup and impact are synchronized to the same carpenter seed.
    const size = 168,
      x0 = 177,
      y0 = 68
    const actionSheet = canvas(x0 + size * columns.length + 12, y0 + size * 6 + 10)
    const pen = actionSheet.getContext('2d')
    pen.fillStyle = '#111924'
    pen.fillRect(0, 0, actionSheet.width, actionSheet.height)
    pen.fillStyle = '#f8dd9e'
    pen.font = '600 21px system-ui'
    pen.fillText('Work, residents and the nearest military silhouettes', 16, 29)
    pen.font = '600 15px system-ui'
    pen.textAlign = 'center'
    columns.forEach((value, i) => pen.fillText(value, x0 + (i + 0.5) * size, 55))
    renderer.setSize(size, size, false)
    const phaseAt = (phase) => (1 + phase - ((4 * 2.347) % 1)) / 1.28
    function sample(a, j, t) {
      if (j < 2) a.animate(phaseAt(j === 0 ? 0.48 : 0.83) + t, 'work', 0, undefined, true)
      else if (j < 4) a.animate(t, 'carry', 0, j === 2 ? 'timber' : 'ore')
      else if (j === 4) a.animate(t, 'fish', t % 1)
      else if (j === 5) a.animate(t, 'walk')
      else a.animate(t, 'idle')
    }
    for (const [i, row] of details.entries())
      for (let rear = 0; rear < 2; rear++) {
        const y = y0 + (2 * i + rear) * size
        pen.fillStyle = i % 2 ? '#25313d' : '#1b2533'
        pen.fillRect(10, y, actionSheet.width - 20, size)
        pen.textAlign = 'left'
        pen.fillStyle = '#ffedcd'
        pen.font = '600 17px system-ui'
        pen.fillText(names[i + 1], 18, y + size / 2 - 5)
        pen.font = '14px system-ui'
        pen.fillStyle = '#b9daef'
        pen.fillText(rear ? 'Rear view' : 'Front view', 18, y + size / 2 + 17)
        for (const [j, actor] of row.entries()) {
          sample(actor, j, 0)
          const angle = (rear ? Math.PI : 0) + (j === 0 || j === 1 ? -0.73 : 0.26)
          pen.drawImage(draw(actor.root, size, 62, angle), x0 + size * j, y)
        }
      }
    images['jobs'] = actionSheet.toDataURL()
    pen.globalCompositeOperation = 'saturation'
    pen.fillStyle = '#000'
    pen.fillRect(0, 0, actionSheet.width, actionSheet.height)
    pen.globalCompositeOperation = 'source-over'
    pen.fillStyle = '#151515'
    pen.fillRect(0, 0, x0, actionSheet.height)
    pen.fillRect(0, 0, actionSheet.width, y0)
    images['jobs-plain'] = actionSheet.toDataURL()
    if (film) {
      const grid = canvas(1280, 720),
        g = grid.getContext('2d')
      const moves = [1, 2, 3, 4, 5]
      const labels = ['Build', 'Carry timber', 'Carry ore', 'Fish', 'Run']
      renderer.setSize(196, 196, false)
      for (let f = 0; f < 144; f++) {
        g.fillStyle = '#111924'
        g.fillRect(0, 0, grid.width, grid.height)
        g.textAlign = 'left'
        g.font = '600 26px system-ui'
        g.fillStyle = '#ffedcd'
        g.fillText(gameTitle + '   /   Workers of the three courts', 27, 45)
        g.fillStyle = '#abd8e9'
        g.font = '600 17px system-ui'
        g.textAlign = 'center'
        labels.forEach((n, j) => g.fillText(n, 293 + 216 * j, 85))
        const t = f / 24
        for (const [i, row] of details.entries()) {
          const y = 103 + i * 201
          g.fillStyle = i % 2 ? '#25313d' : '#1b2533'
          g.fillRect(16, y, 1248, 199)
          g.fillStyle = '#ffedcd'
          g.textAlign = 'left'
          g.font = '600 17px system-ui'
          g.fillText(names[i + 1], 35, y + 103)
          for (const [j, index] of moves.entries()) {
            const a = row[index]
            sample(a, index, t)
            g.drawImage(draw(a.root, 196, 84, -0.6 + (t * Math.PI) / 3), 195 + j * 216, y + 1)
          }
        }
        await window.saveWorkers(f, grid.toDataURL())
      }
    }
    // Same camera, horizontal turn and margin as the national roster tool.
    renderer.setSize(64, 64, false)
    renderer.toneMapping = T.NoToneMapping
    renderer.toneMappingExposure = 1
    scene.clear()
    light.position.set(3, 8, 5)
    light.intensity = 2.4
    light.color.setHex(0xffeed9)
    scene.add(light, new T.HemisphereLight(0xfffaff, 0xffdddd, 2.2))
    const row = lakePortraits.indexOf('workers')
    if (row < 0) throw Error('Missing worker portrait row')
    const icons = canvas(64 * frames, 6 * 64),
      ink = icons.getContext('2d')
    const atlases = {}
    for (const [i, slug] of people.entries()) {
      if (!i) continue
      const image = new Image()
      image.src = '/' + slug + '-atlas.png'
      await image.decode()
      if (image.width !== frames * 64 || image.height < (row + 1) * 64) throw Error(slug + ' atlas')
      const sheet = canvas(image.width, image.height)
      const g = sheet.getContext('2d')
      g.drawImage(image, 0, 0)
      const xy = row * 64
      const baseline = new Image()
      baseline.src = '/output/workers/before/public/' + slug + '-atlas.png'
      await baseline.decode()
      ink.drawImage(baseline, 0, xy, image.width, 64, 0, (i - 1) * 128, image.width, 64)
      const previous = g.getImageData(0, 0, image.width, image.height).data
      g.clearRect(0, xy, image.width, 64)
      const object = person(i, current, 'fisher', 1).root
      scene.add(object)
      object.updateMatrixWorld(true)
      const center = new T.Box3().setFromObject(object).getCenter(new T.Vector3())
      for (let j = 0; j < frames; j++) {
        const yaw = 0.51 - 0.36 * Math.sin((2 * Math.PI * j) / frames),
          pitch = 0.51
        const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 180)
        camera.position
          .set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
          .multiplyScalar(52)
          .add(center)
        camera.lookAt(center)
        camera.updateMatrixWorld()
        const box = new T.Box3(),
          v = new T.Vector3()
        object.traverseVisible((part) => {
          if (!part.isMesh) return
          const a = part.geometry.attributes.position
          const m = new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse, part.matrixWorld)
          for (let index = 0; index < a.count; index++)
            box.expandByPoint(v.fromBufferAttribute(a, index).applyMatrix4(m))
        })
        const d = box.getSize(v),
          focus = box.getCenter(new T.Vector3())
        camera.zoom = 1.86 / Math.max(d.x, d.y)
        camera.position.add(new T.Vector3(focus.x, focus.y, 0).applyQuaternion(camera.quaternion))
        camera.updateProjectionMatrix()
        renderer.render(scene, camera)
        g.drawImage(renderer.domElement, j * 64, xy)
        const data = g.getImageData(j * 64, xy, 64, 64).data
        let occupied = 0
        for (let pixel = 0; pixel < 4096; pixel++) {
          if (!data[pixel * 4 + 3]) continue
          occupied++
          if (pixel % 64 === 0 || pixel % 64 === 63 || pixel < 64 || pixel >= 4032)
            throw Error(slug + ' cropped')
        }
        if (occupied < 300) throw Error(slug + ' empty')
      }
      scene.remove(object)
      const pixels = g.getImageData(0, 0, image.width, image.height).data
      for (let p = 0; p < pixels.length; p++)
        if ((p < xy * image.width * 4 || p >= (xy + 64) * image.width * 4) && pixels[p] !== previous[p])
          throw Error(slug + ' unrelated change')
      ink.drawImage(sheet, 0, xy, image.width, 64, 0, (i - 1) * 128 + 64, image.width, 64)
      const from = xy * image.width * 4,
        end = (xy + 64) * image.width * 4
      const changed = pixels
        .slice(from, end)
        .reduce((n, c, p) => n + Number(Math.abs(c - previous[from + p]) > 1), 0)
      atlases[slug] = { data: sheet.toDataURL(), changed }
    }
    images['icons'] = icons.toDataURL()
    renderer.dispose()
    return { images, atlases, records }
  }, film)
  assert.deepEqual(errors, [])
  const png = (uri) => Buffer.from(uri.split(',')[1], 'base64')
  for (const [key, data] of Object.entries(result.images))
    await writeFile(output + '/' + key + '.png', png(data))
  for (const [slug, { data, changed }] of Object.entries(result.atlases)) {
    if (process.argv.includes('--check')) assert.equal(changed, 0, slug + ' portrait pixels')
    await writeFile(output + '/' + slug + '-atlas.png', png(data))
    if (process.argv.includes('--portraits')) await writeFile('public/' + slug + '-atlas.png', png(data))
  }
  await writeFile(output + '/models.json', JSON.stringify(result.records, null, 2))
  console.log(
    result.records.length,
    'matched model views and',
    Object.keys(result.atlases).length * 6,
    'national portraits',
  )
} finally {
  await browser.close()
  await server.close()
}
