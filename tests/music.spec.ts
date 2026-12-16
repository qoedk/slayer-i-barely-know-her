import { expect, test } from '@playwright/test'
import { scores } from '../src/data/music'
import { houses } from '../src/data/dynasty'
import { courts } from '../src/i18n/registry'

for (const [index, court] of courts.entries()) {
  const faction = houses[index]!.slug
  const key = court.audio.music
  test(faction + ' loads only its own music and resumes on the same clock', async ({ page }) => {
    const score = scores[key]!
    const seconds = score.seconds
    await page.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.loop && this.loopStart > 0) {
          Object.defineProperty(window, 'musicProbe', {
            get: () => [this.loopEnd - this.loopStart, this.context.state, this.buffer?.duration],
          })
        }
        start.apply(this, args)
      }
    })
    const requests: string[] = []
    page.on('request', (r) => {
      if (r.url().includes('/music/') && r.url().endsWith('.mp3')) requests.push(r.url())
    })
    const rival = faction === 'egypt' ? 'vikings' : 'egypt'
    await page.goto(`./?seed=9&terrain=japan&faction=${faction}&rival=${rival}`)
    await page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 120000 })
    await page.mouse.click(10, 10)
    const probe = () => page.evaluate(() => Reflect.get(window, 'musicProbe'))
    await expect.poll(probe, { timeout: 45000 }).toEqual([seconds, 'running', expect.any(Number)])
    expect((await probe())[2]).toBeGreaterThan(seconds + 1)
    await page.getByRole('button', { name: 'Mute sound' }).click()
    await expect.poll(probe).toEqual([seconds, 'suspended', expect.any(Number)])
    await page.getByRole('button', { name: 'Enable sound' }).click()
    await expect.poll(probe).toEqual([seconds, 'running', expect.any(Number)])
    expect(requests).toHaveLength(1)
    expect(requests[0]?.endsWith(score.file)).toBe(true)
    await page.keyboard.press('p')
    await page.getByRole('button', { name: 'Options', exact: true }).click()
    const music = page.getByRole('slider', { name: 'Music volume' })
    await music.fill('0')
    await expect(page.getByRole('slider', { name: 'Queen voice' })).toHaveValue('0.8')
    await expect.poll(probe).toEqual([seconds, 'running', expect.any(Number)])
    await music.fill('0.25')
    expect(await page.evaluate(() => localStorage.getItem('ravenfjord.musicVolume'))).toBe('0.25')
  })
}
