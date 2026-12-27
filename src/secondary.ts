import { settings } from './data/harbour'

const { secondaryDrag, secondaryEchoMs } = settings.camera.input
export type ClickPoint = Pick<MouseEvent, 'clientX' | 'clientY' | 'shiftKey'>
export const secondary = (e: MouseEvent) => e.button === 2 || (e.button === 0 && e.ctrlKey)

// Browsers disagree about whether contextmenu comes before or after release.
// Pair a menu and an auxiliary click with their press, never with the next press.
export function secondaryInput() {
  let last: { start: ClickPoint; end: ClickPoint; time: number; source: string } | undefined
  let held: PointerEvent | undefined
  function start() {
    held = last = undefined
  }
  function finish(start: ClickPoint, end: ClickPoint, source = 'pointer') {
    last = { start, end, time: performance.now(), source }
  }
  // The atlas sends its order on press and can disappear before release.
  // Time the short echo window from release, even on a very long hold.
  function hold(e: PointerEvent) {
    held = e
  }
  function release(e: PointerEvent) {
    if (!held || held.pointerId !== e.pointerId) return
    finish(held, e)
    held = undefined
  }
  function fallback(e: MouseEvent) {
    e.preventDefault()
    if (held || !secondary(e)) return false
    const near = (p: ClickPoint) => Math.hypot(p.clientX - e.clientX, p.clientY - e.clientY) <= secondaryDrag
    if (
      last &&
      last.source !== e.type &&
      performance.now() - last.time <= secondaryEchoMs &&
      (near(last.start) || near(last.end))
    )
      return false
    finish(e, e, e.type)
    return true
  }
  return { start, hold, release, finish, fallback }
}
