import { Diagnostics } from './diagnosticPanel'
import {pickerNames,playAs} from './i18n/registry'
import {factions} from './data/dynasty'
import { SetupPanel } from './realm'
import { useState } from 'preact/hooks'
import { settings } from './data/harbour'
import type { State } from './sim/harbour'
import {
  aftermath,
  clean,
  toggleClean,
  loadSlot,
  paused,
  readSlot,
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
export function Menu({ s }: { s: State }) {
  const [ask, setAsk] = useState<{ label: string; run: () => void }>()
  const [saved, setSaved] = useState(-1)
  const [names, setNames] = useState(() => slots.map((i) => readSlot(i)?.name ?? ''))
  const w = s.war,
    win = result.value === 'victory'
  const side=s.realm.setup.faction??0
  const restart = (setup: State['realm']['setup']) => {
    sessionStorage.setItem('ravenfjord.saga.2.options', JSON.stringify(setup))
    location.reload()
  }
  const confirm = (run: () => void, label = t.lose) => setAsk({ run, label })
  return (
    <div class="court-veil match">
      <section role="dialog" class="royal-panel council">
        <header>
          <Crest id={win ? 3 : s.court.era} />
          <h2>
            {result.value ? t[result.value] : t.paused}
            <small>
              {en.ages[s.court.era]} · {duration(s.tick)}
            </small>
          </h2>
        </header>
        {result.value && (
          <>
            <button
              class="verdict"
              onClick={() => {
                paused.value = false
                aftermath.value = true
              }}
            >
              {t.aftermath}
            </button>
            <p>{win ? t.winLine : t.lossLine}</p>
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
        {win && s.captured ? (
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
        ) : (
          <>
            {factions.filter(i=>i!==side).map(alternate=><button
              class="verdict"
              title={pickerNames[alternate]}
              onClick={() =>
                confirm(() => restart({ ...s.realm.setup, faction: alternate, rival:side }))
              }
            >
              {playAs[alternate]}
            </button>)}
            <SetupPanel setup={s.realm.setup} confirm={confirm} />
            <h3>{t.autoInfo}</h3>
            {slots.map((id, i) => {
              const slot = readSlot(id)
              const save = () => {
                if (writeSlot(s, id, names[i] || t.slot + ' ' + id)) setSaved(id)
              }
              return (
                <div class="slot">
                  <div>
                    {id ? (
                      <input
                        aria-label={t.slot + ' ' + id}
                        value={names[i]}
                        maxLength={32}
                        placeholder={t.slot + ' ' + id}
                        onInput={(e) => {
                          const n = [...names]
                          n[i] = e.currentTarget.value
                          setNames(n)
                          setSaved(-1)
                        }}
                      />
                    ) : (
                      t.auto
                    )}
                    <small>
                      {slot
                        ? new Date(slot.time).toLocaleString() +
                          ' · ' +
                          duration(slot.state.tick) +
                          ' · ' +
                          en.ages[slot.state.court.era]
                        : t.empty}
                    </small>
                  </div>
                  {id > 0 && !result.value && (
                    <button onClick={() => (slot ? confirm(save, t.replace) : save())}>
                      {saved === id ? t.saved : t.save}
                    </button>
                  )}
                  <button disabled={!slot} onClick={() => confirm(() => loadSlot(id))}>
                    {t.load}
                  </button>
                </div>
              )
            })}
            <label>
              <input type="checkbox" checked={clean.value} onChange={toggleClean} />
              {t.clean}
            </label>
          </>
        )}
        <Diagnostics state={s} />
        <PlayLog />
        {storageError.value && <p>{t.error}</p>}
        <footer>
          {ask ? (
            <>
              {ask.label}
              <button
                onClick={() => {
                  ask.run()
                  setAsk(undefined)
                }}
              >
                {t.confirm}
              </button>
              <button onClick={() => setAsk(undefined)}>{t.cancel}</button>
            </>
          ) : (
            <>
              <button onClick={() => confirm(() => restart(s.realm.setup))}>{t.restart}</button>
              {!result.value && <button onClick={() => (paused.value = false)}>{t.resume}</button>}
            </>
          )}
        </footer>
      </section>
    </div>
  )
}
