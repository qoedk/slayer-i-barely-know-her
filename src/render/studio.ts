import * as T from 'three'
import { graphicsMode } from '../graphics'
import { canvasTexture, shadow } from './craft'

// A neutral cyclorama for turning the costume. Both views use the same rig.
export function studio() {
  const room = new T.Scene()
  const paper = canvasTexture(512, (ctx) => {
    const g = ctx.createRadialGradient(252, 180, 4, 256, 158, 442)
    g.addColorStop(0, '#fff5df')
    g.addColorStop(0.52, '#d7c3b5')
    g.addColorStop(1, '#96877c')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 512, 512)
  })
  room.background = paper
  // Use the same gradient without asking Three for its background shader
  // when entering the wardrobe on a console.
  const backdrop = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.RawShaderMaterial({
      name: 'XboxStudio',
      uniforms: { paper: { value: paper } },
      depthWrite: false,
      depthTest: false,
      vertexShader: `
      precision highp float;
      attribute vec3 position;
      attribute vec2 uv;
      varying vec2 coord;
      void main(){coord=uv; gl_Position=vec4(position.xy,0.,1.);}
    `,
      fragmentShader: `
      precision highp float;
      varying vec2 coord;
      uniform sampler2D paper;
      void main(){gl_FragColor=texture2D(paper,coord);}
    `,
    }),
  )
  backdrop.frustumCulled = false
  backdrop.visible = false
  backdrop.renderOrder = -1
  room.add(backdrop)
  room.onBeforeRender = () => {
    backdrop.visible = !room.overrideMaterial && graphicsMode.peek() === 'xbox'
    if (room.overrideMaterial) return
    room.background = backdrop.visible ? null : paper
  }
  const light = new T.HemisphereLight(0xfff6f1, 0xf2c5ad, 1.67)
  const key = new T.DirectionalLight(0xffead1, 2.23)
  key.position.set(-5, 7, 5)
  const rim = new T.DirectionalLight(0xffedcd, 2.74)
  rim.position.set(1, 2, -3)
  const fill = new T.DirectionalLight(0xd0eeff, 1.13)
  fill.position.set(5, 2, 2)
  const base = shadow(4.4, 2.2, 0.37)
  base.position.set(0.13, -0.018, 0.07)
  const penumbra = shadow(7, 3.8, 0.22)
  penumbra.position.set(0.41, -0.04, -0.11)
  room.add(light, key, rim, fill, base, penumbra)
  return room
}
