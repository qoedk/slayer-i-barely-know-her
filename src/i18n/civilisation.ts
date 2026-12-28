import { troops } from '../data/battle'
import { plans } from '../data/settlement'
import { styles } from '../data/expansion'
import { blankQueen } from '../data/queen'
import { town, type Neighbour } from './town'

export type Cue =
  'select' | 'move' | 'attack' | 'raid' | 'age' | 'crown' | 'return' | 'win' | 'defeat' | 'ship'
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
    label: '',
    picker: '',
    fish: '',
    mount: '',
    summon: '',
    pathHint: '',
    training: ['', ''],
    rival: { name: '', short: '', city: '', keep: '', contact: '', return: '', ice: false },
    voicePreview: slots(styles, empty),
    moves: ages(),
    debut: ages(),
    copy: {
      uiHost: '',
      uiErrorCrowded: '',
      captionsCost: '',
      uiHome: '',
      uiCrew: '',
      uiBenefitSanctum: '',
      uiBenefitWorkshop: '',
      warTextErrorIncomplete: '',
      warTextErrorAether: '',
      warTextEventRouted: '',
      warTextTroopTipSeer: '',
      warTextTroopTipMage: '',
      textEffectFrost: '',
      textEffectReturn: '',
      textDefend: '',
      textRaven: '',
      textBenefitOutpost: '',
      captionsPort: '',
      captionsStorm: '',
      captionsBless: '',
      captionsPrincipal: ['', '', ''],
      captionsGods: ['', '', ''],
      sagaDefence: '',
      loreLevel: '',
      loreForge: '',
      warTextEmpty: '',
      warTextTooltip: '',
      uiGatheringAtTimber: '',
    },
    audio: { recordings: '', music: '', ambience: '', effects: '' },

    name: '',
    city: '',
    palace: '',
    banner: '',
    theme: { field: '', edge: '', shade: '', gold: '', rim: '', deep: '', ink: '', accent: '', banner: '' },
    queen: {
      design: structuredClone(blankQueen),
      profileName: '',
      name: '',
      rolls: [] as string[],
      outfits: ages(),
      personas: slots(styles, empty),
      gowns: { fjord: '', wine: '', aurora: '' },
    },
    victoryAgainst: {} as Record<string, string[]>,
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

    art: { scout:'', villagers: '', architecture: '', ships: '', units: '', icons: '', effects: '' },
  }
}
export type Civilisation = ReturnType<typeof blankCivilisation>
export const healerName = (c: Civilisation) =>
  c.id === 'mexicana' ? 'Garden healer' : c.id === 'japan' ? 'Kampō herbalist' : c.id === 'horizon' ? 'Lotus healer' : 'Healer'
export const patrolName = (c: Civilisation) => c.units.scout + ' patrol'
