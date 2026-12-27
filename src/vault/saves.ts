import { factions } from '../data/dynasty'
import { mapSlugs } from '../data/landscapes'
import { gowns, rules, styles, wigs } from '../data/expansion'
import { decode, futureSave, slotKey, slots } from '../match'
import { profileKey } from '../profile'
import type { Profile } from '../sim/court'
import { maxFile } from './crypto'

export type Entry = { slot: number; save: string; profile?: Profile }
export type Archive = { format: 1; revision: number; entries: Entry[] }
export type Options = { names: boolean; profile: boolean }

function cleanProfile(p: Profile, names: boolean): Profile {
  if (
    !p ||
    typeof p.name !== 'string' ||
    typeof p.beard !== 'boolean' ||
    !styles.includes(p.style) ||
    !wigs.includes(p.wig) ||
    !['she', 'he', 'they'].includes(p.pronouns) ||
    !Number.isSafeInteger(p.renown) ||
    p.renown < 0 ||
    !Array.isArray(p.owned) ||
    p.owned.length > Object.keys(gowns).length ||
    !p.owned.includes(p.gown) ||
    !p.owned.every((g) => typeof g === 'string' && Object.hasOwn(gowns, g))
  )
    throw Error()
  return {
    name: names ? p.name.slice(0, rules.nameLength) : '',
    pronouns: p.pronouns,
    style: p.style,
    wig: p.wig,
    beard: p.beard,
    renown: p.renown,
    owned: p.owned,
    gown: p.gown,
  }
}
function slotData(raw: string) {
  if (typeof raw !== 'string' || raw.length > maxFile) throw Error()
  const data = decode(raw)
  const s = data.state
  const setup = s.realm.setup
  if (
    typeof data.name !== 'string' ||
    data.name.length > 128 ||
    !Number.isSafeInteger(data.time) ||
    data.time < 0 ||
    data.time > 8640000000000000 ||
    !Number.isSafeInteger(setup.seed) ||
    ![0, 1, 2].includes(setup.mode) ||
    ![0, 1, 2, 3].includes(setup.temper) ||
    ![0, 1, 2, 3].includes(setup.speed) ||
    !Number.isInteger(setup.terrain ?? 0) ||
    !mapSlugs[setup.terrain ?? 0] ||
    !factions.includes(setup.faction ?? 0) ||
    !factions.includes(setup.rival ?? 0) ||
    ![
      s.sites,
      s.workers,
      s.realm.ships,
      s.realm.works,
      s.war.army,
      s.war.guards,
      s.realm.towns,
      s.nodes,
      s.court.projects,
    ].every((list) => Array.isArray(list) && list.length < 20000) ||
    !s.workers.every((w, i) => w?.id === i && w.job && w.position && Array.isArray(w.path)) ||
    !s.war.yrsa ||
    !s.stock ||
    s.tick < 0 ||
    ![0, 1, 2, 3].includes(s.court.era)
  )
    throw Error()
  cleanProfile(s.court.profile, true)
  return data
}
export function localEntry(slot: number, options: Options, storage: Storage = localStorage): Entry {
  if (!slots.includes(slot)) throw Error()
  const raw = storage.getItem(slotKey(slot))
  if (!raw) throw Error()
  const data = slotData(raw)
  const profile = options.profile && storage.getItem(profileKey(data.state.realm.setup.faction ?? 0))
  const save = JSON.parse(raw)
  delete save.gameId
  save.name = options.names ? data.name : ''
  save.state.court.profile = cleanProfile(data.state.court.profile, options.names)
  return {
    slot,
    save: JSON.stringify(save),
    profile: profile ? cleanProfile(JSON.parse(profile), options.names) : undefined,
  }
}
export function parseArchive(raw: string): Archive {
  if (raw.length > maxFile) throw Error()
  const a = JSON.parse(raw) as Archive
  if (
    a.format !== 1 ||
    !Number.isSafeInteger(a.revision) ||
    a.revision < 1 ||
    !Array.isArray(a.entries) ||
    !a.entries.length ||
    a.entries.length > slots.length ||
    new Set(a.entries.map((e) => e.slot)).size !== a.entries.length
  )
    throw Error()
  return {
    format: 1,
    revision: a.revision,
    entries: a.entries.map((e) => {
      if (!slots.includes(e.slot)) throw Error()
      const data = slotData(e.save)
      if (data.gameId !== undefined) throw Error()
      return { slot: e.slot, save: e.save, profile: e.profile ? cleanProfile(e.profile, true) : undefined }
    }),
  }
}
export function restoreEntry(
  entry: Entry,
  dest: number,
  previous: string | null,
  previousProfile?: string | null,
  storage: Storage = localStorage,
) {
  if (!slots.includes(dest) || !slots.includes(entry.slot)) throw Error()
  if (futureSave(previous)) throw Error()
  const data = slotData(entry.save)
  if (data.gameId !== undefined) throw Error()
  const key = slotKey(dest)
  const profile = profileKey(data.state.realm.setup.faction ?? 0)
  if (
    storage.getItem(key) !== previous ||
    (previousProfile !== undefined && storage.getItem(profile) !== previousProfile)
  )
    throw Error()
  const next =
    entry.profile && previousProfile !== undefined
      ? JSON.stringify(cleanProfile(entry.profile, true))
      : undefined
  storage.setItem(key, entry.save)
  try {
    if (next) storage.setItem(profile, next)
  } catch (error) {
    if (previous === null) storage.removeItem(key)
    else storage.setItem(key, previous)
    throw error
  }
}
