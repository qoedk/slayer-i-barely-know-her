// Render the player-facing gallery from the actual rigs. No image assets or network calls.
import { createServer } from 'vite'
import { chromium } from '@playwright/test'
import { writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'

const out = process.argv[2] ?? 'output/beards'
await mkdir(out, { recursive: true })
const server = await createServer({ server: { host: '127.0.0.1', port: 0, open: false, hmr: false } })
await server.listen()
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage()
  page.on('pageerror', console.error)
  await page.route('**/preview.html', (r) => r.fulfill({ contentType: 'text/html', body: '<body></body>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  for (const stages of [false, true]) {
    const data = await page.evaluate(async (stages) => {
      const T = await import('/node_modules/three/build/three.module.js')
      const { factions } = await import('/src/data/dynasty.ts')
      const { courtFor } = await import('/src/i18n/registry.ts')
      const { text } = await import('/src/i18n/court.ts')
      const { makeQueen } = await import('/src/render/queen.ts')
      const { en } = await import('/src/i18n/en.ts')
      const labels = {
        fjord: 'Norse',
        horizon: 'Egypt',
        japan: 'Japan',
        mexicana: 'Jaguar Court',
        china: 'China',
        india: 'India',
        france: 'France',
        atlantis: 'Atlantis',
        greece: 'Greece',
        persia: 'Persia',
        woodland: 'Woodland',
        arctic: 'Arctic',
        rus: 'Rus',
        morocco: 'Morocco',
        amazons: 'Amazons',
        andes: 'Andes',
        mali: 'Mali',
        fae: 'Dandy Lions',
        pelagia: 'Higher Jellies',
        axiom: 'Motherboard',
      }
      const entries = factions.map((id) => courtFor(id))
      const names = entries.map((e) => e.queen.design.regalia)
      const first = ['fjord', 'horizon', 'pelagia', 'axiom']
      const order = [...first, ...names.filter((name) => !first.includes(name))]
      const scenes = new T.Scene()
      const key = new T.DirectionalLight(0xffefd7, 2.4),
        rim = new T.DirectionalLight(0xffc662, 2.8)
      key.position.set(-2, 3, 5)
      rim.position.set(3, 2, -3)
      scenes.add(key, rim, new T.HemisphereLight(0xfffaff, 0xffc5ac, 1.64))
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
      renderer.toneMapping = T.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      const x0 = stages ? 294 : 48,
        y0 = stages ? 203 : 148
      const w = stages ? 260 : 332,
        h = stages ? 216 : 267,
        gutter = stages ? 9 : 17
      const dy = h + (stages ? 10 : 84),
        cols = 4
      const count = stages ? entries.length : Math.ceil(entries.length / cols)
      const width = x0 + cols * w + (cols - 1) * gutter + 48,
        height = y0 + count * dy + 35
      const cvs = document.createElement('canvas'),
        s = stages ? 1.5 : 2
      cvs.width = s * width
      cvs.height = s * height
      const ctx = cvs.getContext('2d')
      ctx.scale(s, s)
      const cream = '#fff1d2',
        ochre = '#e3ba73',
        pine = '#071e24'
      const gradient = ctx.createLinearGradient(0, 0, width, height)
      gradient.addColorStop(0, '#133b40')
      gradient.addColorStop(0.45, pine)
      gradient.addColorStop(1, '#0e2931')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
      ctx.textAlign = 'center'
      function label(value, x, y, style, colour, max = width) {
        ctx.fillStyle = colour
        ctx.font = style
        ctx.fillText(value, x, y, max)
      }
      function rule(x, y, l) {
        ctx.fillStyle = '#be995e88'
        ctx.fillRect(x, y, l, 1)
      }
      rule(48, 51, width / 2 - 180)
      rule(width / 2 + 132, 51, width / 2 - 180)
      label('R A V E N F J O R D', width / 2, 58, '600 19px Georgia, serif', ochre)
      label(
        stages ? 'From Hearth to Legend' : 'The royal beard collection',
        width / 2,
        115,
        'bold 51px Georgia, serif',
        cream,
      )
      if (stages) {
        for (let i = 0; i < 4; i++)
          label(en.ages[i].toUpperCase(), x0 + i * (w + gutter) + w / 2, 178, 'bold 17px sans-serif', ochre)
      }
      renderer.setSize(2 * w, 2 * h)
      const scale = stages ? 190 : 251
      const camera = new T.OrthographicCamera(
        -w / (2 * scale),
        w / (2 * scale),
        h / (2 * scale),
        -h / (2 * scale),
        0.05,
        110,
      )
      for (const [k, name] of order.entries()) {
        const c = entries[names.indexOf(name)],
          d = c.queen.design
        const y = y0 + (stages ? k : Math.floor(k / 4)) * dy,
          cx = stages ? 151 : x0 + (k % 4) * (w + gutter) + w / 2
        if (stages) {
          label(labels[name].toUpperCase(), cx, y + h / 2 - 32, 'bold 15px sans-serif', ochre, 228)
          label(text.beards[name], cx, y + h / 2 + 4, 'bold 23px Georgia, serif', cream, 241)
          label(c.queen.name, cx, y + h / 2 + 35, 'italic 18px Georgia, serif', '#c8dddd', 236)
          if (k) rule(48, y - 5, x0 - 81)
        }
        for (const age of stages ? [0, 1, 2, 3] : [1]) {
          const x = stages ? x0 + age * (w + gutter) : cx - w / 2
          const q = makeQueen(age, { ...d, beard: true })
          q.animate(0.4, 0, 0, 1)
          q.root.rotation.y = -0.115
          const at = new T.Vector3(
            0,
            2.12 * d.body[1] + (age === 3 && ['persia', 'greece'].includes(name) ? 0.28 : 0),
            0.21,
          )
          camera.position.set(0, 5.6, 35).add(at)
          camera.lookAt(at)
          scenes.add(q.root)
          renderer.render(scenes, camera)
          ctx.save()
          ctx.beginPath()
          ctx.roundRect(x, y, w, h, stages ? 5 : [23, 23, 4, 4])
          ctx.clip()
          const grad = ctx.createRadialGradient(
            x + 0.5 * w,
            y + 0.49 * h,
            15,
            x + 0.5 * w,
            y + 0.49 * h,
            0.72 * w,
          )
          grad.addColorStop(0, '#82938c')
          grad.addColorStop(0.75, c.theme.deep)
          grad.addColorStop(1, '#16262d')
          ctx.fillStyle = grad
          ctx.fillRect(x, y, w, h)
          ctx.drawImage(renderer.domElement, x, y, w, h)
          ctx.lineWidth = 2.5
          ctx.strokeStyle = '#e6bb7caa'
          ctx.stroke()
          ctx.restore()
          if (!stages) {
            label(text.beards[name], cx, y + h + 30, 'bold 24px Georgia, serif', cream, w - 12)
            label(labels[name] + '  ·  ' + c.queen.name, cx, y + h + 56, '17px Georgia, serif', ochre, w - 14)
          }
          scenes.remove(q.root)
          q.root.traverse((o) => {
            if (o.isMesh) {
              o.geometry.dispose()
              o.material.dispose()
            }
          })
        }
      }
      renderer.dispose()
      renderer.forceContextLoss()
      rule(48, height - 33, width - 96)
      const full = cvs.toDataURL('image/jpeg', 0.965)
      if (stages) return { full }
      const scaled = document.createElement('canvas')
      scaled.width = 1200
      scaled.height = Math.floor((height * scaled.width) / width)
      const preview = scaled.getContext('2d')
      preview.imageSmoothingQuality = 'high'
      preview.drawImage(cvs, 0, 0, scaled.width, scaled.height)
      return { full, preview: scaled.toDataURL('image/jpeg', 0.948) }
    }, stages)
    for (const [key, value] of Object.entries(data)) {
      const file = stages ? 'four-stages.jpg' : key === 'preview' ? 'gallery.jpg' : 'gallery-large.jpg'
      await writeFile(join(out, file), Buffer.from(value.split(',')[1], 'base64'))
      console.log(file)
    }
  }
} finally {
  await browser.close()
  await server.close()
}
