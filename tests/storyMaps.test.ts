import { expect, test } from 'vitest'
import { mapSlugs } from '../src/data/landscapes'
import { battle } from '../src/data/battle'
import { factions } from '../src/data/dynasty'
import {
  atSea,
  district,
  surveyLots,
  locationOf,
  deckHeight,
  pickBridge,
  type Mark,
  type Theatre,
} from '../src/data/storyMaps'
import { stairLift } from '../src/sim/paths'
import { staging } from '../src/data/stories'
import { posts, region } from '../src/data/realm'
import {
  atlas,
  cell,
  clearings,
  generate,
  nearest,
  roads,
  sq,
  totalLand,
  voyage,
  water,
} from '../src/sim/terrain'
import { plan } from '../src/sim/storyPlan'
import { fromRoute, reference } from './storyPlay'
import { setupFor } from '../src/sim/stories'

const boards = Object.keys(staging.terrain) as Theatre[]
test('a pointer on each ramp, the flat deck and the shore stays with the selection ring', () => {
  generate(9, [], 0, false, 7, 0, 0, true, 'rosewater')
  const ray = { x: -0.312, y: -0.784, z: -0.503 }
  for (const z of district.crossings) {
    for (let n = -30; n <= 30; n++) {
      const x = district.river + n / 4
      const point = { x, z },
        lift = deckHeight(x, z)
      const start = { x: x - (ray.x * lift) / ray.y, z: z - (ray.z * lift) / ray.y }
      const d = pickBridge(start, ray)
      expect(start.x + ray.x * d).toBeCloseTo(x, 7)
      expect(start.z + ray.z * d).toBeCloseTo(z, 7)
      expect(stairLift(point)).toBeCloseTo(lift, 7)
      if (Math.abs(x - district.river) <= district.halfWidth) expect(lift).toBe(district.rise)
    }
  }
  const p = { x: district.river, z: district.crossings[0]! }
  generate(9, [], 0, false, 7, 0, 0, true, 'lotus')
  expect(stairLift(p)).toBe(-district.fordDepth)
  generate(9, [], 0, false, 7, 0, 0, true)
  expect(stairLift(p)).toBe(0)
})
function ground() {
  return JSON.stringify([atlas, totalLand, battle.keep, region.gate, posts, roads, clearings])
}
test('all terrain and placement generations return unchanged after both campaign surveys', () => {
  for (const [terrain] of mapSlugs.entries())
    for (const starts of [0, 1, 2]) {
      const seed = terrain === 0 && starts === 0 ? 0 : 338910 + terrain
      const army = (terrain + starts) % 3
      const activate = () =>
        generate(seed, [], army, false, terrain, starts, factions[(terrain + starts) % factions.length]!)
      activate()
      const before = ground()
      for (const theatre of [boards[(terrain + starts) % boards.length]!, 'rosewater'] as const) {
        generate(seed, [], 0, false, staging.terrain[theatre], 0, 0, true, theatre)
        expect(battle.keep).toEqual(district.keep)
        expect(posts[0]).toEqual(district.gardenPost)
        expect(water({ x: 49, z: -12 })).toBe(true)
        expect(atlas[cell({ x: 49, z: -12 })]).toBe('road')
      }
      activate()
      expect(ground() === before, [terrain, starts, army].join('/')).toBe(true)
    }
})
test('harvestable sites clear both ship lanes and all objectives are connected to the home bank', () => {
  const surveys = new Map(boards.map((b) => [b, new Set<Mark>()] as const))
  for (const route of [...reference, 'BBBBBBB', 'BBBBBBBBBBB', 'AABAAAABBBB', 'BABABABABAB']) {
    for (let i = 0; i <= route.length; i++)
      for (const owner of ['Both', 'Yrsa', 'Autumn'] as const) {
        const r = { ...fromRoute(route, i), owner }
        const targets = surveys.get(setupFor(r).theatre!)!
        for (const c of ['A', 'B'] as const)
          for (const step of plan(r, c).stages) for (const t of step.targets) targets.add(t)
      }
  }
  for (const [board, targets] of surveys)
    for (const [index, seed] of [1, 9, 79468, 249354, 455356, 998950].entries()) {
      generate(seed, [], 0, false, staging.terrain[board], 0, factions[index * 3], true, board)
      const unsafe = clearings.filter(
        (p) =>
          (p.z >= district.head && Math.abs(p.x - district.river) < district.bankClearance) ||
          surveyLots.some((q) => sq(q, p) < district.farmClearance ** 2),
      )
      expect(unsafe, [board, seed].join('/')).toEqual([])
      for (const mark of targets) {
        const centre = locationOf(mark)
        if (atSea(mark)) {
          expect(water(centre), [board, mark, seed].join('/')).toBe(true)
          continue
        }
        expect(sq(centre, nearest(centre)), [board, mark, seed].join('/')).toBe(0)
      }
      for (const x of [district.river, district.launchLane]) {
        const destination = { x, z: -42 }
        const route = voyage({ x, z: 10 }, destination)
        expect(route.length).toBeGreaterThan(0)
        expect(route.every(water)).toBe(true)
        expect(sq(route.at(-1)!, destination)).toBeLessThanOrEqual(1)
      }
    }
})
