import { useLayoutEffect, useRef, useState } from 'preact/hooks'
import { createPortal } from 'preact/compat'
import type { ComponentChildren } from 'preact'
import { paused, checkpoint } from './match'
import { StoryFilm } from './storyFilm'
import { storyName as name } from './i18n/storyCast'
import { FieldOrders, Pace } from './storyOrders'
import { cause, captionFor } from './i18n/storyField'
import { events, scenes, storyText as t, programme as p } from './i18n/stories'
import { type Choice, operations } from './data/stories'
import { settings } from './data/harbour'
import { resolve, type Run } from './sim/stories'
import { resume, order, plan } from './sim/storyBattle'
import { active, changes, launchStory, warning, closeChapter, rememberFrame, problem } from './storySave'
import type { Desk } from './strategy'
import './stories.css'

function cast(r: Run) {
  const x = resolve(r)
  return r.story === 'byoc'
    ? [name(r.hero), name(r.friend), name(r.rival)].join('  ·  ')
    : [t.owners[r.owner], x.hostess && t.out + ' · ' + x.hostess].filter(Boolean).join('   /   ')
}
function Warning() {
  return warning.value ? <p role="alert">{problem.value ? t.problems[problem.value] : t.error}</p> : null
}
function Pause({ children, close }: { children: ComponentChildren; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    dialog.querySelector<HTMLButtonElement>('.film-controls button.gold')?.focus({ preventScroll: true })
    return () => dialog.close()
  }, [])
  return createPortal(
    <dialog
      aria-labelledby="story-title"
      class="chronicle dispatch"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.repeat && (e.key === 'Enter' || e.key === ' ')) e.preventDefault()
      }}
    >
      {children}
    </dialog>,
    document.body,
  )
}
export function StoryHud({ d, visible }: { d: Desk; visible: boolean }) {
  const x = active!,
    r = x.run,
    b = x.battle!,
    { id, n, player, ending } = resolve(r)
  const { title, orders } = scenes[id],
    [choice, choose] = useState<Choice>()
  // The simulation updates the same record in place. Subscribe at the boundary
  // so reading a later phase never depends on a prop identity change.
  const [stamp, refresh] = useState(changes.peek())
  useLayoutEffect(() => changes.subscribe(refresh), [])
  const mode = b.mode,
    stage = plan(r, b.pending, b).stages[b.phase]
  useLayoutEffect(() => {
    if (mode !== 'play') paused.value = true
  }, [mode])
  useLayoutEffect(() => {
    if (mode === 'order')
      document.querySelector<HTMLButtonElement>('.choice-panel button')?.focus({ preventScroll: true })
  }, [mode])
  function update() {
    checkpoint(d.state)
    paused.value = b.mode !== 'play'
    changes.value++
  }
  function leave() {
    if (!checkpoint(d.state) && !confirm(t.leaveUnsaved)) return
    location.replace('?campaigns')
  }
  const label =
    mode === 'brief'
      ? t.brief
      : mode === 'play'
        ? t.pause
        : mode === 'order'
          ? t.orders
          : mode === 'reveal'
            ? t.reveal
            : mode === 'pledge'
              ? t.pledge
              : mode === 'won'
                ? t.won
                : t.lost
  const goal = stage?.targets.map((m) => captionFor(id, m)).join(' + ')
  if (paused.value || mode !== 'play')
    return (
      <Pause
        close={() => {
          if (choice) choose(undefined)
          else if (mode === 'play') paused.value = false
        }}
      >
        <small>
          {label} · {t.chapter} {n + 1} · {name(b.activeCourt ?? player, r.story)}
        </small>
        <h2 id="story-title">{title}</h2>
        <small>{cast(r)}</small>
        <Warning />
        {(mode === 'brief' || mode === 'reveal' || mode === 'won' || mode === 'pledge') && (
          <StoryFilm
            key={mode}
            part={mode}
            survey={d.survey}
            run={r}
            frame={b.frame}
            remember={rememberFrame}
            choice={b.pending}
            label={
              mode === 'brief' || mode === 'pledge'
                ? t.play
                : mode === 'reveal'
                  ? t.orders
                  : ending
                    ? t.menu
                    : t.continue
            }
            finish={() => {
              if (b.mode !== mode) return
              if (mode === 'won') {
                closeChapter()
                return
              }
              if (mode === 'brief' || mode === 'pledge') resume(r, b)
              else {
                b.frame = 0
                b.mode = 'order'
              }
              update()
            }}
          />
        )}
        {mode === 'order' && (
          <section class="choice-panel">
            <p>{id === 'takeover3' ? p.serving(operations.serve / settings.tick) : p.decision}</p>
            {orders.map(([text, detail], i) => (
              <button aria-pressed={choice === (i ? 'B' : 'A')} onClick={() => choose(i ? 'B' : 'A')}>
                {text}
                <small>{detail}</small>
              </button>
            ))}
            <button
              class="gold"
              disabled={!choice}
              onClick={() => {
                if (choice && order(r, b, id, choice)) {
                  choose(undefined)
                  update()
                }
              }}
            >
              {t.confirm}
            </button>
          </section>
        )}
        {mode === 'lost' && (
          <>
            <p>
              {goal} · {cause(id, b.lost, b.pending)}
            </p>
            {id === 'Street' && b.pending && (!x.retry || x.retry.battle.phase > 4) && <p>{t.lateParade}</p>}
            <button onClick={() => location.reload()}>{t.retry}</button>
          </>
        )}
        {mode === 'play' && (
          <>
            <p>
              {goal} · {t.help}
            </p>
            <Pace d={d} />
            <button onClick={() => (paused.value = false)}>{t.resume}</button>
          </>
        )}
        <footer>
          {mode !== 'won' && (
            <button
              onClick={() => {
                if (confirm(events.restart)) launchStory(r)
              }}
            >
              {t.restart}
            </button>
          )}
          <button onClick={leave}>{t.leave}</button>
        </footer>
      </Pause>
    )
  if (!visible || !stage) return null
  return (
    <>
      <FieldOrders key={b.key} d={d} r={r} b={b} stamp={stamp} />
      {warning.value && (
        <div class="chronicle field-warning">
          <Warning />
        </div>
      )}
    </>
  )
}
