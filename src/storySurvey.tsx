import { useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { after, before, exposure, postRoad } from './data/storyFilm'
import type { properties } from './data/storyMaps'
import type { Point } from './data/harbour'
import { landowner, type Run } from './sim/stories'
import { surveyText, theatreText } from './i18n/storyScript'
import { storyName } from './i18n/storyCast'

// Borrow the live camera while the simulation and its input loop are
// suspended. Never reconstruct a settlement from story flags for a flyover.
export type Survey = {
  source: HTMLCanvasElement
  plot: (mark: keyof typeof properties) => Point | undefined
  paint: (p: Point, height: number, t: number, closing: boolean) => void
  restore: () => void
}
type Place = keyof typeof surveyText
type Pose = (typeof before)[number]
function view(path: Pose[], t: number) {
  const n = path.findIndex(([when]) => when > t)
  const pose = path[n < 0 ? path.length - 1 : n - 1]!
  const [start, mark, p, h] = pose
  const [end, next, q, height] = path[n] ?? pose
  const portion = end > start ? (t - start) / (end - start) : 0
  const f = portion * portion * (3 - 2 * portion)
  return {
    x: p.x + (q.x - p.x) * f,
    z: p.z + (q.z - p.z) * f,
    height: h + (height - h) * f,
    mark: f >= 0.96 ? next : mark,
  }
}
type Props = {
  camera: Survey
  run: Run
  shot: 'bothBanks' | 'riverTitles' | 'postRoad'
  paused: boolean
  reduce: boolean
  ready: () => void
}
export function SurveyPicture({ camera, run, paused, reduce, shot, ready }: Props) {
  const screen = useRef<HTMLCanvasElement>(null)
  const [failed, fail] = useState(false)
  const elapsed = useRef(0)
  const closing = shot === 'riverTitles'
  // The field engineer can have used a neighbouring plot after the
  // player built on the preferred lot. Keep that real building in shot.
  const path = useMemo(
    () =>
      (shot === 'postRoad' ? postRoad : closing ? after : before).map(([time, key, p, h]): Pose => [
        time,
        key,
        key === 'wharf' || key === 'mine' || key === 'outpost' ? (camera.plot(key) ?? p) : p,
        h,
      ]),
    [camera, closing, shot],
  )
  const [place, show] = useState<Place>(path[0]![1])
  const owner =
    place === 'route' ||
    shot === 'postRoad' ||
    place === 'both' ||
    place === 'mirror' ||
    (!closing && place === 'crossing')
      ? ''
      : ' · ' + storyName(landowner(run, place), 'takeover')
  useLayoutEffect(() => () => camera.restore(), [camera])
  useLayoutEffect(() => {
    if (failed) return
    const canvas = screen.current!
    const ctx = canvas.getContext('2d', { alpha: false })
    let id = 0,
      last = 0,
      painted = false
    const end = path.at(-1)![0]
    function draw() {
      if (!canvas.clientWidth || !canvas.clientHeight) return
      try {
        const at = view(path, reduce ? end : elapsed.current)
        const dpr = Math.min(devicePixelRatio, exposure.dpr)
        const w = Math.round(canvas.clientWidth * dpr),
          h = Math.round(canvas.clientHeight * dpr)
        if (w !== canvas.width || h !== canvas.height) {
          canvas.width = w
          canvas.height = h
        }
        const source = camera.source
        const height = Math.min(source.height, (source.width * h) / w),
          width = (height * w) / h
        camera.paint(at, (at.height * source.height) / height, reduce ? end : elapsed.current, closing)
        ctx!.drawImage(
          source,
          (source.width - width) / 2,
          (source.height - height) / 2,
          width,
          height,
          0,
          0,
          w,
          h,
        )
        canvas.dataset.shot = shot
        canvas.dataset.place = at.mark
        show(at.mark)
      } catch {
        fail(true)
      }
      if (!painted) {
        painted = true
        ready()
      }
    }
    function frame(now: number) {
      if (!document.hidden && (!last || now - last >= 1000 / exposure.fps)) {
        if (last)
          elapsed.current = Math.min(end, elapsed.current + Math.min(exposure.snap, (now - last) * 0.001))
        last = now
        draw()
      }
      if (elapsed.current < end) id = requestAnimationFrame(frame)
    }
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    draw()
    if (!paused && !reduce && elapsed.current < end) id = requestAnimationFrame(frame)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(id)
    }
  }, [camera, paused, reduce, shot, failed])
  return (
    <div class="picture survey" data-error={failed || undefined}>
      <canvas ref={screen} aria-hidden="true" />
      {failed ? (
        <span role="alert">{theatreText.captions}</span>
      ) : (
        <small>
          {surveyText[place]}
          {owner}
        </small>
      )}
    </div>
  )
}
