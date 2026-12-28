import { useLayoutEffect, useRef } from 'preact/hooks'
import { en } from './i18n/en'
import { menu } from './i18n/menu'
import { launch, retryGame, storageError } from './match'

import { signal } from '@preact/signals'

export type GraphicsIssue = keyof typeof en.graphicsIssues
type Failure = { code: GraphicsIssue; summary?: string; disabled: boolean }
export const graphicsIssue = signal<Failure | undefined>(undefined)
export const graphicsDetails = signal('')

export function Recovery({ problem, started }: { problem: 'lost' | 'load' | 'renderer'; started: boolean }) {
  const issue = problem === 'renderer' ? graphicsIssue.value : undefined
  const hint = issue?.disabled
    ? en.graphicsDisabled
    : issue?.code.endsWith('-SHADER')
      ? en.graphicsShaderHelp
      : issue?.code.startsWith('GL1-') && issue.code !== 'GL1-CONTEXT'
        ? en.graphicsUpgrade
        : en.graphicsHelp
  const box = useRef<HTMLDialogElement>(null)
  useLayoutEffect(() => {
    const dialog = box.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog
      ref={box}
      class="restore-game"
      aria-labelledby="recovery-issue"
      aria-describedby={issue ? 'recovery-description' : undefined}
      onCancel={(e) => e.preventDefault()}
    >
      <h2 id="recovery-issue">
        {problem === 'lost' ? en.lost : problem === 'load' ? en.loadFailed : started ? en.graphicsStopped : en.error}
      </h2>
      {issue && (
        <div id="recovery-description">
          <p>{en.graphicsIssues[issue.code]}</p>
          <p>{hint}</p>
          {issue.summary && <div class="shader-state">{issue.summary}</div>}
          <samp>{issue.code} · {document.querySelector('#revision')?.textContent}</samp>
        </div>
      )}
      {problem === 'renderer' && graphicsDetails.value && (
        <details>
          <summary>{en.graphicsDetails}</summary>
          <pre>{graphicsDetails.value}</pre>
        </details>
      )}
      {storageError.value && <p role="alert">{en.noSave}</p>}
      <button autofocus onClick={() => retryGame(started)}>{started ? en.reload : en.retry}</button>
      <button onClick={() => launch()}>{menu.home}</button>
    </dialog>
  )
}
