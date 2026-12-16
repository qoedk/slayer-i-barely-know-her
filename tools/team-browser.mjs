import { chromium } from '@playwright/test'
const browser = await chromium.launch({
  channel: process.env.PW_BROWSER ?? 'chrome',
  args: process.platform === 'darwin' ? ['--use-angle=metal'] : [],
})
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  const errors = []
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() =>
    sessionStorage.setItem(
      'ravenfjord.saga.2.launch.teams',
      JSON.stringify({ setup: { seed: 981, mode: 2, temper: 2, personality: 0, speed: 1, patron: 0 } }),
    ),
  )
  await page.goto('http://127.0.0.1:5187/?game=teams')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
  for (const stage of ['opening', 'field', 'siege', 'finish']) {
    const data = await page.evaluate(async (stage) => {
      const { orders, finished } = await import('/tools/teams.ts')
      const { battle } = await import('/src/data/battle.ts')
      const { step } = await import('/src/sim/harbour.ts')
      const g = window.__game,
        s = g.desk.state
      const until = { opening: 20, field: 145, siege: 248, finish: 1800 }[stage] * 20
      while (s.tick < until && !finished(s)) step(s, orders(s, 'fortify'))
      if (stage === 'field') g.desk.pan(s.realm.towns[0], true)
      if (stage === 'siege') g.desk.pan(battle.camera, true)
      const frame = () => new Promise(requestAnimationFrame)
      const state = () => ({
        time: s.tick / 20,
        hp: s.war.homeHP,
        captured: s.captured,
        players: [s.war.army.length, s.war.guards.length, ...s.realm.towns.map((t) => t.army.length)],
        halls: s.realm.towns.map((t) => t.hp),
      })
      if (s.realm.setup.mode !== 2 || s.realm.towns.length !== 2) throw Error('Missing teams')
      if (stage === 'finish' && !finished(s)) throw Error('Match reached 30 minute cap')
      if (finished(s) || stage === 'finish') return state()
      for (let n = 0; n < 16; n++) await frame()
      let last = await frame(),
        calls = 0,
        triangles = 0
      const samples = []
      for (let n = 0; n < 48; n++) {
        const now = await frame()
        samples.push(now - last)
        last = now
        const m = g.stats()
        calls += m.calls
        triangles += m.triangles
      }
      samples.sort((a, b) => a - b)
      return {
        ...state(),
        p50: samples[24],
        p95: samples[45],
        calls: Math.round(calls / 48),
        triangles: Math.round(triangles / 48),
      }
    }, stage)
    console.log(stage, JSON.stringify(data))
  }
  console.log('errors', errors)
  if (errors.length) process.exitCode = 1
} finally {
  await browser.close()
}
