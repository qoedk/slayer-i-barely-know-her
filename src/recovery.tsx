import { useLayoutEffect, useRef } from 'preact/hooks'
import { en } from './i18n/en'
import { menu } from './i18n/menu'
import { launch, retryGame, storageError } from './match'

import { signal } from '@preact/signals'

export const graphicsDetails = signal('')

export function Recovery({ problem, started }: { problem: 'lost' | 'load' | 'renderer'; started: boolean }) {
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
      onCancel={(e) => e.preventDefault()}
    >
      <h2 id="recovery-issue">
        {problem === 'lost' ? en.lost : problem === 'load' ? en.loadFailed : en.error}
      </h2>
      {problem !== 'lost' && graphicsDetails.value && <pre>{graphicsDetails.value}</pre>}
      {storageError.value && <p role="alert">{en.noSave}</p>}
      <button onClick={() => retryGame(started)}>{started ? en.reload : en.retry}</button>
      <button onClick={() => launch()}>{menu.home}</button>
    </dialog>
  )
}
