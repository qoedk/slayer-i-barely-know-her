// Seeded render checks, distinct from the uninterrupted journeys. Each
// checkpoint comes from a normal march through the preceding objectives.
import { test, expect } from '@playwright/test'
import { fromRoute, play } from '../tests/storyPlay'
import { commander } from '../tests/storyBrowser'
import { snapshot } from '../src/match'
import { plan } from '../src/sim/storyPlan'
import { readRecord } from '../src/sim/storyRecords'
import type { Choice, Mark } from '../src/data/stories'
import type { Run } from '../src/sim/stories'

type View = [
  name: string,
  route: string,
  chapter: number,
  tactic: Choice,
  goal: Mark,
  elapsed: number,
  trace?: string,
  owner?: Run['owner'],
]
const views: View[] = [
  ['dock', 'AAAAAAABBBB', 3, 'A', 'boat', 1, 'Hull'],
  ['handoff', 'AAAAAAABBBB', 3, 'A', 'orchardGate', 78, 'Lunch'],
  ['terrace', 'AABAAAAABBB', 3, 'B', 'service', 36, 'Lunch'],
  ['stove', 'AAAAAAABBBB', 3, 'A', 'kitchen', 92, undefined, 'Yrsa'],
  ['hedge', 'AAAAAAABBBB', 3, 'B', 'orchardGate', 13, undefined, 'Autumn'],
  ['pursuit', 'BAAAABB', 1, 'A', 'orchard', 47, 'Clear shot'],
  ['rescue', 'AAAAABB', 1, 'A', 'bridge', 90, 'Sail hit'],
  ['riders', 'AAAAABB', 4, 'A', 'lock', 140, 'Boarding party'],
  ['signal', 'AABAABB', 4, 'B', 'hawser', 48, 'Funeral barge'],
  ['keeper', 'BAAAABB', 5, 'A', 'bird', 52, 'Keeper'],
  ['cordon', 'AABAABB', 6, 'B', 'admirals', 57],
  ['workers', 'AAAAABB', 7, 'B', 'barracks', 68],
  ['coffin', 'BAAAABB', 8, 'A', 'coffin', 47, 'Hull'],
  ['masts', 'AAAAABB', 8, 'A', 'third', 40],
  ['families', 'AABAABB', 8, 'B', 'landing', 55],
  ['rose', 'AAAAAAABBBB', 1, 'A', 'rose', 41],
  ['elephant', 'AAAAAAABBBB', 2, 'A', 'jewels', 73, 'Elephants'],
  ['rivalHall', 'AAAAAAABBBB', 4, 'B', 'settle', 97],
  ['shallows', 'AAAAAAABBBB', 5, 'A', 'shallows', 112],
  ['flank', 'AABAAAAABBB', 5, 'B', 'flank', 118],
  ['chain', 'AAAAAAABBBB', 5, 'A', 'chain', 17, 'Crew'],
  ['sail', 'AAAAAAABBBB', 5, 'A', 'screen', 145],
  ['barrier', 'AAABAAAABBB', 5, 'B', 'screen', 92],
  ['timber', 'BBBBBBBBBBB', 5, 'B', 'screen', 155],
  ['cut', 'BBBBBBBBBBB', 5, 'A', 'barrier', 76, 'Passage'],
  ['tether', 'ABAAAAAAAAA', 5, 'A', 'tether', 95],
  ['tow', 'AAAAAAABBBB', 5, 'A', 'tow', 85, 'Three judges'],
  ['landing', 'AABBAAAABBB', 5, 'B', 'beach', 140],
  ['wharf', 'AAAAAAABBBB', 6, 'A', 'mine', 78],
  ['bag', 'AAAAAAABBBB', 7, 'A', 'silver', 90, 'Carpenter'],
  ['air', 'AAAAAAABBBB', 8, 'A', 'carpet', 36],
  ['ferry', 'AAAAAAABBBB', 9, 'B', 'ferry', 31],
  ['ready', 'AAAAAAABBBB', 10, 'B', 'ready', 32, 'Jade'],
  ['command', 'AAAAAAABBBB', 10, 'B', 'siegeCrew', 99],
  ['royal', 'AAAAAAABBBB', 11, 'A', 'throne', 146],
  ['drawers', 'AAAAAAABBBB', 12, 'B', 'chute', 42],
  ['turn', 'AABAAAABBBB', 12, 'A', 'ballroom', 103],
  ['children', 'AAAAAAAABBB', 12, 'B', 'square', 68],
  ['owners', 'AAABAAAABBB', 12, 'A', 'outpost', 106],
  ['parade', 'AAABAAAABBB', 12, 'B', 'arch', 111, 'Elephants'],
]
const narrow = process.env.SMALL === '1'
for (const [name, route, chapter, tactic, goal, elapsed, trace, owner = 'Both'] of views)
  test('live field ' + name, async ({ page }, info) => {
    test.setTimeout(90000)
    const r = { ...fromRoute(route, chapter - 1), owner }
    const key = 'ravenfjord.campaign.1.' + r.story
    let record = '',
      atTick = -1
    play(r, tactic, false, 30, (s, b) => {
      if (
        record ||
        b.mode !== 'play' ||
        b.elapsed < elapsed ||
        !plan(r, b.pending).stages[b.phase]?.targets.includes(goal)
      )
        return
      atTick = s.tick
      const prior = s.realm.setup.speed
      s.realm.setup.speed = 0
      record = JSON.stringify({
        version: 1,
        run: r,
        revision: 'view',
        history: [],
        battle: b,
        world: snapshot(s, ''),
      })
      s.realm.setup.speed = prior
    })
    expect(atTick, name).toBeGreaterThan(0)
    const initial = readRecord(record, r.story)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({
      width: Number(process.env.VIEW_WIDTH) || (narrow ? 1024 : 1280),
      height: Number(process.env.VIEW_HEIGHT) || (narrow ? 640 : 720),
    })
    if (narrow) await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(({ key, record }) => localStorage.setItem(key, record), { key, record })
    await page.goto('./?story=' + r.story)
    const { hud } = commander(page)
    await expect(hud).toHaveAttribute('data-phase', String(initial.battle!.phase), { timeout: 42000 })
    const target = hud.locator('[data-post="' + goal + '"]')
    const seek = trace
      ? hud.locator('.story-trace button').filter({ hasText: trace }).first()
      : target.locator('.story-seek')
    await seek.click({ timeout: 12000 })
    await page.mouse.move(222, 332)
    const shot = async (tag: string) => {
      await page.waitForTimeout(740)
      await page.screenshot({ path: info.outputPath(tag + '.jpg'), type: 'jpeg', quality: 94 })
    }
    await shot('survey')
    const bounds = await hud.boundingBox()
    expect(bounds!.y + bounds!.height).toBeLessThan(page.viewportSize()!.height / 2 - 24)
    const stocks = await page.locator('#hud .supplies').boundingBox()
    const pause = await page.locator('#hud .pause-key').boundingBox()
    const court = await page.locator('#hud .court-key').boundingBox()
    expect(stocks!.y + stocks!.height).toBeLessThan(bounds!.y)
    expect(stocks!.x + stocks!.width + 4).toBeLessThan(pause!.x)
    expect(bounds!.x + bounds!.width + 4).toBeLessThan(court!.x)
    const blocked = await hud.locator('button:not(:disabled)').evaluateAll((buttons) =>
      buttons.flatMap((b) => {
        const r = b.getBoundingClientRect()
        const mid = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        return r.width < 2 ||
          r.height < 2 ||
          r.left < 0 ||
          r.top < 0 ||
          r.right > innerWidth ||
          r.bottom > innerHeight ||
          !b.contains(mid)
          ? [b.textContent?.trim()]
          : []
      }),
    )
    expect(blocked).toEqual([])
    await target.locator('.story-march').click({ timeout: 12000 })
    await shot('march')
    console.log(
      name,
      initial.battle?.scenario,
      atTick,
      r.orders,
      tactic,
      goal,
      owner,
      await hud.allTextContents(),
    )
    expect(errors).toEqual([])
  })
