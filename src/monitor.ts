import {battleType} from './data/modes'
import {format} from './i18n/modes'
import { signal } from '@preact/signals'
import type { WebGLRenderer } from 'three'
import { Recording, type Scene } from './diagnostics'
// Keep export available if a deployment replaces this build's assets during play.
import { saveReport } from './diagnosticReport'
import type { State } from './sim/harbour'
import { graphicsMode } from './graphics'
import { diagnosticsText as t } from './i18n/diagnostics'
function heapBytes() {
  try {
    return (
      (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? null
    )
  } catch {
    return null
  }
}
const preference = 'ravenfjord.diagnostics'
function enabled() {
  try {
    return localStorage.getItem(preference) !== 'off'
  } catch {
    return true
  }
}
export const monitoring = signal(enabled()),
  overlay = signal(0),
  revision = signal(0)
let log = new Recording()
let sample: (() => Scene) | undefined
let renderer: WebGLRenderer
let paused = false
let notice = false
export function history() {
  return { enabled: monitoring.peek(), ...log.historySnapshot(sample) }
}
export function current() {
  return log
}
export function attach(
  view: WebGLRenderer,
  state: State,
  camera: () => { cameraX: number; cameraZ: number; zoom: number; portrait: boolean },
) {
  renderer = view
  sample = () => {
    const { war, realm } = state
    const { render, memory } = view.info
    let moving = 0,
      otherTroops = 0
    for (const u of war.army) if (u.moving) moving++
    for (const town of realm.towns) if (town.hp) otherTroops += town.army.length
    return {
      tick: state.tick,
      soldiers: war.army.length,
      guards: war.guards.length,
      otherTroops,
      moving,
      workers: state.workers.length,
      buildings: state.sites.length,
      shots: war.shots.length,
      losses: war.losses,
      defeated: war.defeated,
      ...camera(),
      graphics: graphicsMode.peek(),
      calls: render.calls,
      triangles: render.triangles,
      textures: memory.textures,
      geometries: memory.geometries,
      width: view.domElement.width,
      height: view.domElement.height,
      heapBytes: heapBytes(),
    }
  }
  document.addEventListener('visibilitychange', gap)
  window.addEventListener('error', () => {
    if (monitoring.peek()) log.error('error')
  })
  window.addEventListener('unhandledrejection', () => {
    if (monitoring.peek()) log.error('unhandledrejection')
  })
  view.domElement.addEventListener('webglcontextlost', () => {
    if (monitoring.peek()) log.error('webglcontextlost')
  })
}
function gap() {
  if (sample && log.flush(sample)) revision.value++
  log.gap()
}
export function suspend() {
  if (!paused) {
    paused = true
    gap()
  }
}
export function active() {
  paused = false
  return monitoring.peek() && !document.hidden
}
export function record(
  now: number,
  tick: number,
  ticks: number,
  simulation: number,
  draw: number,
  cpu: number,
  clampMs: number,
) {
  if (sample && log.frame(now, tick, ticks, simulation, draw, cpu, clampMs, sample)) {
    if (overlay.peek() || notice) {
      notice = false
      revision.value++
    }
  }
}
export function reset() {
  log = new Recording()
  notice = false
  revision.value++
}
export function toggle() {
  gap()
  monitoring.value = !monitoring.peek()
  overlay.value = 0
  notice = false
  revision.value++
  try {
    localStorage.setItem(preference, monitoring.peek() ? 'on' : 'off')
  } catch {
    /* In-memory choice remains active. */
  }
}
export function mark() {
  if (!monitoring.peek()) return
  log.mark()
  notice = true
  revision.value++
}
export function shortcut(e: KeyboardEvent) {
  if (e.key !== 'F3' || e.ctrlKey || e.altKey || e.metaKey || !monitoring.peek()) return false
  e.preventDefault()
  if (!e.repeat) {
    if (e.shiftKey) mark()
    else overlay.value = overlay.peek() ? 0 : 1
  }
  return true
}
export function message() {
  return notice ? t.marked : ''
}
export async function download(s: State, includeHardware = false) {
  const setup = s.realm.setup
  if (sample) log.flush(sample)
  saveReport(log.snapshot(), renderer, {
    seed: setup.seed,
    battle:battleType(setup),battleName:format.title[battleType(setup)],mode:setup.mode,
    terrain: setup.terrain ?? 0,
    faction: setup.faction ?? 0,
    rival: setup.rival ?? null,
    difficulty: s.war.difficulty,
    speed: setup.speed,
    graphics: graphicsMode.peek(),
  }, includeHardware)
}
