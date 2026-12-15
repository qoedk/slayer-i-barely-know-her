import { troops } from '../data/battle'
import { plans } from '../data/settlement'
import { styles } from '../data/expansion'
import { blankQueen } from '../data/queen'
import { town, type Neighbour } from './town'
import type { lines } from './yrsa'

export type Cue = keyof typeof lines
export type Dialogue = Record<Cue, string[]>
export type ResidentLines = [string, string, string]

function slots<K extends string, T>(keys: readonly K[], create: () => T) {
  return Object.fromEntries(keys.map((k) => [k, create()])) as Record<K, T>
}
// Return fresh collections so authoring one court never edits another.
export function blankCivilisation() {
  const empty = () => ''
  const ages = () => ['', '', '', ''] as [string, string, string, string]
  return {
    id: '',
    name: '',
    city: '',
    palace: '',
    banner: '',
    theme: { gold: '', rim: '', deep: '', ink: '', accent: '', banner: '' },
    queen: {
      design: structuredClone(blankQueen),
      name: '',
      rolls: [] as string[],
      outfits: ages(),
      personas: slots(styles, empty),
      voice: '',
      gowns: { fjord: '', wine: '', aurora: '' },
    },
    manuscript: {} as Record<string, string>,
    dialogue: slots(styles, (): Dialogue => ({
      select: [],
      move: [],
      attack: [],
      raid: [],
      age: [],
      crown: [],
      return: [],
      win: [],
      defeat: [],
      ship: [],
    })),
    villagers: [] as string[],
    replies: [] as string[],
    town: slots(Object.keys(town) as Neighbour[], (): ResidentLines => ['', '', '']),
    units: slots([...troops, 'scout'] as const, empty),
    buildings: slots(Object.keys(plans) as (keyof typeof plans)[], empty),
    comments: slots(Object.keys(plans) as (keyof typeof plans)[], empty),
    puns: slots(Object.keys(plans) as (keyof typeof plans)[], empty),
    ships: ['', '', ''],
    powers: ['', '', '', '', '', ''],
    chapters: ages(),
    spells: { rally: '', return: '', frost: '' },
    champion: '',
    trait: '',
    opening: [] as (keyof typeof plans)[],
    roster: [] as (typeof troops)[number][],
    art: { villagers: '', architecture: '', ships: '', units: '', icons: '', effects: '' },
  }
}
export type Civilisation = ReturnType<typeof blankCivilisation>
