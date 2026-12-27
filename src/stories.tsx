import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { createPortal } from 'preact/compat'
import type { ComponentChildren } from 'preact'
import { paused, checkpoint, rollSeed } from './match'
import { audible, voiceVolume } from './sound'
import { storyName as name } from './i18n/storyCast'
import { courts } from './i18n/registry'
import { chapterFailure, events, places, scenes, storyText as t } from './i18n/stories'
import { plots, votes, type Choice, type Story } from './data/stories'
import { resolve, type Run } from './sim/stories'
import { limit, resume, order, plan, point, dispatch } from './sim/storyBattle'
import {
  active,
  address,
  book,
  changes,
  launchStory,
  warning,
  closeChapter,
  rememberFrame,
  issue,
  problem,
  recover,
  recovery,
} from './storySave'
import type { Desk } from './strategy'
import './stories.css'

function cast(r: Run) {
  const x = resolve(r)
  return r.story === 'byoc'
    ? [name(r.hero), name(r.friend), name(r.rival)].join('  ·  ')
    : [name(x.player, r.story), t.owners[r.owner], x.hostess && t.out + ' · ' + x.hostess]
        .filter(Boolean)
        .join('   /   ')
}
function payoff(r: Run, id = resolve(r).id) {
  const { hostess } = resolve(r),
    end = scenes[id]![3]
  switch (id) {
    case 'takeover3':
      return [...end.slice(0, 2), ...(hostess === 'Shah' ? end.slice(2, 4) : end.slice(4))]
    case 'takeover9':
      return [end[0]!, end[r.owner === 'Yrsa' ? 1 : r.owner === 'Autumn' ? 2 : 3]!]
    case 'Street':
      return [end[r.owner === 'Yrsa' ? 0 : r.owner === 'Autumn' ? 1 : 2]!, ...end.slice(3)]
    case 'Judges':
      return [end[0]!, end[hostess === 'Sari' ? 1 : 2]!, ...end.slice(3)]
    case 'Crowd':
      return [...end.slice(0, 2), end[hostess === 'Shah' ? 2 : 3]!, ...end.slice(4)]
    default:
      return end.map((l) => l.replace('{friend}', name(r.friend)))
  }
}
function Pages({ lines, finish, label }: { lines: string[]; finish: () => void; label: string }) {
  const [i, set] = useState(Math.min(active?.battle?.frame ?? 0, lines.length - 1)),
    text = lines[i] ?? '',
    last = i + 1 >= lines.length
  useEffect(() => {
    rememberFrame(i)
  }, [i])
  useEffect(() => {
    if (!text.includes('IN-10') || !audible.value) return
    const audio = new Audio('./sari/IN-10.mp3')
    audio.volume = voiceVolume.value
    void audio.play().catch(() => {})
    return () => audio.pause()
  }, [text])
  return (
    <>
      <p key={i} class="passage">
        {text}
      </p>
      <footer>
        <small>
          {i + 1} / {lines.length}
        </small>
        <button onClick={() => (last ? finish() : set(i + 1))}>{last ? label : t.next}</button>
        {!last && <button onClick={finish}>{t.skip}</button>}
      </footer>
    </>
  )
}
function Warning() {
  return warning.value ? <p role="alert">{problem.value ? t.problems[problem.value] : t.error}</p> : null
}
export function StoryMenu() {
  const [story, set] = useState<Story>(),
    [review, show] = useState<Run>()
  const [hero, lead] = useState(0),
    [friend, ally] = useState(1),
    [owner, own] = useState<Run['owner']>('Both')
  const rival = courts.findIndex((_, i) => i !== hero && i !== friend)
  const back = () => (review ? show(undefined) : story ? set(undefined) : location.assign('?menu'))
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') back()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  const picker = (label: string, value: number, change: (i: number) => void) => (
    <label>
      {label}
      <select value={value} onChange={(e) => change(+e.currentTarget.value)}>
        {courts.map((c, i) => (
          <option value={i}>
            {name(i)} · {c.label}
          </option>
        ))}
      </select>
    </label>
  )
  return (
    <main class="chronicle library">
      <div>
        <header>
          <small>{t.book}</small>
          <button onClick={back}>{story || review ? t.back : t.home}</button>
        </header>
        <Warning />
        {review ? (
          <>
            <h1>{scenes[resolve(review).id]![0]}</h1>
            <small>{cast(review)}</small>
            <Pages
              lines={[
                scenes[resolve(review).id]![2][review.orders.endsWith('A') ? 0 : 1]![1],
                ...payoff(review),
              ]}
              finish={back}
              label={t.reviewEnd}
            />
          </>
        ) : story ? (
          <>
            <h1>{t[story]}</h1>
            <p>{story === 'byoc' ? t.helpCast : t.fixed}</p>
            {story === 'byoc' ? (
              <>
                {picker(t.hero, hero, lead)}
                {picker(t.friend, friend, ally)}
                <p>
                  {t.rival} · {name(rival)}
                </p>
              </>
            ) : (
              <label>
                {t.owner}
                <select value={owner} onChange={(e) => own(e.currentTarget.value as Run['owner'])}>
                  {(['Yrsa', 'Autumn', 'Both'] as const).map((x) => (
                    <option value={x}>{t.owners[x]}</option>
                  ))}
                </select>
              </label>
            )}
            <button
              disabled={story === 'byoc' && hero === friend}
              onClick={() => {
                if (!book(story) || confirm(t.replace))
                  launchStory({
                    story,
                    hero: story === 'byoc' ? hero : 0,
                    friend: story === 'byoc' ? friend : 1,
                    rival: story === 'byoc' ? rival : 2,
                    seed: rollSeed(),
                    owner,
                    orders: '',
                  })
              }}
            >
              {t.start}
            </button>
          </>
        ) : (
          <>
            <h1>{t.menu}</h1>
            <section>
              {(['byoc', 'takeover'] as const).map((id) => {
                const x = book(id),
                  r = x?.run,
                  total = votes[id].length + 1
                return (
                  <article>
                    <small>
                      {total} {t.chapters}
                    </small>
                    <h2>{t[id]}</h2>
                    <p>{t.premise[id]}</p>
                    <small>{r ? cast(r) : id === 'takeover' ? t.fixed : t.cast}</small>
                    <footer>
                      {x === null && issue(id) === 'corrupt' && recovery(id) && (
                        <button
                          onClick={() => {
                            if (confirm(t.recoverPrompt) && recover(id)) location.reload()
                          }}
                        >
                          {t.recover}
                        </button>
                      )}
                      {r && (!resolve(r).done || x?.battle?.mode === 'won') && (
                        <button onClick={() => location.assign(address(id))}>
                          {x?.battle?.mode === 'won' ? t.unfinished : t.resume} ·{' '}
                          {r.orders.length + Number(x?.battle?.mode !== 'won')}
                        </button>
                      )}
                      <button disabled={x === null} onClick={() => set(id)}>
                        {t.new}
                      </button>
                    </footer>
                    {r && (
                      <details>
                        <summary>
                          {t.chapters} · {r.orders.length}/{total}
                        </summary>
                        {Array.from({ length: total }, (_, i) => {
                          const prefix = { ...r, orders: r.orders.slice(0, i) },
                            won = i < r.orders.length,
                            scene = scenes[resolve(prefix).id]!
                          return (
                            <button
                              disabled={!won}
                              onClick={() => {
                                if (confirm(t.replace)) launchStory(prefix, x?.revision)
                              }}
                            >
                              {i + 1} · {i > r.orders.length ? t.locked : scene[0]}
                              {won && (
                                <small>
                                  {t.again} · {scene[2][r.orders[i] === 'A' ? 0 : 1]![0]}
                                </small>
                              )}
                            </button>
                          )
                        })}
                      </details>
                    )}
                    {!!x?.history.length && (
                      <details>
                        <summary>{t.review}</summary>
                        {x.history.map((h) => {
                          const scene = scenes[resolve(h).id]!
                          return (
                            <button onClick={() => show(h)}>
                              {scene[0]}
                              <small>{scene[2][h.orders.endsWith('A') ? 0 : 1]![0]}</small>
                            </button>
                          )
                        })}
                      </details>
                    )}
                  </article>
                )
              })}
            </section>
          </>
        )}
      </div>
    </main>
  )
}
function Pause({ children, close }: { children: ComponentChildren; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return createPortal(
    <dialog
      class="chronicle dispatch"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        e.stopPropagation()
        if (e.repeat) e.preventDefault()
      }}
    >
      {children}
    </dialog>,
    document.body,
  )
}
export function StoryHud({ d }: { d: Desk }) {
  const x = active!,
    r = x.run,
    b = x.battle!,
    { id, n, player, ending } = resolve(r)
  const [title, opening, orders] = scenes[id]!,
    [choice, choose] = useState<Choice>(),
    [, redraw] = useState(0)
  void changes.value
  const mode = b.mode,
    stage = plan(r, b.pending).stages[b.phase]
  useLayoutEffect(() => {
    if (mode !== 'play') paused.value = true
  }, [mode])
  useEffect(() => {
    if (paused.value) return
    let frame = 0
    function paint() {
      redraw((v) => v + 1)
      frame = requestAnimationFrame(paint)
    }
    paint()
    return () => cancelAnimationFrame(frame)
  }, [paused.value])
  function update() {
    checkpoint(d.state)
    paused.value = b.mode !== 'play'
    changes.value++
  }
  function leave() {
    checkpoint(d.state)
    location.replace('?campaigns')
  }
  const done = { ...r, orders: r.orders + (b.pending ?? '') }
  const reveal = ['byoc1', 'byoc3', 'byoc4', 'byoc5', 'byoc7', 'takeover7'].includes(id)
  const scene = payoff(done, id)
  const recap = orders[b.pending === 'A' ? 0 : 1]![1]
  const label =
    mode === 'brief'
      ? t.brief
      : mode === 'play'
        ? t.pause
        : mode === 'order'
          ? t.orders
          : mode === 'reveal'
            ? t.reveal
            : mode === 'won'
              ? t.won
              : t.lost
  const vessel = d.state.realm.ships.find((v) => v.id === b.flagship)
  const goal = stage?.targets.map((m) => places[m]).join(' + ')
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
        <h2>{title}</h2>
        <small>{cast(r)}</small>
        <Warning />
        {mode === 'brief' && (
          <Pages
            key={mode}
            lines={[...opening, [goal, t.help].filter(Boolean).join(' · ')]}
            label={t.play}
            finish={() => {
              resume(r, b)
              update()
            }}
          />
        )}
        {mode === 'reveal' && (
          <Pages
            key={mode}
            lines={id === 'byoc3' || id === 'takeover7' ? scene.slice(0, -1) : scene}
            label={t.orders}
            finish={() => {
              b.frame = 0
              b.mode = 'order'
              update()
            }}
          />
        )}
        {mode === 'order' && (
          <section>
            {orders.map(([text, detail], i) => (
              <button aria-pressed={choice === (i ? 'B' : 'A')} onClick={() => choose(i ? 'B' : 'A')}>
                {text}
                <small>
                  {votes[r.story][n]?.[i]} {detail}
                </small>
              </button>
            ))}
            <button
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
        {mode === 'won' && (
          <Pages
            key={mode}
            lines={[
              recap,
              ...(reveal ? (id === 'byoc3' || id === 'takeover7' ? scene.slice(-1) : []) : scene),
            ]}
            label={ending ? t.menu : t.continue}
            finish={() => {
              closeChapter()
            }}
          />
        )}
        {mode === 'lost' && (
          <>
            <p>
              {goal} ·{' '}
              {b.lost
                ? events.lost
                : !d.state.war.homeHP
                  ? events.fallen
                  : !d.state.war.army.length
                    ? events.routed
                    : (chapterFailure[id] ?? events.missed)}
            </p>
            <button onClick={() => location.reload()}>{t.retry}</button>
          </>
        )}
        {mode === 'play' && (
          <>
            <p>
              {goal} · {t.help}
            </p>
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
  if (!stage) return null
  function march(index: number, carriers = false) {
    const commands = dispatch(d.state, r, b, index, carriers)
    d.selectArmy(commands.flatMap((o) => (o.type === 'march' ? o.ids : [])))
    d.queue(commands)
    d.pan((carriers && b.cargo.find((c) => !c.id)?.at) || point(b, stage!.targets[index]!))
  }
  return createPortal(
    <>
      <aside class="chronicle orders" data-phase={b.phase}>
        <small>
          {n + 1} · {title} · {(b.held / 20).toFixed(1)}/{stage.ticks / 20}
          {t.tick}
        </small>
        {stage.targets.map((m, i) => {
          const p = point(b, m)
          return (
            <div>
              <button title={t.find} onClick={() => d.pan(p)}>
                {i + 1} · {places[m]} {b.flags[i] ? '✓' : b.contested?.[i] ? events.enemies : '○'}
              </button>
              <button onClick={() => march(i)}>{t.march}</button>
            </div>
          )
        })}
        {stage.pick && (
          <small>
            {t.need} · {stage.pick}
          </small>
        )}
        <small>
          {t.time} · {Math.ceil((limit(stage, id) - b.elapsed) / 20)}
          {t.tick}
        </small>
        {stage.targets.some((m) => m in plots) && !b.held && <small>{events.building}</small>}
        {b.started && !b.held && id === 'takeover11' && <small>{events.reset}</small>}
        {vessel && (
          <button onClick={() => d.pan(vessel)}>
            {name(r.friend)} · {b.roll?.length}/6 {events.aboard}
          </button>
        )}
        {b.cargo.length > 0 && (
          <button onClick={() => march(0, true)}>
            {b.cargo.some((c) => !c.id) ? t.dropped : t.carrier} · {b.cargo.length}
          </button>
        )}
        <Warning />
      </aside>
      {stage.targets.map((m, i) => {
        const p = d.project(point(b, m), 1)
        return (
          <b class="story-pin" style={{ left: p.x, top: p.y }}>
            <span>{i + 1}</span>
          </b>
        )
      })}
    </>,
    document.body,
  )
}
