import { expect, test, vi } from 'vitest'
import * as T from 'three'
import { start } from '../src/sim/harbour'
import { voxelBurst, voxelLayer } from '../src/render/voxels'

test('effect uploads cover only live quads, including after an idle interval', () => {
  const world = new T.Group()
  const camera = new T.OrthographicCamera()
  const rotation = vi.spyOn(world, 'getWorldQuaternion')
  const texture = vi.spyOn(T.TextureLoader.prototype, 'load').mockReturnValue(new T.Texture())
  try {
    const draw = voxelLayer(world, camera)
    const layer = world.children[0] as T.Mesh
    const state = start()
    function check(time: number, count: number) {
      draw(state, time)
      expect(layer.visible).toBe(count > 0)
      if (!count) return
      expect(layer.geometry.drawRange.count).toBe(count * 6)
      for (const name of ['position', 'uv']) {
        const attribute = layer.geometry.getAttribute(name) as T.BufferAttribute
        expect(attribute.updateRanges).toEqual([{ start: 0, count: count * 4 * attribute.itemSize }])
      }
    }
    check(0, 0)
    expect(rotation).not.toHaveBeenCalled()
    voxelBurst('crown', 0, 0)
    check(1, 1)
    voxelBurst('rubble', 1, 2)
    check(1.5, 2)
    check(2, 1)
    check(2.5, 0)
    voxelBurst('wreck', 4, 3)
    check(4, 1)
    check(5, 0)
  } finally {
    rotation.mockRestore()
    texture.mockRestore()
  }
})

import { deferredAsset } from '../src/render/prepare'
import { burst, effects } from '../src/render/effects'

vi.mock('../src/render/craft', () => ({ gradient: () => new T.Texture() }))

test('preparation and immediate inspection share one asset, in either order', () => {
  const jobs: (() => void)[] = []
  vi.stubGlobal('requestIdleCallback', (callback: () => void) => jobs.push(callback))
  vi.stubGlobal('document', { hidden: false })
  try {
    for (const immediate of [false, true]) {
      const create = vi.fn(() => ({}))
      const warm = vi.fn()
      const room = deferredAsset(create, warm)
      room.prepare()
      room.prepare()
      expect(jobs).toHaveLength(1)
      expect(create).not.toHaveBeenCalled()
      if (immediate) room.get()
      jobs.shift()!()
      expect(room.get()).toBe(room.get())
      expect(create).toHaveBeenCalledTimes(1)
      expect(warm).toHaveBeenCalledTimes(immediate ? 0 : 1)
    }
  } finally {
    vi.unstubAllGlobals()
  }
})

test('bursts recycle expired sprites in order without replacing live ones', () => {
  const world = new T.Group()
  const update = effects(world)
  burst('flash', 1, 2, 3, 1, 0)
  burst('debris', 2, 2, 3, 1, 0)
  burst('flash', 3, 2, 3, 1, 0)
  const sprites = world.children[0]!.children
  for (let i = 1; i <= 5; i++) update(i * 0.1)
  expect(sprites.map((s) => s.visible)).toEqual([false, true, false])
  const live = sprites[1]!.position.clone()
  burst('dust', 4, 2, 3, 1, 0)
  burst('sparks', 5, 2, 3, 1, 0)
  expect(sprites).toHaveLength(3)
  expect(sprites[1]!.position).toEqual(live)
  expect(sprites[0]!.position.x).toBe(4)
  expect(sprites[2]!.position.x).toBe(5)
})
