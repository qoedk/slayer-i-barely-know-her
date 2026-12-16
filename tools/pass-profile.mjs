// Fixed-clock page only. Time WebGL passes independently of the FPS sample.
// Chrome may withhold timer queries. In that case report CPU submission only.
export async function profilePasses() {
  const gl = document.querySelector('canvas[data-engine]').getContext('webgl2')
  const ext = gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const calls = ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced', 'viewport']
  const pending = []
  let current,
    width = gl.drawingBufferWidth,
    height = gl.drawingBufferHeight
  const stop = () => {
    if (!current) return
    current.cpuMs = performance.now() - current.start
    if (ext) gl.endQuery(ext.TIME_ELAPSED_EXT)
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
        valid && gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)
          ? gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6
          : null,
    }))
  } finally {
    stop()
    for (const name of calls) delete gl[name]
    for (const { query } of pending) if (query) gl.deleteQuery(query)
  }
}
