import { WebGLRenderer } from 'three'

import { previousGraphicsError, retryLegacy } from '../match'
import { graphicsDetails } from '../recovery'
import { graphicsMode } from '../graphics'

export function graphicsFailure(canvas: HTMLCanvasElement, error: unknown, startup: boolean) {
  const api = canvas.dataset.api
  const reason = error instanceof Error ? error.message : String(error)
  const detail = (api === 'webgl2' ? 'WebGL 2: ' : api === 'webgl' ? 'WebGL 1: ' : '') + reason.slice(0, 500)
  graphicsDetails.value = [previousGraphicsError, detail].filter(Boolean).join('\n')
  return startup && api === 'webgl2' && retryLegacy(detail)
}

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
  const legacyOnly = !!previousGraphicsError || new URLSearchParams(location.search).has('webgl1')
  if (legacyOnly && graphicsMode.peek() !== 'xbox') graphicsMode.value = 'safe'
  const failures: string[] = []
  canvas.addEventListener('webglcontextcreationerror', event => failures.push((event as WebGLContextEvent).statusMessage))
  function context(api: 'webgl2'): WebGL2RenderingContext | null
  function context(api: 'webgl'): WebGLRenderingContext | null
  function context(api: 'webgl' | 'webgl2') {
    try {
      return canvas.getContext(api, options)
    } catch (error) {
      failures.push(String(error))
      return null
    }
  }
  const gl = legacyOnly ? null : context('webgl2')
  if (gl) {
    canvas.dataset.api = 'webgl2'
    return new WebGLRenderer({
      canvas,
      context: gl,
      antialias: false,
      powerPreference: options.powerPreference,
    })
  }
  const fallback = context('webgl')
  if (!fallback) throw new GraphicsUnavailable(
    [legacyOnly ? 'WebGL 1: getContext returned null' : 'WebGL 2 + WebGL 1: getContext returned null', ...failures].filter(Boolean).join(' / ')
  )
  canvas.dataset.api = 'webgl'
  const { legacyRenderer } = await import('./legacy-renderer')
  const renderer = legacyRenderer(canvas, fallback)
  compatibility = true
  return renderer
}
