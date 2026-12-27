import { expect, test } from 'vitest'
import * as T from 'three'
import { fjord } from '../src/render/water'
import { homeX, homeZ, starts } from '../src/data/realm'
import { factions } from '../src/data/dynasty'
import { atlas, cell, generate, scattered } from '../src/sim/terrain'
import { landscapeHeight } from '../src/render/wilds'

test('the last half-cell of a shifted village stays below the bay in every court', () => {
  for (const owner of factions) {
    generate(73, [], 0, false, 0, starts.version, owner)
    expect(scattered).toBe(true)
    for (let dx = -13; dx <= 27; dx += 0.5) {
      const x = homeX() + dx,
        z = homeZ() + 12
      expect(atlas[cell({ x, z: z + 0.5 })]).toBe('village')
      expect(landscapeHeight(x, z)).toBeLessThan(0)
      expect(landscapeHeight(x, z + 0.5)).toBeLessThan(0)
      expect(landscapeHeight(x, z + 1)).toBeLessThan(0)
    }
  }
})

test('a failed reflection cannot invert the world and a paused restore redraws the water', () => {
  generate(73, [], 0, false, 0, starts.version, 0)
  const water = fjord()
  const root = new T.Group()
  const camera = new T.OrthographicCamera()
  const scene = new T.Scene()
  const initial = new T.WebGLRenderTarget()
  const planes: T.Plane[] = []
  let current = initial
  let draws = 0
  const renderer = {
    getRenderTarget: () => current,
    setRenderTarget: (target: T.WebGLRenderTarget) => { current = target },
    clippingPlanes: planes,
    shadowMap: { autoUpdate: true },
    render() {
      expect(root.scale.y).toBe(-1)
      expect(water.water.visible).toBe(false)
      if (!draws++) throw Error('driver stopped')
    },
  } as unknown as T.WebGLRenderer
  const draw = () => water.update(renderer, scene, root, camera, 1, false)
  expect(draw).toThrow('driver stopped')
  expect(root.scale.y).toBe(1)
  expect(water.water.visible).toBe(true)
  expect(current).toBe(initial)
  expect(renderer.clippingPlanes).toBe(planes)
  expect(renderer.shadowMap.autoUpdate).toBe(true)
  draw()
  draw()
  expect(draws).toBe(2)
  water.invalidate()
  draw()
  expect(draws).toBe(3)
})
