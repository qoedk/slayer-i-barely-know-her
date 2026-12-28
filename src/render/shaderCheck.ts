import type { WebGLRenderer } from 'three'
import { en } from '../i18n/en'
import { GraphicsUnavailable } from './backend'
import { passName } from './xbox'

// Some drivers return empty logs for *both* stages. Only after a failure,
// try linking a tiny independent program on that same context. No draws,
// state changes, or extra contexts on the successful startup path.
function basicLink(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  const vertex = gl.createShader(gl.VERTEX_SHADER)
  const fragment = gl.createShader(gl.FRAGMENT_SHADER)
  try {
    if (!program || !vertex || !fragment) return en.shader.basicAllocation
    gl.shaderSource(vertex, 'attribute vec4 p; void main(){gl_Position=p;}')
    gl.shaderSource(fragment, 'precision mediump float; void main(){gl_FragColor=vec4(1.0);}')
    for (const stage of [vertex, fragment]) {
      gl.compileShader(stage)
      gl.attachShader(program, stage)
    }
    gl.linkProgram(program)
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? en.shader.basicPass : en.shader.basicFail
  } finally {
    gl.deleteProgram(program)
    gl.deleteShader(vertex)
    gl.deleteShader(fragment)
  }
}

export function checkShaders(renderer: WebGLRenderer) {
  // Three normally just logs a shader link failure and continues with a
  // blank pass. Let the recovery screen preserve the last playable slot.
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    const t = en.shader
    // Capture the driver's state before any diagnostic calls can change it.
    const fault = gl.getError()
    const lost = gl.isContextLost()
    const log = [gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment), gl.getProgramInfoLog(program)]
      .filter(Boolean)
      .join(' ')
      .trim()
    const source = gl.getShaderSource(fragment) || gl.getShaderSource(vertex) || ''
    const label = (key: string) => source.match(new RegExp('#define SHADER_' + key + '[ \\t]+(\\w+)'))?.[1]
    const name = label('NAME') || label('TYPE') || t.unknown
    const status = (value: unknown) => (value === true ? t.ok : value === false ? t.failed : t.unknown)
    const detail = [
      (passName.get(renderer) ?? 'startup') + ' / ' + name,
      [
        t.vertex + ' ' + status(gl.getShaderParameter(vertex, gl.COMPILE_STATUS)),
        t.fragment + ' ' + status(gl.getShaderParameter(fragment, gl.COMPILE_STATUS)),
        t.link + ' ' + status(gl.getProgramParameter(program, gl.LINK_STATUS)),
      ].join(', '),
      (lost ? t.lost : t.active) + ', GL 0x' + fault.toString(16).toUpperCase().padStart(4, '0'),
    ]
    if (fault === gl.INVALID_VALUE) detail[2] += ' (INVALID_VALUE)'
    if (!lost && !log) {
      try {
        detail.push(basicLink(gl))
      } catch {
        // A driver refusing the check must not replace the first failure.
      }
    }
    const summary = detail.join('\n')
    throw new GraphicsUnavailable(
      [summary, log].filter(Boolean).join('\n'),
      renderer.domElement.dataset.api === 'webgl' ? 'GL1-SHADER' : 'GL2-SHADER',
      summary,
    )
  }
}
