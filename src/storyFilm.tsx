import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks'
import {
  festival,
  escapeCues,
  funeral,
  lastBoat,
  marchSounds,
  pageant,
  postage,
  procession,
  shoeSplash,
} from './data/storyFilm'
import { script, theatreText as copy, type Beat, type Part } from './i18n/storyScript'
import { performanceFor } from './i18n/storyVoices'
import { storyText as t } from './i18n/stories'
import { audible, beginFilm, filmVoice, harbourSound, toggleSound } from './sound'
import { chapterKey, type Run } from './sim/stories'
import type { Choice } from './data/stories'
import type { Shot } from './render/storyDirection'
import type { cinema } from './render/storyCinema'
import { SurveyPicture, type Survey } from './storySurvey'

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
// The camera can advance more slowly than wall time on a busy GPU.
// Effects and delayed captions follow the gesture in the picture. Stills
// and caption-only scenes keep a pausable timer for any remaining cues.
type Effects = readonly (readonly [number, string])[]
type FilmClock = { cues: Effects; moving: boolean; frame?: (milliseconds: number) => void }
type PictureProps = {
  clock?: FilmClock
  run: Run
  shot: Shot
  take?: number
  paused?: boolean
  staticPose?: boolean
  exposed?: (cut: string) => void
}
export function Picture({
  run,
  shot,
  take = 0,
  paused = false,
  staticPose = false,
  exposed,
  clock,
}: PictureProps) {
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
        screen!.show(shot, reduce, clock ? (time) => clock.frame?.(time * 1000) : undefined)
        canvas.current!.dataset.shot = shot
      }
    } catch {
      fail(true)
    }
    if (clock) clock.moving = !failed && !reduce
    exposed?.(id)
  }, [screen, shot, take, reduce, failed, clock])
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
function gestures(beat: Beat): Effects | undefined {
  if (beat.shot === 'backTurned')
    return Array.from(
      { length: escapeCues.beats },
      (_, i) => [(escapeCues.turn + i * escapeCues.beat) * 1000, 'knock'] as const,
    )
  if (beat.shot === 'gunsHome' && beat.effect) return [[escapeCues.fire * 1000, beat.effect]]
  if (beat.shot === 'cutRibbon') return [[festival.cut * 1000, 'knock']]
  if (beat.shot === 'hollow') return [[festival.clap * 1000, 'knock']]
  if (beat.shot === 'secondBar') return effects(beat)
  if (beat.shot === 'drawers') return [[pageant.impact * 1000, 'knock']]
  if (beat.shot === 'coveredBells' || beat.shot === 'fringe')
    return procession.taps.map((t) => [t * 1000, 'knock'] as const)
  if (beat.shot === 'perfect') return [[procession.unlock * 1000, 'knock']]
  if (beat.shot === 'rhythm') return lastBoat.taps.map((t) => [t * 1000, 'knock'] as const)
  if ((beat.shot === 'samePatch' || beat.shot === 'volley') && beat.effect)
    return [[lastBoat.volley * 1000, beat.effect]]
  if (beat.shot === 'auntFires') return postage.shots.map((t) => [t * 1000, 'clash'] as const)
  if (beat.shot === 'cancel') return [[postage.strike * 1000, 'knock']]
  if (beat.shot === 'rescue' && beat.effect) return [[shoeSplash * 1000, beat.effect]]
  if (beat.shot === 'auntOverboard' && beat.effect) return [[funeral.splash * 1000, beat.effect]]
  if (beat.delay) return effects(beat)
}
function effects(beat: Beat): Effects {
  if (beat.shot === 'secondBar') return [...marchSounds.first, ...marchSounds.next]
  if (beat.shot === 'tapThree') return marchSounds.knocks
  return beat.effect ? [[0, beat.effect]] : []
}
function Caption({
  clock,
  beat,
  stop,
  reduce,
  ready,
}: {
  clock?: FilmClock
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
  const reader = useRef<ReturnType<typeof filmVoice> | undefined>(undefined)
  useEffect(() => {
    if (!ready || stop || !late) return
    if (reduce) {
      set(false)
      return
    }
    if (clock?.moving) return
    const began = performance.now()
    const timer = setTimeout(() => set(false), remaining.current)
    return () => {
      clearTimeout(timer)
      remaining.current = Math.max(0, remaining.current - performance.now() + began)
    }
  }, [stop, reduce, ready, late, clock])
  // The cut key changes on an explicit replay. Keep the same recording
  // through mute, pausing and visibility changes within that cut.
  useLayoutEffect(
    () => () => {
      reader.current?.stop()
    },
    [],
  )
  const live = ready && !stop && audible.value
  useLayoutEffect(() => {
    if (!live) reader.current?.pause()
    else if (reader.current) reader.current.resume()
    else if (cue && speech?.folder) reader.current = filmVoice(speech.folder, cue, () => error(true))
  }, [live, cue])
  const elapsed = useRef(0)
  const sounded = useRef(0)
  useEffect(() => {
    if (!ready || stop) return
    const cues = clock?.cues ?? effects(beat)
    const sound = (i: number, kind: string) => {
      sounded.current = i + 1
      if (!document.hidden && audible.peek()) harbourSound(kind)
    }
    if (clock?.moving && !reduce) {
      clock.frame = (ms) => {
        elapsed.current = ms
        if (remaining.current > 0) {
          remaining.current = Math.max(0, (beat.delay ?? 0) * 1000 - ms)
          if (!remaining.current) set(false)
        }
        while (sounded.current < cues.length && ms >= cues[sounded.current]![0]) {
          sound(sounded.current, cues[sounded.current]![1])
        }
      }
      return () => {
        clock.frame = undefined
      }
    }
    const began = performance.now()
    const ids = cues.map(([time, kind], i) => {
      if (i < sounded.current) return
      return setTimeout(() => sound(i, kind), Math.max(0, time - elapsed.current))
    })
    return () => {
      elapsed.current += performance.now() - began
      ids.forEach(clearTimeout)
    }
  }, [ready, stop, reduce, clock])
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
  survey?: Survey
  run: Run
  part: Part
  choice?: Choice
  frame?: number
  remember?: (i: number) => void
  finish: () => void
  label: string
}
export function StoryFilm({ run, part, choice, frame = 0, remember, finish, label, survey }: Props) {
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
  const clock = useMemo<FilmClock | undefined>(() => {
    const cues = gestures(beat)
    return cues ? { cues, moving: false } : undefined
  }, [cut, beat])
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
      {survey && (beat.shot === 'bothBanks' || beat.shot === 'riverTitles' || beat.shot === 'postRoad') ? (
        <SurveyPicture
          camera={survey}
          key={cut}
          run={run}
          shot={beat.shot}
          paused={stop}
          reduce={reduced}
          ready={() => show(cut)}
        />
      ) : (
        <Picture clock={clock} run={cast} shot={beat.shot} take={take} paused={stop} exposed={show} />
      )}
      <Caption key={cut} clock={clock} beat={beat} ready={exposed === cut} stop={stop} reduce={reduced} />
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
