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
  await expect(page.getByText('Ravenfjord keeps', { exact: false })).toBeVisible()
  await button(page, 'Create a vault').click()
  await page.locator('input[autocomplete="new-password"]').first().fill(pass)
  await page.locator('input[autocomplete="new-password"]').last().fill(pass)
  const key = await page.locator('.vault-panel code').innerText()
  await page.getByLabel('Re-enter the recovery key to confirm').fill(key)
  return key
}

test('encrypted transfer to a fresh browser, recovery, password change, safe restore and play', async ({
  page,
  browser,
}, info) => {
  const recovery = await seed(page)
  const file = page.waitForEvent('download')
  await button(page, 'Download encrypted copy').click()
  const raw = await readFile(await (await file).path(), 'utf8')
  expect(raw).not.toContain('Private match')
  expect(await page.context().cookies()).toEqual([])
  const device = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  try {
    await device.goto('./?menu')
    await button(device, 'Cloud saves').click()
    await device.screenshot({ path: info.outputPath('privacy.png') })
    await button(device, 'Unlock a vault').click()
    await device
      .locator('input[type=file]')
      .setInputFiles({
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
      value: async () =>
        (await navigator.storage.getDirectory()).getFileHandle('save.ravenfjord', { create: true }),
    })
  })
  await seed(page)
  await page.getByLabel('Update this file').check()
  await button(page, 'Save in synced folder').click()
  await expect(page.getByText(/File verified/)).toBeVisible()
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
