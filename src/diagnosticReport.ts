import { filePrefix } from './i18n/title'
import { activeLog } from './telemetry'
import { zipSync, strToU8 } from 'three/addons/libs/fflate.module.js'
import type { WebGLRenderer } from 'three'
import type { Recording, Row } from './diagnostics'
import { graphicsProfiles, type GraphicsMode } from './data/graphics'
import { limits } from './data/diagnostics'
import { diagnosticsText as t } from './i18n/diagnostics'
type Snapshot = ReturnType<Recording['snapshot']>
type Settings = {
  seed: number
  battle?:string
  battleName?:string
  mode?:number
  terrain: number
  faction: number
  rival: number | null
  difficulty: number
  speed: number
  graphics: GraphicsMode
}
function hardware(renderer: WebGLRenderer) {
  const gl = renderer.getContext()
  let gpu: string | null = null
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    if (ext) gpu = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
  } catch {
    /* Hardware details may be restricted. */
  }
  const ua = navigator.userAgent
  return {
    browser: ua.match(/(?:Edg|Firefox|Chrome|Version)\/[\d.]+/g),
    platform: navigator.platform,
    cores: navigator.hardwareConcurrency || null,
    memoryGiB: (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? null,
    gpu,
    webgl: gl.getParameter(gl.VERSION),
    screen: [screen.width, screen.height],
    viewport: [innerWidth, innerHeight],
    pixelRatio: devicePixelRatio,
    rendererRatio: renderer.getPixelRatio(),
    fullscreen: !!document.fullscreenElement,
    gpuTimeMs: null,
  }
}
function csv<T>(rows: T[], keys: (keyof T)[]) {
  return [keys.join(','), ...rows.map((r) => keys.map((k) => r[k]).join(','))].join('\n')
}
function chart(rows: Row[], label: string, get: (row: Row) => number) {
  if (!rows.length) return ''
  const start = rows[0]!.endMs - rows[0]!.durationMs,
    end = rows.at(-1)!.endMs
  const peak = Math.max(1, ...rows.map(get))
  const stride = Math.ceil(rows.length / limits.chartPoints)
  const points = []
  for (let i = 0; i < rows.length; i += stride) {
    const group = rows.slice(i, i + stride)
    const x = (800 * (group.at(-1)!.endMs - start)) / (end - start)
    for (const y of [Math.min(...group.map(get)), Math.max(...group.map(get))])
      points.push(x + ',' + (110 - (100 * y) / peak))
  }
  return (
    '<h3>' +
    label +
    ' · 0 – ' +
    peak.toFixed(1) +
    '</h3><svg viewBox="0 0 800 115"><polyline fill="none" stroke="#77ddc5" stroke-width="2" points="' +
    points.join(' ') +
    '"/></svg><footer>' +
    Math.floor(start / 1000) +
    ' s <span>' +
    Math.ceil(end / 1000) +
    ' s</span></footer>'
  )
}
function dashboard({ summary: s, rows, events }: Snapshot) {
  const plots =
    chart(rows, t.fps, (r) => r.fps) +
    (rows.some((r) => r.heapBytes !== null) ? chart(rows, t.heap, (r) => (r.heapBytes ?? 0) / 1048576) : '') +
    chart(rows, t.soldiers, (r) => r.soldiers) +
    chart(rows, t.triangles, (r) => r.triangles) +
    chart(rows, t.calls, (r) => r.calls) +
    chart(rows, t.simulation + ' (' + t.ms + ')', (r) => r.simulationMs / Math.max(1, r.ticks))
  return (
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><title>' +
    t.report +
    '</title><style>body{margin:auto;padding:4%;max-width:850px;background:#102532;color:#fceacc;font:16px/1.5 system-ui}svg{width:100%;background:#183645}footer{display:flex;justify-content:space-between}h3{margin-bottom:4px}p{color:#c6ddd9}</style><h1>' +
    t.report +
    '</h1><h2>' +
    s.averageFps.toFixed(1) +
    ' ' +
    t.average +
    ' · P95 ' +
    s.p95Ms +
    ' ms · ' +
    s.incidentCount +
    ' ' +
    t.incidents +
    '</h2><p>' +
    t.chart +
    '</p>' +
    plots +
    '<h2>' +
    t.incidents +
    '</h2>' +
    events
      .map(
        (e) =>
          '<div>' + (e.atMs / 1000).toFixed(1) + ' s · ' + e.kind + ' · ' + t.ticks + ' ' + e.tick + '</div>',
      )
      .join('') +
    '<p>' +
    t.fields +
    '</p><p>' +
    t.timing +
    '</p><p>' +
    t.retention +
    '</p>'
  )
}
export function saveReport(data: Snapshot, renderer: WebGLRenderer, settings: Settings, includeHardware = false) {
  const { summary, events, errors, rows, detail } = data
  const json = (value: unknown) => strToU8(JSON.stringify(value, null, 2))
  const files = {
    'summary.html': strToU8(dashboard(data)),
    'session.json': json({
      schema: 2,
      matchId: activeLog()?.id,
      version: document.querySelector('#revision')?.textContent,
      summary,
      limits,
    }),
    'match-performance.json': json(data.history),
    'settings.json': json({ ...settings, profile: graphicsProfiles[settings.graphics] }),
    'hardware.json': json(includeHardware ? hardware(renderer) : { included: false }),
    'incidents.json': json(events),
    'errors.json': json(errors),
    'timeline.csv': strToU8(
      csv(rows, ['endMs', 'durationMs', 'frames', 'fps', 'worstMs', 'cpuMs', 'clampedMs']),
    ),
    'rendering.csv': strToU8(
      csv(rows, [
        'endMs',
        'graphics',
        'width',
        'height',
        'drawMs',
        'calls',
        'triangles',
        'portrait',
        'cameraX',
        'cameraZ',
        'zoom',
      ]),
    ),
    'simulation.csv': strToU8(
      csv(rows, [
        'endMs',
        'tick',
        'ticks',
        'simulationMs',
        'soldiers',
        'moving',
        'guards',
        'otherTroops',
        'workers',
        'buildings',
        'shots',
        'losses',
        'defeated',
      ]),
    ),
    'memory.csv': strToU8(csv(rows, ['endMs', 'heapBytes', 'textures', 'geometries'])),
    'frames.csv': strToU8(csv(detail, ['endMs', 'frameMs'])),
  }
  const a = document.createElement('a')
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(zipSync(files, { level: 1 }))], { type: 'application/zip' }),
  )
  a.href = url
  a.download = filePrefix + '-Performance-' + new Date().toISOString().slice(0, 10) + '.zip'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), limits.detailMs)
}
