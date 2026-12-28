// Run from the repository root with node tools/storyLook.mjs.
// Use the game's camera, the same renderer exposure and lighting as dynasty-look.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
const folder = process.argv[2] ?? 'playwright-report/campaigns/review'
await mkdir(folder, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.setDefaultTimeout(180000)
  page.on('pageerror', console.error)
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  await page.exposeFunction('saveSheet', async (name, url) => {
    await writeFile(folder + '/' + name + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
    console.log(name)
  })
  await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { propModel, dies } = await import('/src/render/storyProps.ts')
    const { landmark, sets, fittings } = await import('/src/render/storyLandmarks.ts')
    const { bark } = await import('/src/render/woodland.ts')
    const { fjordSite } = await import('/src/render/ravenfjord.ts')
    const { courtFor } = await import('/src/i18n/registry.ts')
    const { makeQueen } = await import('/src/render/queen.ts')
    const { factions } = await import('/src/data/dynasty.ts')
    const {
      settings: { camera: c },
    } = await import('/src/data/harbour.ts')
    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const scene = new T.Scene()
    const sun = new T.DirectionalLight(0xffe0b3, 2.67),
      rim = new T.DirectionalLight(0xc1e8ff, 1.4)
    sun.position.set(-9, 14, 6)
    rim.position.set(1, 4, -8)
    scene.add(sun, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 110)
    const props = [
      ['plate', 'stamp', 'portrait', 'shield', 'fan', 'letter', 'book', 'seal', 'bag'],
      ['keys', 'key', 'shoe', 'pigeon', 'grapes', 'lunch', 'bell', 'crown', 'trumpet'],
      ['ribbon', 'sash', 'cloak', 'score', 'three', 'spoon', 'rule', 'saw', 'offcut'],
      ['pennant', 'standard', 'pennon', 'patch', 'little', 'throne', 'coffin', 'hammer', 'fire'],
      ['lunch', 'bell', 'cloche', 'lid', 'roast', 'seal', 'plate', 'fan', 'crown'],
      ['keys', 'letter', 'book', 'diamonds', 'crown', 'bag', 'grapes', 'plate', 'three'],
    ]
    const structures = [
      ['bridge', 'gate', 'bower', 'beam', 'barrier', 'bars'],
      ['table', 'children', 'dais', 'grandstand', 'bells', 'stairs'],
      ['dessert', 'low', 'dais', 'table', 'children', 'stairs'],
      ['cart', 'mill', 'tower', 'mast', 'cage', 'door'],
      ['grove', 'oven', 'chute', 'carpet', 'wine', 'fountain'],
      ['barrel', 'cart', 'drawers', 'stairs', 'oven', 'children'],
      ['bridge', 'culvert', 'dryPool', 'boom', 'pavilion', 'champagne'],
      ['shoal', 'bridge', 'culvert', 'barrier', 'grandstand', 'barrel'],
      ['cart', 'tipper', 'dais', 'silverStage', 'grandstand', 'pavilion'],
      ['grandstand', 'ruins', 'watchpost', 'tower', 'mast', 'stairs'],
      ['bridge', 'highBridge', 'culvert', 'shoal', 'stairs', 'barrier'],
      ['cart', 'dray', 'tipper', 'beam', 'oven', 'barrier'],
      ['stairs', 'shelter', 'gate', 'gallery', 'dais', 'grandstand'],
      ['grove', 'privet', 'door', 'lookingGlass', 'mast', 'tollBoard'],
      ['tower', 'beacon', 'watchpost', 'windlass', 'mill', 'barrel'],
      ['shelter', 'postOffice', 'watchpost', 'table', 'stoneDesk', 'low'],
      ['tipper', 'shoreGun', 'shelter', 'stables', 'capstan', 'barrel'],
    ]
    // Both courts, old and new, using exactly the homestead models and scales.
    const works = [true, false].map((wood) =>
      [false, true].flatMap((fitted) =>
        ['mine', 'outpost'].map((key) => (compact) => {
          const item = new T.Group()
          const home = wood ? bark(key, key === 'mine' ? 10 : 0) : fjordSite(key, false)
          if (!wood && key === 'mine') home.scale.setScalar(0.62)
          item.add(home)
          if (fitted) {
            const { kind, x, z, facing } = fittings[key]
            const gear = landmark(kind, compact)
            gear.position.set(x, 0, z)
            gear.rotation.y = facing
            item.add(gear)
          }
          return item
        }),
      ),
    )
    function rows(list) {
      return list.map((row) =>
        row.map((name) => (compact) => (dies[name] ? propModel(name, compact) : landmark(name, compact))),
      )
    }
    for (const entry of [...Object.keys(dies), ...Object.keys(sets)])
      if (![...props, ...structures].flat().includes(entry)) throw Error(entry)
    async function sheet(name, list, w, h, pixel, pitch, back, compact, light) {
      const canvas = document.createElement('canvas')
      canvas.width = w * list[0].length
      canvas.height = h * list.length
      renderer.setSize(w, h)
      const ctx = canvas.getContext('2d')
      const zoom = 1 / (2 * pixel)
      Object.assign(camera, { left: -w * zoom, right: w * zoom, top: h * zoom, bottom: -h * zoom })
      camera.updateProjectionMatrix()
      for (const [j, row] of list.entries())
        for (const [i, make] of row.entries()) {
          const item = make(compact)
          scene.background = new T.Color(light ? 0xd4c19b : 0x354a43)
          scene.add(item)
          item.rotation.y += c.angle + (back ? Math.PI : 0)
          const bounds = new T.Box3().setFromObject(item),
            mid = bounds.getCenter(new T.Vector3())
          camera.position.set(0, Math.sin(pitch) * 36, Math.cos(pitch) * 36).add(mid)
          camera.lookAt(mid)
          renderer.render(scene, camera)
          ctx.drawImage(renderer.domElement, i * w, j * h, w - 1, h - 1)
          item.removeFromParent()
          item.traverse((o) => {
            if (o.isMesh) {
              o.geometry.dispose()
              o.material.dispose()
            }
          })
        }
      await window.saveSheet(name, canvas.toDataURL('image/jpeg', 0.934))
      ctx.filter = 'grayscale(1)'
      ctx.drawImage(canvas, 0, 0)
      await window.saveSheet(name + '-grey', canvas.toDataURL('image/jpeg', 0.918))
    }
    const scale = 720 / c.normal
    for (const close of [false, true])
      for (const rear of [false, true]) {
        const tag = (close ? 'studio' : 'field') + (rear ? '-rear' : '-front')
        const pitch = close ? 0.263 : c.pitch
        await sheet(
          'works-' + tag,
          works,
          close ? 373 : 189,
          close ? 293 : 212,
          close ? 47 : scale,
          pitch,
          rear,
          !close,
          !rear,
        )
        await sheet(
          'props-' + tag,
          rows(props),
          close ? 162 : 91,
          close ? 224 : 96,
          close ? 74 : scale,
          pitch,
          rear,
          !close,
          !rear,
        )
        await sheet(
          'places-' + tag,
          rows(structures),
          close ? 348 : 272,
          close ? 239 : 211,
          close ? 32 : scale,
          pitch,
          rear,
          !close,
          !rear,
        )
      }
    for (const [part, subset] of [factions.slice(0, 10), factions.slice(10)].entries()) {
      for (const [pose, walk, back] of [
        ['still', 0, false],
        ['march', 1, true],
        ['salute', 0, false],
      ]) {
        const stages = subset.map((id) =>
          [0, 1, 2, 3].map((era) => () => {
            const q = makeQueen(era, courtFor(id).queen.design, true)
            q.animate(0.924, walk, pose === 'salute' ? 1 : 0)
            return q.root
          }),
        )
        await sheet('cast-' + part + '-' + pose, stages, 193, 162, scale, c.pitch, back, false, !back)
      }
    }
    renderer.dispose()
  })
} finally {
  await browser.close()
  await server.close()
}
