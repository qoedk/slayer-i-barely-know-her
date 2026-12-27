import * as T from 'three'
import { courts } from '../src/i18n/registry'
import { flyer } from '../src/render/flight'
import { wingMotion } from '../src/render/sky-wings'
import { wings, airframes, flight } from '../src/data/flight'
import { settings } from '../src/data/harbour'
export function sheet(view) {
  const icon = view === 'icons',
    rear = view === 'rear',
    detail = view === 'detail',
    motion = view === 'motion'
  const size = icon ? 96 : detail ? 224 : motion ? 216 : 128
  const out = document.createElement('canvas'),
    ctx = out.getContext('2d')
  out.width = size * (icon || motion ? 3 : 6)
  const ids = Object.keys(airframes)
  out.height = size * (motion ? 9 : icon ? ids.length : Math.ceil(ids.length / 2))
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(size * 2, size * 2)
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new T.Scene(),
    sun = new T.DirectionalLight(0xffe0b3, 2.67),
    rim = new T.DirectionalLight(0xc1e8ff, 1.4)
  sun.position.set(-9, 14, 6)
  rim.position.set(1, 4, -8)
  scene.add(sun, rim, new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58))
  const h = icon || detail || motion ? 2.06 : (size * settings.camera.normal) / 1440
  const cam = new T.OrthographicCamera(-h, h, h, -h, 0.05, 110)
  const pitch = detail || icon || motion ? 0.44 : settings.camera.pitch
  cam.position.set(0, 36 * Math.sin(pitch), 36 * Math.cos(pitch))
  cam.lookAt(0, 0, 0)
  if (!icon) scene.background = new T.Color(rear ? 0x475043 : 0xb5c28c)
  if (rear) ctx.filter = 'grayscale(1)'
  for (const [i, id] of ids.entries()) {
    if (motion && i < ids.length - 3) continue
    const court = courts.find((c) => c.id === id)
    for (const [j, kind] of wings.entries()) {
      const m = flyer(id, kind, rear, court.art)
      m.scale.setScalar(flight.scale)
      m.rotation.y = rear ? Math.PI - 0.54 : -0.54
      m.position.sub(new T.Box3().setFromObject(m).getCenter(new T.Vector3()))
      scene.add(m)
      for (let frame = 0; frame < (motion ? 3 : 1); frame++) {
        if (motion) wingMotion(m)(frame * 0.37, frame > 0, frame === 2 ? 1 : 0)
        renderer.render(scene, cam)
        ctx.drawImage(
          renderer.domElement,
          (motion ? frame : j + (icon ? 0 : (i % 2) * 3)) * size,
          (motion ? (i - ids.length + 3) * 3 + j : icon ? i : Math.floor(i / 2)) * size,
          size,
          size,
        )
      }
      scene.remove(m)
      m.traverse((v) => {
        v.geometry?.dispose()
        v.material?.dispose()
      })
    }
  }
  renderer.dispose()
  renderer.forceContextLoss()
  return out.toDataURL(icon ? 'image/png' : 'image/jpeg', 0.92)
}
