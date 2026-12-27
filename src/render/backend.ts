import { WebGLRenderer } from 'three'

export let compatibility = false
export class GraphicsUnavailable extends Error {}

export async function createRenderer(canvas: HTMLCanvasElement) {
  // Match Three's standard framebuffer request. Keep the two implementations
  // separate so a WebGL 2 player never downloads the older shader library.
  const options: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    depth: true,
    stencil: false,
    powerPreference: 'high-performance',
  }
  const gl = canvas.getContext('webgl2', options)
  if (gl) {
    canvas.dataset.api = 'webgl2'
    return new WebGLRenderer({
      canvas,
      context: gl,
      antialias: false,
      powerPreference: options.powerPreference,
    })
  }
  const fallback = canvas.getContext('webgl', options)
  if (!fallback) throw new GraphicsUnavailable('WebGL')
  const { legacyRenderer } = await import('./legacy-renderer')
  const renderer = legacyRenderer(canvas, fallback)
  compatibility = true
  canvas.dataset.api = 'webgl'
  return renderer
}
