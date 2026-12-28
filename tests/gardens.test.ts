import { BufferAttribute, Group, InstancedMesh, Matrix4, Mesh, PlaneGeometry } from 'three'
import { registerTufts } from '../src/render/garden-grass'
import { expect, test } from 'vitest'
import { factionSlug } from '../src/data/dynasty'
import { battle } from '../src/data/battle'
import { gardenRules as rules } from '../src/data/gardens'
import { settings } from '../src/data/harbour'
import { plans } from '../src/data/settlement'
import { start, step } from '../src/sim/harbour'
import { councilTick, standard } from '../src/sim/realm'
import { grow as buildRival } from '../src/sim/rival'
import { complete, type Site } from '../src/sim/settlement'
import { cell, nearest } from '../src/sim/terrain'
import { decode, snapshot } from '../src/match'
import { bedsFor, flowersOn } from '../src/render/gardens'
import {
  spread,
  grow,
  coverage,
  nearer,
  remember,
  plotsOf,
  frontierPlot,
  type Bed,
} from '../src/render/garden-plan'

const fae = factionSlug('fae')!,
  pelagia = factionSlug('pelagia')!,
  axiom = factionSlug('axiom')!
const first: Bed = {
  key: 'p1',
  x: 17,
  z: -8,
  kind: 'house',
  style: 'dandelion',
  factor: 1,
  rival: false,
  at: 0,
}
const neighbour: Bed = { ...first, key: 'p2', x: 23 }

test('mature plots cross a six-unit lane only at half-width beyond the edge', () => {
  const weights = (extra: number, tick: number) =>
    [first, neighbour].map((b) => coverage(spread(b, tick, extra), 20, -8, 0.25))
  expect(weights(0.35, rules.ticks)).toEqual([0, 0])
  expect(weights(0.5, 0)).toEqual([0, 0])
  expect(weights(0.5, rules.ticks / 2)).toEqual([0, 0])
  expect(weights(0.5, rules.ticks)).toEqual([0.5, 0.5])
  expect(grow(50, 100)).toBe(0)
  expect(grow(3, undefined)).toBe(1)
  expect(grow(rules.ticks + 1, 0)).toBe(1)
})

test('conflicting plots use nearest footprint and a stable tie across iteration orders', () => {
  const a = spread(first, 1000),
    b = spread({ ...neighbour, style: 'upfall', rival: true }, 1000)
  expect(nearer(a, b, 20, -8)).toBe(true)
  expect(nearer(b, a, 20, -8)).toBe(false)
  expect(nearer(b, a, 21, -8)).toBe(true)
  expect(nearer(a, b, 19, -8)).toBe(true)
})

test('hidden construction, subsequent growth and loss do not reveal an enemy plot', () => {
  const foe = { ...first, rival: true }
  const unseen = remember(new Map(), [foe], 1, () => false)
  expect(unseen.size).toBe(0)
  const seen = remember(unseen, [foe], 5, () => true)
  const behindFog = remember(seen, [foe], rules.ticks, () => false)
  expect(behindFog.get(first.key)).toBe(seen.get(first.key))
  const gone = remember(behindFog, [], rules.ticks + 2, () => false)
  expect(gone.get(first.key)).toBe(seen.get(first.key))
  expect(remember(gone, [], rules.ticks + 3, () => true).size).toBe(0)
  expect(remember(gone, [first], rules.ticks + 3, () => false).get(first.key)?.rival).toBe(false)
})

function grid() {
  const s = start({ ...standard, faction: fae, rival: pelagia, seed: 0, terrain: 0 })
  const world = new Group()
  const geo = new PlaneGeometry(16, 12, 64, 48).rotateX(-Math.PI / 2).translate(20, 0.77, -8)
  const count = geo.getAttribute('position').count
  const ink = new BufferAttribute(new Float32Array(count * 3).fill(0.5), 3)
  geo.setAttribute('color', ink)
  const grid = new Mesh(geo)
  const paths = new Uint8Array(count)
  grid.userData.soil = { paths, port: { x: 0, z: 0 } }
  world.add(grid)
  const index = (x: number, z: number) => (x - 12) * 4 + (z + 14) * 4 * 65
  const pixel = (x: number, z: number) => ink.getX(index(x, z))
  const draw = bedsFor(world, 'dandelion', 'upfall')!
  const plot = (id: number, x: number): Site => ({ id, x, z: -8, kind: 'house', progress: 999, rooted: 0 })
  return { world, draw, s, ink, pixel, plot, paths, index, geo }
}
test('Axiom plates clear only covered grass and restore the exact batches after a road, capture or loss', () => {
  const { world, geo, s, paths, index, plot } = grid()
  const ground = world.children[0] as Mesh<PlaneGeometry>
  const blade = new PlaneGeometry(0.08, 0.2).translate(17, 0.84, -8)
  const flowers = new Mesh(blade)
  flowers.userData.meadowGrass = true
  const tufts = new InstancedMesh(new PlaneGeometry(0.08, 0.2), flowers.material, 3)
  for (const [j, x] of [17, 19, 25].entries())
    tufts.setMatrixAt(j, new Matrix4().makeTranslation(x, 0.75, -8))
  registerTufts(ground, tufts)
  world.add(flowers, tufts)
  const draw = bedsFor(world, 'presswork', 'dandelion')!
  const ix = blade.getIndex()!,
    original = ix.array.slice(),
    matrix = tufts.instanceMatrix
  const starts = matrix.array.slice()
  const untouched = geo.getAttribute('position').array.slice()
  paths[index(19, -8)] = 255
  s.sites = [plot(1, 17)]
  s.tick = rules.ticks
  draw(s)
  expect(ix.getX(1)).toBe(ix.getX(0))
  expect(matrix.array[13]).toBe(rules.buried)
  expect(matrix.array[29]).toBe(0.75)
  expect(matrix.array[45]).toBe(0.75)
  const revisions = [ix.version, matrix.version]
  s.tick += rules.interval
  draw(s)
  expect([ix.version, matrix.version]).toEqual(revisions)
  s.realm.works.push({ x: 17, z: -8, kind: 'road', hp: 100 })
  s.tick += rules.interval
  draw(s)
  expect(ix.array).toEqual(original)
  expect(matrix.array).toEqual(starts)
  s.realm.works = []
  s.tick += rules.interval
  draw(s)
  expect(matrix.array[13]).toBe(rules.buried)
  s.sites = []
  s.war.town.sites = [plot(2, 17)]
  s.chart.fill(255)
  s.tick += rules.interval
  draw(s)
  expect(ix.array).toEqual(original)
  expect(matrix.array).toEqual(starts)
  expect(geo.getAttribute('position').array).toEqual(untouched)
  expect(world.children).toHaveLength(3)
})

test('real terrain colours fill the strip, preserve paving and restore after demolition', () => {
  const { s, world, draw, pixel, ink, plot } = grid()
  expect(bedsFor(world, 'banco', 'timber')).toBeUndefined()
  const original = ink.array.slice()
  s.sites = [plot(1, 17), plot(2, 23)]
  s.sites[1]!.progress = 0
  draw(s)
  expect(pixel(17, -8)).not.toBe(0.5)
  expect(pixel(20, -8)).toBe(0.5)
  expect(pixel(23, -8)).toBe(0.5)
  s.sites[1]!.progress = 999
  s.tick = rules.ticks
  draw(s)
  expect(pixel(20, -8)).not.toBe(0.5)
  expect(world.children).toHaveLength(1)
  const version = ink.version
  s.tick += rules.interval
  draw(s)
  expect(ink.version).toBe(version)
  s.realm.works.push({ x: 20, z: -8, hp: 100, kind: 'road' })
  s.tick += rules.interval
  draw(s)
  expect(pixel(20, -8)).toBe(0.5)
  s.realm.works.pop()
  s.sites.pop()
  s.tick += rules.interval
  draw(s)
  expect(pixel(17, -8)).not.toBe(0.5)
  expect(pixel(23, -8)).toBe(0.5)
  s.sites = []
  s.tick += rules.interval
  draw(s)
  expect(ink.array).toEqual(original)
})

test.each([fae, pelagia, axiom])(
  'court %i saves actual completion dates for the player, rival and frontier',
  (faction) => {
    const rival = faction === pelagia ? fae : pelagia
    const s = start({ ...standard, faction, rival, mode: 2, seed: 0 })
    s.tick = 71
    const progress = plans.house.seconds * settings.tick - 0.01
    const house: Site = { id: s.nextSite++, kind: 'house', progress, x: 21, z: -8 }
    s.sites.push(house)
    const w = s.workers[0]!
    Object.assign(w, {
      position: { x: 21, z: -6 },
      job: { type: 'build', site: house.id },
      path: [],
      wait: 0,
      pending: [],
    })
    step(s)
    expect(complete(house)).toBe(true)
    expect(house.rooted).toBeDefined()
    const enemy = s.war.town
    const site: Site = { id: 71, kind: 'house', progress, x: battle.keep.x + 6, z: battle.keep.z + 6 }
    enemy.sites.push(site)
    // The builder must be at the plot when it finishes.
    enemy.hands[enemy.builderIndex]!.position = { x: site.x, z: site.z + 2 }
    enemy.hands[enemy.builderIndex]!.path = []
    buildRival(enemy, s)
    expect(site.rooted).toBe(s.tick)
    const t = s.realm.towns[1]!
    const j = t.buildings
    t.building = { index: j, left: 1, worker: 0 }
    t.hands[0]!.position = nearest(frontierPlot(t, j))
    t.hands[0]!.path = []
    councilTick(s)
    expect(t.garden?.[0]).toBe(0)
    expect(t.garden?.[j + 1]).toBe(s.tick)
    s.tick += rules.ticks / 2
    const loaded = decode(snapshot(s, 'Garden')).state
    expect(loaded.sites.find((p) => p.id === house.id)?.rooted).toBe(house.rooted)
    expect(loaded.realm.towns[1]!.garden).toEqual(t.garden)
    expect(loaded.war.town.sites.at(-1)?.rooted).toBe(site.rooted)
    expect(grow(loaded.tick, site.rooted)).toBeCloseTo(0.5)
  },
)

test('only completed occupation switches the northern garden and starts the new growth clock', () => {
  const s = start({ ...standard, faction: axiom, rival: fae })
  const keep = () => plotsOf(s, [], 'presswork', 'dandelion').find((p) => p.key === 'keep')
  s.war.town.hall = 1
  expect(keep()).toMatchObject({ style: 'dandelion', rival: true })
  s.war.town.hall = 0
  expect(keep()).toBeUndefined()
  s.captured = true
  s.war.defeatedAt = 1234
  expect(keep()).toMatchObject({ style: 'presswork', at: 1234, rival: false })
})

test('preserve the actual painted path on both meshes and fade over its shoulders', () => {
  const values = [0, 170, 255].map((value) => {
    const { draw, s, paths, plot, index, pixel, geo } = grid()
    const pos = geo.getAttribute('position')
    pos.setY(index(18, -8), -1)
    pos.setY(index(19, -8), 1.5)
    paths[index(17, -8)] = value
    const site = plot(1, 17)
    delete site.rooted
    s.sites = [site]
    draw(s)
    expect(pixel(18, -8)).toBe(0.5)
    expect(pixel(19, -8)).toBe(0.5)
    expect(pixel(17, -6)).not.toBe(0.5)
    return pixel(17, -8)
  })
  expect(values[2]).toBe(0.5)
  expect(values[0]).toBeLessThan(values[1]!)
  expect(values[1]).toBeLessThan(values[2]!)
})

test('construction or loss of a rival road beyond sight cannot leave an unexplained mark', () => {
  const { draw, s, pixel, plot } = grid()
  const paving = { x: 17, z: -8, kind: 'road' as const, hp: 100, rival: true }
  const index = cell(paving)
  s.sites = [plot(1, 17)]
  s.chart[index] = 1
  const paint = () => {
    s.tick += rules.interval
    draw(s)
    return pixel(17, -8)
  }
  const base = paint()
  s.realm.works.push(paving)
  expect(paint()).toBe(base)
  s.chart[index] = 255
  expect(paint()).toBe(0.5)
  s.chart[index] = 1
  s.realm.works.pop()
  expect(paint()).toBe(0.5)
  s.chart[index] = 255
  expect(paint()).toBe(base)
})

test('rival ornaments stay as last observed until the ground comes back into sight', () => {
  const model = new Group(),
    flower = new Group()
  flower.name = 'court-ground'
  model.add(flower)
  flowersOn(model, 1, 1, 1, false)
  expect(flower.visible).toBe(false)
  flowersOn(model, 2, 2)
  expect(flower.visible).toBe(true)
  expect(flower.scale.x).toBe(rules.initial)
  flowersOn(model, rules.ticks, 0, 2, false)
  expect(flower.scale.x).toBe(rules.initial)
  flowersOn(model, rules.ticks, 0, 2, true)
  expect(flower.scale.x).toBeGreaterThan(1)
})

test('the curved pool, meadow shoulders and square plates differ even without colour', () => {
  const corner = (style: Bed['style']) => coverage(spread({ ...first, style }, rules.ticks), 19.6, -5.4, 0.25)
  expect(corner('presswork')).toBe(1)
  expect(corner('upfall')).toBe(0)
  expect(coverage(spread(first, rules.ticks), 19.2, -5.8, 0.25)).toBe(1)
  expect(coverage(spread({ ...first, style: 'upfall' }, rules.ticks), 19.2, -5.8, 0.25)).toBeLessThan(0.5)
})

test('the player capturing the capital also clears remembered plots outside current vision', () => {
  const { draw, s, plot, pixel } = grid()
  const rival = plot(91, 17)
  s.war.town.sites = [rival]
  const at = cell(rival)
  s.chart[at] = 255
  s.tick = 400
  draw(s)
  expect(pixel(17, -8)).not.toBe(0.5)
  s.war.town.sites = []
  s.chart[at] = 1
  s.tick += rules.interval
  draw(s)
  expect(pixel(17, -8)).not.toBe(0.5)
  s.captured = true
  s.war.town.hall = 0
  s.war.defeatedAt = s.tick
  s.tick += rules.interval
  draw(s)
  expect(pixel(17, -8)).toBe(0.5)
})
