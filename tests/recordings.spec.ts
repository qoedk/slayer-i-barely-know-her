import { expect, test } from '@playwright/test'
import { readdirSync, writeFileSync } from 'node:fs'
import { courts } from '../src/i18n/registry'
import { banter } from '../src/data/banter'

// The catalogue checks required manuscript IDs and files. Decode all shipped
// takes as well, including alternate lines and the rival's half of a reply.
// haus.spec.ts separately checks every ID actually used by the tutorial.
const folders = [...new Set(courts.map((court) => court.audio.recordings))].sort()
const groups = [['banter', 'haus']]
for (let i = 0; i < folders.length; i += 5) groups.push(folders.slice(i, i + 5))

for (const group of groups) {
  test('recordings decode with a signal in ' + group.join(', '), async ({ page }, info) => {
    const paths = group.flatMap((folder) => {
      const clips = readdirSync('public/' + folder).filter((file) => file.endsWith('.mp3')).sort()
      expect(clips.length, folder).toBeGreaterThan(0)
      return clips.map((clip) => folder + '/' + clip)
    })
    await page.goto('./?menu')
    const readings = await page.evaluate(async (files) => {
      const audio = new OfflineAudioContext(1, 1, 44100)
      const result = []
      for (const file of files) {
        try {
          const response = await fetch('./' + file)
          if (!response.ok) throw Error('HTTP ' + response.status)
          const buffer = await audio.decodeAudioData(await response.arrayBuffer())
          let peak = 0
          for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
            const samples = buffer.getChannelData(channel)
            for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
          }
          result.push({ file, seconds: buffer.duration, peak })
        } catch (e) {
          throw Error(file + ' failed to decode: ' + String(e))
        }
      }
      return result
    }, paths)
    writeFileSync(info.outputPath('voice-check.json'), JSON.stringify(readings))
    expect(readings).toHaveLength(paths.length)
    for (const { file, seconds, peak } of readings) {
      expect(seconds, file).toBeGreaterThan(0)
      expect(peak, file).toBeGreaterThan(0.01)
      if (file.startsWith('banter/')) expect(seconds * 1000, file).toBeLessThan(banter.timeout)
    }
  })
}
