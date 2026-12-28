import { signal } from '@preact/signals'
import { graphicsModes, type GraphicsMode } from './data/graphics'

const preference = 'ravenfjord.graphics'

function initialMode(): GraphicsMode {
  try {
    if (new URLSearchParams(location.search).has('xbox')) return 'xbox'
    if (new URLSearchParams(location.search).has('safe')) return 'safe'
    const saved = localStorage.getItem(preference)
    if (graphicsModes.some((mode) => mode === saved)) return saved as GraphicsMode
  } catch {
    /* Storage can be disabled in an embedded browser. */
  }
  return 'high'
}

export const graphicsMode = signal<GraphicsMode>(initialMode())

export function setGraphicsMode(mode: GraphicsMode) {
  graphicsMode.value = mode
  try {
    localStorage.setItem(preference, mode)
  } catch {
    /* Keep the choice for this session. */
  }
}
