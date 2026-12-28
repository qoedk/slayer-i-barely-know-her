// Fixed-clock page only. Time WebGL passes independently of the FPS sample.
// Chrome may withhold timer queries. In that case report CPU submission only.
export async function profilePasses() {
  const gl = document.querySelector('#harbour').getContext('webgl2')
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const calls = ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced', 'viewport']
  const pending = []
  let current,
    width = gl.drawingBufferWidth,
    height = gl.drawingBufferHeight
  const stop = () => {
    if (!current) return
    current.cpuMs = performance.now() - current.start
    if (current.query) gl.endQuery(ext.TIME_ELAPSED_EXT)
    pending.push(current)
    current = undefined
  }
  for (const name of calls) {
    const original = gl[name]
    gl[name] = function (...args) {
      if (name === 'viewport') {
        stop()
        width = args[2]
        height = args[3]
      } else {
        if (!current) {
          const query = ext && gl.createQuery()
          if (query) gl.beginQuery(ext.TIME_ELAPSED_EXT, query)
          current = { query, start: performance.now(), size: width + 'x' + height, draws: 0, triangles: 0 }
        }
        current.draws++
        if (args[0] === gl.TRIANGLES)
          current.triangles +=
            (args[name.includes('Elements') ? 1 : 2] / 3) * (name.includes('Instanced') ? args.at(-1) : 1)
      }
      return original.apply(gl, args)
    }
  }
  try {
    for (let i = 0; i < 16; i++) {
      window.__game.lens(i % 2 ? -0.1 : 0.1)
      window.advance()
      stop()
      gl.flush()
      await new Promise((resolve) => setTimeout(resolve, 10))
    }
    const last = pending.at(-1)?.query
    for (let i = 0; last && i < 200 && !gl.getQueryParameter(last, gl.QUERY_RESULT_AVAILABLE); i++)
      await new Promise((resolve) => setTimeout(resolve, 10))
    const valid = ext && !gl.getParameter(ext.GPU_DISJOINT_EXT)
    return pending.map(({ size, draws, triangles, cpuMs, query }) => ({
      size,
      draws,
      triangles,
      cpuMs,
      gpuMs:
        valid && query && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)
          ? gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
          : null,
    }))
  } finally {
    stop()
    for (const name of calls) delete gl[name]
    for (const { query } of pending) if (query) gl.deleteQuery(query)
  }
}

// Run on a new document only for paired launch trials. Report how long
// WebGL calls block JavaScript, independently of time on the GPU. Asking
// for extra shader status or explicitly flushing would change the result.
export function profileStartup() {
  const prototype = WebGL2RenderingContext.prototype
  const gl = { shaders: 0, programs: 0, calls: 0, totalMs: 0, longestMs: 0, longestCall: '' }
  const restore = []
  for (const name of [
    'compileShader',
    'linkProgram',
    'getProgramParameter',
    'getShaderParameter',
    'getProgramInfoLog',
    'getShaderInfoLog',
  ]) {
    const original = prototype[name]
    const measure = function (...args) {
      const start = performance.now()
      const result = original.apply(this, args)
      const elapsed = performance.now() - start
      if (this.canvas.id === 'harbour') {
        if (name === 'compileShader') gl.shaders++
        if (name === 'linkProgram') gl.programs++
        gl.calls++
        gl.totalMs += elapsed
        if (elapsed > gl.longestMs) {
          gl.longestMs = elapsed
          gl.longestCall = name
        }
      }
      return result
    }
    prototype[name] = measure
    restore.push(() => {
      if (prototype[name] === measure) prototype[name] = original
    })
  }
  window.startupSample = new Promise((resolve) => {
    const observer = new MutationObserver(() => {
      if (!document.body?.dataset.ready) return
      observer.disconnect()
      const readyMs = performance.now()
      const frames = []
      const record = () => {
        const now = performance.now()
        frames.push(now)
        if (now - readyMs < 1000) requestAnimationFrame(record)
        else {
          for (const reset of restore) reset()
          const gaps = frames.map((t, i) => t - (i ? frames[i - 1] : readyMs))
          resolve({
            readyMs,
            afterReadyMs: gaps[0],
            maxGapMs: Math.max(...gaps),
            over50: gaps.filter((t) => t > 50).length,
            frames: frames.length,
            ...gl,
          })
        }
      }
      requestAnimationFrame(record)
    })
    observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ready'] })
  })
}
