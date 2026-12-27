import { cameraSpeed } from './data/keys'
import { signal } from '@preact/signals'
import { settings } from './data/harbour'

type Mode = 'pan' | 'zoom'
type Pixel = { x: number; y: number }
const preference = 'ravenfjord.scroll'
const input = settings.camera.input
const speedKey = 'ravenfjord.speeds.1'
const initialSpeeds = { wheel: 1, pinch: 1, pan: 1, drag: 1 }
type Speed = keyof typeof initialSpeeds
export const speedControls = Object.keys(initialSpeeds) as Speed[]
export const speeds = signal({ ...initialSpeeds })
export function setSpeed(mode: Speed, value: number) {
  if (!Number.isFinite(value) || value < cameraSpeed.min || value > cameraSpeed.max) return
  speeds.value = { ...speeds.value, [mode]: value }
  try {
    localStorage.setItem(speedKey, JSON.stringify(speeds.value))
  } catch {
    /* session only */
  }
}
try {
  const values = JSON.parse(localStorage.getItem(speedKey) ?? '{}')
  for (const key of speedControls)
    if (Number.isFinite(values[key]) && values[key] >= cameraSpeed.min && values[key] <= cameraSpeed.max)
      speeds.value[key] = values[key]
} catch {
  /* use defaults */
}
function initialMode(): Mode {
  try {
    const saved = localStorage.getItem(preference)
    if (saved === 'pan' || saved === 'zoom') return saved
  } catch {
    /* Storage can be disabled in an embedded browser. */
  }
  return 'pan'
}
const edgeKey = 'ravenfjord.edgeScroll'
export const edgeScroll = signal(true)
try {
  edgeScroll.value = localStorage.getItem(edgeKey) !== 'off'
} catch {
  /* Use the default when storage is disabled. */
}
export function toggleEdgeScroll() {
  edgeScroll.value = !edgeScroll.value
  try {
    localStorage.setItem(edgeKey, edgeScroll.value ? 'on' : 'off')
  } catch {
    /* Keep the choice for this session. */
  }
}
export const scrollMode = signal<Mode>(initialMode())
export function setScrollMode(mode: Mode) {
  scrollMode.value = mode
  try {
    localStorage.setItem(preference, mode)
  } catch {
    /* Keep the choice for this session. */
  }
}

type Controls = {
  placing: () => boolean
  blocked: () => boolean
  pan: (dx: number, dy: number) => void
  scale: (multiplier: number, anchor: Pixel) => void
  rotate: (delta: number) => void
  inspecting: () => boolean
}
export function cameraInput(canvas: HTMLCanvasElement, control: Controls) {
  let lastWheel = -Infinity,
    mode: 'pan' | 'wheel' | 'pinch' = 'pan',
    modifiers = ''
  let pinch: { scale: number; anchor: Pixel } | undefined
  // Keep the entire scroll, including momentum, in the same mode. Accelerated
  // trackpad deltas can be as large as a wheel notch midway through a swipe.
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      if (control.blocked() || pinch) return
      const unit =
        e.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? input.linePixels
          : e.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? canvas.clientHeight
            : 1
      const dx = e.deltaX * unit,
        dy = e.deltaY * unit
      if (control.inspecting()) {
        if (!e.ctrlKey) control.rotate((Math.abs(dx) > Math.abs(dy) ? dx : dy) * input.turn)
        return
      }
      // Chromium exposes a trackpad pinch as a Ctrl-wheel stream.
      const nextModifiers = [e.ctrlKey, e.altKey, e.shiftKey].join('/')
      if (nextModifiers !== modifiers || e.timeStamp - lastWheel > input.gestureGapMs) {
        mode = e.ctrlKey
          ? 'pinch'
          : !e.altKey && scrollMode.value === 'pan' && !(control.placing() && dy && !dx && !e.shiftKey)
            ? 'pan'
            : 'wheel'
      }
      modifiers = nextModifiers
      lastWheel = e.timeStamp
      if (mode === 'pan') {
        // A physical wheel normally reports lines rather than pixels. Shift
        // turns its single axis sideways, while trackpads keep both axes.
        control.pan((e.shiftKey ? dx || dy : dx) * speeds.value.pan, (e.shiftKey ? 0 : dy) * speeds.value.pan)
      } else if (dy) {
        const amount = dy * input[mode] * speeds.value[mode]
        control.scale(Math.exp(Math.max(-input.maxStep, Math.min(input.maxStep, amount))), {
          x: e.clientX,
          y: e.clientY,
        })
      }
    },
    { passive: false },
  )

  // WebKit reports cumulative scale from the start of a gesture.
  function gesture(e: Event) {
    e.preventDefault()
    if (e.type === 'gestureend' || control.blocked() || control.inspecting()) {
      pinch = undefined
      return
    }
    const { scale, clientX, clientY } = e as Event & { scale: number; clientX: number; clientY: number }
    if (!Number.isFinite(scale) || scale <= 0) return
    if (e.type === 'gesturestart') {
      const point = Number.isFinite(clientX) && Number.isFinite(clientY)
      pinch = {
        scale,
        anchor: point
          ? { x: clientX, y: clientY }
          : { x: canvas.clientWidth / 2, y: canvas.clientHeight / 2 },
      }
    } else if (pinch) {
      control.scale((pinch.scale / scale) ** speeds.value.pinch, pinch.anchor)
      pinch.scale = scale
    }
  }
  for (const name of ['gesturestart', 'gesturechange', 'gestureend'])
    canvas.addEventListener(name, gesture, { passive: false })
  window.addEventListener('blur', () => {
    pinch = undefined
    lastWheel = -Infinity
  })
}
