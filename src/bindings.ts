import { signal } from '@preact/signals'
import { defaultKeys, type Action } from './data/keys'
import { controlText as t } from './i18n/keys'

const storage = 'ravenfjord.keys.1'
type Bindings = Record<Action, string>
export const actions = Object.keys(defaultKeys) as Action[]
export function assignable(key: string) {
  return key === 'home' || (/^\p{L}$/u.test(key) && !['w', 'a', 's', 'd'].includes(key))
}
// Apply saved assignments first. A newly added command starts unbound if
// a player was already using its default for another action.
export function readKeys(saved: Partial<Bindings>): Bindings {
  const next = { ...defaultKeys }
  const seen = new Set<string>()
  for (const action of actions) {
    if (!Object.hasOwn(saved, action)) continue
    const key = saved[action]
    if (typeof key !== 'string' || key !== key.toLowerCase() || (key && (!assignable(key) || seen.has(key))))
      return { ...defaultKeys }
    next[action] = key
    seen.add(key)
  }
  for (const action of actions) if (!Object.hasOwn(saved, action) && seen.has(next[action])) next[action] = ''
  return next
}
function read(): Bindings {
  try {
    return readKeys(JSON.parse(localStorage.getItem(storage) ?? '{}'))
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
