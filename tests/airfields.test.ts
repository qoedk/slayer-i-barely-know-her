import { factions } from '../src/data/dynasty'
import { standard } from '../src/sim/realm'
import { grow } from '../src/sim/rival'
import { Box3, Mesh, Vector3 } from 'three'
import { expect, test } from 'vitest'
import { architecture } from '../src/data/architecture'
import { ranks, warlord } from '../src/data/battle'
import { wings } from '../src/data/flight'
import { settings } from '../src/data/harbour'
import { campaignRules } from '../src/data/saga'
import { plans } from '../src/data/settlement'
import { courts } from '../src/i18n/registry'
import { decode, snapshot } from '../src/match'
import { airfield, runwayLights } from '../src/render/airfields'
import { militaryCommand, registerCamps, trainError, fighter } from '../src/sim/battle'
import { start, step, type State } from '../src/sim/harbour'
import { complete, placement } from '../src/sim/settlement'

const funded = () => {
  const s = start()
  s.stock = { grain: 950, ore: 950, timber: 950 }
  s.court.era = 2
  return s
}
const tick = (s: State, n: number) => {
  for (let i = 0; i < n; i++) step(s)
}
const load = (s: State) => decode(snapshot(s, 'flight school')).state

test('every court has its own airfield, moving windsock, tier signals and team markings', () => {
  const shapes = new Set<string>(),
    names = new Set<string>()
  for (const court of courts) {
    names.add(court.buildings.hangar)
    const teams = new Set<string>()
    for (const enemy of [false, true]) {
      const model = airfield(architecture(court.art.architecture), enemy)
      const update = runwayLights(model)!
      const wind = model.getObjectByName('windsock') as Mesh
      const lights = model.getObjectByName('runway-2')!
      const fins = model.getObjectByName('runway-3')!
      const fan = model.getObjectByName('impeller')
      expect(Boolean(fan)).toBe(court.id === 'axiom')
      const moving = () => [wind.rotation.y, wind.rotation.z, fan?.rotation.y]
      update(0, 0.15)
      expect(wind.visible).toBe(false)
      update(1, 0.15)
      expect([wind.visible, lights.visible, fins.visible]).toEqual([true, false, false])
      const pose = moving()
      update(2, 0.84)
      expect(moving()).not.toEqual(pose)
      if (fan) expect(fan.rotation.y).not.toBe(pose[2])
      expect([lights.visible, fins.visible]).toEqual([true, false])
      update(3, 1)
      expect([lights.visible, fins.visible]).toEqual([true, true])
      teams.add(wind.geometry.getAttribute('color').array.join())
      model.getObjectByName('court-ground')?.removeFromParent()
      const extent = new Box3().setFromObject(model, true).getSize(new Vector3())
      expect(
        extent.toArray().every((n) => Number.isFinite(n) && n >= 2.4 && n < 5),
        court.id,
      ).toBe(true)
      shapes.add(
        model.children
          .map((o) => (o instanceof Mesh ? o.geometry.getAttribute('position').count : 0))
          .join() + extent.toArray().join(),
      )
    }
    expect(teams.size).toBe(2)
  }
  expect(shapes.size).toBe(courts.length)
  expect(names.size).toBe(courts.length)
})

test('a crew buys the Crown site once, resumes a partial build and earns the shared airfield upgrade', () => {
  const s = funded(),
    target = { x: 19, z: -5 }
  s.court.era = 1
  expect(placement(s, target, 'hangar')).toBe('age')
  s.court.era = 2
  expect(placement(s, target, 'hangar')).toBeUndefined()
  step(s, [{ type: 'place', kind: 'hangar', ids: [4, 5], target }])
  expect(s.stock.timber).toBe(950 - plans.hangar.cost.timber)
  expect(s.stock.ore).toBe(950 - plans.hangar.cost.ore)
  tick(s, settings.tick * 4)
  expect(s.war.camp).toHaveLength(0)
  const game = load(s),
    site = game.sites[0]!
  expect(complete(site)).toBe(false)
  tick(game, settings.tick * 18)
  expect(complete(site)).toBe(true)
  expect(game.war.camp[0]!.site).toBe(site.id)
  game.sites.push(
    { kind: 'hangar', x: 33, z: -12, id: game.nextSite++, progress: 999 },
    { kind: 'library', x: 43, z: -12, id: game.nextSite++, progress: 999 },
    { kind: 'house', x: 37, z: -10, id: game.nextSite++, progress: 999 },
  )
  step(game, [
    { type: 'court', decree: { action: 'improve', kind: 'hangar', library: game.sites[2]!.id, level: 2 } },
  ])
  tick(game, settings.tick * 31)
  expect(game.sites.slice(0, 2).map((v) => v.level)).toEqual([2, 2])
  const restarted = load(game)
  step(
    restarted,
    restarted.war.camp.map((c) => ({ type: 'enlist', kind: 'airbow', site: c.site })),
  )
  expect(restarted.war.camp.map((c) => c.queue)).toEqual([['airbow'], ['airbow']])
  tick(restarted, settings.tick * (ranks.airbow.seconds - 1))
  expect(restarted.war.army.map((u) => u.kind)).toEqual(['airbow', 'airbow'])
})

test('paid Workshop aircraft survive a saved mixed queue and can still be refunded', () => {
  const s = funded()
  s.court.era = 3
  s.sites.push(
    { kind: 'hangar', id: 1, x: 17, z: -10, progress: 999 },
    { kind: 'house', id: 2, x: 23, z: -9, progress: 999 },
  )
  s.nextSite = 3
  registerCamps(s)
  const before = { ...s.stock }
  for (const kind of wings) militaryCommand(s, { type: 'enlist', site: 1, kind })
  // This is the pre-Airfield shape, including the paid task list and partial progress.
  s.sites[0]!.kind = 'workshop'
  const refund = load(s)
  for (let i = 0; i < wings.length; i++) militaryCommand(refund, { type: 'withdraw', site: 1 })
  expect(refund.stock).toEqual(before)
  tick(s, settings.tick * 2)
  const restored = load(s)
  expect(trainError(restored, 1, 'airbow')).toBe('incomplete')
  expect(trainError(restored, 1, 'ram')).toBeUndefined()
  expect(restored.war.camp[0]!.time).toBeGreaterThan(0)
  tick(restored, settings.tick * 46)
  expect(restored.war.army.map((a) => a.kind)).toEqual(wings)
})

test('a saved rival Workshop order finishes at its original producer', () => {
  const s = funded(),
    t = s.war.town
  t.era = 2
  s.war.difficulty = 2
  t.rest = 0
  t.sites.push({ kind: 'workshop', id: 93, x: 53, z: -45, progress: 999 })
  t.trainingSite = 93
  t.training = settings.tick * ranks.airbow.seconds - 1
  s.war.recruit = 'airbow'
  const copy = load(s)
  step(copy)
  expect(copy.war.guards.filter((g) => g.kind === 'airbow')).toHaveLength(1)
  expect(copy.war.town.trainingSite).toBeUndefined()
})

test('a developed rival chooses its own airfield for its first paid escort', () => {
  const s = funded(),
    w = s.war,
    t = w.town
  w.difficulty = warlord.aviationDifficulty
  t.era = 2
  t.stock = { timber: 900, grain: 900, ore: 900 }
  t.rest = 0
  w.guards = [fighter('guard', w.next++, { x: 49, z: -44 }), fighter('guard', w.next++, { x: 51, z: -44 })]
  const id = campaignRules.portId + 1 + warlord.industry.indexOf('hangar')
  expect(id).toBe(100)
  t.sites.push(
    { kind: 'workshop', id: 93, x: 55, z: -48, progress: 999 },
    { kind: 'hangar', id, x: 61, z: -48, progress: 999 },
    { kind: 'house', id: 14, x: 65, z: -44, progress: 999 },
    { kind: 'barracks', id: 15, x: 49, z: -42, progress: 999 },
  )
  step(s)
  expect(w.recruit).toBe('airbow')
  expect(t.trainingSite).toBe(id)
  expect(t.stock.ore).toBe(900 - ranks.airbow.cost.ore)
  const copy = load(s)
  tick(copy, ranks.airbow.seconds * settings.tick)
  expect(copy.war.guards.some((g) => g.kind === 'airbow')).toBe(true)
})

test('all twenty funded Medium rivals reach a free site using their own opening and finish their Airfield', () => {
  for (const rival of factions) {
    const s = start({ ...standard, faction: 0, rival, temper: 2, seed: 73, terrain: 3 })
    const t = s.war.town
    t.era = 2
    t.stock = { timber: 9000, grain: 9000, ore: 9000 }
    s.war.aggressive = true
    for (; s.tick < settings.tick * 720; s.tick++) {
      grow(t, s)
      if (t.sites.some((v) => v.kind === 'hangar' && complete(v))) break
    }
    expect(
      t.sites.find((v) => v.kind === 'hangar'),
      courts[rival]!.id,
    ).toMatchObject({ id: 100 })
    expect(s.tick).toBeLessThan(settings.tick * 720)
    expect(new Set(t.sites.map((v) => v.id)).size).toBe(t.sites.length)
    const loaded = load(s)
    expect(loaded.war.town.sites).toEqual(t.sites)
  }
})
