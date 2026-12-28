import type {Civilisation} from '../i18n/civilisation'
import { en } from '../i18n/en'
import { passName } from './xbox'
import { GraphicsUnavailable } from './backend'
import { wilds } from './wilds'
import type { State } from '../sim/harbour'
import * as T from 'three'
import { settings as cfg } from '../data/harbour'
import { village } from './village'
import { fjord } from './water'
import { deferredAsset } from './prepare'
import { studio } from './studio'
import { lens } from './lens'
import { vec } from './craft'
import { graphicsProfiles, type GraphicsMode } from '../data/graphics'
import { graphicsMode } from '../graphics'

export function stage(renderer: T.WebGLRenderer, art:Civilisation['art']) {
  const canvas = renderer.domElement
  // Three normally just logs a shader link failure and continues with a
  // blank pass. Let the recovery screen preserve the last playable slot.
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    const t = en.shader
    // Capture the driver's state before any diagnostic calls can change it.
    const fault = gl.getError()
    const lost = gl.isContextLost()
    const log = [gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment), gl.getProgramInfoLog(program)]
      .filter(Boolean).join(' ').trim()
    const source = gl.getShaderSource(fragment) || gl.getShaderSource(vertex) || ''
    const label = (key: string) => source.match(new RegExp('#define SHADER_' + key + '[ \\t]+(\\w+)'))?.[1]
    const name = label('NAME') || label('TYPE') || t.unknown
    const status = (value: unknown) => value === true ? t.ok : value === false ? t.failed : t.unknown
    const summary = [
      (passName.get(renderer) ?? 'startup') + ' / ' + name,
      [
        t.vertex + ' ' + status(gl.getShaderParameter(vertex, gl.COMPILE_STATUS)),
        t.fragment + ' ' + status(gl.getShaderParameter(fragment, gl.COMPILE_STATUS)),
        t.link + ' ' + status(gl.getProgramParameter(program, gl.LINK_STATUS)),
      ].join(', '),
      (lost ? t.lost : t.active) + ', GL 0x' + fault.toString(16).toUpperCase().padStart(4, '0'),
    ].join('\n')
    throw new GraphicsUnavailable(
      [summary, log].filter(Boolean).join('\n'),
      canvas.dataset.api === 'webgl' ? 'GL1-SHADER' : 'GL2-SHADER',
      summary,
    )
  }
  renderer.shadowMap.enabled = true
  renderer.localClippingEnabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  const scene = new T.Scene()
  const camera = new T.OrthographicCamera(-12, 12, 6, -6, 0.05, 110)
  scene.add(camera)
  scene.background = new T.Color(0x9dbfc3)
  scene.fog = new T.Fog(0xb6ccd1, 37.5, 58)
  const composite = lens(renderer, camera)
  const inspection = deferredAsset(studio, (room) => {
    if (renderer.getContext().isContextLost()) return
    if (room.background instanceof T.Texture) renderer.initTexture(room.background)
    composite.prepare(room)
  })
  renderer.info.autoReset = false
  const sky = new T.HemisphereLight(0xd3e7ff, 0xd1a6a0, 1.58)
  const sun = new T.DirectionalLight(0xffe0b3, 2.67)
  sun.position.set(0, 14, 6)
  sun.target.position.x = 9
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -25, right: 25, bottom: -21, top: 21, near: 0.1, far: 48 })
  sun.shadow.bias = -0.00015
  sun.shadow.normalBias = 0.021
  sun.shadow.radius = 2
  const rim = new T.DirectionalLight(0xc1e8ff, 1.4)
  rim.position.set(1, 4, -8)
  scene.add(sky, sun, sun.target, rim)
  const { world, animate, life } = village(art)
  const updateWorld = wilds(world)
  scene.add(world)
  const water = fjord()
  world.add(water.water)
  let dirty = true,
    quality = graphicsProfiles[graphicsMode.value]
  function aim(target: T.Vector3, height: number, pitch: number) {
    const w = (height * canvas.clientWidth) / canvas.clientHeight
    camera.top = height * 0.5
    camera.bottom = -height * 0.5
    camera.left = -w * 0.5
    camera.right = w * 0.5
    camera.position
      .copy(target)
      .addScaledVector(vec(0, Math.sin(pitch), Math.cos(pitch)), cfg.camera.distance)
    sun.target.position.set(Math.round(target.x), 0, Math.round(target.z))
    sun.position.copy(sun.target.position).add(vec(-9, 14, 6))
    camera.lookAt(target)
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    dirty = true
  }
  function resize() {
    water.invalidate()
    dirty = true
    renderer.setPixelRatio(
      Math.min(
        quality.pixelRatio,
        devicePixelRatio,
        Math.sqrt(quality.pixelBudget / (innerWidth * innerHeight)),
      ),
    )
    renderer.setSize(innerWidth, innerHeight, false)
  }
  let applied: GraphicsMode | undefined
  function applyQuality(mode: GraphicsMode) {
    if (mode === applied) return
    applied = mode
    quality = graphicsProfiles[mode]
    renderer.shadowMap.enabled = quality.shadowSize > 0
    renderer.toneMapping = mode === 'xbox' ? T.NoToneMapping : T.ACESFilmicToneMapping
    sun.shadow.mapSize.setScalar(quality.shadowSize || 1)
    if (sun.shadow.map) {
      sun.shadow.map.dispose()
      sun.shadow.map = null
    }
    composite.configure(quality)
    water.configure(quality)
    resize()
    dirty = true
  }
  graphicsMode.subscribe(applyQuality)
  aim(vec(0, 1.15, 1.45), cfg.camera.normal, cfg.camera.pitch)
  function draw(t: number, portrait: boolean, hero: T.Vector3, state: State, selected: number[]) {
    renderer.info.reset()
    if (portrait) {
      composite.render(inspection.get(), cfg.camera.distance, 1)
      return
    }
    updateWorld(state, t, camera.top * 2)
    animate(t, hero.x, hero.z, state, selected)
    water.update(renderer, scene, world, camera, t, dirty)
    dirty = false
    composite.render(scene, cfg.camera.distance, 0, state.chart, state.tick)
    if (quality.depthSamples) inspection.prepare()
  }
  return {
    renderer,
    scene,
    world,
    camera,
    aim,
    resize,
    prepare() {
      if (applied === 'xbox') return
      composite.prepare(scene)
      if (applied !== 'safe') composite.prepareWide()
    },
    draw,
    life,
    get room() {
      return inspection.get()
    },
  }
}
