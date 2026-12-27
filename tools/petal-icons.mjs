// Run node tools/petal-icons.mjs from the repository root to regenerate the HUD atlas. Pass egypt or vikings for the other courts.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
const court = process.argv[2] ?? 'japan'
if (!['fae', 'pelagia', 'axiom', 'france', 'atlantis', 'greece', 'persia', 'woodland', 'arctic', 'rus', 'morocco', 'amazons', 'andes', 'mali', 'japan', 'egypt', 'vikings', 'mexicana', 'china', 'india'].includes(court))
  throw Error('Unknown atlas court: ' + court)
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage()
  await page.route('**/preview.html', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<body></body>' }),
  )
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  const egypt = court === 'egypt'
  const lake = !egypt && !['vikings', 'japan'].includes(court)
  const vikings = court === 'vikings'
  const png = await page.evaluate(
    async ({ egypt, vikings, lake, slug, ranged }) => {
      const { fjordSite } = await import('/src/render/ravenfjord.ts')
      const { courtyard } = await import('/src/render/horizon.ts')
      const { rampart, segment } = await import('/src/render/realms.ts')
      const { makeVillager } = await import('/src/render/villagers.ts')
      const { keep } = await import('/src/render/japan.ts')
      const { field } = await import('/src/render/homestead.ts')
      const { model, mount } = await import('/src/render/war.ts')
      const { skiff } = await import('/src/render/industry.ts')
      const { longship } = await import('/src/render/ships.ts')
      const { courtFor } = await import('/src/i18n/registry.ts')
      const rows = await import('/src/data/portraits.ts')
      const { townBuilding } = await import('/src/render/town.ts')
      const { factionSlug } = await import('/src/data/dynasty.ts')
      const portraits = lake
        ? rows.lakePortraits
        : vikings
          ? rows.fjordPortraits
          : egypt
            ? rows.deltaPortraits
            : rows.portraits
      const { frames } = await import('/src/data/voxels.ts')
      const T = await import('/node_modules/three/build/three.module.js')
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      const size = 64
      renderer.setSize(size, size)
      const sheet = document.createElement('canvas')
      sheet.width = size * frames
      sheet.height = portraits.length * size
      const ctx = sheet.getContext('2d')
      const court = courtFor(lake ? factionSlug(slug) : vikings ? 0 : egypt ? 1 : 2)
      function sculpt(key) {
        if (key === 'wall' || key === 'gate')
          return rampart(
            5,
            false,
            key === 'gate',
            false,
            !egypt && !vikings && !lake,
            egypt,
            slug === 'mexicana',
            lake && slug !== 'mexicana' ? court.art.architecture : '',
          )
        if (['temple', 'bridge', 'road'].includes(key))
          return segment(
            key,
            !egypt && !vikings && !lake,
            egypt,
            slug === 'mexicana',
            lake && slug !== 'mexicana' ? court.art.architecture : '',
          )
        if (key === 'workers') return makeVillager('fisher', 1, false, court.art.villagers).root
        if (lake) {
          if (key in court.buildings) return townBuilding(court.art, key, 1, false)
          if (key === 'warship') return longship(court.art.ships)
          if (key === 'ferry' || key === 'fish')
            return skiff(
              key === 'fish' ? (slug === 'mexicana' ? 'trap' : court.art.ships + 'Fish') : court.art.ships,
            )
          const role = ['', 'herbalist', 'mounted', 'patrol', 'valkyrie'].indexOf(key)
          const kind =
            role === 1
              ? 'seer'
              : role === 3
                ? 'archer'
                : role > 0
                  ? 'berserker'
                  : key === 'jaguar'
                    ? 'scout'
                    : key
          const special = ['fae','pelagia','axiom'].includes(slug) && role === 2
          const actor = model(special?'chariot':kind, false, 0, court.art, Math.max(0, role)).rig.root
          if(special){actor.position.y=.66;return mount(slug).horse.add(actor)}
          actor.traverse((o) => {
            if (o.isSprite) o.visible = false
          })
          if((slug==='mali' && kind==='berserker') || (slug==='amazons' && kind==='archer') || (slug==='morocco' && kind==='guard') || (slug==='persia' && kind==='guard') || (slug==='fae', 'pelagia', 'axiom', 'france' && kind==='berserker')){actor.position.y=.66;return mount('horse').horse.add(actor)}
          if (slug === 'india' && kind === 'berserker') {
            actor.position.y = 1.53
            const beast = mount('elephant').horse
            actor.scale.divideScalar(beast.scale.x)
            actor.position.y /= beast.scale.y
            return beast.add(actor)
          }
          if (role === 2 || role === 3 || key === 'jaguar') {
            actor.position.y = 0.66
            return mount(role === 2 ? 'horse' : court.art.scout).horse.add(actor)
          }
          return actor
        }
        if (vikings) {
          if (key === 'farm') return field(true)
          if (key in court.buildings) return fjordSite(key)
          if (key === 'warship') return longship()
          if (key === 'ferry' || key === 'fish') return skiff(key === 'fish' ? 'trawler' : 'longship')
          if (key === 'herbalist') return model('seer', false, 0, court.art, 1).rig.root
          if (key === 'valkyrie') return model('berserker', false, 0, court.art, 4).rig.root
          if (['mounted', 'patrol', 'fjord'].includes(key)) {
            const horse = mount(key === 'mounted' ? 'horse' : 'fjord').horse
            const rider = model(
              key === 'mounted' ? 'berserker' : key === 'patrol' ? 'archer' : 'scout',
              false,
              0,
              court.art,
              key === 'mounted' ? 2 : key === 'patrol' ? 3 : 0,
            ).rig.root
            rider.position.y = 0.66
            horse.add(rider)
            return horse
          }
        }
        if (egypt) {
          if (key in court.buildings) return courtyard(key === 'hall' ? 'annex' : key, 1)
          if (key === 'ferry' || key === 'fish') return skiff(key === 'fish' ? 'net' : 'sun barge')
          if (key === 'warship') return longship('sun barge')
          if (key === 'hippo' || key === 'patrol' || key === 'chariot') {
            const cart = key === 'chariot'
            const root = mount(cart ? 'horse' : 'hippo').horse
            const rider = model(
              cart ? 'chariot' : key === 'patrol' ? 'archer' : 'scout',
              false,
              0,
              court.art,
              cart ? 2 : key === 'patrol' ? 3 : 0,
            ).rig.root
            rider.position.set(0, cart ? 0.63 : 0.82, cart ? -1.55 : 0)
            root.add(rider)
            return root
          }
          if (key === 'herbalist') return model('seer', false, 0, court.art, 1).rig.root
        }
        if (key === 'farm') return field(false, true)
        if (key in court.buildings) return keep(key, 1)
        if (key === 'ferry' || key === 'fish') return skiff(key === 'fish' ? 'fishing' : 'coaster')
        if (key === 'warship') return longship('coaster')
        if (['sika', 'fjord', 'hippo', 'mounted'].includes(key))
          return mount(key === 'mounted' ? 'horse' : key).horse
        const root = model(key, false, 0, court.art).rig.root
        root.traverse((p) => {
          if (p.isSprite) p.visible = false
        })
        return root
      }
      if (ranged) {
        const previous = new Image()
        const name = vikings ? 'fjord' : egypt ? 'delta' : slug === 'japan' ? 'petal' : slug === 'mexicana' ? 'lake' : slug
        previous.src = '/' + name + '-atlas.png'
        await previous.decode()
        if (previous.width !== sheet.width || previous.height !== sheet.height) throw Error('Atlas size mismatch')
        ctx.drawImage(previous, 0, 0)
      }
      for (const [row, key] of portraits.entries()) {
        if (ranged && !['archer','catapult','mage','range'].includes(key)) continue
        ctx.clearRect(0, row * size, sheet.width, size)
        const sc = new T.Scene(),
          l = new T.DirectionalLight(0xffeed9, 2.4),
          o = sculpt(key)
        l.position.set(3, 8, 5)
        sc.add(o, l, new T.HemisphereLight(0xfffaff, 0xffdddd, 2.2))
        const c = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
        c.position.set(
          ['sika', 'fjord', 'hippo', 'mounted', 'chariot', 'patrol'].includes(key) ? 10 : 4,
          key in court.units ? 2 : 5,
          8,
        )
        c.lookAt(0, 0, 0)
        c.updateMatrixWorld()
        for (let f = 0; f < frames; f++) {
          o.rotation.y = 0.36 * Math.sin((f * Math.PI * 2) / frames)
          const box = new T.Box3()
          o.updateMatrixWorld()
          o.traverseVisible((p) => {
            if (!p.isMesh) return
            const a = p.geometry.attributes.position,
              m = new T.Matrix4().multiplyMatrices(c.matrixWorldInverse, p.matrixWorld),
              v = new T.Vector3()
            for (let i = 0; i < a.count; i++) box.expandByPoint(v.fromBufferAttribute(a, i).applyMatrix4(m))
          })
          const centre = box.getCenter(new T.Vector3()),
            d = box.getSize(new T.Vector3())
          c.zoom = 1.89 / Math.max(d.x, d.y)
          c.position.add(new T.Vector3(centre.x, centre.y, 0).applyQuaternion(c.quaternion))
          c.updateProjectionMatrix()
          renderer.render(sc, c)
          ctx.drawImage(renderer.domElement, f * size, row * size)
        }
      }
      return sheet.toDataURL()
    },
    { egypt, vikings, lake, slug: court, ranged: process.argv.includes('--ranged') },
  )
  await writeFile(
    lake
      ? 'public/' + (court === 'mexicana' ? 'lake' : court) + '-atlas.png'
      : vikings
        ? 'public/fjord-atlas.png'
        : egypt
          ? 'public/delta-atlas.png'
          : 'public/petal-atlas.png',
    Buffer.from(png.split(',')[1], 'base64'),
  )
} finally {
  await browser.close()
  await server.close()
}
