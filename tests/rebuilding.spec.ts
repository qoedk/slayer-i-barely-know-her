import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { factionSlug } from '../src/data/dynasty'
import { settings } from '../src/data/harbour'
import { rites } from '../src/data/expansion'
import { auditEconomy } from '../src/economy-audit'
import { economy, plans } from '../src/data/settlement'
import { decode, snapshot, slotKey } from '../src/match'
import { generate } from '../src/sim/terrain'
import { step } from '../src/sim/harbour'
import { rivalSpace } from '../src/sim/rival'
import { beforeRaid, damageAt, raid } from '../tools/raid-fixture'
import { driver } from './graphics-driver'

const hz = settings.tick
function resume(raw: string) {
  // The decoder restores the saved objects. The game regenerates terrain
  // separately when a slot is actually opened, including any built bridges.
  const s = decode(raw).state
  const m = s.realm.setup
  generate(
    m.seed,
    s.realm.works.filter((v) => v.kind === 'bridge'),
    s.realm.matched ? m.mode : 0,
    !s.realm.matched,
    m.terrain,
    m.starts,
    m.port,
    m.waterfront === 1,
  )
  return s
}
for (const [slug, temper, reassign] of [
  ['vikings', 2, true],
  ['axiom', 2, true],
  ['axiom', 3, false],
] as const) {
  const title = slug + ' recovers from losing the builder and barracks after a reload'
  test(title + (temper === 2 ? ' on Medium' : ' on Hard'), async ({ page }) => {
    test.setTimeout(150000)
    const errors = await driver(page, 'webgl2')
    const rival = factionSlug(slug)!
    const { s, w, t, normal } = beforeRaid(rival, temper)
    const { camp, slots } = raid(s)
    const before = auditEconomy(s)
    // On these Medium starts the court needs a spare hand. On Hard,
    // Axiom already paid for both replacements before the siege delay ends.
    while (s.tick < damageAt + 59 * hz) normal()
    expect(t.builderIndex).toBe(slots[0])
    expect(slots.map((i) => !!t.hands[i]!.down)).toEqual([reassign, reassign])
    if (reassign) {
      expect(rivalSpace(s)).toBeLessThan(1)
      expect(w.hireReady).toBe(0)
    } else {
      expect(before().rival!.stock.byReason.worker!.grain).toBeLessThanOrEqual(-2 * economy.recruit)
    }
    expect(t.capitalRaid).toBe(true)
    expect(t.sites.some((v) => v.id === camp.id)).toBe(false)
    s.realm.setup.speed = 3
    const raw = snapshot(s, 'Interrupted production')
    const ref = resume(raw)
    const read = auditEconomy(ref)
    await page.addInitScript(
      ({ key, raw }) => {
        localStorage.setItem('ravenfjord.sound', 'off')
        localStorage.setItem(key, raw)
        sessionStorage.setItem('ravenfjord.saga.2.launch.rebuild', JSON.stringify({ slot: 1 }))
      },
      { key: slotKey(1), raw },
    )
    await page.goto('./?game=rebuild')
    await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 90000 })
    await expect(page.locator('#harbour')).toHaveAttribute('data-api', 'webgl2')
    const handoff = await (
      await page.waitForFunction(
        ({ id, old }) => {
          const s = window.__game.desk.state,
            t = s.war.town
          const site = t.sites.find((v) => v.id === id)
          if (!site || t.hands[t.builderIndex]!.down) return
          return {
            at: s.tick,
            kind: site.kind,
            builder: t.builderIndex,
            progress: site.progress,
            hired: s.war.hireReady,
            down: !!t.hands[old]!.down,
            stock: { ...t.stock },
            rival: s.realm.setup.rival,
            level: s.war.difficulty,
          }
        },
        { id: camp.id, old: t.builderIndex },
        { timeout: 60000 },
      )
    ).jsonValue()
    if (!handoff) throw Error('The builder did not take over')
    expect(handoff).toMatchObject({ kind: 'barracks', rival, level: temper })
    expect(handoff.builder !== slots[0]).toBe(reassign)
    expect(handoff.at).toBeGreaterThanOrEqual(damageAt + 60 * hz)
    while (ref.tick < handoff.at) step(ref)
    expect(handoff.builder).toBe(ref.war.town.builderIndex)
    expect(handoff.hired).toBe(ref.war.hireReady)
    expect(handoff.down).toBe(!!ref.war.town.hands[slots[0]!]!.down)
    expect(handoff.stock).toEqual(ref.war.town.stock)
    expect(read().rival!.stock.byReason['build:barracks']!.timber).toBe(-plans.barracks.cost.timber)
    expect(handoff.progress).toBeLessThan(plans.barracks.seconds * hz)
    await page.evaluate((point) => window.__game.desk.pan(point, true, 28), { x: camp.x, z: camp.z })
    const resumed = await (
      await page.waitForFunction(
        ({ id, slots, work }) => {
          const s = window.__game.desk.state,
            t = s.war.town
          const sites = t.sites.filter((v) => v.id === id)
          if (
            t.capitalRaid ||
            !sites.length ||
            sites[0]!.progress < work ||
            slots.some((i) => t.hands[i]!.down)
          )
            return
          return {
            tick: s.tick,
            count: sites.length,
            capitalRaid: t.capitalRaid,
            kind: sites[0]!.kind,
            builder: t.builderIndex,
            stock: { ...t.stock },
            workers: t.hands.filter((h) => !h.down).length,
          }
        },
        { id: camp.id, slots, work: plans.barracks.seconds * hz },
        { timeout: 65000 },
      )
    ).jsonValue()
    if (!resumed) throw Error('The crews did not recover')
    while (ref.tick < resumed.tick) step(ref)
    const town = ref.war.town
    expect(town.capitalRaid).toBe(false)
    expect(resumed).toMatchObject({
      count: 1,
      capitalRaid: false,
      kind: 'barracks',
      builder: handoff.builder,
      stock: town.stock,
      workers: town.hands.filter((h) => !h.down).length,
    })
    expect(errors).toEqual([])
  })
}

test('a Hard rival short of grain reaches the Banner ceremony from the earlier live save', async ({
  page,
}) => {
  test.setTimeout(150000)
  const errors = await driver(page, 'webgl2')
  const old = JSON.parse(
    gunzipSync(readFileSync(new URL('./fixtures/17bd985-raid.json.gz', import.meta.url))).toString(),
  ) as {
    revision: string
    save: { state: { realm: { setup: { speed: number } } } }
  }
  expect(old.revision.startsWith('17bd985')).toBe(true)
  old.save.state.realm.setup.speed = 3
  const raw = JSON.stringify(old.save)
  const ref = resume(raw),
    t = ref.war.town
  expect(t.stock).toEqual({ grain: 8, timber: 3300, ore: 639 })
  expect(t.era).toBe(0)
  expect(ref.war.razed).toBe(1)
  expect(t.rebuildAfter).toBe(0)
  expect(t.capitalRaid).toBe(false)
  const read = auditEconomy(ref)
  await page.addInitScript(
    ({ key, raw }) => {
      localStorage.setItem('ravenfjord.sound', 'off')
      localStorage.setItem(key, raw)
      sessionStorage.setItem('ravenfjord.saga.2.launch.old-raid', JSON.stringify({ slot: 1 }))
    },
    { key: slotKey(1), raw },
  )
  await page.goto('./?game=old-raid')
  await page.waitForSelector('body[data-ready]', { state: 'attached', timeout: 85000 })
  const resumed = await (
    await page.waitForFunction(
      () => {
        const s = window.__game.desk.state,
          t = s.war.town
        if (!t.ceremony) return
        return {
          tick: s.tick,
          grain: t.stock.grain,
          timber: t.stock.timber,
          ore: t.stock.ore,
          gold: t.gold,
          ceremony: t.ceremony,
          seed: s.realm.setup.seed,
        }
      },
      undefined,
      { timeout: 50000 },
    )
  ).jsonValue()
  if (!resumed) throw Error('The saved court could not advance')
  while (ref.tick < resumed.tick) step(ref)
  expect(resumed).toEqual({ tick: ref.tick, ...t.stock, gold: t.gold, ceremony: t.ceremony, seed: 887 })
  const purchases = read().rival!.stock.byReason
  expect(purchases['market:sell']!.timber).toBeLessThan(0)
  expect(purchases['market:buy']!.grain).toBeGreaterThan(0)
  expect(purchases.advance!.grain).toBe(-rites[0]!.cost.grain)
  expect(errors).toEqual([])
})
