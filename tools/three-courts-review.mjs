import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
const server = await createServer({ server: { host: '127.0.0.1', port: 5453, open: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: ['--use-angle=metal'],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', (e) => console.error(e.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log(msg.text().slice(0, 200))
  })
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  await mkdir('output/courts', { recursive: true })
  const sheets = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { courtFor } = await import('/src/i18n/registry.ts')
    const { townBuilding } = await import('/src/render/town.ts')
    const { model, mount } = await import('/src/render/war.ts')
    const { makeQueen } = await import('/src/render/queen.ts')
    const { harbourPet } = await import('/src/render/critters.ts')
    const { skiff } = await import('/src/render/industry.ts')
    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    const scene = new T.Scene(),
      sun = new T.DirectionalLight(0xffefd7, 2.1)
    sun.position.set(6, 11, 8)
    scene.background = new T.Color(0x647466)
    scene.add(sun, new T.HemisphereLight(0xfffaff, 0xffdcc4, 1.8))
    const results = {}
    for (const [name, ids, keys, span, px] of [
      [
        'play',
        [11, 7, 16, 17, 18, 19],
        ['hall', 'house', 'tower', 'harbour', 0, 1, 2, 3, 'scout', 'chariot', 'guard', 'berserker', 'witch'],
        10,
        105,
      ],
      ['looks', [17, 18, 19], [0, 1, 2, 3, 'scout', 'chariot', 'guard', 'berserker', 'witch'], 4, 180],
      ['back', [17, 18, 19], [0, 1, 2, 3], 4, 180],
      ['pets', [17, 18, 19], [0, 1, 2, 3, 4], 1.6, 160],
      [
        'trade',
        [17, 18, 19],
        [
          'farm',
          'yard',
          'mine',
          'barracks',
          'range',
          'library',
          'workshop',
          'forge',
          'sanctum',
          'store',
          'outpost',
          'obelisk',
        ],
        7,
        128,
      ],
      ['fleet', [17, 18, 19], ['fish', 'boat'], 4, 180],
      [
        'all',
        Array.from({ length: 20 }, (_, i) => i),
        ['hall', 'house', 'tower', 'harbour', 0, 1, 2, 3, 'scout'],
        10,
        84,
      ],
    ]) {
      const canvas = document.createElement('canvas')
      canvas.width = keys.length * px
      canvas.height = ids.length * px
      const ctx = canvas.getContext('2d')
      renderer.setSize(px, px)
      const cam = new T.OrthographicCamera(-span / 2, span / 2, span / 2, -span / 2, 0.01, 100)
      cam.position.set(3, 8, name === 'back' ? -10 : 10)
      cam.lookAt(0, 0, 0)
      for (const [j, id] of ids.entries()) {
        const { art, queen } = courtFor(id)
        for (const [i, key] of keys.entries()) {
          let obj
          if (name === 'pets') obj = harbourPet(art.units, key).root
          else if (name === 'fleet') obj = skiff(art.ships + (key === 'fish' ? 'Fish' : ''))
          else if (typeof key === 'number') obj = makeQueen(key, queen.design).root
          else if (key === 'scout' || key === 'chariot')
            obj = mount(key === 'scout' ? art.scout : id >= 17 ? art.units : 'horse').horse
          else if (['guard', 'witch', 'berserker'].includes(key)) obj = model(key, false, 0, art).rig.root
          else obj = townBuilding(art, key, 1, false)
          const centre = new T.Box3().setFromObject(obj).getCenter(new T.Vector3())
          obj.position.sub(centre)
          scene.add(obj)
          renderer.render(scene, cam)
          ctx.drawImage(renderer.domElement, i * px, j * px)
          scene.remove(obj)
        }
      }
      results[name] = canvas.toDataURL('image/jpeg', 0.91)
      ctx.filter = 'grayscale(100%)'
      ctx.drawImage(canvas, 0, 0)
      results[name + '-grey'] = canvas.toDataURL('image/jpeg', 0.9)
    }
    return results
  })
  for (const [key, url] of Object.entries(sheets))
    await writeFile('output/courts/' + key + '.jpg', Buffer.from(url.split(',')[1], 'base64'))
} finally {
  await browser.close()
  await server.close()
}
