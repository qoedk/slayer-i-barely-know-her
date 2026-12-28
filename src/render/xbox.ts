import * as T from 'three'
import { graphicsMode } from '../graphics'

// Keep the original material on the rig between draws. Animation, selection
// and wardrobe code can change its colour, opacity or map at any time.
const cache = new WeakMap<T.Material, T.MeshBasicMaterial>()
function simple(source: T.Material): T.Material {
  if (!(source instanceof T.MeshStandardMaterial || source instanceof T.MeshLambertMaterial)) return source
  let basic = cache.get(source)
  if (!basic) {
    basic = new T.MeshBasicMaterial()
    T.Material.prototype.copy.call(basic, source)
    basic.name = 'XboxScene'
    // One light per vertex. No environment lookups, BRDF or light arrays.
    basic.onBeforeCompile = (shader) => {
      shader.vertexShader =
        'varying float daylight;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
        vec3 n = normal;
        #ifdef USE_INSTANCING
          n = mat3(instanceMatrix) * n;
        #endif
        #ifdef USE_BATCHING
          n = mat3(batchingMatrix) * n;
        #endif
        n = normalMatrix * n;
        daylight = .62 + .76 * max(0., dot(n / max(length(n), .0001), vec3(-.44,.78,.44)));`,
        )
      shader.fragmentShader =
        'varying float daylight;\n' +
        shader.fragmentShader.replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n diffuseColor.rgb *= daylight;',
        )
    }
    const owned = basic
    source.addEventListener('dispose', () => {
      owned.dispose()
      cache.delete(source)
    })
    cache.set(source, basic)
  }
  basic.color.copy(source.emissive).multiplyScalar(source.emissiveIntensity).add(source.color)
  basic.opacity = source.opacity
  basic.visible = source.visible
  if (basic.map !== source.map || basic.alphaMap !== source.alphaMap) {
    basic.map = source.map
    basic.alphaMap = source.alphaMap
    basic.needsUpdate = true
  }
  return basic
}

export function drawScene(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera, pass: string) {
  passName.set(renderer, pass)
  if (graphicsMode.peek() !== 'xbox') return renderer.render(scene, camera)
  const originals: [T.Mesh, T.Material | T.Material[]][] = []
  try {
    scene.traverseVisible((node) => {
      if (!(node instanceof T.Mesh)) return
      const old = node.material
      const replacement = Array.isArray(old) ? old.map(simple) : simple(old)
      if (replacement === old) return
      originals.push([node, old])
      node.material = replacement
    })
    renderer.render(scene, camera)
  } finally {
    for (const [mesh, material] of originals) mesh.material = material
  }
}

export const passName = new WeakMap<T.WebGLRenderer, string>()
