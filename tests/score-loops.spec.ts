import { test, expect } from '@playwright/test'
import { writeFile } from 'node:fs/promises'
import { musicMix, scores } from '../src/data/music'

// Render in a silent Web Audio graph. Keep only the measurements.
// A fresh document for each master bounds the lifetime of the decoded buffers.
test('each court master plays two complete loops without silence or drift', async ({
  browser,
  baseURL,
}, info) => {
  test.setTimeout(600000)
  const rows = ['key,seconds,channels,sampleRate,quietestSecondDb,peakDb,maxCycleError,joinStep']
  for (const [key, score] of Object.entries(scores)) {
    if (!score) throw new Error('Missing master ' + key)
    const page = await browser.newPage({ baseURL })
    try {
      await page.goto('./?menu')
      const measurements = await page.evaluate(
        async ({ file, seconds, rate, handle }) => {
          const response = await fetch(new URL(file, document.baseURI))
          if (!response.ok) throw Error('Cannot load ' + file)
          const decoder = new OfflineAudioContext(2, 1, rate)
          const buffer = await decoder.decodeAudioData(await response.arrayBuffer())
          if (buffer.duration < handle + seconds) throw Error('Truncated ' + file)
          const length = seconds * rate
          const offline = new OfflineAudioContext(2, length * 2 + rate, rate)
          const source = offline.createBufferSource()
          source.buffer = buffer
          source.loop = true
          source.loopStart = handle
          source.loopEnd = handle + seconds
          source.connect(offline.destination)
          source.start(0, source.loopStart)
          const output = await offline.startRendering()
          let maxCycleError = 0,
            peak = 0,
            quiet = Infinity,
            join = 0
          for (let channel = 0; channel < output.numberOfChannels; channel++) {
            const samples = output.getChannelData(channel)
            let squares = 0
            for (let i = 0; i < samples.length; ++i) {
              const sample = samples[i]!
              peak = Math.max(peak, Math.abs(sample))
              if (i >= length)
                maxCycleError = Math.max(maxCycleError, Math.abs(sample - samples[i - length]!))
              if (i === length || i === length * 2) join = Math.max(join, Math.abs(sample - samples[i - 1]!))
              squares += sample * sample
              if ((i + 1) % rate === 0) {
                quiet = Math.min(quiet, Math.sqrt(squares / rate))
                squares = 0
              }
            }
          }
          const db = (v: number) => Number((20 * Math.log10(v)).toFixed(2))
          return {
            channels: buffer.numberOfChannels,
            rate: buffer.sampleRate,
            floor: db(quiet),
            peak: db(peak),
            maxCycleError,
            join: Number(join.toFixed(7)),
          }
        },
        { file: score.file, seconds: score.seconds, rate: musicMix.sampleRate, handle: musicMix.handle },
      )
      expect(measurements.rate, key).toBe(musicMix.sampleRate)
      expect(measurements.floor, key).toBeGreaterThan(-80)
      expect(measurements.maxCycleError, key).toBeLessThan(0.0001)
      rows.push(
        [
          key,
          score.seconds,
          measurements.channels,
          measurements.rate,
          measurements.floor,
          measurements.peak,
          measurements.maxCycleError,
          measurements.join,
        ].join(','),
      )
      await writeFile(info.outputPath('audio-loops.csv'), rows.join('\n') + '\n')
    } finally {
      await page.close()
    }
  }
  expect(rows).toHaveLength(Object.keys(scores).length + 1)
})
