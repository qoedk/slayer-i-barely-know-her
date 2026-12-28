import { WebGLRenderer } from 'three'

import { launchQuery } from '../launchQuery'
import { previousGraphicsError, retryLegacy } from '../match'
import { graphicsDetails, graphicsIssue, type GraphicsIssue } from '../recovery'
import { graphicsMode } from '../graphics'

export function graphicsFailure(canvas: HTMLCanvasElement, error: unknown, startup: boolean) {
  const api = canvas.dataset.api
  const reason = error instanceof Error ? error.message : String(error)
  const detail = (api === 'webgl2' ? 'WebGL 2: ' : api === 'webgl' ? 'WebGL 1: ' : '') + reason.slice(0, 500)
  const failure = error instanceof GraphicsUnavailable ? error : undefined
  const code = failure?.issue ?? (api === 'webgl2' ? 'GL2-RENDER' : 'GL1-RENDER')
  graphicsIssue.value = {
    code,
    summary: failure?.summary,
    disabled: (code === 'GL-CONTEXT' || code === 'GL1-CONTEXT') && /GL_RENDERER\s*=\s*Disabled/i.test(reason),
  }
  graphicsDetails.value = [previousGraphicsError, detail].filter(Boolean).join('\n')
  return startup && api === 'webgl2' && retryLegacy(detail)
}

export let compatibility = false
export class GraphicsUnavailable extends Error {
  constructor(message: string, readonly issue?: GraphicsIssue, readonly summary = '') {
    super(message)
  }
}

export async function createRenderer(canvas: HTMLCanvasElement) {
  // Match Three's standard framebuffer request. Keep the two implementations
  // separate so a WebGL 2 player never downloads the older shader library.
  const xbox = graphicsMode.peek() === 'xbox'
  const defaults: WebGLContextAttributes = {
    alpha: true,
    antialias: false,
    depth: true,
    stencil: false,
  }
  const options: WebGLContextAttributes = {
    ...defaults,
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
    // On desktop, retry without a GPU preference. In Xbox mode that
    // preference is already neutral, so retry without any attributes.
    for (const attrs of [options, xbox ? undefined : defaults]) {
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
    })
  }
  if (!fallback) {
    const versions = legacyOnly ? 'WebGL 1' : 'WebGL 2 + WebGL 1'
    const report = [...failures].filter(Boolean).join('\n')
    throw new GraphicsUnavailable(
      [versions + ': getContext returned null', report].filter(Boolean).join('\n'),
      legacyOnly ? 'GL1-CONTEXT' : 'GL-CONTEXT',
    )
  }
  // A failed download needs a file retry. Associate the canvas with
  // the legacy renderer once its code has arrived.
  const { legacyRenderer } = await import('./legacy-renderer')
  canvas.dataset.api = 'webgl'
  const renderer = legacyRenderer(canvas, fallback)
  compatibility = true
  return renderer
}
