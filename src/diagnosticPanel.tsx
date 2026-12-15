import { useState } from 'preact/hooks'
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
export function Diagnostics({ state }: { state?: State }) {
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
                  await download(state)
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
