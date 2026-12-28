import * as T from 'three'
import { medalSize as size, xboxLight } from '../data/graphics'

// The medal is an orthographic close-up, repainted only on outfit changes.
// Project the rig's own coloured triangles into a small depth buffer. This
// avoids allocating a second framebuffer or reading GPU pixels during boot.
export function paintMedal(
  figure: T.Group,
  camera: T.OrthographicCamera,
  background: T.Color,
  pixels: Uint8ClampedArray,
) {
  figure.updateMatrixWorld(true)
  camera.updateMatrixWorld()
  const view = new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const frustum = new T.Frustum().setFromProjectionMatrix(view)
  const depth = new Float32Array(size * size).fill(1)
  const bg = background.clone().convertLinearToSRGB()
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = bg.r * 255
    pixels[i + 1] = bg.g * 255
    pixels[i + 2] = bg.b * 255
    pixels[i + 3] = 255
  }

  const light = new T.Vector3(...xboxLight.direction)
  const p = new T.Vector3(),
    n = new T.Vector3(),
    tint = new T.Color()
  const parts: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = []
  figure.traverseVisible((part) => {
    if (
      part instanceof T.Mesh &&
      part.material instanceof T.MeshStandardMaterial &&
      part.material.visible &&
      frustum.intersectsObject(part)
    )
      parts.push(part)
  })
  // Draw the translucent bell and ice after the face behind them.
  parts.sort((a, b) => Number(a.material.transparent) - Number(b.material.transparent))
  let vertices = new Float32Array(0)
  for (const mesh of parts) {
    const { geometry, material, matrixWorld } = mesh
    const position = geometry.getAttribute('position')
    const normal = geometry.getAttribute('normal')
    const color = geometry.getAttribute('color')
    const project = new T.Matrix4().multiplyMatrices(view, matrixWorld)
    const normals = new T.Matrix3().getNormalMatrix(matrixWorld)
    const base = material.emissive.clone().multiplyScalar(material.emissiveIntensity).add(material.color)
    if (vertices.length < position.count * 6) vertices = new Float32Array(position.count * 6)
    for (let i = 0; i < position.count; i++) {
      mesh.getVertexPosition(i, p).applyMatrix4(project)
      n.fromBufferAttribute(normal, i).applyNormalMatrix(normals)
      const shade = xboxLight.ambient + xboxLight.strength * Math.max(0, n.dot(light))
      tint.copy(base).multiplyScalar(shade)
      if (color && material.vertexColors) {
        tint.r *= color.getX(i)
        tint.g *= color.getY(i)
        tint.b *= color.getZ(i)
      }
      tint.convertLinearToSRGB()
      const j = i * 6
      vertices[j] = ((1 + p.x) * size) / 2
      vertices[j + 1] = ((1 - p.y) * size) / 2
      vertices[j + 2] = p.z
      vertices[j + 3] = tint.r * 255
      vertices[j + 4] = tint.g * 255
      vertices[j + 5] = tint.b * 255
    }
    const index = geometry.index
    const count = index?.count ?? position.count
    const alpha = material.transparent ? material.opacity : 1
    for (let i = 0; i < count; i += 3) {
      const a = (index ? index.getX(i) : i) * 6
      const b = (index ? index.getX(i + 1) : i + 1) * 6
      const c = (index ? index.getX(i + 2) : i + 2) * 6
      const ax = vertices[a]!,
        ay = vertices[a + 1]!
      const bx = vertices[b]!,
        by = vertices[b + 1]!
      const cx = vertices[c]!,
        cy = vertices[c + 1]!
      const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5))
      const right = Math.min(size - 1, Math.max(ax, bx, cx) - 0.5)
      const top = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5))
      const bottom = Math.min(size - 1, Math.max(ay, by, cy) - 0.5)
      if (left > right || top > bottom) continue
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax)
      if (!area) continue
      for (let y = top; y <= bottom; y++) {
        for (let x = left; x <= right; x++) {
          const dx = x + 0.5 - ax,
            dy = y + 0.5 - ay
          const v = (dx * (cy - ay) - dy * (cx - ax)) / area
          const w = (dy * (bx - ax) - dx * (by - ay)) / area
          const u = 1 - v - w
          if (u < 0 || v < 0 || w < 0) continue
          const pixel = y * size + x
          const z = u * vertices[a + 2]! + v * vertices[b + 2]! + w * vertices[c + 2]!
          if (z < -1 || z >= depth[pixel]!) continue
          if (material.depthWrite) depth[pixel] = z
          for (let k = 0; k < 3; k++) {
            const value = u * vertices[a + 3 + k]! + v * vertices[b + 3 + k]! + w * vertices[c + 3 + k]!
            const offset = pixel * 4 + k
            pixels[offset] = pixels[offset]! * (1 - alpha) + value * alpha
          }
        }
      }
    }
  }
}
