// Each court keeps its own queen. Horizon's key predates the later courts, so it stays as it was.
const factionKey = (id: number) => ['', '.horizon', '.amazons', '.samurai', '.jaguar'][id] ?? ''
import { gowns, rules, styles, wigs } from './data/expansion'
import type { Gown, Profile } from './sim/court'
const key = 'ravenfjord.royal.v1'
export function restore(p: Profile, faction = 0) {
  try {
    const saved: Partial<Profile> | null = JSON.parse(
      localStorage.getItem(key + factionKey(faction)) ?? 'null',
    )
    if (!saved) return
    if (typeof saved.name === 'string') p.name = saved.name.trim().slice(0, rules.nameLength)
    if (saved.pronouns && ['she', 'he', 'they'].includes(saved.pronouns)) p.pronouns = saved.pronouns
    if (saved.style && styles.includes(saved.style)) p.style = saved.style
    if (saved.wig && wigs.includes(saved.wig)) p.wig = saved.wig
    if (typeof saved.beard === 'boolean') p.beard = saved.beard
    if (Number.isSafeInteger(saved.renown) && saved.renown! >= 0) p.renown = saved.renown!
    if (Array.isArray(saved.owned))
      p.owned = (Object.keys(gowns) as Gown[]).filter((g) => g === 'fjord' || saved.owned!.includes(g))
    if (saved.gown && p.owned.includes(saved.gown)) p.gown = saved.gown
  } catch {
    /* Ignore damaged saves and storage restrictions. */
  }
}
export function persist(profile: Profile, faction = 0) {
  let last = ''
  return () => {
    const value = JSON.stringify(profile)
    if (value === last) return
    last = value
    try {
      localStorage.setItem(key + factionKey(faction), value)
      return true
    } catch {
      return false
    }
  }
}
