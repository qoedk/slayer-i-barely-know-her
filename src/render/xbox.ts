import * as T from 'three'
import { xboxLight } from '../data/graphics'
import { graphicsMode } from '../graphics'

export const passName = new WeakMap<T.WebGLRenderer, string>()

type Paint =
  | T.MeshStandardMaterial
  | T.MeshLambertMaterial
  | T.MeshBasicMaterial
  | T.LineBasicMaterial
  | T.PointsMaterial
  | T.SpriteMaterial
type Instances = 'single' | 'group' | 'tinted'
type Shape = 'fixed' | 'bend' | 'sail'

// The sail has a second position and normal. Queen ornaments have one
// or two relative offsets. Reuse those buffers as ordinary attributes
// so both APIs can animate them without a morph texture in the shader.
function shapeOf(node: T.Object3D): Shape {
  if (!(node instanceof T.Mesh)) return 'fixed'
  const geo: T.BufferGeometry = node.geometry
  const positions = geo.morphAttributes.position
  if (!positions?.[0]) return 'fixed'
  if (!geo.hasAttribute('bendA')) {
    geo.setAttribute('bendA', positions[0])
    geo.setAttribute('bendB', geo.morphAttributes.normal?.[0] ?? positions[1] ?? positions[0])
  }
  return geo.morphTargetsRelative ? 'bend' : 'sail'
}

// A MeshBasicMaterial still includes the whole Three shader library. Send
// only the inputs the draw uses, in the same GLSL ES 1.00 subset on both APIs.
function makePaint(source: Paint, instances: Instances, shape: Shape, depth: boolean) {
  const lit = source instanceof T.MeshStandardMaterial || source instanceof T.MeshLambertMaterial
  const sprite = source instanceof T.SpriteMaterial
  const points = source instanceof T.PointsMaterial
  const group = instances !== 'single'
  const tinted = instances === 'tinted'
  const clipped = !!source.clippingPlanes?.length
  const mapped = !!source.map
  const texCoords = mapped && !points
  const uniforms = {
    phase: { value: new T.Vector2() },
    tint: { value: new T.Color() },
    opacity: { value: 1 },
    surface: { value: source.map },
    uvMatrix: { value: new T.Matrix3() },
    cutoff: { value: 0 },
    pointSize: { value: 1 },
    cut: { value: new T.Vector4() },
    haze: { value: new T.Color() },
    range: { value: new T.Vector2() },
  }
  const common = `
    precision highp float;
    varying vec3 paint;
    varying float distanceToEye;
    ${texCoords ? 'varying vec2 coord;' : ''}
    ${clipped ? 'varying float clearance;' : ''}
  `
  const name = sprite ? 'Sprite' : points ? 'Points' : group ? 'Group' : lit ? 'Lit' : 'Flat'
  const material = new T.RawShaderMaterial({
    uniforms,
    vertexShader:
      common +
      `
      attribute vec3 position;
      ${shape === 'fixed' ? '' : 'attribute vec3 bendA, bendB; uniform vec2 phase;'}
      uniform mat4 projectionMatrix, modelViewMatrix;
      uniform vec3 tint;
      ${source.vertexColors ? 'attribute vec3 color;' : ''}
      ${lit ? 'attribute vec3 normal; uniform mat3 normalMatrix;' : ''}
      ${group ? 'attribute mat4 instanceMatrix;' : ''}
      ${tinted ? 'attribute vec3 instanceColor;' : ''}
      ${texCoords ? 'attribute vec2 uv; uniform mat3 uvMatrix;' : ''}
      ${clipped ? 'uniform mat4 modelMatrix; uniform vec4 cut;' : ''}
      ${points ? 'uniform float pointSize;' : ''}
      void main(){
        vec3 pos = position;
        ${shape === 'sail' ? 'pos = mix(pos, bendA, phase.x);' : ''}
        ${shape === 'bend' ? 'pos += bendA * phase.x + bendB * phase.y;' : ''}
        vec4 local = ${group ? 'instanceMatrix *' : ''} vec4(pos, 1.);
        vec4 eye = modelViewMatrix * local;
        ${
          sprite
            ? `eye = modelViewMatrix[3];
          eye.xy += position.xy * vec2(length(modelViewMatrix[0].xyz), length(modelViewMatrix[1].xyz));`
            : ''
        }
        gl_Position = projectionMatrix * eye;
        distanceToEye = -eye.z;
        ${points ? 'gl_PointSize = pointSize;' : ''}
        ${texCoords ? 'coord = (uvMatrix * vec3(uv, 1.)).xy;' : ''}
        ${clipped ? 'clearance = dot(cut, modelMatrix * local);' : ''}
        paint = tint ${source.vertexColors ? '* color' : ''} ${tinted ? '* instanceColor' : ''};
        ${
          lit
            ? `vec3 n = ${shape === 'sail' ? 'mix(normal, bendB, phase.x)' : 'normal'};
          n = normalMatrix * ${group ? 'mat3(instanceMatrix) *' : ''} n;
          float d = dot(n / max(length(n), .0001), vec3(${xboxLight.direction.join(',')}));
          paint *= ${xboxLight.ambient} + ${xboxLight.strength} * max(0., d);`
            : ''
        }
      }
    `,
    // If a WebGL 1 device has no depth texture, store sixteen bits in
    // red and green. Keep the same instance and construction transforms.
    fragmentShader: depth
      ? `
      precision highp float;
      ${clipped ? 'varying float clearance;' : ''}
      void main(){
        ${clipped ? 'if (clearance < 0.) discard;' : ''}
        float z = 255. * gl_FragCoord.z;
        gl_FragColor = vec4(floor(z) / 255., fract(z), 0., 1.);
      }
    `
      : common +
        `
      uniform float opacity;
      uniform vec2 range;
      uniform vec3 haze;
      ${mapped ? 'uniform sampler2D surface; uniform float cutoff;' : ''}
      void main(){
        ${clipped ? 'if (clearance < 0.) discard;' : ''}
        vec4 pixel = vec4(paint, opacity);
        ${
          mapped
            ? `pixel *= texture2D(surface, ${points ? 'gl_PointCoord' : 'coord'});
          if (pixel.a < cutoff) discard;`
            : ''
        }
        float mist = smoothstep(range.x, range.y, distanceToEye);
        gl_FragColor = vec4(mix(pixel.rgb, haze, mist), pixel.a);
      }
    `,
  })
  // Preserve blending, side, depth and polygon offset. The cut used during
  // construction moves every frame, so read the original plane on each draw.
  T.Material.prototype.copy.call(material, source)
  material.name = 'Xbox' + name + (mapped ? 'Map' : '') + (clipped ? 'Cut' : '')
  if (shape !== 'fixed') {
    material.name = shape === 'sail' ? 'XboxSail' : 'XboxBend'
    material.onBeforeRender = (_renderer, _scene, _camera, _geometry, object) => {
      const weights = (object as T.Mesh).morphTargetInfluences
      uniforms.phase.value.set(weights?.[0] ?? 0, weights?.[1] ?? 0)
      material.uniformsNeedUpdate = true
    }
  }
  if (source.name === 'XboxWater') {
    // The sea shares its inputs with plain colour meshes. Keep it
    // identifiable in the failure report regardless of draw order.
    material.name = source.name
    material.customProgramCacheKey = () => 'XboxWater'
  }
  if (depth) {
    material.name = 'XboxDepth'
    material.blending = T.NoBlending
  }
  material.clippingPlanes = null
  source.addEventListener('dispose', () => {
    material.dispose()
    cache.delete(source)
  })
  return (fog: T.Scene['fog'], pixelRatio: number) => {
    material.visible = source.visible
    material.depthWrite = source.depthWrite
    if (!depth) material.blending = source.blending
    if (lit)
      uniforms.tint.value.copy(source.emissive).multiplyScalar(source.emissiveIntensity).add(source.color)
    else uniforms.tint.value.copy(source.color)
    uniforms.opacity.value = source.opacity
    if (points) uniforms.pointSize.value = source.size * pixelRatio
    if (source.map) {
      if (source.map.matrixAutoUpdate) source.map.updateMatrix()
      uniforms.uvMatrix.value.copy(source.map.matrix)
      uniforms.surface.value = source.map
      uniforms.cutoff.value = source.alphaTest
    }
    const plane = source.clippingPlanes?.[0]
    if (plane) uniforms.cut.value.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant)
    if (source.fog && fog instanceof T.Fog) {
      uniforms.haze.value.copy(fog.color)
      uniforms.range.value.set(fog.near, fog.far)
    } else uniforms.range.value.set(1e6, 2e6)
    return material
  }
}

// A paint can be shared by an articulated rig and its instanced formation.
// Keep the original material available between draws for animation and picking.
const cache = new WeakMap<T.Material, Map<string, ReturnType<typeof makePaint>>>()

function simple(
  source: T.Material,
  instances: Instances,
  shape: Shape,
  fog: T.Scene['fog'],
  pixelRatio: number,
  depth: boolean,
) {
  if (!(
    source instanceof T.MeshStandardMaterial ||
    source instanceof T.MeshLambertMaterial ||
    source instanceof T.MeshBasicMaterial ||
    source instanceof T.SpriteMaterial ||
    source instanceof T.PointsMaterial ||
    source instanceof T.LineBasicMaterial
  ))
    return source
  let variants = cache.get(source)
  if (!variants) cache.set(source, (variants = new Map()))
  const key =
    instances +
    shape +
    (depth ? 'depth' : '') +
    (source.map ? 'map' : '') +
    (source.clippingPlanes?.length ? 'cut' : '')
  let update = variants.get(key)
  if (!update) variants.set(key, (update = makePaint(source, instances, shape, depth)))
  return update(fog, pixelRatio)
}

type Drawable = { material: T.Material | T.Material[] }

export function drawScene(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.Camera,
  pass: string,
  depth = false,
) {
  passName.set(renderer, pass)
  if (graphicsMode.peek() !== 'xbox') return renderer.render(scene, camera)
  const originals: [Drawable, Drawable['material']][] = []
  const ratio = renderer.getPixelRatio()
  try {
    scene.traverseVisible((node) => {
      if (node instanceof T.BatchedMesh) return
      if (!(
        node instanceof T.Mesh ||
        node instanceof T.Line ||
        node instanceof T.Points ||
        node instanceof T.Sprite
      ))
        return
      const instances = node instanceof T.InstancedMesh ? (node.instanceColor ? 'tinted' : 'group') : 'single'
      const shape = shapeOf(node)
      const drawable: Drawable = node
      const old = drawable.material
      const replacement = Array.isArray(old)
        ? old.map((m) => simple(m, instances, shape, scene.fog, ratio, depth))
        : simple(old, instances, shape, scene.fog, ratio, depth)
      if (replacement === old) return
      originals.push([drawable, old])
      drawable.material = replacement
    })
    renderer.render(scene, camera)
  } finally {
    for (const [mesh, material] of originals) mesh.material = material
  }
}
