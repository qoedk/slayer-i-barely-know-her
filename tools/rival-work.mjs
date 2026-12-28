// node tools/rival-work.mjs
// Existing models, identical camera, pose time and seed. Only the order
// changes. The first column uses the previous slot-based tool dispatch.
import { chromium } from '@playwright/test'
import { createServer } from 'vite'
import { mkdir, writeFile } from 'node:fs/promises'
import { strict as assert } from 'node:assert'

const output = 'output/rival-work'
await mkdir(output, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false, open: false } })
await server.listen()
let browser
try {
  browser = await chromium.launch({
    channel: 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.route('**/review.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'review.html')
  const sheets = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { makeVillager } = await import('/src/render/villagers.ts')
    const { courtFor } = await import('/src/i18n/registry.ts')
    const { settings } = await import('/src/data/harbour.ts')
    const { factionSlug } = await import('/src/data/dynasty.ts')
    const { harvesters } = await import('/src/data/battle.ts')
    const { roundFor } = await import('/src/sim/rivalEconomy.ts')
    const { rivalTown } = await import('/src/sim/rival.ts')
    const rig = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true })
    rig.toneMapping = T.ACESFilmicToneMapping
    rig.toneMappingExposure = 1.05
    const light = new T.DirectionalLight(0xffe0b3, 2.67),
      rim = new T.DirectionalLight(0xc1e8ff, 1.4)
    light.position.set(-9, 14, 6)
    rim.position.set(1, 4, -8)
    const scene = new T.Scene()
    scene.add(light, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
    const { pitch, normal, distance } = settings.camera
    const town = rivalTown()
    const slot = town.hands.length
    town.hands.push({ ...town.hands[0] })
    const hand = town.hands[slot]
    const work = (kind) => harvesters.findIndex((h) => h.kind === kind)
    const actors = ['vikings', 'fae', 'pelagia', 'axiom'].map((slug) => {
      const { art } = courtFor(factionSlug(slug))
      const make = (rival) =>
        makeVillager('porter', 181 + slot, true, art.villagers, false, art.architecture, rival)
      return [make(true), make(false)]
    })
    const shots = [
      ['Before', 'work', 'grain', -0.8, true],
      ['Reap', 'work', 'grain', -0.8],
      ['Chop', 'work', 'timber', -0.8],
      ['Mine', 'work', 'ore', -0.8],
      ['Rear', 'work', 'grain', Math.PI],
      ['Carry', 'carry', 'grain', 0.75],
      ['Player', 'work', 'grain', -0.8],
      ['Idle', 'idle', undefined, 0.2],
    ]
    const images = {}
    for (const [name, size, scale] of [
      ['playing', 106, 720 / normal],
      ['detail', 166, 68],
    ]) {
      const sheet = document.createElement('canvas'),
        margin = 136
      sheet.width = shots.length * size + margin + 20
      sheet.height = actors.length * size + 75
      const g = sheet.getContext('2d')
      const half = size / scale / 2
      const cam = new T.OrthographicCamera(-half, half, half, -half, 0.05, 110)
      cam.position.set(0, 0.76 + distance * Math.sin(pitch), distance * Math.cos(pitch))
      cam.lookAt(0, 0.76, 0)
      rig.setSize(size, size, false)
      g.fillStyle = '#13202c'
      g.fillRect(0, 0, sheet.width, sheet.height)
      g.font = '600 17px system-ui'
      g.fillStyle = '#ffedc5'
      g.fillText(
        name === 'playing'
          ? 'Rival work orders at playing zoom  ·  1280 × 720, span 28'
          : 'Work tools and loads  ·  matched close views',
        15,
        24,
      )
      g.font = '500 14px system-ui'
      g.textAlign = 'center'
      shots.forEach(([label], i) => g.fillText(label, margin + (i + 0.5) * size, 53))
      for (const [i, pair] of actors.entries()) {
        const y = 62 + i * size
        g.fillStyle = i % 2 ? '#314352' : '#243442'
        g.fillRect(10, y, sheet.width - 20, size)
        g.fillStyle = '#ffffff'
        g.textAlign = 'left'
        g.fillText(['Vikings', 'Fae', 'Pelagia', 'Axiom'][i], 19, y + size / 2 + 5)
        for (const [j, [label, pose, kind, angle, before]] of shots.entries()) {
          const actor = pair[Number(label === 'Player')]
          hand.round = work(kind)
          const job =
            pose === 'work'
              ? harvesters[before ? slot % harvesters.length : roundFor(town, slot)].kind
              : undefined
          actor.animate(0.302, pose, 0, pose === 'carry' ? kind : undefined, false, true, job)
          actor.root.rotation.y = angle
          scene.add(actor.root)
          rig.render(scene, cam)
          scene.remove(actor.root)
          g.drawImage(rig.domElement, margin + j * size, y)
        }
      }
      images[name] = sheet.toDataURL('image/png').split(',')[1]
      if (name === 'playing') {
        const grey = document.createElement('canvas')
        grey.width = size * shots.length
        grey.height = size * actors.length
        const c = grey.getContext('2d')
        c.filter = 'grayscale(100%)'
        c.drawImage(sheet, margin, 62, grey.width, grey.height, 0, 0, grey.width, grey.height)
        images.silhouette = grey.toDataURL('image/png').split(',')[1]
      }
    }
    rig.dispose()
    return images
  })
  for (const [name, data] of Object.entries(sheets))
    await writeFile(output + '/' + name + '.png', Buffer.from(data, 'base64'))
  assert.deepEqual(errors, [])
  console.log(Object.keys(sheets))
} finally {
  await browser?.close()
  await server.close()
}
