// The fallback is confined to the subset of renderer operations used by
// engine, lens and medal. Scene ownership stays with the current Three build.
declare module 'three-webgl1/src/renderers/WebGL1Renderer.js' {
  import type { WebGLRenderer } from 'three'
  export const WebGL1Renderer: new (options: {
    context: WebGLRenderingContext
    canvas: HTMLCanvasElement
    antialias: boolean
  }) => WebGLRenderer
}
