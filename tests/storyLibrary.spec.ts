import { test, expect, type Locator, type Page, type TestInfo } from '@playwright/test'

// Use only this test's local origin. The fixtures are ordinary chapter records,
// without a world or ending archive. All replacements go through the menu.
const crown = 'ravenfjord.campaign.1.byoc'
const takeover = 'ravenfjord.campaign.1.takeover'
const copy = (story: 'byoc' | 'takeover', orders: string) =>
  JSON.stringify({
    version: 1,
    revision: 'library-test',
    run: { story, orders, hero: 2, friend: 1, rival: 0, owner: 'Both', seed: 9 },
    history: [],
  })
const read = (page: Page, key: string) => page.evaluate((k) => localStorage.getItem(k), key)
const volume = (page: Page, story: string) => page.locator('article.volume.' + story)

async function library(page: Page, items: Record<string, string>) {
  await page.goto('./?campaigns')
  await page.evaluate((rows) => {
    for (const [k, v] of Object.entries(rows)) localStorage.setItem(k, v)
  }, items)
  await page.reload()
  await expect(volume(page, 'byoc')).toBeVisible()
}

async function chapters(section: Locator, count: number) {
  const box = section.locator('details').first()
  await box.locator('summary').click()
  const list = box.getByRole('button')
  await expect(list).toHaveCount(count)
  return list
}

async function failWrite(page: Page, key: string) {
  await page.evaluate((k) => {
    const write = Storage.prototype.setItem
    Storage.prototype.setItem = function (id, value) {
      if (id === k) {
        Storage.prototype.setItem = write
        throw new DOMException('Full', 'QuotaExceededError')
      }
      return write.call(this, id, value)
    }
  }, key)
}

async function press(page: Page, button: Locator, accept = true) {
  page.once('dialog', (message) => (accept ? message.accept() : message.dismiss()))
  await button.focus()
  await page.keyboard.press('Enter')
}

async function capture(page: Page, info: TestInfo, name: string) {
  await page.screenshot({ path: info.outputPath(name + '.jpg'), type: 'jpeg', quality: 92 })
}

async function notice(section: Locator, message: string) {
  const alert = section.getByRole('alert')
  await expect(alert).toContainText(message)
  await expect(alert).toBeFocused()
  await expect(alert).toBeInViewport({ ratio: 0.98 })
}

test('A replay in another tab keeps its new chapter and warns the old tab', async ({ page }, info) => {
  const copyB = copy('takeover', 'AB')
  await library(page, { [crown]: copy('byoc', 'AB'), [takeover]: copyB })
  const old = volume(page, 'byoc')
  const rows = await chapters(old, 8)
  const next = await page.context().newPage()
  try {
    await next.goto('./?campaigns')
    const fresh = await chapters(volume(next, 'byoc'), 8)
    await press(next, fresh.first())
    await expect(next.getByRole('button', { name: 'Skip scene' })).toBeVisible({ timeout: 60000 })
  } finally {
    await next.close()
  }
  const saved = await read(page, crown)
  expect(JSON.parse(saved!).run.orders).toBe('')
  await press(page, rows.nth(1))
  await capture(page, info, 'conflict')
  expect(await read(page, crown)).toBe(saved)
  expect(await read(page, takeover)).toBe(copyB)
  await notice(old, 'Another tab changed')
  await expect(volume(page, 'takeover').getByRole('alert')).toHaveCount(0)
  await page.reload()
  await expect(old.getByText(/^Continue · 1$/)).toBeVisible()
  await expect(old.getByRole('alert')).toHaveCount(0)
})

test('A cancelled or failed replay keeps its orders, with future chapters hidden', async ({ page }, info) => {
  await page.setViewportSize({ width: 1024, height: 640 })
  const run = copy('takeover', 'AAABAA')
  await library(page, { [takeover]: run })
  const book = volume(page, 'takeover')
  const rows = await chapters(book, 12)
  await expect(rows.nth(6)).toBeEnabled()
  for (let n = 7; n < 12; n++) {
    await expect(rows.nth(n)).toBeDisabled()
    await expect(rows.nth(n)).toHaveText(n + 1 + ' · Locked')
  }
  await expect(book.locator('summary').filter({ hasText: /^Ending archive$/ })).toHaveCount(0)
  await press(page, rows.nth(5), false)
  expect(await read(page, takeover)).toBe(run)
  await failWrite(page, takeover)
  await press(page, rows.nth(5))
  await capture(page, info, 'quota')
  expect(await read(page, takeover)).toBe(run)
  await notice(book, 'too little browser storage')
  await press(page, rows.nth(5))
  await expect(page.getByRole('button', { name: 'Skip scene' })).toBeVisible({ timeout: 60000 })
  expect(JSON.parse((await read(page, takeover))!).run.orders).toBe('AAABA')
})

test('A future record stays intact and its warning stays with that campaign', async ({ page }, info) => {
  const future = JSON.stringify({ version: 99, revision: 'future' })
  await library(page, { [crown]: future, [crown + '.chapters']: copy('byoc', 'AB') })
  const first = volume(page, 'byoc')
  await expect(first.getByRole('alert')).toContainText('newer game')
  await expect(first.getByText('Restore chapter record')).toHaveCount(0)
  await expect(first.getByRole('progressbar')).toHaveCount(0)
  await expect(first.getByText('New story')).toHaveCount(0)
  await expect(first.getByRole('button', { name: 'New campaign' })).toBeDisabled()
  await volume(page, 'takeover').getByRole('button', { name: 'New campaign' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('canvas[data-shot]')).toBeVisible()
  await capture(page, info, 'separate')
  await expect(dialog.getByRole('alert')).toHaveCount(0)
  await failWrite(page, takeover)
  await dialog.getByRole('button', { name: 'Begin' }).click()
  await notice(dialog, 'too little browser storage')
  await capture(page, info, 'begin')
  expect(await read(page, takeover)).toBeNull()
  await page.keyboard.press('Escape')
  expect(await read(page, crown)).toBe(future)
  await expect(first.getByRole('alert')).toContainText('newer game')
})

test('A broken campaign reports a failed restore and keeps the chapter copy for retry', async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 1024, height: 640 })
  const index = copy('byoc', 'AAA')
  await library(page, { [crown]: '{', [crown + '.chapters']: index })
  const book = volume(page, 'byoc')
  const restore = book.getByRole('button', { name: 'Restore chapter record' })
  await failWrite(page, crown)
  await press(page, restore)
  expect(await read(page, crown)).toBe('{')
  expect(await read(page, crown + '.chapters')).toBe(index)
  await expect(book.getByText('Chapters in backup · 3/8')).toBeVisible()
  await expect(book.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '3')
  await capture(page, info, 'restore')
  await notice(book, 'too little browser storage')
  await press(page, restore)
  await expect(book.getByText(/^Continue · 4$/)).toBeVisible()
  await expect(book.getByRole('alert')).toHaveCount(0)
  expect(JSON.parse((await read(page, crown))!).run.orders).toBe('AAA')
})

test('An expired address and unavailable storage leave the other campaign alone', async ({ page }) => {
  const saved = copy('takeover', 'ABA')
  await library(page, { [takeover]: saved })
  await page.goto('./?story=byoc')
  await expect(page).toHaveURL(/\?campaigns$/)
  await expect(volume(page, 'takeover').getByText(/^Continue · 4$/)).toBeVisible()
  await page.addInitScript((k) => {
    const get = Storage.prototype.getItem
    Storage.prototype.getItem = function (id) {
      if (id === k) throw new DOMException('Refused', 'SecurityError')
      return get.call(this, id)
    }
  }, crown)
  await page.reload()
  const locked = volume(page, 'byoc')
  await expect(locked.getByRole('alert')).toContainText('storage is unavailable')
  await expect(locked.getByRole('button', { name: 'New campaign' })).toBeDisabled()
  await expect(volume(page, 'takeover').getByText(/^Continue · 4$/)).toBeEnabled()
  expect(await read(page, takeover)).toBe(saved)
  await expect(page.locator('.story-film')).toHaveCount(0)
})

test('Losing the battle entry leaves the chapter copy available after a cold start', async ({
  page,
}, info) => {
  const index = copy('byoc', 'AAAB')
  await library(page, { [crown + '.chapters']: index })
  const book = volume(page, 'byoc')
  const restore = book.getByRole('button', { name: 'Restore chapter record' })
  await expect(book.getByRole('button', { name: 'New campaign' })).toBeDisabled()
  await press(page, restore, false)
  expect(await read(page, crown)).toBeNull()
  expect(await read(page, crown + '.chapters')).toBe(index)
  await expect(book.getByText('Chapters in backup · 4/8')).toBeVisible()
  await expect(book.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '4')
  await expect(book.getByText('New story')).toHaveCount(0)
  await capture(page, info, 'orphan')
  await press(page, restore)
  await expect(book.getByText(/^Continue · 5$/)).toBeVisible()
  expect(JSON.parse((await read(page, crown))!).run.orders).toBe('AAAB')
  expect(await read(page, crown + '.chapters')).toBe(index)
})

test('The older restore prompt cannot replace the chapter restored in another tab', async ({
  page,
}, info) => {
  const index = copy('byoc', 'AB')
  await library(page, { [crown]: '{', [crown + '.chapters']: index })
  const book = volume(page, 'byoc')
  const restore = book.getByRole('button', { name: 'Restore chapter record' })
  const next = await page.context().newPage()
  try {
    await next.goto('./?campaigns')
    await press(next, volume(next, 'byoc').getByRole('button', { name: 'Restore chapter record' }))
    await expect(volume(next, 'byoc').getByText(/^Continue · 3$/)).toBeVisible()
  } finally {
    await next.close()
  }
  const saved = await read(page, crown)
  await press(page, restore)
  await notice(book, 'Another tab changed')
  await capture(page, info, 'recovered')
  expect(await read(page, crown)).toBe(saved)
  await expect(restore).toHaveCount(0)
  await expect(book.getByText(/^Continue · 3$/)).toBeVisible()
})

test('Switch between both campaigns, the tutorial and a skirmish without moving another save', async ({
  page,
}) => {
  test.setTimeout(240000)
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  const button = (name: string) => page.getByRole('button', { name, exact: true }).first()
  const save = 'ravenfjord.saga.2.'
  async function nameGame(id: number, name: string) {
    await page.keyboard.press('p')
    await button('Save game').click()
    const slot = page.getByLabel('Chronicle ' + id, { exact: true })
    await slot.fill(name)
    await page
      .locator('.slot')
      .filter({ has: slot })
      .getByRole('button', { name: 'Save', exact: true })
      .click()
    await expect(button('Saved')).toBeVisible()
    await page.keyboard.press('Escape')
    await button('Main menu').click()
    await button('Confirm').click()
    await expect(button('New skirmish')).toBeVisible()
    const saved = await read(page, save + id)
    expect(JSON.parse(saved!).name).toBe(name)
    return saved
  }
  async function visit(id: 'byoc' | 'takeover', first: boolean) {
    await button('Campaigns').click()
    const book = volume(page, id)
    if (first) {
      await book.getByRole('button', { name: 'New campaign' }).click()
      await button('Begin').click()
      await button('Skip scene').click({ timeout: 60000 })
      if (id === 'takeover') {
        await page.locator('dialog section button[aria-pressed]').first().click()
        await button('Confirm order').click()
      }
    } else {
      await book.getByRole('button', { name: 'Continue · 1' }).click()
    }
    await expect(button('March')).toBeVisible({ timeout: 60000 })
    await page.keyboard.press('p')
    await button('Campaign menu').click()
    await expect(book.getByText(/^Continue · 1$/)).toBeVisible()
    await button('Main menu').click()
    await expect(button('New skirmish')).toBeVisible()
    const record = JSON.parse((await read(page, id === 'byoc' ? crown : takeover))!)
    expect(record.run.story).toBe(id)
    expect(record.battle.mode).toBe('play')
    if (id === 'takeover') expect(record.battle.pending).toBe('A')
  }
  await page.goto('./?menu')
  await page.getByRole('button', { name: /Haus of Tutorials/ }).click()
  await page.getByRole('button', { name: /The original tour/ }).click()
  await expect(page.locator('.haus')).toContainText('emergency timber', { timeout: 55000 })
  const tutorial = await nameGame(1, 'Saved lesson')
  const lesson = await read(page, save + 4)
  expect(JSON.parse(lesson!).state.realm.setup.tutorial).toBeDefined()
  await visit('byoc', true)
  expect(await read(page, save + 4)).toBe(lesson)
  const previous = await read(page, crown)
  await button('New skirmish').click()
  await button('Start new match').click()
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const skirmish = await nameGame(2, 'Saved skirmish')
  const resume = await read(page, save + 4)
  expect(JSON.parse(resume!).state.realm.setup.tutorial).toBeUndefined()
  await visit('takeover', true)
  expect(await read(page, crown)).toBe(previous)
  const pageant = await read(page, takeover)
  await visit('byoc', false)
  expect(await read(page, takeover)).toBe(pageant)
  const returnTrip = await read(page, crown)
  await visit('takeover', false)
  expect(await read(page, crown)).toBe(returnTrip)
  expect(await read(page, save + 1)).toBe(tutorial)
  expect(await read(page, save + 2)).toBe(skirmish)
  expect(await read(page, save + 4)).toBe(resume)
  expect(errors).toEqual([])
})
