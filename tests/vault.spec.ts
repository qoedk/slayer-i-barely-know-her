import { test, expect, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { start } from '../src/sim/harbour'
import { snapshot } from '../src/match'
import { unlock } from '../src/vault/crypto'

const pass = 'A private test-only password'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true }).first()
async function seed(page: Page) {
  await page.goto('./?menu')
  const s = start()
  s.court.profile.name = 'Personal'
  s.stock.ore = 640
  await page.evaluate(
    (raw) => localStorage.setItem('ravenfjord.saga.2.1', raw),
    snapshot(s, 'Private match', 'sample'),
  )
  await page.reload()
  await button(page, 'Cloud saves').click()
  await expect(page.getByText('Slayer… I Barely Know Her! keeps', { exact: false })).toBeVisible()
  await button(page, 'Create a vault').click()
  await page.locator('input[autocomplete="new-password"]').first().fill(pass)
  await page.locator('input[autocomplete="new-password"]').last().fill(pass)
  const key = await page.locator('.vault-panel code').innerText()
  await page.getByLabel('Re-enter the recovery key to confirm').fill(key)
  return key
}

test('menu credits and the synced file picker use the game title and accept both save extensions', async ({ page }, info) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showOpenFilePicker', {
      value: async (config: unknown) => {
        sessionStorage.setItem('testOpenOptions', JSON.stringify(config))
        const folder = await navigator.storage.getDirectory()
        return [await folder.getFileHandle('older.ravenfjord', { create: true })]
      },
    })
  })
  await page.goto('./?menu')
  await button(page, 'Credits').click()
  const credits = page.locator('section:has(a.licences)')
  await expect(credits).toContainText('Slayer… I Barely Know Her!')
  await expect(credits).not.toContainText('Ravenfjord')
  await page.screenshot({path: info.outputPath('credits.png')})
  await button(page, 'Back').click()
  await button(page, 'Cloud saves').click()
  await button(page, 'Unlock a vault').click()
  await button(page, 'Choose synced file').click()
  await expect(page.getByText('older.ravenfjord')).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('testOpenOptions')!))).toMatchObject({
    types: [{description: 'Slayer… I Barely Know Her!', accept: { 'application/octet-stream': ['.slayer', '.ravenfjord'] }}],
    multiple: false,
  })
})

test('encrypted transfer to a fresh browser, recovery, password change, safe restore and play', async ({
  page,
  browser,
}, info) => {
  const recovery = await seed(page)
  const file = page.waitForEvent('download')
  await button(page, 'Download encrypted copy').click()
  const copy = await file
  expect(copy.suggestedFilename()).toBe('Slayer-Saves.slayer')
  const raw = await readFile(await copy.path(), 'utf8')
  expect(raw).not.toContain('Private match')
  expect(await page.context().cookies()).toEqual([])
  const device = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  try {
    await device.goto('./?menu')
    await button(device, 'Cloud saves').click()
    await device.screenshot({ path: info.outputPath('privacy.png') })
    await button(device, 'Unlock a vault').click()
    await expect(device.locator('input[type=file]')).toHaveAttribute('accept', '.slayer,.ravenfjord')
    await device.locator('input[type=file]').setInputFiles({
      name: 'one.ravenfjord',
      mimeType: 'application/octet-stream',
      buffer: Buffer.from(raw),
    })
    await device.getByLabel('Vault password').fill(pass + 'wrong')
    await button(device, 'Unlock').click()
    await expect(device.getByRole('alert')).toContainText('Could not open')
    await button(device, 'Use recovery key').click()
    await device.getByLabel('Recovery key', { exact: true }).fill(recovery)
    await button(device, 'Unlock').click()
    await button(device, 'Change password').click()
    for (const input of await device.locator('input[autocomplete="new-password"]').all())
      await input.fill(pass + 'new')
    const newKey = await device.locator('code').innerText()
    expect(newKey).not.toBe(recovery)
    await device.getByLabel('Re-enter the recovery key to confirm').fill(newKey)
    const changed = device.waitForEvent('download')
    await button(device, 'Download encrypted copy').click()
    const bytes = await readFile(await (await changed).path(), 'utf8')
    await expect(unlock(bytes, recovery, 'recovery')).rejects.toThrow()
    expect((await unlock(bytes, pass + 'new', 'password')).contents).not.toMatch(
      /Private match|Personal|sample/,
    )
    await device.screenshot({ path: info.outputPath('unlocked.png') })
    await button(device, 'Restore').click()
    await button(device, 'Save to this device').click()
    await expect(device.getByText(/Restored to this browser/)).toBeVisible()
    await button(device, 'Lock vault').click()
    await button(device, 'Back').click()
    await button(device, 'Load game').click()
    await button(device, 'Load').click()
    await device.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
    expect(await device.evaluate(() => window.__game.desk.state.stock.ore)).toBe(640)
  } finally {
    await device.close()
  }
})

test('synced folder path updates an opted-in named slot in play and refuses a changed file', async ({
  page,
}) => {
  // Exercise an actual Chromium file and writer. Only replace the native picker.
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showSaveFilePicker', {
      value: async (config: unknown) => {
        sessionStorage.setItem('testSaveOptions', JSON.stringify(config))
        return (await navigator.storage.getDirectory()).getFileHandle('save.ravenfjord', { create: true })
      },
    })
  })
  await seed(page)
  await page.getByLabel('Update this file').check()
  await button(page, 'Save in synced folder').click()
  await expect(page.getByText(/File verified/)).toBeVisible()
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('testSaveOptions')!))).toMatchObject({
    suggestedName: 'Slayer-Saves.slayer',
    types: [{ description: 'Slayer… I Barely Know Her!', accept: { 'application/octet-stream': ['.slayer'] } }],
  })
  const read = () =>
    page.evaluate(async () => {
      const handle = await (await navigator.storage.getDirectory()).getFileHandle('save.ravenfjord')
      return (await handle.getFile()).text()
    })
  const raw = await read()
  await button(page, 'Back').click()
  await page.getByRole('button', { name: /Continue/ }).click()
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const save = async () => {
    await button(page, 'Save').click()
    await button(page, 'Confirm').click()
    await expect(button(page, 'Saved')).toBeVisible()
  }
  await page.keyboard.press('p')
  await button(page, 'Save game').click()
  await save()
  await expect.poll(read).not.toBe(raw)
  const data = await unlock(await read(), pass, 'password')
  expect(JSON.parse(data.contents).revision).toBe(2)
  await page.evaluate(async () => {
    const handle = await (await navigator.storage.getDirectory()).getFileHandle('save.ravenfjord')
    const out = await handle.createWritable()
    await out.write('newer file')
    await out.close()
  })
  await button(page, 'Saved').click()
  await button(page, 'Confirm').click()
  await expect(page.getByText(/file changed on another device/)).toBeVisible()
  expect(await read()).toBe('newer file')
})

test('privacy notice, unfinished passwords and recovery keys are reset when a hidden tab locks', async ({
  page,
}) => {
  await page.clock.install()
  const key = await seed(page)
  async function hidden(minutes: number) {
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await page.clock.fastForward(minutes * 60000)
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: false, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    })
  }
  await hidden(1)
  await expect(page.locator('.vault-panel code')).toHaveText(key)
  await hidden(16)
  await expect(page.locator('.privacy-note')).toContainText('GitHub Pages logs visitor IP addresses')
  await expect(page.locator('.vault-panel input[type=password], .vault-panel code')).toHaveCount(0)
  await button(page, 'Create a vault').click()
  await expect(page.locator('.vault-panel code')).not.toHaveText(key)
  for (const field of await page.locator('.vault-panel input[type=password]').all())
    await expect(field).toHaveValue('')
  await expect(page.locator('.vault-panel code')).toBeVisible()
  expect(await page.context().cookies()).toEqual([])
})

test('a late file picker cannot write or reopen a vault after pagehide', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'showSaveFilePicker', {
      value: () =>
        new Promise<FileSystemFileHandle>((resolve) => {
          Reflect.set(window, 'releaseFile', async () => {
            const handle = await (
              await navigator.storage.getDirectory()
            ).getFileHandle('late.ravenfjord', { create: true })
            resolve(handle)
            return true
          })
        }),
    })
  })
  await seed(page)
  await button(page, 'Save in synced folder').click()
  await page.waitForFunction(() => Reflect.has(window, 'releaseFile'))
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })))
  await expect(button(page, 'Unlock a vault')).toBeVisible()
  await page.evaluate(() => Reflect.get(window, 'releaseFile')())
  await page.waitForTimeout(600)
  const size = await page.evaluate(async () => {
    const handle = await (await navigator.storage.getDirectory()).getFileHandle('late.ravenfjord')
    return (await handle.getFile()).size
  })
  expect(size).toBe(0)
  await expect(button(page, 'Unlock a vault')).toBeVisible()
})

test('name, profile and update choices apply only to the selected slot', async ({ page }) => {
  const local = snapshot(start(), 'Second private save')
  await page.addInitScript((raw) => localStorage.setItem('ravenfjord.saga.2.2', raw), local)
  await seed(page)
  const names = page.getByLabel('Include custom queen and save names')
  const profile = page.getByLabel('Include the latest court wardrobe and renown')
  const automatic = page.getByLabel('Update this file')
  await names.check()
  await profile.check()
  if (await automatic.count()) await automatic.check()
  await page.getByLabel('Choose a slot to back up').selectOption('2')
  await expect(names).not.toBeChecked()
  await expect(profile).not.toBeChecked()
  if (await automatic.count()) await expect(automatic).not.toBeChecked()
  await names.check()
  const file = page.waitForEvent('download')
  await button(page, 'Download encrypted copy').click()
  const copy = await file
  expect(copy.suggestedFilename()).toBe('Slayer-Saves.slayer')
  const raw = await readFile(await copy.path(), 'utf8')
  const contents = JSON.parse((await unlock(raw, pass, 'password')).contents)
  expect(contents.entries).toHaveLength(1)
  expect(contents.entries[0].slot).toBe(2)
  expect(JSON.parse(contents.entries[0].save).name).toBe('Second private save')
  await button(page, 'Update this vault').click()
  await expect(names).not.toBeChecked()
  await expect(profile).not.toBeChecked()
})

for (const stop of [false, true]) {
  const name = stop
    ? 'stopping one automatic update cancels the waiting write and leaves the vault open'
    : 'the player can lock immediately while a file update waits its turn'
  test(name, async ({ page }, info) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'showSaveFilePicker', {
        value: async () =>
          (await navigator.storage.getDirectory()).getFileHandle('waiting.ravenfjord', { create: true }),
      })
    })
    await seed(page)
    if (stop) await page.getByLabel('Update this file').check()
    await button(page, 'Save in synced folder').click()
    await expect(page.getByText(/File verified/)).toBeVisible()
    const read = () =>
      page.evaluate(async () => {
        const handle = await (await navigator.storage.getDirectory()).getFileHandle('waiting.ravenfjord')
        return (await handle.getFile()).text()
      })
    const before = await read()
    if (stop) {
      await button(page, 'Back').click()
      await page.getByRole('button', { name: /Continue/ }).click()
      await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
      await page.keyboard.press('p')
      await button(page, 'Save game').click()
    }
    // Keep a second same-origin tab on the lock throughout cancellation.
    const other = await page.context().newPage()
    await other.goto('./?menu')
    await other.evaluate(
      () =>
        new Promise<void>((ready) => {
          void navigator.locks.request(
            'ravenfjord-drive',
            () =>
              new Promise<void>((release) => {
                window.addEventListener('release-test-drive', () => release(), { once: true })
                ready()
              }),
          )
        }),
    )
    await page.bringToFront()
    if (stop) {
      await button(page, 'Save').click()
      await button(page, 'Confirm').click()
      await expect(button(page, 'Saved')).toBeVisible()
      await button(page, 'Cloud saves').click()
    } else {
      await button(page, 'Update this vault').click()
      await button(page, 'Update this vault').click()
    }
    const waiting = () =>
      page.evaluate(async () =>
        (await navigator.locks.query()).pending?.some((l) => l.name === 'ravenfjord-drive'),
      )
    await expect.poll(waiting).toBe(true)
    await page.screenshot({ path: info.outputPath('waiting.png') })
    const cancel = button(page, stop ? 'Stop automatic updates' : 'Lock vault')
    await expect(cancel).toBeEnabled({ timeout: 3000 })
    await cancel.click()
    // The pending request must disappear before the other tab releases the lock.
    await expect.poll(waiting, { timeout: 3000 }).toBe(false)
    if (stop) await expect(page.getByText('Unlocked on this device')).toBeVisible()
    else await expect(button(page, 'Unlock a vault')).toBeVisible()
    await other.evaluate(async () => {
      window.dispatchEvent(new Event('release-test-drive'))
      await navigator.locks.request('ravenfjord-drive', () => {})
    })
    await other.close()
    expect(await read()).toBe(before)
    await expect(page.getByText(/File verified/)).toHaveCount(0)
    if (stop) {
      await expect(button(page, 'Stop automatic updates')).toHaveCount(0)
      await button(page, 'Update this vault').click()
      await expect(page.getByLabel('Update this file')).not.toBeChecked()
      await button(page, 'Update this vault').click()
      await expect(page.getByText(/File verified/)).toBeVisible()
      expect(JSON.parse((await unlock(await read(), pass, 'password')).contents).revision).toBe(2)
    } else await expect(button(page, 'Unlock a vault')).toBeVisible()
  })
}
