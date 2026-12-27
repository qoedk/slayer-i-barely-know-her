import { useState } from 'preact/hooks'
import { actions, assignable, bindings, display, owner, saveKeys } from './bindings'
import { defaultKeys, type Action } from './data/keys'
import { controlText as t } from './i18n/keys'

export function BindingEditor() {
  const [capture, setCapture] = useState<Action>()
  const [message, show] = useState('')
  function change(action: Action, key: string) {
    const other = owner(key)
    if (other && other !== action) return show(t.conflict + t.actions[other])
    show(saveKeys({ ...bindings.value, [action]: key }))
    setCapture(undefined)
  }
  return (
    <section class="bindings">
      <p role="status">{message || t.invalid}</p>
      {actions.map((action) => (
        <div key={action}>
          <span>{t.actions[action]}</span>
          <button
            type="button"
            aria-label={t.actions[action]}
            aria-pressed={capture === action}
            onClick={(event) => {
              // WebKit can leave the previous control focused after a click.
              // Capture the next key on the action the player actually chose.
              event.currentTarget.focus({ preventScroll: true })
              setCapture(action)
              show('')
            }}
            onBlur={() => setCapture(undefined)}
            onKeyDown={(e) => {
              if (capture !== action || e.key === 'Tab') return
              e.stopPropagation()
              if (e.metaKey || e.ctrlKey || e.altKey || e.isComposing) return
              e.preventDefault()
              if (e.repeat) return
              if (e.key === 'Escape') {
                setCapture(undefined)
                show('')
                return
              }
              const key = e.key.toLowerCase()
              if (!assignable(key)) return show(t.invalid)
              change(action, key)
            }}
          >
            {capture === action ? t.capture : display(action) || t.empty}
          </button>
          <button
            type="button"
            aria-label={t.clear + ' ' + t.actions[action]}
            onClick={() => change(action, '')}
          >
            {t.clear}
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => {
          setCapture(undefined)
          show(saveKeys({ ...defaultKeys }))
        }}
      >
        {t.reset}
      </button>
    </section>
  )
}
