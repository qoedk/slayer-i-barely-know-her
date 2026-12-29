import {storyText} from './i18n/stories'
import {battleType} from './data/modes'
import {format} from './i18n/modes'
import {preferredBattle,unsupported,futureSlot} from './match'
import {cameraSpeed} from './data/keys'
import { BindingEditor } from './binding-editor'
import { actions,display } from './bindings'
import { controlText } from './i18n/keys'
import { speeds,speedControls,setSpeed } from './cameraInput'
import { VaultPanel } from './vault/panel'
import { activeVault, driveStatus } from './vault/drive'
import { vaultText } from './i18n/vault'
import { chapters,mother,tuition } from './i18n/haus'
import { menu as m } from './i18n/menu'
import { captions } from './i18n/realm'
import { dynastyText } from './i18n/dynasty'
import { drawHeadline } from './loading'
import { introDuration } from './data/menu'
import { edgeScroll, toggleEdgeScroll, scrollMode, setScrollMode } from './cameraInput'
import { graphicsModes } from './data/graphics'
import { graphicsMode, setGraphicsMode } from './graphics'
import { narrate, musicError, retryMusic, audible, voiceVolume, setVoiceVolume, musicVolume, setMusicVolume, toggleSound } from './sound'
import { Diagnostics, IssueDraft } from './diagnosticPanel'
import { pickerNames, playAs } from './i18n/registry'
import { factions } from './data/dynasty'
import { SetupPanel, freshSetup } from './realm'
import { useState, useLayoutEffect, useRef } from 'preact/hooks'
import { settings } from './data/harbour'
import type { State } from './sim/harbour'
import {
  aftermath,
  launch,
  defaultSetup,
  clean,
  toggleClean,
  loadSlot,
  paused,
  readSlot,
  resumeSlot,
  result,
  slots,
  storageError,
  writeSlot,
} from './match'
import { saga as t } from './i18n/saga'
import { en } from './i18n/en'
import { Crest } from './icons'
import { activeLog, download, insights, playLogs } from './telemetry'
import { playText as p } from './i18n/telemetry'
const tutorial = { ...defaultSetup, seed: 0, faction: 0, rival: 0, temper: 0, tutorial: 1 } as const
function PlayLog() {
  const log = activeLog()
  if (!log) return null
  const n = insights(log)
  const razed = (count: number, hits: number, secs: number) =>
    count ? count + ' · ' + hits + ' ' + p.hits + ' · ' + secs + p.seconds : '0'
  const rows: [string, string | number][] = [
    [p.minutes, n.minutes],
    [p.funded, n.fundedSeconds.map((v) => v + p.seconds).join(' · ') || p.never],
    [p.ready, n.readySeconds.map((v) => v + p.seconds).join(' · ') || p.never],
    [p.firstRaid, n.firstRaid < 0 ? p.never : Math.round(n.firstRaid) + p.seconds],
    [p.oursRazed, razed(n.ourBuildingsRazed, n.hitsToRazeOurs, n.secondsToRazeOurs)],
    [p.theirsRazed, razed(n.theirBuildingsRazed, n.hitsToRazeTheirs, n.secondsToRazeTheirs)],
    [p.troopsLost, n.troopsLost],
    [p.enemies, n.enemiesDefeated],
    [p.villagers, n.villagersLost],
    [p.idle, n.idlePercent + '%'],
  ]
  return (
    <details class="setup play-log">
      <summary>{p.title}</summary>
      <small>{p.intro}</small>
      <dl>
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <button onClick={download}>
        {p.download} · {playLogs().length} {p.matches}
      </button>
    </details>
  )
}
const duration = (tick: number) =>
  Math.floor(tick / settings.tick / 60) + 'm ' + Math.floor((tick / settings.tick) % 60) + 's'

export function Preferences({ guide = false }: { guide?: boolean }) {
  return (
    <>
      {!guide && (
        <>
          <label class="scroll-choice">
            {m.audio}
            <input type="checkbox" checked={audible.value} onChange={toggleSound} />
          </label>
          {([
            [captions.volume, voiceVolume.value, setVoiceVolume],
            [captions.musicVolume, musicVolume.value, setMusicVolume],
          ] as const).map(([label, value, change]) => (
            <label key={label} class="scroll-choice">
              {label}
              <input
                aria-label={label}
                type="range"
                min="0"
                max="1"
                step=".05"
                value={value}
                onInput={(e) => change(+e.currentTarget.value)}
              />
              <output>{Math.round(value * 100)}%</output>
            </label>
          ))}
          <label class="scroll-choice">
            {t.clean}
            <input type="checkbox" checked={clean.value} onChange={toggleClean} />
          </label>
        </>
      )}
      {musicError.value && audible.value && <button onClick={retryMusic}>{en.retryMusic}</button>}
      <div class="scroll-choice" role="group" aria-label={en.scroll}>
        <span>{en.scroll}</span>
        {(['pan', 'zoom'] as const).map((mode) => (
          <button aria-pressed={scrollMode.value === mode} onClick={() => setScrollMode(mode)}>
            {en[mode]}
          </button>
        ))}
      </div>
      <details>
        <summary>{controlText.camera}</summary>
        {speedControls.map(mode=><label key={mode} class="scroll-choice">
          <span>{controlText.speed[mode]}</span>
          <input type="range" min={cameraSpeed.min} max={cameraSpeed.max} step={cameraSpeed.step} aria-label={controlText.speed[mode]} value={speeds.value[mode]}
            onInput={e=>setSpeed(mode,Number(e.currentTarget.value))}/>
          <output>{Math.round(speeds.value[mode]*100)}%</output>
        </label>)}
      </details>
      <label class="scroll-choice">
        <span>{en.edgeScroll}</span>
        <input type="checkbox" checked={edgeScroll.value} onChange={toggleEdgeScroll} />
      </label>
      <div class="scroll-choice" role="group" aria-label={en.graphics}>
        <span>{en.graphics}</span>
        {graphicsModes.map((mode) => (
          <button aria-pressed={graphicsMode.value === mode} onClick={() => setGraphicsMode(mode)}>
            {en[mode]}
          </button>
        ))}
      </div>
      {!guide && (
        <details>
          <summary>{m.keys}</summary>
          <BindingEditor />
          <Shortcuts fixed />
        </details>
      )}
      {guide && <Shortcuts />}
    </>
  )
}
function Shortcuts({fixed=false}:{fixed?:boolean}) {
  return (
    <dl>
      {!fixed && actions.map(action=><div key={action}><dt>{display(action)||controlText.empty}</dt><dd>{controlText.actions[action]}</dd></div>)}
      {en.controls.map(([k, a]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{a}</dd>
        </div>
      ))}
    </dl>
  )
}

function Results({ s }: { s: State }) {
  const w = s.war,
    win = result.value === 'victory'
  useLayoutEffect(() => {
    if (!win || s.realm.setup.tutorial !== 3 || !s.lesson) return
    const clip = narrate(mother[35]!.id)
    return () => clip?.pause()
  }, [win, s])
  return (
    <>
      {result.value && (
        <>
          {win && s.lesson && s.realm.setup.tutorial===3 && <p>{tuition.victory} {mother[35]!.caption}</p>}
          <button
            class="verdict"
            onClick={() => {
              paused.value = false
              aftermath.value = true
            }}
          >
            {t.aftermath}
          </button>
          <p>{s.contest?.result ? format.ends[s.contest.result.reason][s.contest.result.outcome] : win ? t.winLine : t.lossLine}</p>
          <div class="research">
            {[
              [t.kills, w.defeated],
              [t.losses, w.losses],
              [t.buildings, w.razed],
              [t.posts, s.forts.filter((f) => f.banner).length],
            ].map(([label, n]) => (
              <div>
                {label}
                <h2>{n}</h2>
              </div>
            ))}
          </div>
        </>
      )}
      {win && s.captured && !s.contest ? (
        <>
          <h3>{t.fate}</h3>
          {(['banish', 'tribute', 'recruit', 'escape'] as const).map((f) => (
            <button
              class="verdict"
              disabled={f === 'escape' && !s.forts.some((v) => v.rival)}
              onClick={() => {
                s.verdict = f
                result.value = ''
                paused.value = false
              }}
            >
              {t[f]} · {t.continue}
            </button>
          ))}
        </>
      ) : null}
    </>
  )
}

const pages = {
  vault:vaultText.title,
  academy:m.haus,
  save: m.save,
  load: m.load,
  options: m.options,
  setup: captions.setup,
  credits: m.credits,
  diagnostics: m.diagnostics,
}
type Page = keyof typeof pages | 'root'
function Title() {
  return (
    <h1 class="game-title">
      <span>
        <Crest id={2} />
      </span>
      {m.title}
      <i>{m.subtitle}</i>
    </h1>
  )
}

function Opening({ skip }: { skip: () => void }) {
  const [headline] = useState(() => drawHeadline().line)
  const film = useRef<HTMLVideoElement>(null)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  const [muted, setMuted] = useState(!audible.value)
  useLayoutEffect(() => {
    const video = film.current
    if (!video) return
    video.muted = !audible.value
    // Try the score first. A blocked audio track must never stall navigation.
    void video.play().catch(() => {
      if (!video.isConnected) return
      video.muted = true
      setMuted(true)
      void video.play().catch(() => {})
    })
    return () => video.pause()
  }, [])
  const music = () => {
    const video = film.current
    if (!video) return
    video.muted = !video.muted
    setMuted(video.muted)
    void video.play().catch(() => {
      video.muted = true
      setMuted(true)
    })
  }
  return (
    <div class="opening">
      {!reduced && <video ref={film} playsInline src="./harbour.mp4" onEnded={skip} />}
      <Title />
      <div class="opening-headline">{headline}</div>
      <button class="skip-film" aria-label={m.skip} onClick={skip}>
        <small>{m.skip} · Esc</small>
      </button>
      {!reduced && (
        <button class="film-music" onClick={music}>
          {muted ? m.music : m.muteMusic}
        </button>
      )}
    </div>
  )
}

export function Menu({ s, intro = false }: { s?: State; intro?: boolean }) {
  const [opening, setOpening] = useState(intro)
  const [page, setPage] = useState<Page>('root')
  const [ask, setAsk] = useState<{ label: string; run: () => void }>()
  const [draft, setDraft] = useState(() => freshSetup(s && !s.lesson ? s.realm.setup : {...defaultSetup,battle:preferredBattle()}))
  const [saves, setSaves] = useState(() => slots.map((id) => ({ id, data: readSlot(id) })))
  const [names, setNames] = useState(() => saves.map((row) => row.data?.name ?? ''))
  const [saved, setSaved] = useState(-1)
  const [resume] = useState(() => (s ? undefined : readSlot(resumeSlot)))
  // A browser can exit after a manual save without delivering pagehide.
  // Keep the checkpoint's match. A later slot of that same game can carry
  // more progress. Other tabs and imported backups have independent clocks.
  const newer = saves
    .filter(({ data }) => data && (!resume || (resume.gameId && data.gameId === resume.gameId &&
      (data.state.tick > resume.state.tick ||
       (data.state.tick === resume.state.tick && data.time > resume.time)))))
    .sort((a, b) => (resume ? b.data!.state.tick - a.data!.state.tick : 0) || b.data!.time - a.data!.time)[0]
  const latest = newer ?? (resume ? { id: resumeSlot, data: resume } : undefined)
  const dialog = useRef<HTMLDialogElement>(null)
  const returnTo = useRef('')
  const home = !s && page === 'root'
  const outcome = result.value
  const title = page !== 'root' ? pages[page] : outcome && s?.contest?format.result[outcome]:outcome==='draw'?format.draw:outcome ? t[outcome] : s ? t.paused : m.home
  const confirm = (run: () => void, label = t.lose) => setAsk({ run, label })
  const back = () => {
    if (ask) setAsk(undefined)
    else if (page !== 'root') setPage('root')
    else if (s && !outcome) paused.value = false
  }
  useLayoutEffect(() => {
    if (!opening) return
    const skip = () => setOpening(false)
    const timer = setTimeout(skip, introDuration)
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      // The browser would also apply this key to the dialog we just opened.
      e.preventDefault()
      skip()
    }
    window.addEventListener('keydown', key)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('keydown', key)
    }
  }, [opening])
  useLayoutEffect(() => {
    const el = dialog.current
    if (!el) return
    el.showModal()
    return () => el.close()
  }, [opening])
  useLayoutEffect(() => {
    const el = dialog.current
    if (!el) return
    el.scrollTop = 0
    const target =
      page === 'root' && !ask && returnTo.current
        ? el.querySelector<HTMLElement>('[data-page="' + returnTo.current + '"]')
        : null
    ;(target ?? el.querySelector<HTMLElement>('button:enabled,input,select') ?? el).focus({
      preventScroll: true,
    })
  }, [opening, page, ask])
  function link(key: keyof typeof pages) {
    return (
      <button
        data-page={key}
        onClick={() => {
          returnTo.current = key
          setPage(key)
        }}
      >
        {pages[key]}
      </button>
    )
  }
  const start = () => launch(draft)
  const side = s?.realm.setup.faction ?? 0
  if (opening) return <Opening skip={() => setOpening(false)} />
  return (
    <>
      {!s && <div class="harbour-backdrop" />}
      <dialog
        ref={dialog}
        aria-label={title}
        class={'gateway ' + (s ? 'match ' : '') + (home ? 'title-screen' : page)}
        onKeyDown={(e) => {
          // A repeated Escape can close a native dialog even when its
          // cancel event cannot be prevented. Home has no screen behind it.
          if (e.key === 'Escape' && home && !ask) e.preventDefault()
        }}
        onCancel={(e) => {
          e.preventDefault()
          back()
        }}
        onClose={(e) => {
          // System back gestures may close a dialog without a keyboard event.
          const el = e.currentTarget
          if (home && el.isConnected && !el.open) el.showModal()
        }}
      >
        {ask ? (
          <section class="confirm">
            <h2>{ask.label}</h2>
            <button onClick={back}>{t.cancel}</button>
            <button
              class="primary"
              onClick={() => {
                setAsk(undefined)
                ask.run()
              }}
            >
              {t.confirm}
            </button>
          </section>
        ) : (
          <>
            {home ? (
              <Title />
            ) : (
              <header>
                {page !== 'root' && (
                  <button class="return" aria-label={m.back} onClick={back}>
                    {m.back}
                  </button>
                )}
                <h2>{title}</h2>
                {s && page === 'root' && (
                  <small>
                    {pickerNames[side]} · {en.ages[s.court.era]} · {duration(s.tick)} · {captions.currentSeed}{' '}
                    {s.realm.setup.seed} · {format.title[battleType(s.realm.setup)]}
                  </small>
                )}
              </header>
            )}
            {page === 'root' && (
              <>
                {outcome && s && <Results s={s} />}
                <nav>
                  {!s && latest && (
                    <button onClick={() => loadSlot(latest.id)}>
                      {m.resumeSave}
                      <small>
                        {latest.data?.name || pickerNames[latest.data?.state.realm.setup.faction ?? 0]} ·{' '}
                        {duration(latest.data!.state.tick)}
                      </small>
                    </button>
                  )}
                  {!s && link('setup')}
                  {!s && link('academy')}
                  {!s && <button onClick={()=>location.assign('?campaigns')}>{storyText.menu}</button>}
                  {s && !outcome && (
                    <>
                      <button onClick={() => (paused.value = false)}>{t.resume}</button>
                      {link('save')}
                    </>
                  )}
                  {link('load')}
                  {link('vault')}
                  {link('options')}
                  {s ? (
                    <>
                      {link('diagnostics')}
                      <button onClick={() => confirm(() => launch(s.realm.setup))}>{t.restart}</button>
                      {link('setup')}
                      <button onClick={() => confirm(() => launch(), outcome ? t.lose : m.leave)}>
                        {m.home}
                      </button>
                    </>
                  ) : (
                    link('credits')
                  )}
                </nav>
              </>
            )}
            {page === 'academy' && <nav class="chapter-list">{chapters.map(ch=>{
              const begin=()=>launch({...tutorial,tutorial:ch.id,battle:'raids'})
              return <button key={ch.id} onClick={()=>latest?confirm(begin,m.newLesson):begin()}>{ch.title}<small>{ch.detail}</small></button>
            })}</nav>}
            {page === 'credits' && (
              <section>
                <Crest id={2} />
                <h3>{en.title}</h3>
                <p>{m.art}</p>
                <p>{m.voices}</p>
                <p>{m.scores}</p>
                <p>{m.type}</p>
                <p>{m.software}</p>
                <a class="licences" href="./third-party.txt" target="_blank" rel="noopener noreferrer">{m.licences}</a>
              </section>
            )}
            {page === 'setup' && (
              <>
                <SetupPanel x={draft} set={setDraft} start={() => (s ? confirm(start) : start())} />
                {s && (
                  <details>
                    <summary>{m.switch}</summary>
                    {factions
                      .filter((i) => i !== side)
                      .map((alternate) => (
                        <button
                          onClick={() =>
                            confirm(() => launch({ ...s.realm.setup, tutorial: undefined, faction: alternate, rival: side }))
                          }
                        >
                          {playAs[alternate]}
                        </button>
                      ))}
                  </details>
                )}
              </>
            )}
            {page === 'vault' && <VaultPanel close={back} refresh={()=>{
              const rows = slots.map(id=>({id,data:readSlot(id)}))
              setSaves(rows)
              setNames(rows.map(row=>row.data?.name ?? ''))
              setSaved(-1)
            }} />}
            {page === 'options' && <Preferences />}
            {page === 'diagnostics' && s && (
              <>
                <IssueDraft state={s} />
                <Diagnostics state={s} />
                <PlayLog />
              </>
            )}
            {(page === 'load' || page === 'save') && (
              <>
                <p>{!saves.some((row) => row.data) && page === 'load' ? m.noSaves : t.autoInfo}</p>
                <div class="vault-link">{link('vault')}
                  {activeVault.value && <small role="status">{vaultText.status[driveStatus.value]}</small>}
                </div>
                {saves.map(({ id, data }, i) => {
                  const save = () => {
                    if (s && writeSlot(s, id, names[i] || t.slot + ' ' + id)) {
                      setSaved(id)
                      setSaves(saves.map((row) => (row.id === id ? { id, data: readSlot(id) } : row)))
                    }
                  }
                  if (page === 'save' && !id) return null
                  if(!data&&futureSlot(id))return <div class="slot" key={id}><strong>{id?t.slot+' '+id:t.auto}</strong><small>{format.unavailable}</small></div>
                  return (
                    <div class="slot" key={id}>
                      <div>
                        {page === 'save' ? (
                          <input
                            aria-label={t.slot + ' ' + id}
                            placeholder={t.slot + ' ' + id}
                            maxLength={32}
                            value={names[i]}
                            onInput={(e) => {
                              const next = [...names]
                              next[i] = e.currentTarget.value
                              setNames(next)
                              setSaved(-1)
                            }}
                          />
                        ) : (
                          <strong>{id ? data?.name || t.slot + ' ' + id : t.auto}</strong>
                        )}
                        <small>
                          {data
                            ? [
                                pickerNames[data.state.realm.setup.faction ?? 0],
                                dynastyText.maps[data.state.realm.setup.terrain ?? 0],
                                format.title[battleType(data.state.realm.setup)],
                                en.ages[data.state.court.era],
                                duration(data.state.tick),
                                new Date(data.time).toLocaleString(),
                              ].join(' · ')
                            : t.empty}
                        </small>
                      </div>
                      {page === 'save' ? (
                        <button onClick={() => (data ? confirm(save, t.replace) : save())}>
                          {saved === id ? t.saved : t.save}
                        </button>
                      ) : (
                        <button
                          disabled={!data}
                          onClick={() => (s ? confirm(() => loadSlot(id)) : loadSlot(id))}
                        >
                          {t.load}
                        </button>
                      )}
                    </div>
                  )
                })}
              </>
            )}
          </>
        )}
        {unsupported.value && <p role="alert">{format.unavailable}</p>}
        {storageError.value && <p role="alert">{t.error}</p>}
      </dialog>
    </>
  )
}
