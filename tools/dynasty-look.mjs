import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
const slug = process.argv[2] ?? 'china'
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.setDefaultTimeout(150000)
  page.on('pageerror', console.error)
  const url = server.resolvedUrls.local[0]
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(url + 'preview.html')
  const sheets = process.argv.includes("--match-only") ? {} : await page.evaluate(async (slug) => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { courtFor } = await import('/src/i18n/registry.ts')
    const { townBuilding } = await import('/src/render/town.ts')
    const { makeQueen } = await import('/src/render/queen.ts')
    const { factionSlug, factions } = await import('/src/data/dynasty.ts')
    const id = ['legends', 'review'].includes(slug) ? 4 : factionSlug(slug)
    const { makeVillager } = await import('/src/render/villagers.ts')
    const { mount, model } = await import('/src/render/war.ts')
    const { skiff } = await import('/src/render/industry.ts')
    const { longship } = await import('/src/render/ships.ts')
    const { rampart, segment, makeHull } = await import('/src/render/realms.ts')
    const {
      settings: { camera: c },
    } = await import('/src/data/harbour.ts')
    const renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    const pack = courtFor(id)
    const sheets = {}
    function sheet(name, cols, w, h, rows, scale = 720 / c.normal, pitch = c.pitch) {
      renderer.setSize(w, h)
      const canvas = document.createElement('canvas')
      canvas.width = w * cols
      canvas.height = h * rows.length
      const ctx = canvas.getContext('2d')
      const camera = new T.OrthographicCamera(
        -w / 2 / scale,
        w / 2 / scale,
        h / 2 / scale,
        -h / 2 / scale,
        0.05,
        110,
      )
      for (const [j, row] of rows.entries())
        for (const [i, get] of row.entries()) {
          const scene = new T.Scene()
          scene.background = new T.Color(0x80988c)
          const sun = new T.DirectionalLight(0xffe0b3, 2.67),
            rim = new T.DirectionalLight(0xc1e8ff, 1.4)
          sun.position.set(-9, 14, 6)
          rim.position.set(1, 4, -8)
          const obj = get()
          obj.rotation.y += c.angle
          scene.add(sun, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58), obj)
          const centre = new T.Box3().setFromObject(obj).getCenter(new T.Vector3())
          camera.position.set(0, Math.sin(pitch) * 36, Math.cos(pitch) * 36).add(centre)
          camera.lookAt(centre)
          renderer.render(scene, camera)
          ctx.drawImage(renderer.domElement, i * w, j * h, w - 1, h - 1)
        }
      sheets[name] = canvas.toDataURL()
      ctx.filter = 'grayscale(1)'
      ctx.drawImage(canvas, 0, 0)
      sheets[name + '-grey'] = canvas.toDataURL()
    }
    const courts = [0, 1, 2, 3]
    const queen = (f, a, pose) => () => {
      const q = makeQueen(a, courtFor(f).queen.design)
      q.animate(0.4, pose === 1 ? 1 : 0, pose === 2 ? 1 : 0, pose === 3 ? 0.28 : 1)
      if (pose === 1) q.root.rotation.y = Math.PI
      return q.root
    }
    if (slug === 'review') {
      sheet('owners', 9, 186, 186, factions.map(f => {
        const art = courtFor(f).art
        const style = art.architecture
        return [
          ...courts.map(a => queen(f, a, 0)),
          ...[false, true].map(gate => () => rampart(5, false, gate, false,
            style === 'keep', style === 'courtyard', style === 'terrace', style)),
          ...[2, 0, 1].map(kind => () => {
            const hull = makeHull(art.ships, kind)
            hull.scale.setScalar(kind === 1 ? 0.54 : kind === 2 ? 0.82 : 1.28)
            return hull
          }),
        ]
      }))
      sheet('detail', 6, 94, 92, factions.flatMap(f => [false, true].map(enemy =>
        ['guard', 'archer', 'berserker'].flatMap(kind => [false, true].map(compact =>
          () => model(kind, enemy, 1, courtFor(f).art, 0, compact).rig.root)))))
      return sheets
    }
    if (slug === 'legends') {
      const frames = (front) =>
        factions.map((f) =>
          Array.from({ length: 6 }, (_, i) => () => {
            const q = makeQueen(3, courtFor(f).queen.design)
            q.animate((i * [5.6, 7.8, 6.4, 7.4, 6.4, 8.2, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7][f]) / 6, 0, 0)
            if (front) q.root.rotation.y = -c.angle
            return q.root
          }),
        )
      const stages = factions.map((f) => courts.map((a) => queen(f, a, 0)))
      sheet('stages', 4, 300, 300, stages, 70, 0.18)
      sheet('courts', 4, 186, 186, stages)
      sheet('motion', 6, 320, 300, frames(true), 75, 0.14)
      sheet('play', 6, 186, 186, frames(false))
      return sheets
    }
    sheet(
      'wardrobe',
      4,
      310,
      310,
      courts.map((p) => courts.map((a) => queen(id, a, p))),
      77,
      0.21,
    )
    sheet(
      'courts',
      8,
      364,
      350,
      factions.map((f) => [
        ...courts.map((a) => queen(f, a, 0)),
        ...['hall', 'house', 'tower'].map((k) => () => townBuilding(courtFor(f).art, k, 1, false)),
        () => mount(courtFor(f).art.scout).horse,
      ]),
    )
    if (slug === 'china') {
      const frames = Array.from({ length: 6 }, (_, i) => () => {
        const q = makeQueen(3, pack.queen.design)
        q.animate((i * 6.4) / 6, 0, 0)
        q.root.rotation.y = -c.angle
        return q.root
      })
      sheet('orbit', 3, 370, 350, [frames.slice(0, 3), frames.slice(3)], 88, 0.14)
      sheet('play-orbit', 6, 185, 173, [frames])
    }
    const plans = [
      'hall',
      'outpost',
      'house',
      'tower',
      'farm',
      'store',
      'yard',
      'mine',
      'barracks',
      'range',
      'library',
      'sanctum',
      'workshop',
      'forge',
      'harbour',
      'boathouse',
    ]
    sheet('plans', 6, 315, 285, [
      ...Array.from({ length: 3 }, (_, j) =>
        plans.slice(j * 6, j * 6 + 6).map((k) => () => townBuilding(pack.art, k, 1, false)),
      ),
      [
        () => rampart(5, false, false, false, false, false, false, pack.art.architecture),
        () => rampart(5, true, false, true, false, false, false, pack.art.architecture),
        () => rampart(5, true, true, false, false, false, false, pack.art.architecture),
        ...['road', 'temple', 'bridge'].map(
          (k) => () => segment(k, false, false, false, pack.art.architecture),
        ),
      ],
      [
        ...['hall', 'house', 'tower'].map((k) => () => townBuilding(pack.art, k, 1, true)),
        () => skiff(pack.art.ships + 'Fish'),
        () => skiff(pack.art.ships),
        () => longship(pack.art.ships),
      ],
    ])
    const jobs = ['porter', 'baker', 'child', 'carpenter', 'weaver', 'fisher']
    const ranks = [
      'guard',
      'archer',
      'seer',
      'berserker',
      'warden',
      'witch',
      'mage',
      'warlock',
      'wizard',
      'scout',
      'ram',
      'catapult',
    ]
    const troop =
      (kind, r, role = 0) =>
      () => {
        const unit = model(kind, r, 1, pack.art, role).rig.root
        unit.traverse((o) => {
          if (o.isSprite) o.visible = false
        })
        if((slug==='mali' && kind==='berserker') || (slug==='amazons' && kind==='archer') || (slug==='morocco' && kind==='guard') || (slug==='persia' && kind==='guard') || (slug==='france' && kind==='berserker')){unit.position.y=.66;return mount('horse').horse.add(unit)}
          if (slug === 'india' && kind === 'berserker') {
          const beast = mount('elephant').horse
          unit.scale.divideScalar(beast.scale.x)
          unit.position.y = 1.53 / beast.scale.y
          return beast.add(unit)
        }
        if (kind === 'scout' || role === 2 || role === 3) {
          unit.position.y = 0.66
          return mount(role === 2 ? 'horse' : pack.art.scout).horse.add(unit)
        }
        return unit
      }
    sheet('ranks', 12, 110, 122, [
      ...[false, true].map((r) => ranks.map((k) => troop(k, r))),
      [
        ...jobs.map((k) => () => makeVillager(k, 1, false, pack.art.villagers).root),
        troop('seer', false, 1),
        troop('berserker', false, 2),
        troop('archer', false, 3),
        troop('berserker', false, 4),
        () => skiff(pack.art.ships + 'Fish'),
        () => skiff(pack.art.ships),
      ],
    ])
    return sheets
  }, slug)
  await mkdir('output/' + slug + '', { recursive: true })
  for (const [key, data] of Object.entries(sheets))
    await writeFile('output/' + slug + '/' + key + '.png', Buffer.from(data.split(',')[1], 'base64'))
  if (!['legends', 'review'].includes(slug)) await inspectTown(page, url)
} finally {
  await browser.close()
  await server.close()
}

async function inspectTown(page, url) {
  await page.addInitScript(() => localStorage.setItem('ravenfjord.sound', 'off'))
  await page.goto(
    url +
      '?faction=' +
      slug +
      '&rival=' +
      slug +
      '&seed=0&terrain=' +
      (slug === 'india' ? 'gardens' : 'jade'),
  )
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 150000 })
  for (const [name, key] of [
    ['town', 'Shift'],
    ['build', 'b'],
    ['queen', 'Space'],
    ['legend', 'Legend'],
    ['rival', 'r'],
  ]) {
    if (name === 'legend') await page.locator('.ages button').last().click()
    else await page.keyboard.press(key)
    await page.waitForTimeout(name === 'legend' ? 3600 : 1400)
    await page.screenshot({ path: 'output/' + slug + '/' + name + '.png' })
    if (name === 'build' || name === 'legend') await page.keyboard.press('Escape')
  }
  await page.keyboard.press('r')
  await page.waitForTimeout(1400)
  await page.evaluate(() => {
    const d = window.__game.desk
    d.select([4, 5])
    d.choose('house')
  })
  await page.waitForTimeout(1600)
  const plot = await page.evaluate(() => window.__game.project({ x: 19, z: -5 }))
  await page.mouse.move(plot.x, plot.y)
  await page.waitForTimeout(400)
  await page.screenshot({ path: 'output/' + slug + '/ghost.png' })
  await page.mouse.click(plot.x, plot.y)
  await page.mouse.move(840, 460)
  await page.waitForFunction(() => window.__game.desk.state.sites[0]?.progress > 16)
  await page.screenshot({ path: 'output/' + slug + '/construction.png' })
  for (let level = 1; level <= 3; level++) {
    await page.evaluate((level) => {
      const s = window.__game.desk.state
      s.sites[0].progress = 999
      s.sites[0].level = level
      s.court.era = level - 1
    }, level)
    await page.waitForTimeout(650)
    await page.screenshot({ path: 'output/' + slug + '/level' + level + '.png' })
  }
  // Actual AI expense and founding event on foreign terrain, then inspect the occupied capital.
  await page.goto(url + '?faction=vikings&rival=' + slug + '&seed=981&terrain=delta')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 150000 })
  const site = await page.evaluate(async () => {
    const game = window.__game,
      s = game.desk.state
    const { step } = await import('/src/sim/harbour.ts')
    s.war.homeHP = 1e9
    s.war.aggressive = true
    s.war.difficulty = 3
    for (let i = 0; i < 12000 && !s.realm.towns.some((t) => t.outpost); i++) step(s)
    const town = s.realm.towns.find((t) => t.outpost)
    if (!town) throw Error('Missing founded outpost')
    s.chart.fill(255)
    game.map()
    return { x: town.x, z: town.z }
  })
  const chart = page.locator('#chart')
  await chart.waitFor()
  const box = await chart.boundingBox()
  await page.mouse.click(
    box.x + (box.width * (site.x + 15)) / 228,
    box.y + (box.height * (site.z + 114)) / 128,
  )
  await page.waitForTimeout(1400)
  await page.screenshot({ path: 'output/' + slug + '/outpost.png' })
  await page.evaluate(async () => {
    const game = window.__game,
      s = game.desk.state,
      w = s.war
    const { step } = await import('/src/sim/harbour.ts')
    const { fighter } = await import('/src/sim/battle.ts')
    const { battle } = await import('/src/data/battle.ts')
    w.town.sites = []
    w.town.perimeter = []
    w.guards = []
    w.town.stock = { grain: 0, timber: 0, ore: 0 }
    w.hilda.hp = 0
    w.hildaReturn = s.tick + 1800
    const guard = fighter('guard', w.next++, { ...battle.door })
    guard.action = 'attack'
    guard.hp = 5000
    w.army.push(guard)
    for (let i = 0; i < 310 && !s.captured; i++) step(s)
    if (!s.captured) throw Error('Missing occupation')
    game.visit()
  })
  await page.waitForTimeout(1600)
  await page.screenshot({ path: 'output/' + slug + '/captured.png' })
}
