import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks'
import { rollSeed } from './match'
import { storyName as name } from './i18n/storyCast'
import { courts } from './i18n/registry'
import { storyText as t, scenes, programme as p } from './i18n/stories'
import { votes, type Story } from './data/stories'
import { resolve, type Run } from './sim/stories'
import { onStage, type RecordBook } from './sim/storyRecords'
import { address, book, issue, launchStory, recovery, recover, problem, warning } from './storySave'
import { StoryFilm, Picture } from './storyFilm'
import './stories.css'

function cast(r: Run) {
  if (r.story === 'byoc') return [name(r.hero), name(r.friend), name(r.rival)].join('  ·  ')
  const { hostess } = resolve(r)
  return [t.fixed, t.owners[r.owner], hostess && t.out + ' · ' + hostess].filter(Boolean).join('   /   ')
}
type Overlay = { kind: 'new'; story: Story; revision: string } | { kind: 'review'; run: Run }
function Casting({ story, revision }: { story: Story; revision: string }) {
  const [hero, lead] = useState(0),
    [friend, ally] = useState(1),
    [owner, own] = useState<Run['owner']>('Both')
  const [seed] = useState(rollSeed)
  const rival = courts.findIndex((_, i) => i !== hero && i !== friend)
  const cast: Run = { story, hero, friend, rival, owner, seed, orders: '' }
  const picker = (label: string, value: number, set: (n: number) => void, exclude = -1) => (
    <label>
      {label}
      <select value={value} onChange={(e) => set(+e.currentTarget.value)}>
        {courts.map((court, i) => (
          <option value={i} key={i} disabled={i === exclude}>
            {name(i)} · {court.label}
          </option>
        ))}
      </select>
    </label>
  )
  const pair = story === 'byoc'
  return (
    <>
      <h2 id="story-heading">{pair ? p.casting : p.ownerTitle}</h2>
      <div class="casting">
        <div>
          <Picture key={[story, hero, friend, rival, owner].join('.')} shot="cast" run={cast} />
          <div class="cast-names" aria-live="polite">
            {pair ? (
              [t.hero, t.friend, t.rival].map((role, i) => (
                <span key={role}>
                  <small>{role}</small>
                  {name([hero, friend, rival][i]!)}
                </span>
              ))
            ) : (
              <span>
                <small>{t.owner}</small>
                {t.owners[owner]}
              </span>
            )}
          </div>
        </div>
        <div>
          <p>{pair ? t.helpCast : p.owners}</p>
          {pair ? (
            <>
              {picker(t.hero, hero, (id) => {
                if (friend === id) ally(hero)
                lead(id)
              })}
              {picker(t.friend, friend, ally, hero)}
              <p class="side-note">{p.alliances}</p>
            </>
          ) : (
            <>
              <label>
                {t.owner}
                <select value={owner} onChange={(e) => own(e.currentTarget.value as Run['owner'])}>
                  {(['Yrsa', 'Autumn', 'Both'] as const).map((x) => (
                    <option key={x} value={x}>
                      {t.owners[x]}
                    </option>
                  ))}
                </select>
              </label>
              <p class="side-note" aria-live="polite">
                {p.work[owner]}
              </p>
            </>
          )}
          {warning.value && problem.value && <p role="alert">{t.problems[problem.value]}</p>}
          <button
            class="gold"
            onClick={() => {
              if (!revision || confirm(t.replace)) launchStory(cast, revision)
            }}
          >
            {t.start}
          </button>
        </div>
      </div>
    </>
  )
}
function Modal({ mode, close }: { mode: Overlay; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLButtonElement | HTMLSelectElement>('select,.film-controls button.gold')?.focus({
      preventScroll: true,
    })
    return () => el.close()
  }, [])
  const review = mode.kind === 'review' ? mode.run : undefined
  return (
    <dialog
      ref={ref}
      class={'chronicle library-detail' + (review ? ' lib-review' : '')}
      aria-labelledby="story-heading"
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onKeyDown={(e) => {
        if (e.repeat && e.key === 'Enter') e.preventDefault()
      }}
    >
      <header>
        <small>{review ? t.review : t[mode.kind === 'new' ? mode.story : 'byoc']}</small>
        <button onClick={close}>{t.back}</button>
      </header>
      {mode.kind === 'new' ? (
        <Casting story={mode.story} revision={mode.revision} />
      ) : (
        <>
          <h2 id="story-heading">{scenes[resolve(mode.run).id].title}</h2>
          <small>{cast(mode.run)}</small>
          <StoryFilm
            run={{ ...mode.run, orders: mode.run.orders.slice(0, -1) }}
            part="won"
            choice={mode.run.orders.endsWith('A') ? 'A' : 'B'}
            finish={close}
            label={t.reviewEnd}
          />
        </>
      )}
    </dialog>
  )
}
function Chapters({ x }: { x: RecordBook }) {
  const r = x.run,
    total = votes[r.story].length + 1
  const n = onStage(x).orders.length
  return (
    <details>
      <summary>
        {t.chapters} · {r.orders.length}/{total}
      </summary>
      <p>{p.replacing}</p>
      {Array.from({ length: total }, (_, i) => {
        const prefix = { ...r, orders: r.orders.slice(0, i) },
          won = i < r.orders.length
        const scene = scenes[resolve(prefix).id]
        return (
          <button
            key={i}
            disabled={i > n}
            class={i === n ? 'current-chapter' : ''}
            onClick={() => {
              if (!won) {
                location.assign(address(r.story))
                return
              }
              if (confirm(t.replace)) launchStory(prefix, x.revision)
            }}
          >
            <span>
              {i + 1} · {i > n ? t.locked : scene.title}
            </span>
            {won ? (
              <small>
                {t.again} · {scene.orders[r.orders[i] === 'A' ? 0 : 1][0]}
              </small>
            ) : i === n ? (
              <small>{p.current}</small>
            ) : null}
          </button>
        )
      })}
    </details>
  )
}
function Volume({ id, open }: { id: Story; open: (x: Overlay) => void }) {
  const x = book(id),
    r = x?.run,
    total = votes[id].length + 1
  const continueAt = x ? onStage(x) : undefined
  const current = continueAt && !resolve(continueAt).done ? resolve(continueAt) : undefined
  const count = r?.orders.length ?? 0
  const byoc = id === 'byoc',
    fail = issue(id)
  return (
    <article class={'volume ' + id}>
      <div class="cover">
        <img alt="" src={'./stories/' + id + '.webp'} width="1120" height="480" />
        <span>
          {total} {t.chapters}
        </span>
      </div>
      <div class="edition">
        <h2>
          {byoc ? (
            <>
              {p.heading}
              <em>{p.signature}</em>
            </>
          ) : (
            t.takeover
          )}
        </h2>
        <p>{t.premise[id]}</p>
        <small>{r ? cast(r) : byoc ? p.offers : t.fixed}</small>
        {x === null && fail && <p role="alert">{t.problems[fail]}</p>}
        {x === null && issue(id) === 'corrupt' && recovery(id) && (
          <button
            onClick={() => {
              if (confirm(t.recoverPrompt) && recover(id)) location.reload()
            }}
          >
            {t.recover}
          </button>
        )}
        <div class="progress-label">
          {r ? (
            current ? (
              <>
                {p.chapter} {current.n + 1} · {scenes[current.id].title}
              </>
            ) : (
              p.completed
            )
          ) : (
            p.unplayed
          )}
        </div>
        <div
          class="track"
          role="progressbar"
          aria-label={t.chapters}
          aria-valuenow={count}
          aria-valuemin={0}
          aria-valuemax={total}
        >
          {Array.from({ length: total }, (_, i) => (
            <i key={i} class={i < count ? 'filled' : i === current?.n ? 'active' : ''} />
          ))}
        </div>
        <footer>
          {current && (
            <button class="gold" onClick={() => location.assign(address(id))}>
              {x?.battle?.mode === 'won' ? t.unfinished : t.resume} · {current.n + 1}
            </button>
          )}
          <button
            disabled={x === null}
            class={current ? '' : 'gold'}
            onClick={() => open({ kind: 'new', story: id, revision: x?.revision ?? '' })}
          >
            {t.new}
          </button>
        </footer>
        {x && <Chapters x={x} />}
        {!!x?.history.length && (
          <details>
            <summary>{t.review}</summary>
            {x.history
              .slice()
              .reverse()
              .map((h, i) => {
                const scene = scenes[resolve(h).id]
                return (
                  <button key={i} onClick={() => open({ kind: 'review', run: h })}>
                    {scene.title}
                    <small>{scene.orders[h.orders.endsWith('A') ? 0 : 1][0]}</small>
                    <small>{cast(h)}</small>
                  </button>
                )
              })}
          </details>
        )}
      </div>
    </article>
  )
}
export function StoryMenu() {
  const [mode, set] = useState<Overlay>()
  const anchor = useRef<HTMLElement | null>(null)
  const wrap = useRef<HTMLElement>(null)
  const top = useRef(0)
  const open = (x: Overlay) => {
    anchor.current = document.activeElement as HTMLElement
    top.current = wrap.current?.scrollTop ?? 0
    set(x)
  }
  useLayoutEffect(() => {
    if (!mode) {
      if (wrap.current) wrap.current.scrollTop = top.current
      anchor.current?.focus({ preventScroll: true })
    }
  }, [mode])
  const home = () => location.assign('?menu')
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (!mode && e.key === 'Escape' && !e.repeat) home()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [mode])
  return (
    <main class="chronicle library" ref={wrap}>
      <div>
        <header>
          <small>{t.book}</small>
          <button onClick={home}>{t.home}</button>
        </header>
        <h1>{t.menu}</h1>
        <section>
          {(['byoc', 'takeover'] as const).map((id) => (
            <Volume id={id} key={id} open={open} />
          ))}
        </section>
      </div>
      {mode && <Modal mode={mode} close={() => set(undefined)} />}
    </main>
  )
}
