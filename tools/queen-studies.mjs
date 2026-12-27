// node tools/queen-studies.mjs path/to/b8486d3 output/queens [fjord horizon ...]
// A second checkout supplies the pre-redesign models. Both use the same camera and light.
import { chromium } from '@playwright/test'
import { mkdir, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { build } from 'vite'
import { spawn } from 'node:child_process'
import { once } from 'node:events'

const [baseline, output = 'output/queens', ...ids] = process.argv.slice(2)
const movie = ids[0] === '--film'
if (movie) ids.shift()
if (!baseline) throw Error('Supply a checkout from before the character redesign')
const bundle = await build({
  configFile: false,
  resolve: { alias: { '@previous': resolve(baseline, 'src') }, dedupe: ['three'] },
  build: {
    write: false,
    lib: { entry: 'tools/queen-study.js', name: 'RoyalStudy', formats: ['iife'] },
  },
})
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addScriptTag({ content: bundle[0].output.find((o) => o.type === 'chunk').code })
  const names = await page.evaluate(() => window.RoyalStudy.names)
  const list = ids.length ? ids : names
  if (list.some((id) => !names.includes(id))) throw Error('Unknown court')
  const rows = []
  const save = async (name, data) =>
    writeFile(join(output, name + '.jpg'), Buffer.from(data.split(',')[1], 'base64'))
  await mkdir(output, { recursive: true })
  for (const id of list) {
    if (movie) {
      const rate = 24
      const encoder = spawn(
        'ffmpeg',
        [
          '-n',
          '-loglevel',
          'error',
          '-f',
          'image2pipe',
          '-framerate',
          String(rate),
          '-vcodec',
          'mjpeg',
          '-i',
          'pipe:0',
          '-an',
          '-c:v',
          'libx264',
          '-threads',
          '2',
          '-crf',
          '17',
          '-preset',
          'veryfast',
          '-pix_fmt',
          'yuv420p',
          '-movflags',
          '+faststart',
          join(output, id + '.mp4'),
        ],
        { stdio: ['pipe', 'ignore', 'inherit'] },
      )
      const closed = once(encoder, 'close')
      try {
        await page.evaluate((id) => {
          window.movie = window.RoyalStudy.film(id)
        }, id)
        for (let i = 0; i < rate * 11; i++) {
          const picture = await page.evaluate((t) => window.movie.render(t), i / rate)
          if (i === rate * 2 || i === rate * 8) await save(id + '-' + i, picture)
          if (!encoder.stdin.write(Buffer.from(picture.split(',')[1], 'base64')))
            await once(encoder.stdin, 'drain')
        }
        await page.evaluate(() => window.movie.dispose())
      } finally {
        encoder.stdin.end()
      }
      const [code] = await closed
      if (code !== 0) throw Error('Video encoder exited with ' + code)
      console.log(id, rate * 11, 'frames')
      continue
    }
    const { images, metrics } = await page.evaluate((id) => window.RoyalStudy.review(id), id)
    for (const [view, image] of Object.entries(images)) await save(id + '-' + view, image)
    rows.push(metrics)
    console.log(id, metrics.calls, metrics.triangles)
  }
  if (!movie)
    for (const [name, data] of Object.entries(await page.evaluate(() => window.RoyalStudy.finish())))
      await save(name, data)
  if (errors.length) throw Error(errors.join('\n'))
  if (!movie) await writeFile(join(output, 'models.json'), JSON.stringify(rows, null, 2) + '\n')
} finally {
  await browser.close()
}
