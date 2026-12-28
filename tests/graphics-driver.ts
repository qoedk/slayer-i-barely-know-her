import type { Page } from '@playwright/test'

type Driver = 'webgl2' | 'webgl' | 'no-depth' | 'unavailable' | 'default-2' | 'default-1' | 'denied'

export async function driver(page: Page, api: Driver) {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (m) => {
    if (
      m.type() === 'error' ||
      /INVALID_OPERATION|INVALID_ENUM|incomplete framebuffer|GL_INVALID|shader error/i.test(m.text())
    )
      errors.push(m.text().slice(0, 1700))
  })
  await page.addInitScript((target) => {
    localStorage.setItem('ravenfjord.graphics', 'low')
    // Withhold features from a real driver. Do not stub draw calls or identify
    // a WebGL 2 context as WebGL 1.
    const native = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      id: string,
      ...args: unknown[]
    ) {
      if (this.id === 'harbour') {
        const high = (args[0] as WebGLContextAttributes | undefined)?.powerPreference === 'high-performance'
        if (target === 'denied') throw new DOMException('Private driver message', 'SecurityError')
        if (target === 'unavailable') return null
        if (id === 'webgl2' && target !== 'webgl2' && target !== 'default-2') return null
        if (high && target === 'default-2') return null
        if (high && target === 'default-1') throw new TypeError('Unsupported preference')
      }
      return Reflect.apply(native, this, [id, ...args])
    } as typeof native
    if (target === 'no-depth') {
      const ext = WebGLRenderingContext.prototype.getExtension
      WebGLRenderingContext.prototype.getExtension = function (this: WebGLRenderingContext, id: string) {
        return id === 'WEBGL_depth_texture' ? null : Reflect.apply(ext, this, [id])
      } as typeof ext
    }
  }, api)
  return errors
}
