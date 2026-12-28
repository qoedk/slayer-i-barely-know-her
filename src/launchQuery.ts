import { graphicsTestSeed } from './data/graphics'

// Expand controller-friendly flags before the menu, match and renderer read
// the query. A bare shortcut starts the same test as the old seed=73 links.
export function launchQuery(search: string) {
  const params = new URLSearchParams(search)
  let shortcut = false
  let code = ''
  let seed = ''
  for (const [key, value] of [...params]) {
    if (value) continue
    const token = /^(x1?|w1)?(?:s(\d{1,6}))?$/i.exec(key)
    if (!key || !token) continue
    shortcut = true
    params.delete(key)
    const mode = token[1]?.toLowerCase()
    if (mode) {
      params.set('xbox', '')
      if (mode !== 'x') params.set('webgl1', '')
      if (!code || mode !== 'x') code = mode
    }
    if (token[2]) seed = token[2]
  }
  if (!shortcut || params.has('menu')) return { params, short: '' }
  if (!params.has('seed') && !params.has('game')) params.set('seed', seed || String(graphicsTestSeed))

  // Custom setups keep their ordinary game address. Only compact test
  // launches can be described completely by the short code.
  const compact = [...params.keys()].every((k) => ['xbox', 'webgl1', 'seed', 'game'].includes(k))
  if (!compact || (!code && (params.has('xbox') || params.has('webgl1')))) return { params, short: '' }
  if (code === 'x' && params.has('webgl1')) code = 'x1'
  const digits = params.get('seed') ?? seed
  if (digits && !/^\d{1,6}$/.test(digits)) return { params, short: '' }
  const suffix = digits && (!code || digits !== String(graphicsTestSeed)) ? 's' + digits : ''
  return { params, short: code + suffix }
}
