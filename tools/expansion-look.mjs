import { chromium } from '@playwright/test'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  page.on('console', (m) => {
    if (m.type() === 'error') console.error(m.text().slice(-800))
  })
  page.on('pageerror', console.error)
  await page.goto(process.env.GAME_URL ?? 'http://127.0.0.1:5187/')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  const shot = async (name) => {
    await page.waitForTimeout(1400)
    await page.screenshot({ path: join(tmpdir(), 'slayer-' + name + '.png'), timeout: 60000 })
    const { guards, army, tick, hall, frameCount, triangles } = await page.evaluate(() =>
      window.__game.stats(),
    )
    console.log(name, { guards, tick, hall, frameCount, triangles, army: army.length })
  }

  page.setDefaultTimeout(45000)
  await shot('first')
  await page.keyboard.press('b')
  await shot('plans')
  await page.evaluate(async () => {
    const d = window.__game.desk,
      s = d.state
    const { step } = await import('/src/sim/harbour.ts')
    const wait = (seconds) => {
      for (let i = 0; i < 20 * seconds; i++) step(s)
    }
    s.stock = { grain: 900, timber: 1500, ore: 990 }
    for (let i = 0; i < 3; i++) {
      step(s, [{ type: 'court', decree: { action: 'advance' } }])
      wait(26)
    }
    for (const [kind, x, z] of [
      ['mine', 33, -12],
      ['workshop', 39, -12],
      ['range', 45, -12],
      ['yard', 33, -18],
      ['store', 39, -18],
      ['barracks', 45, -18],
      ['harbour', 16.5, 1.5],
      ['harbour', 23, 1.5],
    ]) {
      step(s, [{ type: 'place', kind, target: { x, z }, ids: [4, 5] }])
      wait(27)
    }
    step(s, [
      { type: 'court', decree: { action: 'upgrade', site: 7 } },
      { type: 'court', decree: { action: 'launch', site: 7 } },
      { type: 'court', decree: { action: 'launch', site: 8 } },
      { type: 'enlist', kind: 'catapult', site: 2 },
      { type: 'enlist', kind: 'archer', site: 3 },
      { type: 'enlist', kind: 'berserker', site: 6 },
    ])
    wait(9)
    step(s, [
      { type: 'court', decree: { action: 'launch', site: 7 } },
      { type: 'court', decree: { action: 'upgrade', site: 1 } },
      { type: 'court', decree: { action: 'upgrade', site: 1 } },
    ])
    wait(9)
    d.select([])
    d.district('east')
    window.__game.lens(-5)
  })
  console.log(await page.evaluate(() => window.__game.desk.state.sites))
  await shot('industry')
  await page.evaluate(() => {
    window.__game.desk.district('berths')
    window.__game.lens(-4)
    window.__game.desk.click({ type: 'site', id: 7 }, false, false)
  })
  await shot('port')
  await page.keyboard.press('c')
  await shot('council')
  await page.keyboard.press('Escape')
  await page.evaluate(() => {
    window.__game.desk.selectQueen()
    window.__game.centre()
  })
  await shot('powers')
  await page.keyboard.press('Space')
  await page.getByRole('button', { name: 'Silver' }).click()
  await page.getByRole('button', { name: /Mulberry/ }).click()
  await shot('dress')
  await page.keyboard.press('Escape')
  // Play a mixed army through the handover, then use the captured hall by clicking its roof.
  await page.evaluate(async () => {
    const d = window.__game.desk,
      s = d.state
    const { step } = await import('/src/sim/harbour.ts')
    step(
      s,
      Array.from({ length: 6 }, () => ({ type: 'enlist', kind: 'berserker', site: 6 })),
    )
    for (let i = 0; i < 20 * 50; i++) step(s)
    step(s, [{ type: 'assault', ids: s.war.army.map((u) => u.id) }])
    for (let i = 0; i < 20 * 60 && !s.captured; i++) step(s)
    if (!s.captured) throw new Error('No handover')
    window.__game.visit()
  })
  await shot('captured')
  await page.getByRole('button', { name: /Banish her/ }).click()
  await page.waitForFunction(() => window.__game.stats().rival)
  await page.waitForTimeout(1400)
  const hit = await page.evaluate(() => window.__game.project({ x: 57, z: -44 }, 2.4))
  await page.mouse.click(hit.x, hit.y)
  await page.getByRole('button', { name: 'Train villager' }).click()
  await page.waitForFunction(() => window.__game.desk.state.workers.length === 7)
  const spawn = await page.evaluate(() => window.__game.desk.state.workers[6].position)
  if (spawn.z > -30) throw new Error('Expected Frostholm training')
  await page.evaluate(() => window.__game.desk.select([6]))
  await page.keyboard.press('b')
  await page.getByRole('button', { name: 'Ore mine' }).click()
  await page.getByRole('button', { name: 'Frostholm', exact: true }).click()
  await shot('north')
  const point = await page.evaluate(() => window.__game.project({ x: 51, z: -56 }))
  await page.mouse.click(point.x, point.y)
  await page.waitForFunction(() => window.__game.desk.state.sites.some((v) => v.x === 51 && v.z === -56))
  console.log('Frostholm training and construction confirmed')
} finally {
  await browser.close()
}
