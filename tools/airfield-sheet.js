import * as T from 'three'
import { courts } from '../src/i18n/registry'
import { newSite, scaffold, settlement } from '../src/render/homestead'
import { airfield } from '../src/render/airfields'
import { standard } from '../src/render/industry'
import { settings } from '../src/data/harbour'
import { plans } from '../src/data/settlement'

export function sheets() {
  const create = (width, height) => {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    return canvas.getContext('2d')
  }
  const size = 148,
    cols = 7
  const playing = create(size * cols, size * courts.length)
  const rear = create(playing.canvas.width, playing.canvas.height)
  const icons = create(96, 96 * courts.length)
  const gallery = create(5 * 276, 4 * 286)
  const close = create(4 * 232, 232 * courts.length)
  const scene = new T.Scene(),
    sun = new T.DirectionalLight(0xffe0b3, 2.67),
    rim = new T.DirectionalLight(0xc1e8ff, 1.4)
  sun.position.set(-9, 14, 6)
  rim.position.set(1, 4, -8)
  scene.add(sun, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true })
  renderer.setSize(400, 400)
  renderer.localClippingEnabled = true
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 80)
  const { pitch, angle, normal } = settings.camera
  function draw(y, span, theta = angle, tilt = pitch) {
    const v = 36 * Math.cos(tilt)
    cam.position.set(v * Math.sin(theta), y + 36 * Math.sin(tilt), v * Math.cos(theta))
    cam.lookAt(0, y, 0)
    cam.zoom = 2 / span
    cam.updateProjectionMatrix()
    renderer.render(scene, cam)
  }
  const frame = scaffold(),
    flag = standard(),
    unused = new T.Group()
  for (const [i, court] of courts.entries()) {
    const style = court.art.architecture
    const { range, workshop, hangar } = settlement(style, false)
    const enemy = airfield(style, true)
    const terrain = hangar.getObjectByName('court-ground')
    if (terrain) terrain.visible = false
    scene.add(hangar)
    draw(1, 5.6)
    const projected = new T.Box3()
    hangar.traverseVisible((mesh) => {
      if (!mesh.isMesh || mesh.name === 'court-ground') return
      const a = mesh.geometry.attributes.position
      const m = new T.Matrix4().multiplyMatrices(cam.matrixWorldInverse, mesh.matrixWorld)
      for (let k = 0; k < a.count; k++)
        projected.expandByPoint(new T.Vector3().fromBufferAttribute(a, k).applyMatrix4(m))
    })
    const dim = projected.getSize(new T.Vector3()),
      mid = projected.getCenter(new T.Vector3())
    cam.zoom = 1.84 / Math.max(dim.x, dim.y)
    cam.position.add(new T.Vector3(mid.x, mid.y, 0).applyQuaternion(cam.quaternion))
    cam.updateProjectionMatrix()
    renderer.render(scene, cam)
    icons.drawImage(renderer.domElement, 0, i * 96, 96, 96)
    scene.remove(hangar)
    if (terrain) terrain.visible = true
    for (const [j, obj] of [range, workshop, hangar, hangar, hangar, hangar, enemy].entries()) {
      const instance = newSite(obj, frame, flag, unused)
      const kind = ['range', 'workshop'][j] ?? 'hangar'
      const site = {
        kind,
        x: 0,
        z: 0,
        progress: j === 2 ? plans.hangar.seconds * settings.tick * 0.53 : 9999,
        level: j === 5 ? 3 : j === 4 ? 2 : 1,
        id: j === 6 ? -1 : 1,
      }
      const age = j === 5 ? 3 : 2
      instance.update(site, 0.42, age)
      scene.add(instance.base)
      const y = instance.base.position.y + 1.12
      for (const ctx of [playing, rear]) {
        draw(y, (normal * size) / 720, ctx === rear ? angle + Math.PI : angle)
        ctx.filter = ctx === rear ? 'grayscale(1)' : 'none'
        ctx.fillStyle = (i + (ctx === rear ? 1 : 0)) % 2 ? '#b4c092' : '#314453'
        ctx.fillRect(j * size, i * size, size, size)
        ctx.drawImage(renderer.domElement, j * size, i * size, size, size)
      }
      if (j === 3) {
        const x = (i % 5) * 276,
          row = Math.floor(i / 5) * 286
        const gradient = gallery.createLinearGradient(x, row, x, row + 286)
        gradient.addColorStop(0, '#1d3340')
        gradient.addColorStop(1, '#101e27')
        gallery.fillStyle = gradient
        gallery.fillRect(x, row, 276, 286)
        draw(y, 5.87, -0.46, 0.63)
        gallery.drawImage(renderer.domElement, x + 20, row + 4, 236, 236)
        gallery.fillStyle = '#ffdc8d'
        gallery.font = 'bold 19px Georgia'
        gallery.textAlign = 'center'
        gallery.fillText(court.buildings.hangar, x + 138, row + 250, 258)
        gallery.fillStyle = '#d5e8e5'
        gallery.font = '14px sans-serif'
        gallery.fillText(court.label, x + 138, row + 271, 258)
      }
      if (j >= 3) {
        instance.update(site, 1.94, age)
        draw(y, 6.17, 0.54, 0.56)
        close.fillStyle = i % 2 ? '#324d43' : '#c6af8f'
        close.fillRect((j - 3) * 232, i * 232, 232, 232)
        close.drawImage(renderer.domElement, (j - 3) * 232, i * 232, 232, 232)
      }
      instance.dispose()
    }
  }
  renderer.dispose()
  renderer.forceContextLoss()
  return Object.fromEntries(
    Object.entries({ icons, playing, rear, close, gallery }).map(([key, ctx]) => [
      key,
      ctx.canvas.toDataURL(ctx === icons ? 'image/png' : 'image/jpeg', 0.92),
    ]),
  )
}
