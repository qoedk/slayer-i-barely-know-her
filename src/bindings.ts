import { signal } from '@preact/signals'
import { defaultKeys, type Action } from './data/keys'
import { controlText as t } from './i18n/keys'

const storage = 'ravenfjord.keys.1'
type Bindings = Record<Action, string>
export const actions = Object.keys(defaultKeys) as Action[]
export function assignable(key: string) {
  return key === 'home' || (/^\p{L}$/u.test(key) && !['w', 'a', 's', 'd'].includes(key))
}
function read(): Bindings {
  try {
    const saved = JSON.parse(localStorage.getItem(storage) ?? '{}') as Partial<Bindings>
    const next = { ...defaultKeys }
    const seen = new Set<string>()
    for (const action of actions) {
      const key = saved[action] ?? next[action]
      if (typeof key !== 'string' || key!==key.toLowerCase() || (key && (!assignable(key) || seen.has(key)))) return { ...defaultKeys }
      next[action] = key
      seen.add(key)
    }
    return next
  } catch {
    return { ...defaultKeys }
  }
}

export const bindings = signal(read())
export const owner = (key: string) => (key ? actions.find((a) => bindings.value[a] === key) : undefined)
export function actionKey(raw: string) {
  const action = owner(raw)
  if (action) return defaultKeys[action]
  return assignable(raw) ? '' : raw
}
export function display(action: Action) {
  const key = bindings.value[action]
  return key === 'home' ? 'Home' : key.toUpperCase()
}
export function hint(action: Action, label: string) {
  const key = display(action)
  return label.replace(/ \([A-Z]\)/, '') + (key ? ' (' + key + ')' : '')
}
export function saveKeys(next: Bindings) {
  bindings.value = next
  try {
    localStorage.setItem(storage, JSON.stringify(next))
  } catch {
    return t.session
  }
  return ''
}

export function instructions(text: string) {
  return text.replace(/\b(Home|[PBCUM])\b/g, (key) => {
    const action = actions.find((a) => defaultKeys[a] === key.toLowerCase())
    return action ? display(action) || t.actions[action] : key
  })
}
