import {storyName} from './storyCast'
import {atPools} from '../data/storyMaps'
import {airTypes} from './flight'
import {wings} from '../data/flight'
import { landscapesText } from './landscapes'
import { campaign } from '../data/expansion'
import { courtFor } from './registry'
import { en } from './en'
import { town } from './town'

import type { Civilisation } from './civilisation'

import type { Setup } from '../sim/realm'
import { warText } from './battle'
import { coast } from './coast'
import { text, studyNames } from './court'
import { dynastyText as lore } from './dynasty'
import { captions } from './realm'
import { saga } from './saga'
import { ui } from './strategy'

// Keep exported dictionary references stable for Preact and reset nested values on rematch.
const tables = { coast, ui, warText, text, studyNames, captions, saga, en, lore, town }
const original = structuredClone(tables)
export let commandArt = courtFor(0).art
export function skirmishText(setup: Setup) {
  const home = courtFor(setup.faction),
    enemy = courtFor(setup.rival)
  commandArt = home.art
  const clean = structuredClone(original)
  for (const k of Object.keys(tables) as (keyof typeof tables)[]) Object.assign(tables[k], clean[k])
  applyCourt(structuredClone(home))
  wings.forEach((kind,i)=>{const label=airTypes[home.id]?.[i]; if(label)warText.troopTip[kind]=label+' · '+warText.troopTip[kind]})
  coast.title = lore.maps[setup.terrain ?? 0]!
  const landscape = landscapesText[(setup.terrain ?? 0) - 3]
  if (landscape) {
    coast.names = [...landscape.names]
    coast.path = landscape.path
    coast.waters = landscape.waters
    ui.gatheringAt.timber = landscape.timber
  }
  if (setup.terrain === 2) {
    coast.names = ['Silk Landing', 'Heron Pass', 'Lantern Bend', 'Cloudspire']
    coast.path = 'The Five Bridges'
    coast.waters = 'C R A N E   S T R A I T'
    ui.gatheringAt.timber = 'Cedar grove'
  }
  if (setup.terrain === 1) {
    coast.names = ['Reed Ford', 'The Fork', 'East Bank', 'Amber Heights']
    coast.path = 'The Reed Road'
    coast.waters = 'S U N   D E L T A'
    ui.gatheringAt.timber = 'Palm grove'
  }
  const { city: capital, keep, contact, return: back } = enemy.rival
  const name=setup.theatre?storyName(setup.rival!,setup.theatre==='rosewater'||atPools(setup.theatre)?'takeover':'byoc'):enemy.rival.name
  const short=setup.theatre?name:enemy.rival.short
  const city = capital === home.city ? 'North ' + capital : capital
  warText.name = warText.queen = name
  warText.town = captions.home = text.zone.north = city
  warText.keep = keep
  warText.attack = 'March on ' + city
  warText.view = 'Visit ' + city + ' (R)'
  warText.hint = `Right-click ${city} to attack. Raze all buildings and hold the ${enemy.palace} for ${campaign.hold}s.`
  warText.secured = 'Held by ' + home.city
  warText.event.defeat = text.defeat = home.city + ' has fallen'
  coast.captured = 'Claimed for ' + home.city
  Object.assign(warText.event, {
    raid: short + ' is sending raiders. Defend the ' + home.palace + '!',
    contact: name + '  ·  “' + enemy.manuscript[contact] + '”',
    fallen: short + ' has fled. Take her ' + enemy.palace + ' before she returns!',
    victory: city + ' is yours! Train villagers at the ' + enemy.palace + ' and build in the north.',
    queenBack: name + '  ·  “' + enemy.manuscript[back] + '”',
    retreat: 'The troops are returning to ' + city + '.',
    outpost: short + ' has founded an outpost in the wilds.',
  })
  saga.victory = city + ' has fallen'
  saga.fate = 'What becomes of ' + short + '?'
  saga.returning = short + ' is rebuilding at'
  saga.raiders = short + ' has returned!'
  saga.conquered = city + ' is yours'
  saga.desc[0] = 'Defends ' + city
  saga.lost = short + ' claimed'
  saga.rival = short + '’s'
  saga.refuge = saga.rival + ' refuge'
  captions.flirt = 'Flirt with ' + short + ' · 5 gold'
  captions.outpost = saga.rival + ' outpost'
  captions.rule = 'Take ' + city + ' and defeat all rival halls.'
  text.aggressive = 'Let ' + short + ' attack ' + home.city
  text.passive = short + ' defends her city unless attacks are enabled.'
  text.mobilising = short + ' is gathering troops'
  ui.error.conquer = 'Claim ' + keep + ' to build here.'
}

function applyCourt(c: Civilisation) {
  const q = c.queen
  if (c.id === 'fae' || c.id === 'pelagia' || c.id === 'axiom' || c.id === 'france' || c.id === 'atlantis' || c.id === 'greece' || c.id === 'persia' || c.id === 'woodland' || c.id === 'arctic' || c.id === 'rus' || c.id === 'morocco' || c.id === 'amazons' || c.id === 'andes' || c.id === 'mali' || c.id === 'china' || c.id === 'india') {
    const b=c.buildings,u=c.units
    Object.assign(ui.benefit,{
      hall:'Train villagers and a '+u.scout+'. Receive supplies and defend the palace.',
      range:'Train '+u.archer+' troops.', forge:'Research armour at the '+b.forge+'.',
      library:'Manage building upgrades in the '+b.library+'.',
      farm:c.id==='india'?'Farm loads carry 25% more grain.':'Harvest grain for the court.', barracks:'Train '+[u.guard,u.seer,u.warden,u.berserker].join(', ')+'.',
      harbour:'Launch '+c.ships.join(', ')+'. Switch fishing crews to trade.',
    })
    Object.assign(warText.troopTip,{scout:u.scout+' · Reveals hidden troops and decoys.',guard:u.guard+' · Durable front line',berserker:c.id==='india'?'War elephant · Slower march, 25% less damage taken':u.berserker+' · Elite fighter',witch:u.witch+' · Heals nearby allies',archer:u.archer+' · Ranged support',catapult:u.catapult+' · Long range siege',ram:u.ram+' · Breaks fortifications'})
  }
  if (c.id === 'mexicana') {
    Object.assign(ui.benefit, {
      hall: 'Train villagers and a Jaguar scout. Receive supplies and defend the palace.',
      range: 'Train Reed archers on the target lane.',
      forge: 'Improve armour, melee weapons and archery.',
      library: 'Manage building upgrades in the Folded Archive.',
      farm: 'Garden islands double the grain from each trip.',
      barracks: 'Train Jaguar Guards, Lake Seers, Wardens and Jaguar Knights.',
      harbour: 'Launch fishing boats, ferries and war canoes. Switch fishing crews to trade.',
    })
    Object.assign(warText.troopTip, {
      scout: 'Jaguar rider · Reveals hidden troops and decoys. One at a time.',
      guard: 'Round reed shield · Durable front line',
      berserker: 'Spotted hood · Fast elite fighter',
      witch: 'Obsidian mirror · Heals nearby allies',
    })
  }
  if(c.id==='fjord'){
    Object.assign(ui.benefit,{
      library:'Manage building upgrades in the tiered archive.',
      store:'Deliver grain, timber or ore under the turf roof.',
      range:'Train Archers at the three straw targets.',
      forge:'Improve armour, melee weapons and archery.',
      barracks:'Train troops behind the row of shields.',
      harbour:'Launch fishing boats, ferries and longships from the timber crane.',
    })
    Object.assign(warText.troopTip,{
      warden:'Tower shield · Resists magic and curses',
      guard:'Round shield · High health on the front line',
      berserker:'Bear hood · Fast, hardy front line',
      scout:'Fjord pony · Fast, lightly armoured and long-sighted. One at a time.',
    })
  }
  if (c.id === 'horizon') {
    Object.assign(ui.benefit, {
      hall: 'Train villagers and a Hippo scout. Receive supplies and defend the court.',
      range: 'Train Archers in the three target lanes.',
      library: 'Open the scroll archive to manage building upgrades.',
      forge: 'Improve armour, melee weapons and archery.',
      farm: 'Irrigated grain beds double each harvest trip.',
      yard: 'Boost nearby timber gathering and receive deliveries beside the wheel.',
      mine: 'Increase local ore gathering and take deliveries at the quarry.',
      store: 'Deliver grain, timber or ore to the four silos.',
      harbour: 'Launch fishing boats, transports and warships. Switch fishing crews to trade.',
      barracks: 'Train Palace Guards, Sun Seers, Wardens, Lion Guards and Chariots.',
    })
    Object.assign(warText.troopTip, {
      scout: 'One Hippo scout at a time. Explores, exposes Shinobi and spots decoys.',
      guard: 'Blue shield · high health for the front line',
      berserker: 'Lion headdress · fast elite front line',
      witch: 'Lotus headdress · heals wounded allies nearby',
      warlock: 'Dark sun disc · reduces enemy power by 30%',
      solar: 'Gold rays · sunfire sets enemies alight',
      warden: 'Black and gold helm · resists magic and curses',
      archer: 'Linen headcloth · quick volleys at long range',
      ram: 'Lion prow · fourfold damage against buildings',
      catapult: 'Raised sling · triple damage against buildings',
    })
  }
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
    text.voice[style] = c.manuscript[c.voicePreview[style]]!

  warText.home = c.city
  warText.back = coast.home + ' (R)'
  captions.recruits[0] = c.id === 'mexicana' ? 'Garden healer' : c.id === 'japan' ? 'Kampō herbalist' : c.id === 'horizon' ? 'Lotus healer' : 'Healer'
  captions.recruits[1] = c.mount
  captions.recruits[2] = c.units.scout + ' patrol'
  warText.event.scout = c.units.scout + ' ready for the trail.'
  captions.summon = c.summon
  Object.assign(en, {
    moves: c.moves.map((key) => c.manuscript[key]!),
    debut: c.debut.map((key) => c.manuscript[key]!),
    controls: en.controls.map((row) => (row[0] === 'Click the Barracks' ? c.training : row)),
  })
  ui.host = c.copy.uiHost
  ui.error.crowded = c.copy.uiErrorCrowded
  captions.cost = c.copy.captionsCost
  ui.home = c.copy.uiHome
  ui.crew = c.copy.uiCrew
  ui.benefit.sanctum = c.copy.uiBenefitSanctum
  ui.benefit.workshop = c.copy.uiBenefitWorkshop
  ui.benefit.hangar = 'Airfield · Train ' + c.units.airbow + ' and ' + c.units.airlift +
    ' at Crown. ' + c.units.bomber + ' joins at Legend.'
  warText.error.incomplete = c.copy.warTextErrorIncomplete
  warText.error.aether = c.copy.warTextErrorAether
  warText.event.routed = c.copy.warTextEventRouted
  warText.troopTip.seer = c.copy.warTextTroopTipSeer
  warText.troopTip.mage = c.copy.warTextTroopTipMage
  text.effect.frost = c.copy.textEffectFrost
  text.effect.return = c.copy.textEffectReturn
  text.defend = c.copy.textDefend
  text.raven = c.copy.textRaven
  text.benefit.outpost = c.copy.textBenefitOutpost
  captions.port = c.copy.captionsPort
  captions.storm = c.copy.captionsStorm
  captions.bless = c.copy.captionsBless
  captions.principal = c.copy.captionsPrincipal
  captions.gods = c.copy.captionsGods
  saga.defence = c.copy.sagaDefence
  lore.level = c.copy.loreLevel
  lore.forge = c.copy.loreForge
  warText.empty = c.copy.warTextEmpty
  warText.tooltip = c.copy.warTextTooltip
  ui.gatheringAt.timber = c.copy.uiGatheringAtTimber
}
