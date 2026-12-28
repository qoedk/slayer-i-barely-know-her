// Optional add-on to tools/check-offline.mjs. Run one disposable browser
// at a time. Only transfer the bytes of a synthetic in-game backup.
import { strict as assert } from 'node:assert'
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from '@playwright/test'

const action = (page, name) => page.getByRole('button', { name, exact: true }).first()
const choose = (page, name) => action(page, name).click()
const ready = (page) => page.locator('body[data-ready]').waitFor({ state: 'attached', timeout: 90000 })

async function visit(engine, address, run) {
  const browser = await engine.launch(
    engine === chromium
      ? {
          channel: process.env.PW_BROWSER ?? 'chrome',
          args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
        }
      : {},
  )
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
    page.setDefaultTimeout(45000)
    const errors = []
    await page.route('**/*', (route) => {
      const req = route.request()
      if (new URL(req.url()).origin !== new URL(address).origin || req.method() !== 'GET') {
        errors.push('Unexpected request')
        return route.abort()
      }
      return route.continue()
    })
    page.on('pageerror', (err) => errors.push(err.message))
    await page.addInitScript(() => localStorage.setItem('ravenfjord.graphics', 'low'))
    const result = await run(page)
    assert.deepEqual(errors, [])
    assert.deepEqual(await page.context().cookies(), [])
    return result
  } finally {
    await browser.close()
  }
}

const menu = async (page, address) => {
  await page.goto(address + '?menu')
  await choose(page, 'Cloud saves')
}
const saveState = (page) =>
  page.evaluate(() => {
    const raw = localStorage.getItem('ravenfjord.saga.2.1')
    if (!raw) throw Error('Missing local save')
    const s = JSON.parse(raw).state
    return {
      tick: s.tick,
      setup: s.realm.setup,
      stock: s.stock,
      crowns: s.contest.crowns,
      scouts: s.war.army.filter((u) => u.kind === 'scout').map((u) => [u.id, u.position, u.path]),
    }
  })
async function store(page, replace = false) {
  await page.keyboard.press('p')
  await choose(page, 'Save game')
  await page.getByLabel('Chronicle 1').fill('Disposable round trip')
  await choose(page, 'Save')
  if (replace) {
    await page.getByText('Replace this save?', { exact: true }).waitFor()
    await choose(page, 'Confirm')
  }
  await action(page, 'Saved').waitFor()
  return saveState(page)
}
async function take(page) {
  const download = page.waitForEvent('download')
  await choose(page, 'Download encrypted copy')
  const file = await download
  assert.equal(file.suggestedFilename(), 'Slayer-Saves.slayer')
  const buffer = await readFile(await file.path())
  await file.delete()
  assert(!buffer.includes('Disposable round trip'))
  return buffer
}
async function open(page, buffer, secret, key = false) {
  await choose(page, 'Unlock a vault')
  await page
    .locator('input[type=file]')
    .setInputFiles({ name: 'Slayer-Saves.slayer', mimeType: 'application/octet-stream', buffer })
  if (key) await choose(page, 'Use recovery key')
  await page.getByLabel(key ? 'Recovery key' : 'Vault password', { exact: true }).fill(secret)
  await choose(page, 'Unlock')
  await action(page, 'Restore').waitFor()
}
async function restore(page, checkpoint) {
  await choose(page, 'Restore')
  await choose(page, 'Save to this device')
  await page.getByText(/Restored to this browser/).waitFor()
  assert.deepEqual(await saveState(page), checkpoint)
  await choose(page, 'Lock vault')
  await choose(page, 'Back')
  await choose(page, 'Load game')
  await choose(page, 'Load')
  await ready(page)
  await page.waitForFunction((t) => window.__game.desk.state.tick > t + 10, checkpoint.tick)
  assert.equal(await page.evaluate(() => window.__game.desk.state.realm.setup.seed), checkpoint.setup.seed)
}
export async function travel(local, external = false) {
  const first = external ? 'https://qoedk.github.io/slayer-i-barely-know-her/' : local
  const password = randomBytes(24).toString('hex')
  const { buffer, recovery, original } = await visit(chromium, first, async (page) => {
    await page.goto(first + '?battle=crown&seed=73&faction=fae&rival=egypt')
    await ready(page)
    await choose(page, 'Find my scout')
    await page.evaluate(() => {
      const d = window.__game.desk
      d.march(d.state.contest.crowns[1].stand)
    })
    await page.waitForFunction(() =>
      window.__game.desk.state.war.army.some((u) => u.kind === 'scout' && u.path.length),
    )
    const original = await store(page)
    await menu(page, first)
    await choose(page, 'Create a vault')
    await page.locator('.vault-panel select').selectOption('1')
    for (const input of await page.locator('input[autocomplete="new-password"]').all())
      await input.fill(password)
    const recovery = await page.locator('.vault-panel code').innerText()
    await page.getByLabel('Re-enter the recovery key to confirm').fill(recovery)
    const buffer = await take(page)
    return { buffer, recovery, original }
  })
  console.log('Chrome created a vault with a marching scout at tick', original.tick)
  const { later, updated } = await visit(firefox, local, async (page) => {
    await menu(page, local)
    await open(page, buffer, password)
    await restore(page, original)
    const later = await store(page, true)
    assert(later.tick > original.tick)
    await menu(page, local)
    await open(page, buffer, password)
    await choose(page, 'Update this vault')
    const updated = await take(page)
    assert(!buffer.equals(updated))
    return { later, updated }
  })
  console.log('Firefox resumed the local copy, played and made a fresh backup at tick', later.tick)
  await visit(webkit, first, async (page) => {
    await menu(page, first)
    await open(page, updated, recovery, true)
    await restore(page, later)
  })
  console.log('WebKit restored the later save by recovery key. All three profiles were cookie-free.')
}
