import { medalSize as size } from '../data/graphics'
import { graphicsMode } from '../graphics'
import { paintMedal } from './paintMedal'
import { drawScene } from './xbox'
import * as T from 'three'

// Photograph the current rig only when the wardrobe changes. Share its geometry
// and materials. Xbox keeps portraits off the game's WebGL context.
export function medal(renderer: T.WebGLRenderer, model: T.Group, age: number, background: string) {
  const scene = new T.Scene()
  scene.background = new T.Color(background)
  const terminal = model.name === 'axiom'
  const alien = model.name === 'pelagia'
  // Leave clearance for the planet and the star at the top of the crown.
  const half = terminal ? (age >= 2 ? 1.48 : 1.16) : alien ? (age >= 2 ? 1.23 : 1.04) :
    model.name === 'mexicana' && age >= 2
      ? 0.77
      : model.name === 'horizon' && age === 3
        ? 0.89
        : 0.55 + age * 0.017
  const key = new T.DirectionalLight(0xffefd7, 2.4)
  key.position.set(-2, 3, 5)
  const rim = new T.DirectionalLight(0xffc662, 2.8)
  rim.position.set(3, 2, -3)
  const figure = model.clone()
  figure.rotation.y = 0.18
  // Leave the original top edge in place. A long beard needs extra room
  // at the bottom of the circular crop, especially on the Hearth portrait.
  const centre = terminal ? (age >= 2 ? 2.1 : 1.88) : alien ? (age >= 2 ? 2.29 : 2.15) :
    model.name === 'horizon' && age === 3 ? 2.54 : 2.39 + age * 0.015
  const beard = figure.getObjectByName('court-beard')
  let extra = 0
  if (beard) {
    figure.updateMatrixWorld(true)
    const jaw = new T.Box3().setFromObject(beard, true)
    extra = Math.max(0, centre - half - jaw.min.y + 0.11) / 2
  }
  const radius = half + extra
  const camera = new T.OrthographicCamera(-radius, radius, radius, -radius, 0.1, 10)
  camera.position.set(0, centre - extra, 4)
  scene.add(figure, key, rim, new T.HemisphereLight(0xfffaff, 0xffc5ac, 1.64))
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const image = ctx.createImageData(size, size)
  if (graphicsMode.peek() === 'xbox') {
    paintMedal(figure, camera, scene.background, image.data)
    ctx.putImageData(image, 0, 0)
    return canvas.toDataURL()
  }
  const target = new T.WebGLRenderTarget(size, size, { colorSpace: T.SRGBColorSpace })
  const previous = renderer.getRenderTarget()
  const pixels = new Uint8Array(size * size * 4)
  try {
    renderer.setRenderTarget(target)
    renderer.clear()
    drawScene(renderer, scene, camera, 'Portrait')
    renderer.readRenderTargetPixels(target, 0, 0, size, size, pixels)
  } finally {
    renderer.setRenderTarget(previous)
    target.dispose()
  }
  const stride = size * 4
  for (let i = 0; i < size; i++)
    image.data.set(pixels.subarray(i * stride, (i + 1) * stride), (size - 1 - i) * stride)
  ctx.putImageData(image, 0, 0)
  return canvas.toDataURL()
}
