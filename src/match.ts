import { resources } from './data/settlement'
import { restoreProduction } from './sim/production'
import { ruse } from './sim/shinobi'
import { rules } from './data/expansion'
import { warlord } from './data/battle'
import {courtFor} from './i18n/registry'
import {factionSlug,otherFaction,house} from './data/dynasty'
import { dynastyState } from './sim/dynasty'
import { signal } from '@preact/signals'
import { settings } from './data/harbour'
import { start, type State } from './sim/harbour'
import { restore } from './profile'
import { realm, standard, type Setup } from './sim/realm'
import { mapSlugs } from './data/landscapes'
import { generate, length } from './sim/terrain'

export const aftermath = signal(false)
export const paused = signal(false),
  result = signal<'victory' | 'defeat' | ''>(''),
  clean = signal(false),
  storageError = signal(false)
const prefix = 'ravenfjord.saga.2.',
  pending = prefix + 'pending'
const optionsKey = prefix + 'options'
const homeKey = prefix + 'home'
export const defaultSetup = { ...standard, temper: warlord.defaultTemper }

// Only a reload of the current match should reuse its setup. A fresh visit
// in the same tab still gets the title screen.
export function entry() {
  const params = new URLSearchParams(location.search)
  const shortcut = factionSlug(params.get('faction')) !== undefined ||
    /^\d{1,6}$/.test(params.get('seed') ?? '') || mapSlugs.includes(params.get('terrain') ?? '')
  try {
    clean.value = localStorage.getItem(prefix + 'clean') === 'yes'
    const home = sessionStorage.getItem(homeKey)
    sessionStorage.removeItem(homeKey)
    if (shortcut || sessionStorage.getItem(pending) !== null) return 'play'
    if (home) return 'home'
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    if (navigation?.type === 'reload' && sessionStorage.getItem(optionsKey)) return 'play'
  } catch {
    storageError.value = true
  }
  return shortcut ? 'play' : 'intro'
}
export function launch(setup?: Setup) {
  try {
    if (setup) sessionStorage.setItem(optionsKey, JSON.stringify(setup))
    else {
      sessionStorage.removeItem(optionsKey)
      sessionStorage.setItem(homeKey, 'yes')
    }
    location.reload()
  } catch {
    storageError.value = true
  }
}
export const slots = [1, 2, 3, 0]
export function snapshot(s: State, name: string) {
  return JSON.stringify({
    name,
    time: Date.now(),
    homeMax: rules.homeHP,
    state: {
      ...s,
      chart: Array.from(s.chart),
      memory: Array.from(s.memory),
      notices: [],
      war: { ...s.war, events: [] },
    },
  })
}
export function decode(raw: string) {
  const data = JSON.parse(raw) as { name: string; time: number; homeMax?: number; state: State }
  const s = data.state
  if (
    s.chart.length !== length ||
    s.memory.length !== length ||
    !s.war.town ||
    !s.court.profile ||
    !s.workers.length ||
    !Number.isSafeInteger(s.tick)
  )
    throw Error()
  // Preserve the fraction of health remaining when loading pre-fortification saves.
  const previous = data.homeMax ?? rules.legacyHomeHP
  if (previous !== rules.homeHP) s.war.homeHP = Math.ceil((s.war.homeHP * rules.homeHP) / previous)
  s.war.ruse ??= ruse()
  s.war.enemyRuse ??= ruse()
  s.war.hallDamage ??= 0
  // Old Court studies had no workplace. Return their payment without changing completed studies.
  s.court.projects = (s.court.projects ?? []).filter(job => {
    if (job.action !== 'research' || job.library !== undefined) return true
    for (const k of resources) s.stock[k] += job.paid[k]
    return false
  })
  s.war.town.surveyed ??= []
  s.rallies ??= {}
  s.realm ??= realm(standard)
  s.realm.setup.starts ??= 0
  house(s.realm.setup.faction)
  house(s.realm.setup.rival)
  s.realm.recruits ??= []
  restoreProduction(s)
  s.realm.path ??= dynastyState()
  s.chart = Uint8Array.from(s.chart)
  s.memory = Uint8Array.from(s.memory)
  return data
}
export function readSlot(id: number) {
  try {
    const raw = localStorage.getItem(prefix + id)
    return raw ? decode(raw) : undefined
  } catch {
    return undefined
  }
}
export function writeSlot(s: State, id: number, name: string) {
  try {
    localStorage.setItem(prefix + id, snapshot(s, name))
    storageError.value = false
    return true
  } catch {
    storageError.value = true
    return false
  }
}
export function loadSlot(id: number) {
  try {
    if (!readSlot(id)) throw Error()
    sessionStorage.setItem(pending, String(id))
    location.reload()
  } catch {
    storageError.value = true
  }
}
// Resolve randomness once at the browser boundary. Replays, restarts and
// reloads use the recorded seed, even when the player never opens setup.
export const rollSeed = () => 1 + Math.floor(Math.random() * 999999)
export function newMatch() {
  let s: State | undefined
  const defaults = defaultSetup
  try {
    // Consume the shortcut once so a later restart or save load keeps its own faction.
    const url = new URL(location.href)
    const side = factionSlug(url.searchParams.get('faction'))
    const requested = url.searchParams.get('seed')
    const explicit = requested !== null && /^\d{1,6}$/.test(requested)
    const map = mapSlugs.indexOf(url.searchParams.get('terrain') ?? '')
    if (side !== undefined || explicit || map >= 0) {
      const terrain = Math.max(0, map)
      sessionStorage.setItem(optionsKey, JSON.stringify({
        ...defaults, terrain, faction: side, rival: factionSlug(url.searchParams.get('rival')) ?? otherFaction(side),
        seed: explicit ? Number(requested) : rollSeed(),
      }))
      url.searchParams.delete('seed')
      url.searchParams.delete('rival')
      url.searchParams.delete('terrain')
      url.searchParams.delete('faction')
      history.replaceState(history.state, '', url)
    }
    clean.value = localStorage.getItem(prefix + 'clean') === 'yes'
    const key = sessionStorage.getItem(pending)
    sessionStorage.removeItem(pending)
    if (key !== null) {
      const saved = readSlot(Number(key))
      if (saved) s = saved.state
      else storageError.value = true
    }
    if (!s) {
      const options = sessionStorage.getItem(optionsKey)
      s = start(options ? JSON.parse(options) : { ...defaults, seed: rollSeed() })
      sessionStorage.setItem(optionsKey, JSON.stringify(s.realm.setup))
    }
  } catch {
    storageError.value = true
  }
  s ??= start({ ...defaults, seed: rollSeed() })
  // Keep the persistent wardrobe and wallet, but restore the saved gameplay perk.
  generate(
    s.realm.setup.seed,
    s.realm.works.filter((a) => a.kind === 'bridge'),
    s.realm.matched ? s.realm.setup.mode : 0,
    !s.realm.matched,
    s.realm.setup.terrain,
    s.realm.setup.starts,
  )
  if (!s.court.profile.name) {
    const court=courtFor(s.realm.setup.faction)
    s.court.profile.name = court.queen.profileName
    s.court.profile.beard = court.queen.design.beard
    s.court.profile.wig = court.queen.design.wig
  }
  const style = s.court.profile.style
  restore(s.court.profile, s.realm.setup.faction)
  if (s.tick) s.court.profile.style = style
  return s
}
export function toggleClean() {
  clean.value = !clean.value
  try {
    localStorage.setItem(prefix + 'clean', clean.value ? 'yes' : 'no')
  } catch {
    storageError.value = true
  }
}
export function checkMatch(s: State) {
  if (!s.war.homeHP) result.value = 'defeat'
  else if (!s.war.town.hall && !s.verdict && s.realm.towns.every((t) => t.ally || !t.hp)) result.value = 'victory'
  else if (s.tick % (settings.tick * 120) === 0) writeSlot(s, 0, '')
}
