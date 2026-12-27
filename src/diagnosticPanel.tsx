import { useRef, useState } from 'preact/hooks'
import { battleType } from './data/modes'
import { settings } from './data/harbour'
import { activeLog } from './telemetry'
import { format } from './i18n/modes'
import { pickerNames } from './i18n/registry'
import { dynastyText } from './i18n/dynasty'
import { captions } from './i18n/realm'
import { menu } from './i18n/menu'
import { diagnosticsText as t } from './i18n/diagnostics'
import type { State } from './sim/harbour'
import { current, download, mark, message, monitoring, overlay, reset, revision, toggle } from './monitor'
import './diagnostics.css'

export function PerformanceOverlay() {
  void revision.value
  const mode = overlay.value
  const row = current().last
  const text = message()
  if (!monitoring.value || (!text && !mode)) return null
  return (
    <div class="perf-overlay">
      {text && <div>{text}</div>}
      {mode > 0 &&
        (row ? (
          <>
            <strong>
              {row.fps.toFixed(1)} {t.fps}
            </strong>
            {mode === 2 && (
              <>
                <div>
                  {t.calls} · {row.calls}
                </div>
                <div>
                  {t.triangles} · {row.triangles}
                </div>
                <div>
                  {t.simulation} · {(row.simulationMs / Math.max(1, row.ticks)).toFixed(2)} {t.ms}
                </div>
                <div>
                  {t.draw} · {(row.drawMs / row.frames).toFixed(1)} {t.ms}
                </div>
                <div>
                  {t.soldiers} · {row.soldiers}
                </div>
              </>
            )}
          </>
        ) : (
          t.waiting
        ))}
    </div>
  )
}
export function IssueDraft({ state }: { state: State }) {
  const field = useRef<HTMLTextAreaElement>(null)
  const [notice, setNotice] = useState('')
  const setup = state.realm.setup
  const seconds = Math.floor(state.tick / settings.tick)
  // Use only fixed game labels and numeric settings. Never include a URL,
  // local slot name, file handle, account details or previous play logs.
  const values = [
    document.querySelector('#revision')?.textContent,
    activeLog()?.id,
    Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0'),
    pickerNames[setup.faction ?? 0],
    pickerNames[setup.rival ?? 0],
    format.title[battleType(setup)],
    captions.modes[setup.mode],
    menu.levels[state.war.difficulty],
    dynastyText.maps[setup.terrain ?? 0],
    setup.seed,
  ]
  const draft =
    t.fieldsReport.map((label, i) => label + ' · ' + (values[i] ?? '–')).join('\n') +
    '\n\n' +
    t.blanks.join('\n\n')
  return (
    <details class="issue-draft">
      <summary>{t.prepare}</summary>
      <p>{t.share}</p>
      <textarea
        aria-label={t.draft}
        ref={field}
        readOnly
        rows={8}
        value={draft}
        onFocus={(e) => e.currentTarget.select()}
      />
      <div class="perf-actions">
        <button
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(draft)
              setNotice(t.copied)
            } catch {
              field.current?.focus()
              field.current?.select()
              if (field.current) field.current.scrollTop = 0
              setNotice(t.manual)
            }
          }}
        >
          {t.copy}
        </button>
        <a
          href="https://github.com/qoedk/slayer-i-barely-know-her/issues/new?template=gameplay.md"
          rel="noopener noreferrer"
          target="_blank"
        >
          {t.issues}
        </a>
      </div>
      <span role="status">{notice}</span>
    </details>
  )
}

export function Diagnostics({ state }: { state?: State }) {
  const [hardware, setHardware] = useState(false)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false)
  void revision.value
  const log = current()
  return (
    <details class="perf-panel">
      <summary>{t.title}</summary>
      <p>{t.note}</p>
      <label>
        {t.monitor}
        <input type="checkbox" checked={monitoring.value} onChange={toggle} />
      </label>
      <label>
        {t.overlay}
        <select
          disabled={!monitoring.value}
          value={overlay.value}
          onChange={(e) => (overlay.value = Number(e.currentTarget.value))}
        >
          {t.modes.map((name, i) => (
            <option key={i} value={i}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <p>{t.help}</p>
      {state && (
        <>
          <div class="perf-stats">
            <span>
              {t.fps} · {log.last?.fps.toFixed(1) ?? '–'}
            </span>
            <span>
              {t.average} · {log.average.toFixed(1)}
            </span>
            <span>
              {t.seconds} · {Math.round(log.duration / 1000)}
            </span>
            <span>
              {t.incidents} · {log.incidentCount}
            </span>
          </div>
          <label>
            {t.hardware}
            <input
              type="checkbox"
              checked={hardware}
              onChange={(e) => setHardware(e.currentTarget.checked)}
            />
          </label>
          <div class="perf-actions">
            <button disabled={!monitoring.value || busy} onClick={mark}>
              {t.mark}
            </button>
            <button disabled={busy} onClick={reset}>
              {t.reset}
            </button>
            <button
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setError(false)
                try {
                  await download(state, hardware)
                } catch {
                  setError(true)
                } finally {
                  setBusy(false)
                }
              }}
            >
              {busy ? t.busy : t.save}
            </button>
          </div>
          {error && <p role="alert">{t.error}</p>}
        </>
      )}
    </details>
  )
}
