import { expect, test } from 'vitest'
import * as T from 'three'
import { troopPageSize } from '../src/data/graphics'
import { region } from '../src/data/realm'
import { formation } from '../src/render/folk/formation'
import { Batch } from '../src/render/craft'
import { finishFor } from '../src/render/folk/batching'
import { cell, centre, cols, generate, nearest, passable, sq } from '../src/sim/terrain'
import { route } from '../src/sim/paths'

test('craft batches reuse vertices without changing triangle order, seams or finish', () => {
  const batch = new Batch()
  const shapes = [new T.SphereGeometry(1, 10, 7), new T.IcosahedronGeometry(), new T.BoxGeometry()]
  for (const shape of shapes) batch.add(shape, 0xabcdef)
  const mesh = batch.mesh()
  expect(finishFor(mesh)).toBe('plumage')
  const expanded = mesh.geometry.toNonIndexed()
  expect(mesh.geometry.getAttribute('position').count).toBeLessThan(expanded.getAttribute('position').count)
  for (const name of ['position', 'normal']) {
    const reference = shapes.flatMap((shape) =>
      Array.from((shape.index ? shape.toNonIndexed() : shape).getAttribute(name).array),
    )
    expect(Array.from(expanded.getAttribute(name).array)).toEqual(reference)
  }
})

test('mount poses preserve independent legs, falls and scale when the group is reused', async () => {
  const { mount } = await import('../src/render/war')
  for (const animal of ['horse', 'elephant', 'hippo', 'onager']) {
    const world = new T.Group()
    const { horse, legs } = mount(animal)
    const group = formation(world, horse)
    const expected: T.Matrix4[][] = []
    for (const i of [0, 1, 2]) {
      horse.rotation.set(0, i, i === 1 ? 1.2 : 0)
      for (const { m, phase } of legs) m.rotation.x = phase * i * 0.2
      group.pose(new T.Vector3(i, 1, -i))
      expected.push(horse.children.map((part) => part.matrixWorld.clone()))
    }
    group.finish()
    expect(world.children).toHaveLength(5)
    for (const [part, mesh] of (world.children as T.InstancedMesh[]).entries()) {
      expect(mesh.count).toBe(3)
      for (const [i, pose] of expected.entries()) {
        const actual = new T.Matrix4()
        mesh.getMatrixAt(i, actual)
        expect(actual.elements).toEqual(pose[part]!.elements.map(Math.fround))
      }
    }
    group.finish()
    expect(world.children.every((part) => !part.visible)).toBe(true)
  }
})

test('independent poses survive page boundaries, camera changes and reuse', () => {
  const world = new T.Group()
  world.rotation.y = 0.4
  const rig = new T.Group()
  const joint = new T.Mesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ vertexColors: true }))
  joint.castShadow = joint.receiveShadow = true
  const hidden = joint.clone()
  hidden.visible = false
  rig.add(joint, hidden)
  const batch = formation(world, rig)
  for (let i = 0; i < 300; i++) {
    joint.rotation.x = i / 10
    batch.pose(new T.Vector3(i, 1, 0))
  }
  batch.finish()
  const pages = world.children as T.InstancedMesh[]
  expect(pages).toHaveLength(Math.ceil(300 / troopPageSize))
  const matrix = new T.Matrix4()
  for (let i = 0; i < 300; i++) {
    const mesh = pages[Math.floor(i / troopPageSize)]!
    mesh.getMatrixAt(i % troopPageSize, matrix)
    expect(matrix.elements[12]).toBeCloseTo(i)
    expect(matrix.elements[5]).toBeCloseTo(Math.cos(i / 10))
    expect(mesh.boundingSphere!.containsPoint(new T.Vector3(i, 1, 0))).toBe(true)
    expect(mesh.castShadow && mesh.receiveShadow && mesh.frustumCulled).toBe(true)
  }
  batch.finish()
  expect(pages.every((m) => !m.visible)).toBe(true)
  world.rotation.y = -1
  batch.pose(new T.Vector3(-500, 1, 3))
  batch.finish()
  expect(pages.filter((m) => m.visible)).toHaveLength(1)
  expect(pages[0]!.count).toBe(1)
  expect(pages[0]!.boundingSphere!.center.x).toBeCloseTo(-500)
  expect(pages[0]!.instanceMatrix.updateRanges).toEqual([{ start: 0, count: 16 }])
  const original = joint.geometry
  const alternate = new T.SphereGeometry(2)
  batch.swap(() => new T.Group().add(new T.Mesh(alternate)))
  expect(pages.every((m) => m.geometry === alternate)).toBe(true)
  batch.swap(() => {
    throw Error('recreated an existing mesh')
  })
  expect(pages.every((m) => m.geometry === original)).toBe(true)
  expect(world.children).toHaveLength(pages.length)
})

test('meadow links track changes to the same obstacle array and return fresh waypoints', () => {
  const a = { x: 12, z: -6 },
    b = { x: 21, z: -6 }
  const obstacle = { x: 16, z: -6, kind: 'house' }
  const sites = [obstacle]
  const around = route(a, b, sites)
  expect(around.length).toBeGreaterThan(1)
  obstacle.kind = 'gate'
  expect(route(a, b, sites)).not.toEqual(around)
  obstacle.kind = 'house'
  const again = route(a, b, sites)
  expect(again).toEqual(around)
  expect(again[0]).not.toBe(around[0])
  obstacle.z = -11
  expect(route(a, b, sites)).toEqual([b])
})

test('indexed land search agrees with exhaustive flood order on both maps and after bridges', () => {
  for (const terrain of [0, 1])
    for (const bridges of [[], [{ x: 61, z: -48 }]]) {
      generate(66, bridges, 0, false, terrain)
      const flood = new Set([cell(region.gate)])
      for (const i of flood) {
        for (const d of [1, -1, cols, -cols, cols + 1, cols - 1, 1 - cols, -cols - 1]) {
          const j = i + d,
            step = Math.sign(d) * cols
          if (!passable(j) || Math.abs((i % cols) - (j % cols)) > 1) continue
          if (Math.abs(d) !== 1 && Math.abs(d) !== cols && (!passable(i + step) || !passable(j - step)))
            continue
          flood.add(j)
        }
      }
      const land = [...flood].map(centre)
      for (let x = -17; x <= 225; x += 11)
        for (let z = -130; z <= 22; z += 7) {
          const p = { x, z },
            rounded = centre(cell(p))
          const expected =
            flood.has(cell(p)) && sq(p, rounded) <= region.unit ** 2
              ? rounded
              : land.reduce((a, b) => (sq(p, b) < sq(p, a) ? b : a))
          expect(nearest(p)).toEqual(expected)
        }
    }
  generate(0)
})

test('crowd uniforms retain their articulated parts and bounds at reduced cost across courts', async () => {
  const { model } = await import('../src/render/war')
  const { courtFor } = await import('../src/i18n/registry')
  for (const court of [0, 1, 2, 3] as const) {
    const art = courtFor(court).art
    for (const kind of ['guard', 'archer', 'berserker', 'chariot'] as const) {
      if (kind === 'chariot' && art.units !== 'chariot') continue
      function measure(compact: boolean) {
        const { rig } = model(kind, false, 0, art, 0, compact)
        let triangles = 0,
          parts = 0
        rig.root.traverseVisible((mesh) => {
          if (!(mesh instanceof T.Mesh)) return
          parts++
          triangles += (mesh.geometry.index?.count ?? mesh.geometry.attributes.position.count) / 3
        })
        return {
          parts,
          triangles,
          size: new T.Box3().setFromObject(rig.root).getSize(new T.Vector3()).toArray(),
        }
      }
      const full = measure(false),
        small = measure(true)
      expect(small.parts).toBe(full.parts)
      expect(small.triangles).toBeLessThan(full.triangles * 0.65)
      small.size.forEach((value, i) => expect(Math.abs(1 - value / full.size[i]!)).toBeLessThan(0.15))
    }
  }
})
