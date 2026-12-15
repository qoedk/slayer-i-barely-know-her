import { historyLimits, limits as l } from './data/diagnostics'
import type { GraphicsMode } from './data/graphics'

export type Scene = {
  tick: number
  soldiers: number
  guards: number
  otherTroops: number
  moving: number
  workers: number
  buildings: number
  shots: number
  losses: number
  defeated: number
  zoom: number
  cameraX: number
  cameraZ: number
  portrait: boolean
  graphics: GraphicsMode
  calls: number
  triangles: number
  textures: number
  geometries: number
  width: number
  height: number
  heapBytes: number | null
}
export type Row = Scene & {
  endMs: number
  durationMs: number
  frames: number
  fps: number
  worstMs: number
  simulationMs: number
  ticks: number
  drawMs: number
  cpuMs: number
  clampedMs: number
}
type Incident = { atMs: number; kind: string; value: number; tick: number }
function append<T>(list: T[], item: T, max: number) {
  if (list.length === max) list.shift()
  list.push(item)
}
// Fixed-size storage. No scene walks, allocations or UI updates on ordinary frames.
export class Recording {
  rows: Row[] = []
  events: Incident[] = []
  errors: { atMs: number; kind: string }[] = []
  private times = new Float64Array(l.frames)
  private durations = new Float64Array(l.frames)
  private histogram = new Uint32Array(l.histogramMs + 1)
  private worst = 0
  private best = Infinity
  private slow = l.slow.map(() => 0)
  private elapsed = 0
  private count = 0
  private previous = -1
  private period = 0
  private frames = 0
  private ticks = 0
  private sim = 0
  private cpu = 0
  private draw = 0
  private lost = 0
  private peak = 0
  private streak = 0
  private level = 0
  private reference = 0
  private freeze = -Infinity
  private drop = -Infinity
  private totalEvents = 0
  private tick = 0
  get last() {
    return this.rows.at(-1)
  }
  get average() {
    return this.elapsed ? (this.count * 1000) / this.elapsed : 0
  }
  get duration() {
    return this.elapsed
  }
  get incidentCount() {
    return this.totalEvents
  }
  gap() {
    this.previous = -1
    this.streak = this.level = this.reference = 0
  }
  mark(kind = 'manual', value = 0) {
    this.totalEvents++
    append(this.events, { atMs: this.elapsed, kind, value, tick: this.tick }, l.events)
  }
  error(kind: 'error' | 'unhandledrejection' | 'webglcontextlost') {
    append(this.errors, { atMs: this.elapsed, kind }, l.errors)
  }
  frame(
    now: number,
    tick: number,
    ticks: number,
    simulation: number,
    draw: number,
    cpu: number,
    clampMs: number,
    scene: () => Scene,
  ) {
    this.tick = tick
    const previous = this.previous
    this.previous = now
    if (previous < 0 || now <= previous) return
    const ms = now - previous
    this.elapsed += ms
    const index = this.count++ % l.frames
    this.times[index] = this.elapsed
    this.durations[index] = ms
    this.histogram[Math.min(l.histogramMs, Math.round(ms))]!++
    this.best = Math.min(this.best, ms)
    this.worst = Math.max(this.worst, ms)
    for (let i = 0; i < l.slow.length; i++) if (ms > l.slow[i]!) this.slow[i]!++
    this.period += ms
    this.frames++
    this.sim += simulation
    this.ticks += ticks
    this.draw += draw
    this.cpu += cpu
    this.lost += Math.max(0, ms - clampMs)
    this.peak = Math.max(this.peak, ms)
    if (ms >= l.freezeMs && this.elapsed - this.freeze >= l.cooldownMs) {
      this.mark('freezeMs', ms)
      this.freeze = this.elapsed
    }
    if (this.period >= l.bucketMs) return this.flush(scene)
  }
  private row(scene: () => Scene) {
    const fps = (this.frames * 1000) / this.period
    const row = {
      ...scene(),
      endMs: this.elapsed,
      durationMs: this.period,
      frames: this.frames,
      fps,
      worstMs: this.peak,
      simulationMs: this.sim,
      ticks: this.ticks,
      drawMs: this.draw,
      cpuMs: this.cpu,
      clampedMs: this.lost,
    }
    return row
  }
  flush(scene: () => Scene) {
    if (!this.frames) return
    const row = this.row(scene)
    const fps = row.fps
    this.accumulate(row)
    append(this.rows, row, l.rows)
    if (this.period >= l.bucketMs) {
      let severity = 0
      for (const limit of l.thresholds) if (fps < limit) severity++
      if (severity) this.streak++
      else this.streak = this.level = 0
      if (this.streak >= l.sustain && severity > this.level) {
        this.mark(['', 'warning', 'poor', 'critical'][severity], fps)
        this.level = severity
      }
      if (this.reference && fps < this.reference * l.dropRatio && this.elapsed - this.drop >= l.cooldownMs) {
        this.mark('dropFps', fps)
        this.drop = this.elapsed
      }
      this.reference = fps
    }
    this.period = this.frames = this.peak = this.sim = this.draw = this.ticks = this.cpu = this.lost = 0
    return row
  }
  private summary() {
    const percentile = (q: number) => {
      let rank = Math.ceil(this.count * q)
      for (let i = 0; i < this.histogram.length; i++) if ((rank -= this.histogram[i]!) <= 0) return i
      return 0
    }
    // Estimate the mean rate of the slowest fraction only when exporting.
    const low = (fraction: number) => {
      const n = Math.ceil(this.count * fraction)
      let remaining = n,
        total = 0
      for (let ms = l.histogramMs; ms >= 0 && remaining; ms--) {
        const take = Math.min(remaining, this.histogram[ms]!)
        total += take * ms
        remaining -= take
      }
      return total ? (1000 * n) / total : 0
    }
    return {
      activeMs: this.elapsed,
      frames: this.count,
      averageFps: this.average,
      low1Fps: low(0.01),
      low01Fps: low(0.001),
      minFps: this.worst ? 1000 / this.worst : 0,
      maxFps: 1000 / this.best,
      p50Ms: percentile(0.5),
      p95Ms: percentile(0.95),
      p99Ms: percentile(0.99),
      p999Ms: percentile(0.999),
      worstMs: this.worst,
      over33ms: this.slow[0],
      over50ms: this.slow[1],
      over100ms: this.slow[2],
      incidentCount: this.totalEvents,
    }
  }
  // Keep the whole match even after the one-second detail buffer wraps.
  private history: Row[] = []
  private interval: number = historyLimits.intervalMs
  private accumulate(row: Row) {
    const last = this.history.at(-1)
    if (last && last.durationMs < this.interval) this.history[this.history.length - 1] = combine(last, row)
    else {
      if (this.history.length >= historyLimits.intervals) {
        this.history = this.history
          .filter((_, i) => i % 2 === 0)
          .map((a, i) => combine(a, this.history[2 * i + 1]!))
        this.interval *= 2
      }
      this.history.push(row)
    }
  }
  historySnapshot(scene?: () => Scene) {
    const timeline = this.history.slice()
    if (scene && this.frames) timeline.push(this.row(scene))
    return {
      summary: this.summary(),
      timeline: timeline.map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 100) / 100 : v]),
        ),
      ),
      incidents: this.events.slice(),
      errors: this.errors.slice(),
    }
  }
  snapshot() {
    const detail = []
    for (let i = Math.max(0, this.count - l.frames); i < this.count; i++) {
      const index = i % l.frames
      if (this.elapsed - this.times[index]! <= l.detailMs)
        detail.push({ endMs: this.times[index]!, frameMs: this.durations[index]! })
    }
    return {
      summary: this.summary(),
      history: this.historySnapshot(),
      rows: this.rows.slice(),
      detail,
      errors: this.errors.slice(),
      events: this.events.map((event) => ({
        ...event,
        context: this.rows.filter(
          (r) => r.endMs >= event.atMs - l.contextMs && r.endMs - r.durationMs <= event.atMs + l.contextMs,
        ),
      })),
    }
  }
}

// Work and frame counts are totals. The scene describes the end of the interval.
function combine(a: Row, b: Row): Row {
  const durationMs = a.durationMs + b.durationMs
  const frames = a.frames + b.frames
  return {
    ...b,
    frames,
    durationMs,
    fps: (frames * 1000) / durationMs,
    worstMs: Math.max(a.worstMs, b.worstMs),
    ticks: a.ticks + b.ticks,
    simulationMs: a.simulationMs + b.simulationMs,
    cpuMs: a.cpuMs + b.cpuMs,
    drawMs: a.drawMs + b.drawMs,
    clampedMs: a.clampedMs + b.clampedMs,
  }
}
