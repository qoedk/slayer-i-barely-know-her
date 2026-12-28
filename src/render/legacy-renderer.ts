import { BufferAttribute, InterleavedBuffer, Material } from 'three'
import { WebGL1Renderer } from 'three-webgl1/src/renderers/WebGL1Renderer.js'
import { graphicsMode } from '../graphics'
import { GraphicsUnavailable } from './backend'

// Check the actual colour+depth combination needed by the fog pass. Driver
// support for a depth texture alone does not guarantee renderability.
function depthTarget(gl: WebGLRenderingContext) {
  const fb = gl.createFramebuffer()
  const rgb = gl.createTexture(),
    depth = gl.createTexture()
  try {
    if (!fb || !rgb || !depth) throw new GraphicsUnavailable('framebuffer allocation')
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    for (const t of [rgb, depth]) {
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      const format = t === rgb ? gl.RGBA : gl.DEPTH_COMPONENT
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        format,
        16,
        16,
        0,
        format,
        t === rgb ? gl.UNSIGNED_BYTE : gl.UNSIGNED_SHORT,
        null,
      )
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        t === rgb ? gl.COLOR_ATTACHMENT0 : gl.DEPTH_ATTACHMENT,
        gl.TEXTURE_2D,
        t,
        0,
      )
    }
    if (
      gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE ||
      gl.getError() !== gl.NO_ERROR
    )
      throw new GraphicsUnavailable('depth target')
  } finally {
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.deleteFramebuffer(fb)
    gl.deleteTexture(rgb)
    gl.deleteTexture(depth)
  }
}

export function legacyRenderer(canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
  for (const [id, issue] of [
    ['OES_element_index_uint', 'GL1-INDEX'],
    ['ANGLE_instanced_arrays', 'GL1-INSTANCES'],
    ['OES_standard_derivatives', 'GL1-SLOPE'],
  ] as const)
    if (!gl.getExtension(id)) throw new GraphicsUnavailable(id, issue)
  if (!gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)?.precision)
    throw new GraphicsUnavailable('fragment highp', 'GL1-PRECISION')
  try {
    if (!gl.getExtension('WEBGL_depth_texture')) throw new GraphicsUnavailable('WEBGL_depth_texture')
    depthTarget(gl)
  } catch (error) {
    if (!(error instanceof GraphicsUnavailable)) throw error
    canvas.dataset.depthFallback = error.message
    if (graphicsMode.peek() !== 'xbox') graphicsMode.value = 'safe'
  }
  const base = Material.prototype as Material & { onBuild?: () => void }
  // r162 calls the former empty onBuild hook before onBeforeCompile.
  if (!base.onBuild) Object.defineProperty(base, 'onBuild', { value: () => {}, configurable: true })
  // r162 still reads a deprecated single range before it reads updateRanges.
  // Both revisions support the modern array, which is the only one we write.
  const unusedRange = Object.freeze({ offset: 0, count: -1 })
  for (const proto of [BufferAttribute.prototype, InterleavedBuffer.prototype])
    if (!('_updateRange' in proto))
      Object.defineProperty(proto, '_updateRange', { value: unusedRange, configurable: true })
  return new WebGL1Renderer({ canvas, context: gl, antialias: false })
}
