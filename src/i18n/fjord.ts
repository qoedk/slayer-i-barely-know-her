import { fjordQueen } from '../data/queen'
import { styles } from '../data/expansion'
import { blankCivilisation, type Civilisation } from './civilisation'
import { script, lines } from './yrsa'
import { warText } from './battle'
import { text } from './court'
import { ui } from './strategy'
import { saga } from './saga'
import { dynastyText as lore } from './dynasty'
import { town } from './town'
import { en } from './en'
import { captions } from './realm'

// Capture the original English Viking tables before a match binds its own labels.
const draft = blankCivilisation()
for (const k of Object.keys(draft.units) as (keyof typeof draft.units)[]) draft.units[k] = warText[k]
for (const k of Object.keys(draft.buildings) as (keyof typeof draft.buildings)[]) draft.buildings[k] = ui[k]
for (const k of Object.keys(draft.town) as (keyof typeof town)[]) draft.town[k] = [...town[k]]
for (const style of styles) {
  const cues = draft.dialogue[style]
  for (const k of Object.keys(cues) as (keyof typeof cues)[]) cues[k] = [...lines[k]]
  cues.select = {
    host: ['SEL-02', 'SEL-04', 'SEL-05'],
    seer: ['SEL-17', 'SEL-04'],
    warrior: ['SEL-13', 'SEL-04'],
  }[style]
  // The Frostholm victory recording applies only against Hilda.
  cues.win = ['WIN-01']
}
export const fjord: Civilisation = structuredClone<Civilisation>({
  ...draft,
  id: 'fjord',
  name: en.type,
  label: 'Vikings',
  picker: 'Vikings · Ravenfjord',
  city: en.location,
  palace: ui.hall,
  banner: 'raven',
  fish: 'herring',
  rival: {
    name: warText.queen,
    short: 'Hilda',
    city: warText.town,
    keep: warText.keep,
    contact: 'ATK-09',
    return: 'BACK-02',
    ice: true,
  },
  theme: {
    field: '#183636',
    edge: '#ba9355',
    shade: '#061419',
    gold: '#f3d49a',
    rim: '#ba9355',
    deep: '#112324',
    ink: 'linear-gradient(180deg, #223739f7, #0b191dfc)',
    accent: '#27615c',
    banner: 'linear-gradient(100deg,#12383b,#246665,#103935)',
  },
  queen: {
    design: fjordQueen,
    profileName: '',
    name: en.queen,
    rolls: text.names,
    outfits: [en.outfits[0]!, en.outfits[1]!, en.outfits[2]!, en.outfits[3]!],
    personas: text.persona,
    voice: 'en-GB',
    gowns: { fjord: text.fjord, wine: text.wine, aurora: text.aurora },
  },
  audio: { recordings: 'yrsa', music: 'silent', ambience: 'surf', effects: 'harbour' },
  victoryAgainst: { fjord: [...lines.win] },
  manuscript: script,
  moves: ['SEL-04', 'MOV-03', 'SEL-13', 'PWR-22'],
  debut: ['AGE-02', 'AGE-08', 'AGE-13', 'AGE-19'],
  villagers: ui.recruits,
  replies: ui.personal,
  comments: ui.comments,
  puns: saga.puns,
  ships: captions.ships,
  training: ['Click the Barracks', 'Train Shieldmaidens and Rune Seers'],
  mount: captions.recruits[1]!,
  summon: captions.summon,
  powers: [
    'Feast of the Fjord',
    'Following Wind',
    'Shield Wall',
    'Raven’s Curse',
    'Ember Tide',
    'Return of Spring',
  ],
  chapters: [text.chapters[0]!, text.chapters[1]!, text.chapters[2]!, text.chapters[3]!],
  spells: text.powers,
  champion: captions.valk,
  trait: 'Raiding · Longships · Berserkers',
  art: {
    scout: 'fjord',
    villagers: 'wool',
    architecture: 'timber',
    ships: 'longship',
    units: 'cavalry',
    icons: 'raven',
    effects: 'frost',
  },
  copy: {
    uiHost: ui.host,
    uiErrorCrowded: ui.error.crowded,
    captionsCost: captions.cost,
    uiHome: ui.home,
    uiCrew: ui.crew,
    uiBenefitSanctum: ui.benefit.sanctum,
    uiBenefitWorkshop: ui.benefit.workshop,
    warTextErrorIncomplete: warText.error.incomplete,
    warTextErrorAether: warText.error.aether,
    warTextEventRouted: warText.event.routed,
    warTextTroopTipSeer: warText.troopTip.seer,
    warTextTroopTipMage: warText.troopTip.mage,
    textEffectFrost: text.effect.frost,
    textEffectReturn: text.effect.return,
    textDefend: text.defend,
    textRaven: text.raven,
    textBenefitOutpost: text.benefit.outpost,
    captionsPort: captions.port,
    captionsStorm: captions.storm,
    captionsBless: captions.bless,
    captionsPrincipal: captions.principal,
    captionsGods: captions.gods,
    sagaDefence: saga.defence,
    loreLevel: lore.level,
    loreForge: lore.forge,
    warTextEmpty: warText.empty,
    warTextTooltip: warText.tooltip,
    uiGatheringAtTimber: ui.gatheringAt.timber,
  },
})
