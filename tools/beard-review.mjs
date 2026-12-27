// node tools/beard-review.mjs output/beards [old-sheets]
// All comparisons use the same rig, costume, lens, light and clock.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const [out = 'output/beards', before] = process.argv.slice(2)
await mkdir(out, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
const save = (name, data) => writeFile(join(out, name + '.png'), Buffer.from(data.split(',')[1], 'base64'))
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on('pageerror', console.error)
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  const count = await page.evaluate(async () => {
    const { factions } = await import('/src/data/dynasty.ts')
    return factions.length
  })
  const catalogue = []
  for (let start = 0; start < count; start += 5) {
    const { sheets, names } = await page.evaluate(async (start) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const { courtFor } = await import('/src/i18n/registry.ts')
      const { makeQueen } = await import('/src/render/queen.ts')
      const { medal } = await import('/src/render/medal.ts')
      const { factions } = await import('/src/data/dynasty.ts')
      const {
        settings: { camera: c },
      } = await import('/src/data/harbour.ts')
      const rows = factions.slice(start, start + 5).map((f) => courtFor(f))
      const names = rows.map((o) => [o.name, o.queen.name, o.queen.design.regalia])
      const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
      renderer.toneMapping = T.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      const scene = new T.Scene()
      const sun = new T.DirectionalLight(0xffe0b3, 2.67),
        rim = new T.DirectionalLight(0xc1e8ff, 1.4)
      sun.position.set(-9, 14, 6)
      rim.position.set(1, 4, -8)
      scene.add(sun, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
      const canvas = (w, h) => {
        const cv = document.createElement('canvas')
        cv.width = w
        cv.height = h
        return cv.getContext('2d')
      }
      const play = canvas(12 * 104, 104 * rows.length),
        close = canvas(4 * 190, 190 * rows.length)
      const profile = canvas(4 * 164, 164 * rows.length),
        portrait = canvas(4 * 152, 152 * rows.length)
      for (const [j, court] of rows.entries())
        for (let age = 0; age < 4; age++) {
          const d = court.queen.design
          const q = makeQueen(age, { ...d, beard: true })
          scene.add(q.root)
          function pose(ctx, col, w, scale, pitch, yaw, bg, centre) {
            const h = w / (2 * scale)
            const camera = new T.OrthographicCamera(-h, h, h, -h, 0.05, 110)
            camera.position.set(0, Math.sin(pitch) * 36, Math.cos(pitch) * 36).add(centre)
            camera.lookAt(centre)
            q.root.rotation.y = yaw
            scene.background = new T.Color(bg)
            renderer.setSize(w, w)
            renderer.render(scene, camera)
            ctx.drawImage(renderer.domElement, col * w, j * w, w - 1, w - 1)
          }
          const body = new T.Vector3(0, 1.45, 0)
          const face = new T.Vector3(
            0,
            2.11 * d.body[1] + (age === 3 && ['persia', 'greece'].includes(d.regalia) ? 0.28 : 0),
            0.2,
          )
          q.animate(0.4, 0, 0, 1)
          pose(play, age, 104, 720 / c.normal, c.pitch, c.angle, 0xaec6a4, body)
          pose(close, age, 190, 203, 0.16, -0.12, 0x597371, face)
          const image = new Image()
          image.src = medal(renderer, q.root, age, court.theme.deep)
          await image.decode()
          portrait.drawImage(image, age * 152, j * 152, 151, 151)
          q.animate(0.4, 1, 0, 1)
          pose(play, 4 + age, 104, 720 / c.normal, c.pitch, c.angle + Math.PI, 0x193b44, body)
          q.animate(0.4, 0, 1, 1)
          pose(play, 8 + age, 104, 720 / c.normal, c.pitch, c.angle, 0x193b44, body)
          pose(profile, age, 164, 164, 0.37, 1, 0xb7bd9e, face.clone().setX(0.19))
          scene.remove(q.root)
          q.root.traverse((o) => {
            if (o.isMesh) {
              o.geometry.dispose()
              o.material.dispose()
            }
          })
        }
      const sheets = {}
      for (const [key, ctx] of Object.entries({ play, close, profile, portrait })) {
        sheets[key] = ctx.canvas.toDataURL()
        const mono = canvas(ctx.canvas.width, ctx.canvas.height)
        mono.filter = 'grayscale(1)'
        mono.drawImage(ctx.canvas, 0, 0)
        sheets[key + '-grey'] = mono.canvas.toDataURL()
      }
      renderer.dispose()
      renderer.forceContextLoss()
      return { sheets, names }
    }, start)
    catalogue.push(...names)
    for (const [view, image] of Object.entries(sheets)) {
      const name = view + '-' + start
      await save(name, image)
      if (before) {
        const old =
          'data:image/png;base64,' + (await readFile(join(before, name + '.png'))).toString('base64')
        const pair = await page.evaluate(
          async ({ old, image, view, rows }) => {
            const sources = await Promise.all(
              [old, image].map(async (src) => {
                const i = new Image()
                i.src = src
                await i.decode()
                return i
              }),
            )
            const cv = document.createElement('canvas')
            const playing = view.startsWith('play')
            const w = sources[0].width,
              h = sources[0].height / rows
            cv.width = w * (playing ? 1 : 2)
            cv.height = h * rows * (playing ? 2 : 1)
            const ctx = cv.getContext('2d')
            for (let j = 0; j < rows; j++)
              sources.forEach((s, i) =>
                ctx.drawImage(
                  s,
                  0,
                  j * h,
                  w,
                  h,
                  playing ? 0 : i * w,
                  playing ? (2 * j + i) * h : j * h,
                  w,
                  h,
                ),
              )
            return cv.toDataURL()
          },
          { old, image, view, rows: names.length },
        )
        await save('pair-' + name, pair)
      }
    }
    console.log(start, names.map((v) => v[2]).join(' '))
  }
  await writeFile(join(out, 'order.json'), JSON.stringify(catalogue, null, 2))
} finally {
  await browser.close()
  await server.close()
}
