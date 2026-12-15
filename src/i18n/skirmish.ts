import type { Setup } from '../sim/realm'
import { warText } from './battle'
import { coast } from './coast'
import { text } from './court'
import { dynastyText as lore } from './dynasty'
import { captions } from './realm'
import { saga } from './saga'
import { ui } from './strategy'

// Each match boots in a fresh document. Set the court names before the HUD mounts.
export function skirmishText(setup: Setup) {
  coast.title = lore.maps[setup.terrain ?? 0]!
  if (setup.terrain) coast.names = ['Reed Ford', 'The Fork', 'East Bank', 'Amber Heights']
  if (setup.faction) {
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
  warText.hint = 'Right-click Sun Court to attack. Raze all buildings and hold the Palace for 5s.'
  Object.assign(warText.event, {
    raid: queen + ' is sending raiders. Defend the Great Hall!',
    contact: 'Your troops have engaged the House of the Horizon.',
    fallen: queen + ' has fled. Take her Palace before she returns!',
    victory: 'Sun Court is yours! Train villagers at the Palace and build in the north.',
    queenBack: queen + ' has returned to the Palace.',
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
