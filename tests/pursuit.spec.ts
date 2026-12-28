import { expect, test } from '@playwright/test'
import { fighter } from '../src/sim/battle'
import { standard } from '../src/sim/realm'

for (const mode of [0, 1, 2]) {
  test('right-click gives an attack order on a visible moving opponent in mode ' + mode, async ({ page }) => {
    const setup = { ...standard, temper: 2, mode, seed: 0 }
    await page.addInitScript((setup) => {
      localStorage.setItem('ravenfjord.graphics', 'low')
      sessionStorage.setItem('ravenfjord.saga.2.launch.pursue', JSON.stringify({ setup }))
    }, setup)
    await page.goto('./?game=pursue')
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 60000 })
    const from = { x: 19, z: -6 }
    const at = { x: 24, z: -6 }
    const guard = fighter('guard', 7654, from)
    const raider = fighter('guard', 7655, at)
    raider.raid = true
    await page.evaluate(({ mode, guard, raider }) => {
      const d = window.__game.desk
      const { state: s } = d
      if (s.realm.setup.mode !== mode) throw Error('Unexpected game mode')
      s.court.active.frost = s.tick + 600
      s.war.army.push(guard)
      if (!mode) s.war.guards.push(raider)
      else s.realm.towns.find((t) => !t.ally)!.army.push(raider)
      d.pan(raider.position, true)
      d.selectArmy([guard.id])
    }, { mode, guard, raider })
    await page.waitForFunction((at) => Math.abs(window.__game.project(at).x - innerWidth / 2) < 0.1, at)
    const target = await page.evaluate(({ at, guardId, raidId }) => {
      const d = window.__game.desk
      const p = window.__game.project(at, 0.82)
      const hit = d.hit(p.x, p.y)
      const { war, realm } = d.state
      const raider = [...war.guards, ...realm.towns.flatMap((t) => t.army)].find((u) => u.id === raidId)!
      // Sample both button meanings at the exact same position before separation.
      const unit = war.army.find((v) => v.id === guardId)!
      const earlier = unit.position
      unit.position = { ...raider.position }
      const select = d.hit(p.x, p.y)
      const attack = d.hit(p.x, p.y, true)
      unit.position = earlier
      return { p, hit, select, attack, raid: raider.raid, hp: raider.hp, label: hit && d.label(hit) }
    }, { at, guardId: guard.id, raidId: raider.id })
    expect(target.select).toEqual({ type: 'soldier', id: guard.id })
    expect(target.attack).toEqual({ type: 'enemy', id: raider.id })
    expect(target.raid).toBe(true)
    expect(target.hit).toEqual({ type: 'enemy', id: raider.id })
    expect(target.label).toContain(target.hp + ' / ' + raider.hp)
    if (mode === 1) {
      await page.keyboard.down('Control')
      await page.mouse.click(target.p.x, target.p.y)
      await page.keyboard.up('Control')
    } else await page.mouse.click(target.p.x, target.p.y, { button: 'right' })
    await page.waitForFunction((id) => {
      const a = window.__game.desk.state.war.army.find((v) => v.id === id)
      return a && a.action !== 'hold'
    }, guard.id, { timeout: 5000 })
    const order = await page.evaluate(({ guard, mode, raider }) => {
      const { war, realm } = window.__game.desk.state
      const soldier = war.army.find((v) => v.id === guard)!
      const pool = mode ? realm.towns.find((t) => !t.ally)!.army : war.guards
      pool.find((v) => v.id === raider)!.position.z = -3
      return { action: soldier.action, focus: soldier.focus }
    }, { guard: guard.id, mode, raider: raider.id })
    expect(order).toEqual({ action: 'attack', focus: raider.id })
    await page.waitForFunction((id) => window.__game.desk.state.war.army.find((v) => v.id === id)?.target?.z === -3, guard.id, { timeout: 5000 })
    await page.waitForFunction((id) => window.__game.desk.state.war.army.some((v) => v.id === id && v.attack > 0), guard.id, { timeout: 9000 })
  })
}
