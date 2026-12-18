import axiom from './civilisations/axiom'
import pelagia from './civilisations/pelagia'
import fae from './civilisations/fae'
import { ownsArchitecture } from '../data/architecture'
import { factions, house, houses, type House } from '../data/dynasty'
import { blankCivilisation, type Civilisation } from './civilisation'
import { fjord } from './fjord'
import { horizon } from './horizon'

import mexicana from './civilisations/mexicana'
import japan from './civilisations/japan'
import china from './civilisations/china'
import india from './civilisations/india'
import france from './civilisations/france'
import atlantis from './civilisations/atlantis'
import greece from './civilisations/greece'
import persia from './civilisations/persia'
import woodland from './civilisations/woodland'
import arctic from './civilisations/arctic'
import rus from './civilisations/rus'
import morocco from './civilisations/morocco'
import amazons from './civilisations/amazons'
import andes from './civilisations/andes'
import mali from './civilisations/mali'
const packs = { axiom, pelagia, fae, mali, andes, amazons, morocco, rus, arctic, woodland, persia, greece, atlantis, france, india, china, fjord, horizon, japan, mexicana } satisfies Record<(typeof houses)[number]['id'], Civilisation>
export const courts = factions.map((i) => {
  const id = houses[i].id
  const pack = packs[id]
  if (pack.id !== id || !ownsArchitecture(id, pack.art.architecture))
    throw Error('Invalid architecture for court ' + id)
  return pack
})
export function courtFor(id = 0): Civilisation {
  const pack = courts[id]
  if (!pack) throw new RangeError('Unknown court ' + id)
  return pack
}
export const pickerNames = courts.map((c) => c.picker)
export const rivalNames = courts.map((c) => c.label + ' · ' + c.rival.name)
export const playAs = courts.map((c) => 'Play as ' + c.label)

// Guest names can be rolled before their courts are playable. They never change the voice or outfit.
const guests = [
  // The Mingin' Dynasty
  'Empress Pending',
  'Ming Dynasty',
  'Jade Expectations',
  'Sue Preme',
  'Anita Throne',
  'Miss Fortune Cookie',
  // The Maharajesties
  'Anita Maharaja',
  'Sari Not Sorry',
  'Delhi Lama',
  'Taj Ma-Haul',
  'Ruby Rupees',
  'Rani Supreme',
  'Monsoon Season',
  // The Olympussies, The Atlantics Anonymous and The Haute Crusaders
  'Aphro Die Tee',
  'Marina Trench',
  'Marie Antoi-Not-Today',
]
export function queenNameOptions(local: readonly string[], current: string) {
  const names = new Set([...local, ...courts.flatMap((c) => [c.queen.name,...c.queen.rolls]), ...guests])
  names.delete(current.trim())
  return [...names]
}

// Also usable on unpublished drafts. Return all gaps in one pass for authors.
export function gaps(c: Civilisation, rule: House) {
  const missing: string[] = []
  function check(shape: unknown, value: unknown, path: string) {
    if (
      path === 'queen.profileName' ||
      (path === 'pathHint' && !rule.monuments)
    )
      return
    if (typeof shape === 'string') {
      if (typeof value !== 'string' || !value.trim()) missing.push(path)
    } else if (Array.isArray(shape)) {
      if (!Array.isArray(value) || value.length < Math.max(1, shape.length)) missing.push(path)
      else value.forEach((v, i) => check(shape[i] ?? '', v, path + '.' + i))
    } else if (shape && typeof shape === 'object') {
      for (const [k, v] of Object.entries(shape))
        check(v, (value as Record<string, unknown>)?.[k], path ? path + '.' + k : k)
    }
  }
  check(blankCivilisation(), c, '')
  for (const id of [
    ...Object.values(c.victoryAgainst).flat(),
    ...Object.values(c.voicePreview),
    ...c.moves,
    ...c.debut,
    c.rival.contact,
    c.rival.return,
    ...Object.values(c.dialogue).flatMap((d) => Object.values(d).flat()),
  ])
    if (!c.manuscript[id]?.trim()) missing.push('manuscript.' + id)
  for (const [target, ids] of Object.entries(c.victoryAgainst))
    if (!ids.length || !houses.some((h) => h.id === target)) missing.push('victoryAgainst.' + target)
  const supported = {
    scout: ['reconFerret','cometHare','dragonfly','savannaBuffalo','vicuna','lioness','sandCat','iceLynx','frostFox','greywolf','onager','ibex','walrus','boar','blackbuck','panda','sika', 'hippo', 'fjord', 'jaguar'],
    ships: ['steelTug','skyLens','lilypad','riverPirogue','reedRaft','triremeRace','felucca','riverBarge','umiak','dugout','sambuk','trireme','nautilus','cog','dhow','junk','longship', 'sun barge', 'coaster', 'canoe'],
    villagers: ['axiom','pelagia','fae','indigoWrap','alpacaWool','cuirass','damask','brocade','sealskin','woven','brocade','chiton','kelp','damask','muslin','silk','linen', 'wool', 'indigo', 'cotton'],
    units: ['axiom','pelagia','fae','goldCourt','sunbirds','hippodrome','caravan','streltsy','floe','trail','satrap','bronze','tidal','couture','procession','imperial','chariot', 'cavalry', 'samurai', 'jaguar'],
    icons: ['axiomCrest','pelagiaCrest','faeCrest','maliCrest','andesCrest','amazonsCrest','moroccoCrest','rusCrest','arcticCrest','woodlandCrest','persiaCrest','laurel','shell','lily','lotus','lantern','sun', 'raven', 'blossom', 'rosette'],
    effects: ['axiomGlow','pelagiaGlow','faeGlow','maliGlow','andesGlow','amazonsGlow','moroccoGlow','rusGlow','arcticGlow','woodlandGlow','persiaGlow','thunder','bubbles','chime','monsoon','ember','radiance', 'frost', 'petals', 'jade'],
  }
  for (const field of Object.keys(supported) as (keyof typeof supported)[])
    if (!supported[field].includes(c.art[field])) missing.push('art.' + field)
  if (!ownsArchitecture(rule.id, c.art.architecture) && !missing.includes('art.architecture'))
    missing.push('art.architecture')
  if (c.banner !== c.art.icons) missing.push('banner')
  for (const [key, value] of Object.entries(c.queen.design.makeup))
    if (key !== 'wing' && !Number.isFinite(value)) missing.push('queen.makeup.' + key)
  if (
    ![...c.queen.design.body, ...c.queen.design.scale, c.queen.design.stride].every(
      (n) => Number.isFinite(n) && n > 0,
    )
  )
    missing.push('queen.proportions')
  if (rule.ai.firstRaid && !rule.ai.roster.flat().includes(rule.ai.firstRaid)) missing.push('rules.firstRaid')
  for (const unit of [rule.mount, rule.champion, ...rule.ai.priorities, ...rule.ai.roster.flat()])
    if (rule.excluded.includes(unit)) missing.push('rules.excluded.' + unit)
  if (!rule.id || rule.id !== c.id || !rule.slug) missing.push('rules.identity')
  if (!rule.ai.opening.length || !rule.ai.roster.length || rule.ai.roster.some((row) => !row.length))
    missing.push('rules.ai')
  if (c.queen.design.regalia === 'plain' || c.queen.design.head === 'plain') missing.push('queen.design')
  return missing
}
export function validateRegistry() {
  for (const field of ['id', 'slug', 'profileSuffix'] as const)
    if (new Set(houses.map((h) => h[field])).size !== houses.length) throw Error('Duplicate ' + field)
  if (new Set(factions.map((i) => courtFor(i).art.scout)).size !== factions.length)
    throw Error('Duplicate scout animal')
  for (const i of factions) {
    const errors = gaps(courtFor(i), house(i))
    if (errors.length) throw Error(house(i).id + ' missing ' + errors.join(', '))
  }
}
