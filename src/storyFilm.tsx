import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import { marchSounds } from './data/storyFilm'
import { script, theatreText as copy, type Beat, type Part } from './i18n/storyScript'
import { performanceFor } from './i18n/storyVoices'
import { storyText as t } from './i18n/stories'
import { audible, beginFilm, filmVoice, harbourSound, toggleSound } from './sound'
import { chapterKey, type Run } from './sim/stories'
import type { Choice } from './data/stories'
import type { Shot } from './render/storyDirection'
import type { cinema } from './render/storyCinema'

type Projector = Awaited<ReturnType<typeof cinema>>
function motion() {
  const [reduce, set] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const change = () => set(media.matches)
    media.addEventListener('change', change)
    return () => media.removeEventListener('change', change)
  }, [])
  return reduce
}
type PictureProps = {
  run: Run
  shot: Shot
  take?: number
  paused?: boolean
  staticPose?: boolean
  exposed?: (cut: string) => void
}
export function Picture({ run, shot, take = 0, paused = false, staticPose = false, exposed }: PictureProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [screen, set] = useState<Projector>()
  const [failed, fail] = useState(false)
  const reduce = motion() || staticPose
  const id = shot + '.' + take
  const token = chapterKey(run)
  useLayoutEffect(() => {
    let stale = false,
      film: Projector | undefined
    set(undefined)
    fail(false)
    const target = canvas.current!
    void import('./render/storyCinema')
      .then(async ({ cinema }) => {
        if (stale) return
        film = await cinema(target, run)
        if (stale) film.close()
        else set(film)
      })
      .catch(() => {
        if (!stale) fail(true)
      })
    return () => {
      stale = true
      film?.close()
    }
  }, [token])
  useLayoutEffect(() => {
    if (!screen && !failed) return
    try {
      if (!failed) {
        screen!.show(shot, reduce)
        canvas.current!.dataset.shot = shot
      }
    } catch {
      fail(true)
    }
    exposed?.(id)
  }, [screen, shot, take, reduce, failed])
  useLayoutEffect(() => {
    if (screen && !failed) {
      if (paused || reduce) screen.pause()
      else screen.play()
    }
  }, [screen, paused, reduce, shot, take, failed])
  return (
    <div class="picture" data-error={failed || undefined}>
      <canvas ref={canvas} aria-hidden="true" />
      {!screen && !failed && <span>{copy.wait}</span>}
      {failed && <span role="alert">{copy.captions}</span>}
    </div>
  )
}
export function marchCue(second = false) {
  const ids = [...marchSounds.first, ...(second ? marchSounds.next : [])].map(([time, kind]) =>
    setTimeout(() => {
      if (!document.hidden) harbourSound(kind)
    }, time),
  )
  return () => ids.forEach(clearTimeout)
}
function Caption({
  beat,
  stop,
  reduce,
  ready,
}: {
  beat: Beat
  stop: boolean
  reduce: boolean
  ready: boolean
}) {
  const cue = beat.cue,
    speech = cue && performanceFor(cue)
  const [late, set] = useState(!!beat.delay && !reduce)
  const [missed, error] = useState(false)
  const remaining = useRef((beat.delay ?? 0) * 1000)
  const previous = useRef(stop)
  const reader = useRef<ReturnType<typeof filmVoice> | undefined>(undefined)
  useEffect(() => {
    if (!ready || stop || !late) return
    if (reduce) {
      set(false)
      return
    }
    const began = performance.now()
    const timer = setTimeout(() => set(false), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current = Math.max(0, remaining.current - performance.now() + began)
    }
  }, [stop, reduce, ready, late])
  useLayoutEffect(() => {
    if (!ready || !cue || !speech?.folder || !audible.value) return
    const player = filmVoice(speech.folder, cue, () => error(true))
    reader.current = player
    return () => {
      reader.current = undefined
      player.stop()
    }
  }, [ready, cue, audible.value])
  useLayoutEffect(() => {
    if (stop) reader.current?.pause()
    else if (previous.current) reader.current?.resume()
    previous.current = stop
  }, [stop, ready, audible.value])
  const sounded = useRef(false)
  useEffect(() => {
    if (!ready || stop || !audible.value || sounded.current) return
    sounded.current = true
    if (beat.shot === 'firstBar' || beat.shot === 'secondBar') return marchCue(beat.shot === 'secondBar')
    if (beat.effect) harbourSound(beat.shot === 'cancel' ? 'knock' : beat.effect)
  }, [ready, stop, audible.value])
  return (
    <div class="film-caption" aria-live="polite" aria-atomic="true">
      {missed && <small role="alert">{copy.missed}</small>}
      {!late && (
        <p class="passage">
          {speech && <strong>{speech.speaker}</strong>}
          {beat.text}
        </p>
      )}
    </div>
  )
}
type Props = {
  run: Run
  part: Part
  choice?: Choice
  frame?: number
  remember?: (i: number) => void
  finish: () => void
  label: string
}
export function StoryFilm({ run, part, choice, frame = 0, remember, finish, label }: Props) {
  const id = chapterKey(run)
  const lines = useMemo(() => script(run, part, choice), [id, part, choice])
  const [i, set] = useState(Math.max(0, Math.min(frame, lines.length - 1)))
  const [manual, pause] = useState(false)
  const [hidden, hide] = useState(document.hidden)
  const [exposed, show] = useState('')
  const [take, replay] = useState(0)
  const next = useRef<HTMLButtonElement>(null)
  const stop = manual || hidden
  const reduced = motion()
  const beat = lines[i]!
  const last = i + 1 === lines.length
  const cut = beat.shot + '.' + take
  const cast = useMemo(
    () => (part === 'won' && choice ? { ...run, orders: run.orders + choice } : run),
    [id, part, choice],
  )
  useLayoutEffect(() => beginFilm(), [])
  useLayoutEffect(() => {
    remember?.(i)
    next.current?.focus({ preventScroll: true })
  }, [i])
  useEffect(() => {
    const change = () => hide(document.hidden)
    document.addEventListener('visibilitychange', change)
    return () => document.removeEventListener('visibilitychange', change)
  }, [])
  function seek(n: number) {
    pause(false)
    if (n === i) replay((t) => t + 1)
    else set(n)
  }
  const advance = () => (last ? finish() : seek(i + 1))
  return (
    <div
      class="story-film"
      data-part={part}
      data-cut={i}
      onKeyDown={(e) => {
        if (e.repeat) {
          e.preventDefault()
          return
        }
        if (e.key === 'ArrowLeft' && i) {
          e.preventDefault()
          seek(i - 1)
        }
        if (e.key === 'ArrowRight') {
          e.preventDefault()
          advance()
        }
        if (e.key === 'Escape') {
          // In the archive let the native dialogue return focus to the
          // ending button. During a live chapter Escape holds the picture.
          if (!remember) return
          e.preventDefault()
          e.stopPropagation()
          if (!reduced) pause(!manual)
        }
      }}
    >
      <Picture run={cast} shot={beat.shot} take={take} paused={stop} exposed={show} />
      <Caption key={cut} beat={beat} ready={exposed === cut} stop={stop} reduce={reduced} />
      <footer class="film-controls">
        <small>
          {i + 1} / {lines.length}
        </small>
        <button disabled={!i} onClick={() => seek(i - 1)}>
          {copy.previous}
        </button>
        <button onClick={() => seek(i)}>{copy.again}</button>
        {!reduced && (
          <button aria-pressed={manual} onClick={() => pause(!manual)}>
            {manual ? copy.play : copy.pause}
          </button>
        )}
        <button onClick={toggleSound}>{audible.value ? copy.mute : copy.listen}</button>
        {!last && (
          <button class="film-skip" onClick={finish}>
            {t.skip}
          </button>
        )}
        <button class="gold" ref={next} onClick={advance}>
          {last ? label : t.next}
        </button>
      </footer>
    </div>
  )
}
