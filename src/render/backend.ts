import { WebGLRenderer } from 'three'

import { en } from '../i18n/en'
import { launchQuery } from '../launchQuery'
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
  const xbox = graphicsMode.peek() === 'xbox'
  const options: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    depth: true,
    stencil: false,
    powerPreference: xbox ? 'default' : 'high-performance',
  }
  const legacyOnly = !!previousGraphicsError || launchQuery(location.search).params.has('webgl1')
  if (legacyOnly && !xbox) graphicsMode.value = 'safe'
  const failures = new Set<string>()
  const collect = (event: Event) => failures.add((event as WebGLContextEvent).statusMessage)
  canvas.addEventListener('webglcontextcreationerror', collect)
  function context(api: 'webgl2'): WebGL2RenderingContext | null
  function context(api: 'webgl'): WebGLRenderingContext | null
  function context(api: 'webgl' | 'webgl2') {
    // Some browsers can create a default context even when explicit
    // framebuffer attributes are rejected. Only retry once per API.
    for (const attrs of xbox ? [options, undefined] : [options]) {
      try {
        const gl = attrs ? canvas.getContext(api, attrs) : canvas.getContext(api)
        if (gl) return gl
      } catch (error) {
        failures.add(String(error))
      }
    }
    return null
  }
  const gl = legacyOnly ? null : context('webgl2')
  const fallback = gl ? null : context('webgl')
  canvas.removeEventListener('webglcontextcreationerror', collect)
  if (gl) {
    canvas.dataset.api = 'webgl2'
    return new WebGLRenderer({
      canvas,
      context: gl,
      antialias: false,
      powerPreference: options.powerPreference,
    })
  }
  if (!fallback) {
    const versions = legacyOnly ? 'WebGL 1' : 'WebGL 2 + WebGL 1'
    const report = [...failures].filter(Boolean).join('\n')
    const hint = /GL_RENDERER\s*=\s*Disabled/i.test(report) ? en.graphicsDisabled : ''
    throw new GraphicsUnavailable([hint, versions + ': getContext returned null', report].filter(Boolean).join('\n'))
  }
  canvas.dataset.api = 'webgl'
  const { legacyRenderer } = await import('./legacy-renderer')
  const renderer = legacyRenderer(canvas, fallback)
  compatibility = true
  return renderer
}
