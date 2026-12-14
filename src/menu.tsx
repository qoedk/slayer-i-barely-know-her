import { SetupPanel } from './realm'
import { useState } from 'preact/hooks'
import { settings } from './data/harbour'
import type { State } from './sim/harbour'
import {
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
const duration = (tick: number) =>
  Math.floor(tick / settings.tick / 60) + 'm ' + Math.floor((tick / settings.tick) % 60) + 's'
export function Menu({ s }: { s: State }) {
  const [ask, setAsk] = useState<{ label: string; run: () => void }>()
  const [saved, setSaved] = useState(-1)
  const [names, setNames] = useState(() => slots.map((i) => readSlot(i)?.name ?? ''))
  const w = s.war,
    win = result.value === 'victory'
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
        {win ? (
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
            <SetupPanel setup={s.realm.setup} confirm={confirm} />
            <label>
              <input type="checkbox" checked={clean.value} onChange={toggleClean} />
              {t.clean}
            </label>
          </>
        )}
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
              <button
                onClick={() =>
                  confirm(() => {
                    sessionStorage.setItem('ravenfjord.saga.2.options', JSON.stringify(s.realm.setup))
                    location.reload()
                  })
                }
              >
                {t.restart}
              </button>
              {!result.value && <button onClick={() => (paused.value = false)}>{t.resume}</button>}
            </>
          )}
        </footer>
      </section>
    </div>
  )
}
