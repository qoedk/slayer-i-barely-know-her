import { test, expect } from '@playwright/test'

test('intro and match loads share eight exclusions and the engine handoff draws only once', async ({
  page,
}) => {
  const history = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem('ravenfjord.loading.v1') ?? '[]') as string[])
  await page.goto('./')
  const seen = [await page.locator('.opening-headline').innerText()]
  expect(await history()).toEqual(seen)
  await page.goto('./?menu')
  expect(await history()).toEqual(seen)
  // Hold the engine download until the last navigation to avoid starting ten WebGL contexts.
  const engine = /\/(src\/main\.tsx|assets\/main-[^/]+\.js)(\?.*)?$/
  await page.route(engine, () => {})
  for (let i = 0; i < 10; i++) {
    if (i === 9) await page.unroute(engine)
    await page.goto('./?faction=vikings&rival=axiom&seed=7', { waitUntil: 'domcontentloaded' })
    await page.waitForFunction(
      () =>
        localStorage.getItem('ravenfjord.loading.v1') !== null &&
        (document.querySelector('.loading') || document.querySelector('#harbour')),
    )
    const entries = await history()
    const line = entries.at(-1)!
    expect(seen.slice(-8)).not.toContain(line)
    seen.push(line)
    expect(entries).toEqual(seen.slice(-8))
    if (i === 9) {
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 45000 })
      expect(await history()).toEqual(entries)
    }
  }
})
