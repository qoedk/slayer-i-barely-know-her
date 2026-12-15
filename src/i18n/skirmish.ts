import { campaign } from '../data/expansion'
import { horizon } from './horizon'
import { manuscript } from './horizon-lines'
import { en } from './en'
import { town } from './town'
import { economy } from '../data/settlement'
import type { Civilisation } from './civilisation'

import type { Setup } from '../sim/realm'
import { warText } from './battle'
import { coast } from './coast'
import { text, studyNames } from './court'
import { dynastyText as lore } from './dynasty'
import { captions } from './realm'
import { saga } from './saga'
import { ui } from './strategy'

// Each match boots in a fresh document. Set the court names before the HUD mounts.
export function skirmishText(setup: Setup) {
  coast.title = lore.maps[setup.terrain ?? 0]!
  if (setup.terrain) coast.names = ['Reed Ford', 'The Fork', 'East Bank', 'Amber Heights']
  if (setup.terrain) {
    coast.path = 'The Reed Road'
    coast.waters = 'S U N   D E L T A'
    ui.gatheringAt.timber = 'Palm grove'
  }
  if (setup.faction) {
    sunCourt()
    warText.secured = 'Held by Sun Court'
    warText.event.defeat = text.defeat = 'Sun Court has fallen'
    warText.event.raid = 'Hilda is sending raiders. Defend the Palace!'
    coast.captured = 'Claimed for Sun Court'
    text.aggressive = 'Let Hilda raid Sun Court'
  }
  if (!setup.rival) return
  const queen = lore.queen
  warText.name = warText.queen = queen
  warText.town = captions.home = text.zone.north = lore.city
  warText.keep = 'Sun Court Palace'
  warText.attack = 'March on Sun Court'
  warText.view = 'Visit Sun Court (R)'
  warText.hint = `Right-click Sun Court to attack. Raze all buildings and hold the Palace for ${campaign.hold}s.`
  Object.assign(warText.event, {
    raid: queen + ' is sending raiders. Defend the Great Hall!',
    contact: queen + '  ·  “' + manuscript['ATK-08'] + '”',
    fallen: queen + ' has fled. Take her Palace before she returns!',
    victory: 'Sun Court is yours! Train villagers at the Palace and build in the north.',
    queenBack: queen + '  ·  “' + manuscript['BACK-05'] + '”',
    retreat: 'The raiders are falling back to Sun Court.',
    outpost: queen + ' has founded an outpost in the wilds.',
  })
  saga.victory = 'Sun Court has fallen'
  saga.fate = 'What becomes of ' + queen + '?'
  saga.returning = queen + ' is rebuilding at'
  saga.raiders = queen + ' has returned!'
  saga.conquered = 'Sun Court is yours'
  saga.desc[0] = 'Defends Sun Court'
  saga.lost = queen + ' claimed'
  saga.rival = queen + '’s'
  saga.refuge = saga.rival + ' refuge'
  captions.flirt = 'Flirt with ' + queen + ' · 5 gold'
  captions.outpost = saga.rival + ' outpost'
  captions.rule = 'Take Sun Court and defeat all rival halls.'
  text.aggressive = 'Let ' + queen + ' raid Ravenfjord'
  text.passive = queen + ' defends her city unless raids are enabled.'
  text.mobilising = queen + ' is gathering troops'
  ui.error.conquer = 'Claim Sun Court Palace to build here.'
}

const vikingUnits = { ...warText }
const vikingBuildings = { ...ui }
export function opposingCourt(egypt: boolean) {
  return egypt ? horizon : { units: vikingUnits, buildings: vikingBuildings }
}

function applyCourt(c: Civilisation) {
  const q = c.queen
  Object.assign(town, c.town)
  Object.assign(ui.comments, c.comments)
  Object.assign(ui, c.buildings, { recruits: c.villagers, personal: c.replies })
  Object.assign(saga.puns, c.puns)
  Object.assign(warText, c.units)
  Object.assign(studyNames, c.units)
  Object.assign(
    text,
    { persona: q.personas, names: q.rolls, chapters: c.chapters, powers: c.spells },
    q.gowns,
  )
  Object.assign(captions, { ships: c.ships, valk: c.champion })
  Object.assign(en, {
    location: c.city,
    queen: q.name,
    personality: q.personas.host,
    type: c.name,
    selectQueen: 'Select ' + q.name,
    outfits: q.outfits,
  })
  Object.assign(coast, { local: c.city, solo: q.name, home: 'Return to ' + c.city })
  for (const style of ['host', 'seer', 'warrior'] as const)
    text.voice[style] = c.manuscript[c.dialogue[style].select[0]!]!
}

function sunCourt() {
  applyCourt(horizon)
  Object.assign(en, {
    moves: [manuscript['SEL-06'], manuscript['MOV-10'], manuscript['SEL-22'], manuscript['PWR-07']],
    debut: [manuscript['AGE-04'], manuscript['AGE-11'], manuscript['AGE-18'], manuscript['AGE-21']],
    controls: en.controls.map((row) =>
      row[0] === 'Click the Barracks' ? ['Click the Guard court', 'Train Palace Guards and Sun Seers'] : row,
    ),
  })
  ui.host = 'The Architect adds ' + economy.extraGrain + ' Grain to nearby harvests.'
  if (ui.gatheringAt.timber === 'Spruce grove') ui.gatheringAt.timber = 'Timber grove'
  ui.error.crowded = 'A new Palace needs open land, well away from your other palaces.'
  captions.cost = 'Banner · Guard court · 15 gold + 20 grain'
  ui.home = 'Quay duty'
  ui.crew = 'Quay crew'
  ui.benefit.sanctum = 'Train Solar Adepts and River Mages'
  ui.benefit.workshop = 'Train Sun Catapults and siege rams'
  Object.assign(warText, {
    home: lore.city,
    back: lore.returnHome + ' (R)',
    empty: 'Train a Palace Guard or Sun Seer at the Guard court.',
    tooltip: 'Select all troops (T) or open the Guard court',
  })
  warText.error.incomplete = 'Finish the Guard court first'
  warText.error.aether = 'Raise an Obelisk or build a shrine at a held watchpost.'
  warText.event.routed = 'The army has fallen. Train reinforcements at the Guard court.'
  warText.troopTip.seer = 'Back line · Casts sun bolts from a distance'
  warText.troopTip.mage = 'River magic slows enemy movement'
  text.effect.frost = 'Hold all rivals still for 9 seconds.'
  text.effect.return = 'Return your queen to the royal quay.'
  text.defend = 'Defend Palace'
  text.raven = 'Kohl'
  text.benefit.outpost = 'More beds and court defence'
  captions.port = 'Select a completed river quay to launch a ship.'
  captions.storm = 'The Great Eclipse · Legend · 50 Favour'
  captions.bless = 'Royal Survey · nearby workers build and gather faster. Nearby troops take less damage.'
  captions.principal = ['Harvest · stronger harvests', 'Flood · passive gold', 'Sun · +10% power']
  captions.gods = ['Stone · income', 'River · speed', 'Sun · Favour']
  saga.defence = 'Palace defence'
  lore.level = 'Palace'
  lore.forge = 'Build a Siege yard'
}
