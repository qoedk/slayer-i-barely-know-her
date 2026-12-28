// node tools/wardrobe-review.mjs output/wardrobe
// Groups of four read Hearth to Legend. Left to right, original and both unlocks.
// Use the actual player's wardrobe, including its age cache and portrait camera.
// Pass --trims after a separate output directory to check hair, metal and filaments.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const out = process.argv[2] ?? 'output/wardrobe'
const trim = process.argv.includes('--trims')
await mkdir(out, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false } })
await server.listen()
let browser
try {
  browser = await chromium.launch({
    channel: process.env.PW_BROWSER ?? 'chrome',
    args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
  })
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  const count = await page.evaluate(async () => (await import('/src/i18n/registry.ts')).courts.length)
  const metrics = []
  for (let start = 0; start < count; start += 5) {
    const { images, checks } = await page.evaluate(async ({ start, trim }) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const { courts } = await import('/src/i18n/registry.ts')
      const { royal } = await import('/src/render/royal.ts')
      const { medal } = await import('/src/render/medal.ts')
      const { settings: { camera } } = await import('/src/data/harbour.ts')
      const { fitting, fittingPitch } = await import('/src/data/wardrobe.ts')
      const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      renderer.toneMapping = T.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      const scene = new T.Scene()
      const sun = new T.DirectionalLight(0xffe0b3, 2.67), rim = new T.DirectionalLight(0xc1e8ff, 1.4)
      sun.position.set(-9, 14, 6)
      rim.position.set(1, 4, -8)
      scene.add(sun, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
      const rows = courts.slice(start, start + 5)
      const size = 184
      function sheet() {
        const cv = document.createElement('canvas')
        cv.width = size * 12
        cv.height = rows.length * size
        return cv.getContext('2d', { willReadFrequently: true })
      }
      const views = { idle: sheet(), walk: sheet(), fitting: sheet(), medal: sheet() }
      renderer.setSize(size, size)
      const checks = []
      for (const [row, court] of rows.entries()) {
        const design = court.queen.design
        const hero = royal(design)
        scene.add(hero.group)
        const swatches = trim ? ['copper', 'silver', 'raven'] : ['fjord', 'wine', 'aurora']
        for (const [index, shade] of swatches.entries()) {
          const look = trim ? { ...design, gown: 'fjord', wig: shade } : { ...design, gown: shade }
          for (let age = 0; age < 4; age++) {
            const model = hero.outfit(age, look)
            const x = size * (4 * index + age), y = size * row
            const portrait = new Image()
            portrait.src = medal(renderer, model, age, court.theme.deep)
            await portrait.decode()
            views.medal.drawImage(portrait, x, y, size, size)
            function pose(ctx, background, centre, span, pitch, yaw, walk) {
              const r = span / 2
              const cam = new T.OrthographicCamera(-r, r, r, -r, 0.05, 110)
              cam.position.set(0, centre + Math.sin(pitch) * 36, Math.cos(pitch) * 36)
              cam.lookAt(0, centre, 0)
              scene.background = new T.Color(background)
              hero.draw({ x: 0, z: 0 }, 0.4, walk, 1, yaw, 1, false)
              renderer.render(scene, cam)
              ctx.drawImage(renderer.domElement, x, y)
            }
            const span = size * camera.normal / 720
            pose(views.idle, 0xaec6a4, 1.4, span, camera.pitch, camera.angle, 0)
            pose(views.walk, 0x193b44, 1.4, span, camera.pitch, camera.angle + Math.PI, 1)
            const [centre, height] = fitting(design.regalia, age)
            pose(views.fitting, 0x476267, centre, Math.max(height, age === 3 ? 7.6 : 4.7), fittingPitch, 0.28, 0)
          }
        }
        // Count changed pixels in every pair using the uncompressed camera
        // results. Check that the portrait includes an accent too.
        for (const [view, ctx] of Object.entries(views)) {
          for (let age = 0; age < 4; age++) {
            const pixels = [0, 1, 2].map(i =>
              ctx.getImageData(size * (4 * i + age), row * size, size, size).data)
            for (const [first, second] of [[0, 1], [1, 2], [0, 2]]) {
              const a = pixels[first], b = pixels[second]
              let changed = 0, contrast = 0
              for (let p = 0; p < a.length; p += 4) {
                const delta = Math.max(Math.abs(a[p] - b[p]), Math.abs(a[p+1] - b[p+1]), Math.abs(a[p+2] - b[p+2]))
                if (delta > 12) changed++
                contrast += delta
              }
              checks.push({ id: court.id, view, age, first, second, changed, contrast })
            }
          }
        }
        scene.remove(hero.group)
        hero.group.traverse(o => {
          o.geometry?.dispose()
          o.material?.dispose()
        })
        await new Promise(resolve => setTimeout(resolve, 200))
      }
      const images = {}
      for (const [name, ctx] of Object.entries(views)) {
        images[name] = ctx.canvas.toDataURL('image/jpeg', 0.92)
        if (name === 'medal') continue
        const mono = sheet()
        mono.filter = 'grayscale(1)'
        mono.drawImage(ctx.canvas, 0, 0)
        images[name + '-grey'] = mono.canvas.toDataURL('image/jpeg', 0.9)
      }
      renderer.dispose()
      renderer.forceContextLoss()
      return { images, checks }
    }, { start, trim })
    metrics.push(...checks)
    for (const [name, data] of Object.entries(images))
      await writeFile(join(out, name + '-' + start + '.jpg'), Buffer.from(data.split(',')[1], 'base64'))
    console.log(start, 'to', Math.min(start+4, count-1), 'complete')
  }
  await writeFile(join(out, 'comparison.json'), JSON.stringify(metrics))
  if (errors.length) throw Error(errors.join(' / '))
  // A veil can cover the hair in a specific pose. Keep those comparisons
  // in the report and require a change in the fitting and portrait views.
  const hidden = metrics.filter(m => !m.changed)
  if (hidden.length) console.log('Inspect occluded views', JSON.stringify(hidden))
  const missing = hidden.filter(m => !trim || m.view === 'medal' || m.view === 'fitting')
  if (missing.length) throw Error('Identical finishes ' + JSON.stringify(missing))
  console.log(count, 'courts', metrics.length, 'pair comparisons')
} finally {
  await browser?.close()
  await server.close()
}
