// Seeded render checks, distinct from the uninterrupted journeys. Each
// checkpoint comes from a normal march through the preceding objectives.
import { test, expect } from '@playwright/test'
import { atCheckpoint, fromRoute, play } from '../tests/storyPlay'
import { commander, listenForEscape } from '../tests/storyBrowser'
import { cutOff, leaveSquare, withdraw } from '../tests/storyFestival'
import { beamStrikes, doorKnocks } from '../src/data/storyFilm'
import { leaveCarpet } from '../tests/storyPanel'
import { leavePost, fightOn } from '../tests/storyRetake'
import { boardingParty } from '../src/sim/storyCarpet'
import { lateSignal, loseQuay } from '../tests/storyQuay'
import {
  aviaryGuard,
  dropCrown,
  guardAtQuay,
  lockParty,
  shortOfBridge,
  splitEscort,
} from '../tests/storyEscort'
import { snapshot } from '../src/match'
import { breakout, evening, field, type Choice, type Mark } from '../src/data/stories'
import { step, type Order } from '../src/sim/harbour'
import { advance, dispatch, filterCommands, point } from '../src/sim/storyBattle'
import { closeTo } from '../src/sim/storyEvents'
import { plan } from '../src/sim/storyPlan'
import { readRecord } from '../src/sim/storyRecords'
import type { Run } from '../src/sim/stories'

type View = [
  name: string,
  route: string,
  chapter: number,
  tactic: Choice,
  goal: Mark,
  elapsed: number,
  trace?: string,
  owner?: Run['owner'],
]
const views: View[] = [
  ['raiders', 'BAAAABB', 2, 'A', 'east', 45, 'Next volley'],
  ['signals', 'AAAAABB', 2, 'B', 'west', 81],
  ['salvo', 'AAAAABB', 2, 'B', 'west', 211, 'Hull'],
  ['meeting', 'AAAAABB', 2, 'A', 'quay', 50, 'Escort your queen'],
  ['mooring', 'AAAAABB', 2, 'B', 'berth', 75],
  ['relief', 'BAAAABB', 2, 'A', 'hillFort', 102, 'River gate'],
  ['gunner', 'AAAAABB', 2, 'B', 'riverGate', 121],
  ['sketches', 'BAAAABB', 2, 'A', 'offing', 15, 'Dispatch boats'],
  ['guest', 'AAAAABB', 2, 'B', 'offing', 92, 'Hull'],
  ['towing', 'AAAAABB', 3, 'A', 'towline', 101, 'Royal barge'],
  ['landingBow', 'BAAAABB', 3, 'B', 'bowmen', 40, 'Marine tug'],
  ['picketBow', 'BAAAABB', 3, 'B', 'bowmen', 119],
  ['house', 'AAAAABB', 3, 'B', 'post', 20, 'Postmistress'],
  ['cubby', 'AAAAABB', 3, 'A', 'post', 38, 'Ledger'],
  ['book', 'AAAAABB', 3, 'B', 'book', 37, 'Postmistress'],
  ['wet', 'AAAAABB', 3, 'B', 'safe', 62, 'Ledger'],
  ['together', 'ABAAABB', 3, 'B', 'safe', 199, 'Postmistress'],
  ['yard', 'ABAAABB', 3, 'A', 'siege', 38, 'Engines'],
  ['engine', 'ABAAABB', 3, 'B', 'yardGate', 112, 'Gate'],
  ['gateHit', 'ABAAABB', 3, 'A', 'yardGate', 200, 'Gate'],
  ['dock', 'AAAAAAABBBB', 3, 'A', 'boat', 1, 'Hull'],
  ['handoff', 'AAAAAAABBBB', 3, 'A', 'orchardGate', 78, 'Lunch'],
  ['terrace', 'AABAAAAABBB', 3, 'B', 'service', 36, 'Lunch'],
  ['stove', 'AAAAAAABBBB', 3, 'A', 'kitchen', 92, undefined, 'Yrsa'],
  ['hedge', 'AAAAAAABBBB', 3, 'B', 'orchardGate', 13, undefined, 'Autumn'],
  ['pursuit', 'BAAAABB', 1, 'A', 'orchard', 47, 'Clear shot'],
  ['waiting', 'BAAAABB', 1, 'A', 'orchard', 47, '0/6'],
  ['lateThief', 'AAAAABB', 1, 'A', 'orchard', 310],
  ['holdThief', 'AAAAABB', 1, 'A', 'orchard', 468],
  ['rescue', 'AAAAABB', 1, 'A', 'bridge', 90, 'Sail hit'],
  ['lateCrown', 'AAAAABB', 1, 'A', 'bridge', 30],
  ['lateQuay', 'AAAAABB', 1, 'A', 'quay', 1],
  ['overpass', 'AAAAABB', 1, 'A', 'bridge', 99],
  ['lostCrown', 'AAAAABB', 1, 'B', 'bridge', 30, 'Recover · Crown'],
  ['boarding', 'AAAAABB', 1, 'A', 'bridge', 99, '/6'],
  ['embarked', 'AAAAABB', 1, 'A', 'bridge', 99, '6/6'],
  ['lastLock', 'AAAAABB', 4, 'A', 'riders', 46, 'Last lock'],
  ['lockMooring', 'AABAABB', 4, 'A', 'launch', 29, 'Boarding party'],
  ['firstLock', 'AAAAABB', 4, 'A', 'lock', 148, 'Funeral barge'],
  ['gateShut', 'AAAAABB', 4, 'B', 'lock', 676, 'Gate opens'],
  ['emptyBoat', 'AAAAABB', 4, 'A', 'lock', 1, 'Funeral barge'],
  ['alongside', 'AABAABB', 4, 'A', 'hawser', 118, 'Barge breaks free'],
  ['lateLaunch', 'AABAABB', 4, 'B', 'hawser', 55, 'Boarding party'],
  ['riders', 'AAAAABB', 4, 'A', 'lock', 140, 'Boarding party'],
  ['signal', 'AABAABB', 4, 'B', 'hawser', 48, 'Funeral barge'],
  ['printed', 'BAAAABB', 5, 'A', 'front', 52],
  ['secretStair', 'ABBBABB', 5, 'B', 'stair', 52],
  ['guardhouse', 'ABBBABB', 5, 'B', 'keeper', 47],
  ['keeper', 'BAAAABB', 5, 'A', 'bird', 52, 'Keeper'],
  ['sealed', 'BAAAABB', 5, 'B', 'bird', 32],
  ['returnBird', 'ABBBABB', 5, 'B', 'postmistress', 35, 'Pigeon'],
  ['birdHome', 'BAAAABB', 5, 'A', 'postmistress', 52],
  ['missingKeeper', 'BAAAABB', 5, 'A', 'bird', 1],
  ['wrongCage', 'ABBBABB', 5, 'B', 'bird', 1],
  ['missingBird', 'ABBBABB', 5, 'B', 'postmistress', 1],
  ['cordon', 'AABAABB', 6, 'B', 'admirals', 57],
  ['firstTable', 'AAAAABB', 6, 'A', 'tables', 16, 'Covering fire'],
  ['ring', 'BAAABAB', 6, 'A', 'seal', 71, 'Show the signet'],
  ['musicbox', 'AAAAABB', 6, 'A', 'orchestra', 1, 'Captain'],
  ['sideGate', 'BAAAABB', 6, 'B', 'gallery', 85, 'Gallery doors'],
  ['galleryOpen', 'BAAABAB', 6, 'A', 'gallery', 1, 'Gallery doors'],
  ['admiralty', 'AAAAABB', 6, 'A', 'admirals', 38, 'Admirals'],
  ['saddle', 'AAAAABB', 6, 'B', 'cavalry', 63, 'Riders'],
  ['cutter', 'AAAAABB', 6, 'A', 'turnGuns', 58, 'Blockade'],
  ['discharge', 'AAAAABB', 6, 'A', 'turnGuns', 1],
  ['handle', 'BAAAABB', 6, 'B', 'stableCourt', 1],
  ['lifted', 'AAAAABB', 6, 'B', 'admirals', 36, 'Riders'],
  ['release', 'AAAAABB', 6, 'B', 'quay', 1, 'Admirals'],
  ['rearguard', 'BAAABAB', 6, 'A', 'quay', 130],
  ['shoreGuns', 'AAAAAAB', 7, 'A', 'battery', 55],
  ['breach', 'BBAAABB', 7, 'A', 'breach', 70],
  ['captives', 'AAAAABB', 7, 'B', 'workers', 39],
  ['workers', 'AAAAABB', 7, 'B', 'barracks', 68],
  ['ovens', 'BBAAABB', 7, 'B', 'ovens', 38],
  ['occupied', 'AAAAAAB', 7, 'A', 'hall', 103],
  ['coffin', 'BAAAABB', 8, 'A', 'coffin', 47, 'Hull'],
  ['standards', 'ABAAABA', 8, 'B', 'colours', 34],
  ['signalHill', 'BAAAABB', 8, 'B', 'tower', 132],
  ['royalDoor', 'ABAAABA', 8, 'A', 'palace', 40],
  ['reliefColumn', 'BAAAABB', 8, 'B', 'palace', 1, 'Counterattack'],
  ['vacantTower', 'BAAAABB', 8, 'A', 'tower', 1],
  ['vacantPalace', 'ABAAABA', 8, 'B', 'palace', 1],
  ['lastWatch', 'BAAAABB', 8, 'B', 'palace', 1],
  ['masts', 'AAAAABB', 8, 'A', 'third', 40],
  ['mastsTogether', 'AAABAAA', 8, 'A', 'second', 1],
  ['mastsRival', 'AAAAABB', 8, 'B', 'first', 1],
  ['mastsNaval', 'AAABAAA', 8, 'A', 'first', 1, 'The aunt has the range'],
  ['harbourMast', 'AAAAABB', 8, 'A', 'first', 1],
  ['gardenMast', 'AAABAAA', 8, 'B', 'second', 1],
  ['palaceMast', 'AAAAABB', 8, 'B', 'third', 1],
  ['shortMast', 'AAAAABB', 8, 'A', 'third', 1],
  ['standardsYard', 'AABAAAB', 8, 'B', 'yard', 33],
  ['lateSignal', 'AABAAAA', 8, 'A', 'recall', 0],
  ['quayPair', 'AABAAAA', 8, 'A', 'landing', 0],
  ['lastBearer', 'AABAAAA', 8, 'A', 'landing', 0],
  ['cutQuay', 'AABAAAA', 8, 'B', 'landing', 0, 'Landing cut off in'],
  ['firstSignal', 'AABAAAA', 8, 'A', 'recall', 36],
  ['inPosition', 'AABAAAB', 8, 'B', 'recall', 42],
  ['quayGuard', 'AABAAAA', 8, 'A', 'prison', 38, 'Quay guard'],
  ['boomWatch', 'AABAAAB', 8, 'B', 'boom', 41],
  ['families', 'AABAABB', 8, 'B', 'landing', 55],
  ['passengerThree', 'AABAAAA', 8, 'A', 'landing', 12, 'Prisoners'],
  ['passengerSix', 'AABAAAB', 8, 'B', 'landing', 20, 'Last boat away'],
  ['lastPrisoners', 'AABAABB', 8, 'A', 'landing', 0, 'Prisoners'],
  ['lastFamilies', 'AABAABB', 8, 'B', 'landing', 0, 'Families'],
  ['rose', 'AAAAAAABBBB', 1, 'A', 'rose', 41],
  ['papers', 'AAAAAAABBBB', 1, 'A', 'invitations', 4],
  ['guests', 'AAAAAAABBBB', 1, 'A', 'rose', 126, 'Twelve queens'],
  ['receive', 'AAAAAAABBBB', 1, 'A', 'rose', 344, 'Twelve queens'],
  ['turning', 'BAAAAAABBBB', 1, 'B', 'jewels', 220, 'Elephants'],
  ['sari', 'BAAAAAABBBB', 1, 'B', 'jewels', 361, 'Elephants'],
  ['diamonds', 'AAAAAAABBBB', 2, 'A', 'jewels', 205],
  ['retinue', 'AAAAAAABBBB', 2, 'A', 'jewels', 145, 'Elephants'],
  ['brass', 'BAAAAAABBBB', 2, 'B', 'band', 108, 'Band'],
  ['pavilion', 'BAAAAAABBBB', 2, 'A', 'bells', 102],
  ['toast', 'BAAAAAABBBB', 2, 'B', 'wine', 61],
  ['elephant', 'AAAAAAABBBB', 2, 'A', 'jewels', 73, 'Elephants'],
  ['cross', 'AAAAAAABBBB', 2, 'A', 'elephant', 90],
  ['load', 'AAAAAAABBBB', 4, 'A', 'timber', 1],
  ['wood', 'AAAAAAABBBB', 4, 'B', 'settle', 78, 'Kitchen cart'],
  ['haul', 'AABAAAAABBB', 4, 'A', 'settle', 56, 'Elephants'],
  ['rivalHall', 'AAAAAAABBBB', 4, 'B', 'settle', 283, 'Great Hall'],
  ['kitchen', 'AAAAAAABBBB', 4, 'B', 'settle', 356, 'Kitchen'],
  ['hopefuls', 'AABAAAAABBB', 4, 'A', 'settle', 253, 'Hopefuls'],
  ['shahRoof', 'AAAAAAABBBB', 4, 'A', 'stand', 205],
  ['sariRoof', 'AABAAAAABBB', 4, 'A', 'stand', 276],
  ['jointYard', 'AAAAAAABBBB', 4, 'B', 'build', 172],
  ['yrsaYard', 'AABAAAAABBB', 4, 'B', 'build', 189, undefined, 'Yrsa'],
  ['autumnYard', 'AABAAAAABBB', 4, 'B', 'build', 78, undefined, 'Autumn'],
  ['shallows', 'AAAAAAABBBB', 5, 'A', 'shallows', 112],
  ['flank', 'AABAAAAABBB', 5, 'B', 'flank', 118],
  ['chain', 'AAAAAAABBBB', 5, 'A', 'chain', 17, 'Crew'],
  ['sail', 'AAAAAAABBBB', 5, 'A', 'screen', 145],
  ['barrier', 'AAABAAAABBB', 5, 'B', 'screen', 92],
  ['timber', 'BBBBBBBBBBB', 5, 'B', 'screen', 155],
  ['cut', 'BBBBBBBBBBB', 5, 'A', 'barrier', 76, 'Passage'],
  ['tether', 'ABAAAAAAAAA', 5, 'A', 'tether', 95],
  ['tow', 'AAAAAAABBBB', 5, 'A', 'tow', 85, 'Three judges'],
  ['landing', 'AABBAAAABBB', 5, 'B', 'beach', 140],
  ['ore', 'AAAAAAABBBB', 6, 'A', 'lane', 91, 'Ore carts'],
  ['curtain', 'BBBBBBBBBBB', 6, 'B', 'wings', 119],
  ['ruins', 'AAAAAAABBBB', 6, 'A', 'wharf', 74, 'Box office', 'Yrsa'],
  ['barge', 'AAAAAAABBBB', 6, 'A', 'freight', 119],
  ['skiff', 'AAAAAAABBBB', 6, 'A', 'freight', 84, 'Hull'],
  ['copse', 'AAAAAAABBBB', 6, 'A', 'copse', 33],
  ['wharf', 'AAAAAAABBBB', 6, 'A', 'mine', 78],
  ['roadblock', 'BBBBBBBBBBB', 6, 'B', 'mine', 176, undefined, 'Autumn'],
  ['retake', 'BBBBBBBBBBB', 6, 'B', 'wharf', 121, 'Take back', 'Autumn'],
  ['guide', 'AABAAAABBBB', 7, 'B', 'witness', 86],
  ['fetch', 'AABAAAABBBB', 7, 'B', 'bag', 38],
  ['bag', 'AAAAAAABBBB', 7, 'A', 'silver', 90, 'Carpenter'],
  ['interview', 'AAAAAAABBBB', 7, 'A', 'silver', 105],
  ['picket', 'BBBBBBBBBBB', 7, 'B', 'docks', 98],
  ['workersGuard', 'AABAABBBBBB', 7, 'B', 'docks', 73, 'Dockworkers', 'Autumn'],
  ['couriers', 'AAAAAAABBBB', 8, 'A', 'checkpoint', 135],
  ['picketLine', 'AABAAAABBBB', 8, 'B', 'switchback', 162],
  ['doublePicket', 'AABAAAABBBB', 8, 'B', 'checkpoint', 1],
  ['trainPicket', 'AAAAAAABBBB', 8, 'A', 'switchback', 1],
  ['emptyPicket', 'AAAAAAABBBB', 8, 'A', 'switchback', 1],
  ['shortPicket', 'AAAAAAABBBB', 8, 'A', 'switchback', 1],
  ['resetPicket', 'AABAAAABBBB', 8, 'B', 'switchback', 1],
  ['returnShah', 'AABAAAABBBB', 8, 'B', 'checkpoint', 1],
  ['admission', 'AAAAAAABBBB', 8, 'A', 'ridge', 45, 'Sari’s train'],
  ['air', 'AAAAAAABBBB', 8, 'A', 'carpet', 45, 'Shah is aboard'],
  ['goAround', 'AABAAAABBBB', 8, 'B', 'carpet', 8, 'Select Fly again'],
  ['banking', 'AABAAAABBBB', 8, 'B', 'carpet', 58, 'Shah is aboard'],
  ['garden', 'AABAAAABBBB', 8, 'B', 'carpet', 64],
  ['service', 'AAAAAAABBBB', 8, 'A', 'gate', 88],
  ['opened', 'BBBBBBBBBBB', 11, 'B', 'perimeter', 38],
  ['loadStair', 'AAAAAAAAAAA', 11, 'A', 'supply', 240],
  ['awning', 'AABAAAABBBB', 11, 'B', 'cover', 126, undefined, 'Yrsa'],
  ['roseRush', 'AAAAAAAAAAA', 11, 'A', 'perimeter', 32, 'Rose arch'],
  ['gemRush', 'BBBBBBBBBBB', 11, 'B', 'perimeter', 32, 'Elephant lane'],
  ['locks', 'BAAAAAAAAAA', 11, 'B', 'perimeter', 93, 'Sari has the keys'],
  ['takeHall', 'BBBBBBBBBBB', 11, 'B', 'throne', 118],
  ['lastBeat', 'BAAAAAAAAAA', 11, 'B', 'throne', 270],
  ['ferry', 'AAAAAAABBBB', 9, 'B', 'ferry', 31],
  ['mirror', 'AABAAAABBBB', 9, 'B', 'upriver', 44, 'Three armies', 'Yrsa'],
  ['feint', 'AAAAAAABBBB', 9, 'A', 'upriver', 54, 'Yrsa’s ferry', 'Yrsa'],
  ['lookout', 'AABAAAABBBB', 9, 'B', 'ferry', 219, undefined, 'Yrsa'],
  ['waitForAutumn', 'AABAAAABBBB', 9, 'B', 'ferry', 125, 'Waiting for Autumn'],
  ['toll', 'AAAAAAABBBB', 9, 'B', 'toll', 137],
  ['ashore', 'AABAAAABBBB', 9, 'B', 'outpost', 83, 'Landing party'],
  ['privet', 'AAAAAAABBBB', 9, 'A', 'hedge', 83, undefined, 'Autumn'],
  ['farGap', 'AABAAAABBBB', 9, 'B', 'gap', 76, undefined, 'Autumn'],
  ['watchmen', 'AAAAAAABBBB', 9, 'A', 'crossing', 42, 'Send archers'],
  ['charge', 'AABAAAABBBB', 9, 'B', 'crossing', 159, 'Counterattack'],
  ['return', 'AAAAAAABBBB', 9, 'B', 'crossing', 128],
  ['ready', 'AAAAAAABBBB', 10, 'B', 'ready', 32, 'Jade'],
  ['command', 'AAAAAAABBBB', 10, 'B', 'siegeCrew', 99],
  ['royal', 'AAAAAAABBBB', 11, 'A', 'throne', 146],
  ['keySteps', 'AABAAAABAAA', 12, 'A', 'keys', 2, undefined, 'Yrsa'],
  ['lockRoom', 'AAAAAAABBBB', 12, 'B', 'guards', 32, undefined, 'Autumn'],
  ['guardedTurn', 'AAAAAAABAAA', 12, 'A', 'ballroom', 0],
  ['chuteFall', 'AABAAAABBBB', 12, 'B', 'chute', 0],
  ['recount', 'AABAAAABBBB', 12, 'B', 'score', 0],
  ['scoreHold', 'AAAAAAABAAA', 12, 'A', 'score', 0],
  ['judgeLeft', 'AAAAAAABAAA', 12, 'A', 'score', 0, undefined, 'Yrsa'],
  ['judgeDown', 'AABAAAABBBB', 12, 'B', 'score', 0, undefined, 'Autumn'],
  ['fanLeft', 'AAAAAAABBBB', 12, 'B', 'score', 0],
  ['fanDown', 'AABAAAABAAA', 12, 'A', 'score', 0],
  ['shortPanel', 'AAAAAAABBBB', 12, 'B', 'score', 0],
  ['drawers', 'AAAAAAABBBB', 12, 'B', 'chute', 42],
  ['turn', 'AABAAAABBBB', 12, 'A', 'ballroom', 103],
  ['openCordon', 'AAAAAAAABBB', 12, 'A', 'cordon', 8, undefined, 'Yrsa'],
  ['westSeats', 'AABAABBAAAA', 12, 'B', 'left', 28],
  ['eastSeats', 'AAAAABBAAAA', 12, 'A', 'right', 50, undefined, 'Yrsa'],
  ['bandStand', 'AAAAAAAABBB', 12, 'A', 'brass', 16],
  ['gardenParty', 'AABAABBABBB', 12, 'B', 'children', 24, undefined, 'Autumn'],
  ['lastBand', 'AAAAABBAAAA', 12, 'A', 'square', 0, undefined, 'Yrsa'],
  ['lastSeats', 'AABAABBAAAA', 12, 'B', 'square', 0],
  ['allBand', 'AAAAAAAABBB', 12, 'A', 'square', 0],
  ['allSeats', 'AABAABBABBB', 12, 'B', 'square', 0, undefined, 'Autumn'],
  ['children', 'AAAAAAAABBB', 12, 'B', 'square', 68],
  ['westAid', 'AAAAABBAAAA', 12, 'A', 'right', 0, undefined, 'Yrsa'],
  ['eastAid', 'AABAABBABBB', 12, 'B', 'children', 0, undefined, 'Autumn'],
  ['bandAid', 'AABAABBAAAA', 12, 'A', 'square', 0],
  ['childAid', 'AAAAABBABBB', 12, 'B', 'square', 0],
  ['freeFan', 'AAAAABBAAAA', 12, 'A', 'square', 0, undefined, 'Yrsa'],
  ['fallenFan', 'AABAABBABBB', 12, 'B', 'square', 0, undefined, 'Autumn'],
  ['shipLanding', 'AAABABBBAAA', 12, 'A', 'wharf', 20, undefined, 'Yrsa'],
  ['gateDuty', 'AABBABBBBBB', 12, 'B', 'crossing', 25, undefined, 'Autumn'],
  ['twoAttacks', 'AAABABBBAAA', 12, 'A', 'outpost', 80],
  ['postWatch', 'AAABABBBAAA', 12, 'A', 'wharf', 0],
  ['bells', 'AABBABBBBBB', 12, 'A', 'bellsFirst', 36, undefined, 'Autumn'],
  ['carpet', 'AAABABBBAAA', 12, 'B', 'fringe', 46, undefined, 'Yrsa'],
  ['waitingForPair', 'AAABABBBAAA', 12, 'B', 'arch', 0],
  ['aloneAtBeam', 'AABBABBBBBB', 12, 'A', 'arch', 0, undefined, 'Yrsa'],
  ['bothColumns', 'AAABABBBAAA', 12, 'A', 'arch', 0],
  ['beamBells', 'AAABABBBAAA', 12, 'A', 'arch', 0, undefined, 'Yrsa'],
  ['beamFringe', 'AAABABBBAAA', 12, 'B', 'arch', 0, undefined, 'Autumn'],
  ['streetWharf', 'AAABABBBAAA', 12, 'A', 'wharf', 0, undefined, 'Yrsa'],
  ['streetBridge', 'AABBABBBBBB', 12, 'B', 'crossing', 0],
  ['streetOutpost', 'AAABABBBAAA', 12, 'A', 'outpost', 0, undefined, 'Autumn'],
  ['elephantAid', 'AAABABBBAAA', 12, 'A', 'arch', 0],
  ['carpetAid', 'AAABABBBAAA', 12, 'B', 'arch', 0, undefined, 'Yrsa'],
  ['archFan', 'AAABABBBAAA', 12, 'A', 'arch', 0],
  ['archDropped', 'AAABABBBAAA', 12, 'B', 'arch', 0, undefined, 'Autumn'],
  ['beamSound', 'AABBABBBBBB', 12, 'B', 'arch', 0],
  ['owners', 'AAABAAAABBB', 12, 'A', 'outpost', 106],
  ['parade', 'AAABAAAABBB', 12, 'B', 'arch', 111, 'Elephants'],
]
const narrow = process.env.SMALL === '1'
for (const [name, route, chapter, tactic, goal, elapsed, trace, owner = 'Both'] of views)
  test('live field ' + name, async ({ page }, info) => {
    test.setTimeout(90000)
    const judge = name === 'judgeLeft' || name === 'judgeDown'
    const audience = ['westAid', 'eastAid', 'bandAid', 'childAid'].indexOf(name)
    const column = name === 'elephantAid' || name === 'carpetAid'
    const postLost = name.startsWith('street')
    const cut = column ? 0 : Math.min(audience, 2)
    const archFan = name === 'archFan' || name === 'archDropped'
    const lateFan = archFan || name === 'freeFan' || name === 'fallenFan'
    const splitPanel = judge || name === 'fanLeft' || name === 'fanDown' || name === 'shortPanel'
    const sentries = name === 'quayPair' || name === 'lastBearer'
    const quay = sentries || name === 'lateSignal' || name === 'cutQuay'
    const r = {
      ...fromRoute(route, chapter - 1),
      owner,
      ...(quay ? { hero: 0, friend: 1, rival: 7, seed: 298784 } : {}),
      ...(name === 'occupied' || name === 'lockMooring' || name === 'standards' || name === 'signalHill'
        ? { hero: 14, friend: 19 }
        : {}),
    }
    const key = 'ravenfjord.campaign.1.' + r.story
    let record = '',
      atTick = -1
    const latePicket = name === 'emptyPicket' || name === 'shortPicket' || name === 'returnShah'
    const delay =
      splitPanel || latePicket
        ? 60
        : quay
          ? 0
          : name === 'lateLaunch' || name === 'lockMooring'
            ? 120
            : name === 'salvo' || name === 'holdThief'
              ? 240
              : name === 'lateThief'
                ? 360
                : 30
    play(r, tactic, false, delay, (s, b) => {
      if (!record && (column || audience >= 0) && b.elapsed === 0 && b.phase === (column ? 6 : 5 + cut)) {
        const copy = cutOff(s, b, r, tactic, cut)
        withdraw(copy.s, copy.b, r, cut)
        s = copy.s
        b = copy.b
      }
      if (!record && name === 'cutQuay') {
        if (b.mode !== 'order') return
        const cp = loseQuay(s, b, r)
        s = cp.s
        b = cp.b
      }
      if (
        record ||
        b.mode !== 'play' ||
        b.elapsed < elapsed ||
        !plan(r, b.pending).stages[b.phase]?.targets.includes(goal)
      )
        return
      // Frame actual cues instead of guessing when every army will
      // reach a post. Leave time to pan and issue a real HUD command.
      if (name === 'galleryOpen' && b.held !== Math.floor(breakout.galleryHold / 2)) return
      if (name === 'handle' && b.held !== Math.floor(breakout.stableHold / 3)) return
      if (name === 'musicbox' && b.held !== 1) return
      if (name === 'discharge' && b.breakout?.shot?.tick !== s.tick) return
      if (name === 'reliefColumn' && b.sent !== s.tick) return
      if (name === 'mastsTogether' && b.counter !== 64) return
      if (name === 'mastsRival' && b.sent !== s.tick) return
      if (name === 'mastsNaval' && b.salvo !== s.tick) return
      if (name === 'lastWatch' || name === 'shortMast') {
        if (b.held !== (name === 'lastWatch' ? 120 : 48)) return
        const cp = atCheckpoint(s, b, r)
        s = cp.s
        b = cp.b
        const keep = name === 'lastWatch' ? (['tower'] as const) : (['first', 'second'] as const)
        s.war.army = keep.map((m) =>
          s.war.army.find((u) => u.hp && closeTo(u.position, point(b, m), field.radius))!,
        )
        step(s, [])
        advance(s, r, b)
      }
      if (
        postLost ||
        name === 'vacantTower' ||
        name === 'vacantPalace' ||
        (name.endsWith('Mast') && name !== 'shortMast')
      ) {
        if (
          b.phase !== (postLost ? 3 : b.scenario === 'Courts' ? 1 : 2) ||
          b.held < 48 ||
          s.war.guards.some((g) => g.hp && b.reserve?.includes(g.id))
        )
          return
        const stage = plan(r, b.pending).stages[b.phase]!
        const vacated = leavePost(s, b, r, stage.targets.indexOf(goal))
        s = vacated.s
        b = vacated.b
      }
      if (name === 'boarding' && b.roll?.length !== 1) return
      if (latePicket || name === 'resetPicket') {
        if (name === 'resetPicket' && b.held !== 1) return
        const cp = atCheckpoint(s, b, r)
        s = cp.s
        b = cp.b
        if (latePicket) {
          // Six seconds between orders in either direction. Reproduce
          // the two empty posts from the timing trials before giving aid.
          const first = name === 'returnShah' ? 0 : 1
          while (b.mode === 'play' && b.phase === 1 && b.elapsed < 760) {
            const section = b.elapsed === 60 ? first : b.elapsed === 180 ? 1 - first : undefined
            fightOn(s, b, r, section === undefined ? [] : dispatch(s, r, b, section))
          }
          expect(b.phase).toBe(1)
        }
        if (name === 'shortPicket' || name === 'resetPicket') {
          // Take the flank out during a real hold, or leave exactly
          // the two riders needed at the carpet in a stalled position.
          const party = boardingParty(s, b)
          expect(party.length).toBeGreaterThan(evening.escort)
          const available = name === 'shortPicket' ? party.slice(0, evening.escort) : party
          s.war.army = s.war.army.filter((u) => u.id === b.navy || available.includes(u))
          fightOn(s, b, r)
        }
        expect(b.flags).toEqual(name === 'returnShah' ? [false, true] : [true, false])
      }
      if (name === 'embarked' && b.roll?.length !== 6) return
      if (name === 'missingKeeper' || name === 'wrongCage' || name === 'missingBird') {
        const party = aviaryGuard(
          s,
          b,
          r,
          name === 'missingKeeper' ? 'keeper' : name === 'wrongCage' ? 'east' : 'bird',
        )
        s = party.s
        b = party.b
      }
      if (name === 'emptyBoat') {
        const boat = lockParty(r, 1, 872)
        s = boat.s
        b = boat.b
      }
      if (name === 'lateQuay') {
        const guard = guardAtQuay(s, b, r)
        s = guard.s
        b = guard.b
      }
      if (name === 'lostCrown' || name === 'lateCrown') {
        const crossing = name === 'lostCrown' ? dropCrown(s, b, r) : shortOfBridge(r)
        s = crossing.s
        b = crossing.b
      }
      if (name === 'lateSignal') {
        const cp = lateSignal(s, b, r)
        s = cp.s
        b = cp.b
      }
      if (sentries) {
        if (b.phase !== 1 || b.held !== 48) return
        let cp = atCheckpoint(s, b, r)
        const bearer = cp.s.war.army.find((u) => u.id === b.cargo[0]!.id)!
        const post = cp.s.war.army.find(
          (u) => u.hp && closeTo(u.position, point(b, 'landing'), field.radius),
        )!
        if (name === 'quayPair') {
          cp.s.war.army = [post, bearer]
          cp = leavePost(cp.s, cp.b, r, 1)
        } else {
          cp.s.war.army = [bearer]
          step(cp.s, [])
          advance(cp.s, r, cp.b)
        }
        s = cp.s
        b = cp.b
      }
      if (name === 'guardedTurn' && b.turns !== 16) return
      if (name === 'chuteFall' && b.turns !== 1) return
      if (name === 'recount' && b.sent !== s.tick) return
      if (name === 'twoAttacks' && b.sent !== s.tick) return
      if (name === 'postWatch' && b.held !== 16) return
      if (name === 'waitingForPair' && !(b.late && !b.alignedAt)) return
      if (name === 'aloneAtBeam' && (!b.flags[0] || b.alignedAt)) return
      if (name === 'bothColumns' && b.alignedAt !== s.tick) return
      if ((name === 'beamBells' || name === 'beamFringe') && b.held !== 42) return
      if (name === 'beamSound' && b.held !== 1) return
      if (name === 'scoreHold' && b.held !== 10) return
      if ((name === 'lastBand' || name === 'lastSeats') && (!b.flags[0] || b.progress === 3)) return
      if ((name === 'allBand' || name === 'allSeats') && b.held !== 48) return
      if (lateFan) {
        if (b.held !== (archFan ? 55 : 18)) return
        const cp = leaveSquare(s, b, r, name === 'fallenFan' || name === 'archDropped')
        s = cp.s
        b = cp.b
      }
      if (splitPanel) {
        if (b.held !== 10) return
        const short = name === 'shortPanel'
        const cp = leaveCarpet(s, b, r, judge || short ? 2 : 0, short || name.endsWith('Down'))
        s = cp.s
        b = cp.b
        if (short) {
          s.war.army = s.war.army.filter((u) => b.cargo.some((c) => c.id === u.id))
          step(s, [])
          advance(s, r, b)
        }
      }
      if (name === 'inPosition' && b.held !== 26) return
      if (name === 'families' && b.phase !== 3) return
      // Give the camera time to follow the passengers. At half speed
      // there is only one second between two successive boardings.
      if (name === 'passengerThree' && b.roll?.length !== 1) return
      if (name === 'passengerSix' && b.roll?.length !== 6) return
      if ((name === 'lastPrisoners' || name === 'lastFamilies') && !b.roll) return
      if (name === 'air' || name === 'banking' || name === 'garden') {
        // A live halt prevents the camera or slow screenshot from
        // outlasting the 16-tick window between unloading and capture.
        const cp = atCheckpoint(s, b, r)
        s = cp.s
        b = cp.b
        const ids = [b.navy!]
        const cmd: Order[] = [{ type: 'halt', ids }]
        filterCommands(s, b, cmd)
        step(s, cmd)
        advance(s, r, b)
        expect(s.aboard).toBe(b.navy)
      }
      if (name === 'goAround') {
        const cp = atCheckpoint(s, b, r)
        s = cp.s
        b = cp.b
        const target = { x: evening.wall, z: evening.gate }
        const cmd: Order[] = [{ type: 'march', ids: [b.navy!], target }]
        filterCommands(s, b, cmd)
        for (let i = 0; i < 80; i++) {
          step(s, i ? [] : cmd)
          advance(s, r, b)
        }
        expect(s.position).toEqual(target)
        expect(s.aboard).toBe(b.navy)
      }
      atTick = s.tick
      const prior = s.realm.setup.speed
      s.realm.setup.speed = 0
      record = JSON.stringify({
        version: 1,
        run: r,
        revision: 'view',
        history: [],
        battle: b,
        world: snapshot(s, ''),
      })
      s.realm.setup.speed = prior
    })
    expect(atTick, name).toBeGreaterThan(0)
    const initial = readRecord(record, r.story)
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({
      width: Number(process.env.VIEW_WIDTH) || (narrow ? 1024 : 1280),
      height: Number(process.env.VIEW_HEIGHT) || (narrow ? 640 : 720),
    })
    if (narrow) await page.emulateMedia({ reducedMotion: 'reduce' })
    const listen = name === 'openCordon' || name === 'beamSound'
    if (listen) await listenForEscape(page)
    await page.addInitScript(({ key, record }) => localStorage.setItem(key, record), { key, record })
    if (listen) {
      // Enter through the player's Continue button so the browser has
      // a gesture before the first knock. Keep the saved tick unchanged.
      await page.goto('./?campaigns')
      await page.getByText(/^Continue · 12/).click()
    } else await page.goto('./?story=' + r.story)
    const { hud } = commander(page)
    await expect(hud).toHaveAttribute('data-phase', String(initial.battle!.phase), { timeout: 42000 })
    const target = hud.locator('[data-post="' + goal + '"]')
    const seek = trace
      ? hud.locator('.story-trace button').filter({ hasText: trace }).first()
      : target.locator('.story-seek')
    await seek.click({ timeout: 12000 })
    await page.mouse.move(222, 332)
    const shot = async (tag: string, settle = true) => {
      if (settle) await page.waitForTimeout(740)
      await page.screenshot({ path: info.outputPath(tag + '.jpg'), type: 'jpeg', quality: 94 })
    }
    // The camera eases in rendered frames. Check the actual displacement
    // before photographing a long pan, even on a busy graphics device.
    const centred = async (p: { x: number; z: number }) => {
      const offset = () => page.evaluate((p) => Math.abs(window.__game.project(p).x - innerWidth / 2), p)
      await expect.poll(offset, { timeout: 5000 }).toBeLessThan(3)
      return offset
    }
    if (name === 'passengerThree') {
      await expect(hud).toContainText('Prisoners · 3/6')
      await shot('survey', false)
      for (const n of [4, 5, 6]) await expect(hud).toContainText('Prisoners · ' + n + '/6')
      await expect(hud).toContainText('Last boat away')
    } else await shot('survey')
    if (name === 'standardsYard') await expect(hud).toContainText('Garrison recalled')
    if (name === 'lateSignal') {
      await expect(target).toHaveAttribute('data-held', 'open')
      await expect(target).toContainText('Send the standards')
    }
    if (name === 'cutQuay') await expect(hud).toContainText(/Landing cut off in · [0-9]/)
    if (name === 'firstSignal') await expect(hud).toContainText('Standards')
    if (name === 'inPosition') await expect(target).toHaveAttribute('data-held', 'held')
    if (name === 'quayGuard' || name === 'boomWatch') await expect(hud).toContainText(/Quay guard · [1-9]/)
    if (name === 'passengerSix') await expect(hud).toContainText('Families · 6/6')
    if (name === 'postWatch' || postLost) {
      for (const post of ['wharf', 'crossing', 'outpost']) {
        await expect(hud.locator('[data-post="' + post + '"] .story-seek')).toContainText(
          owner === 'Yrsa' || (owner === 'Both' && post !== 'outpost') ? 'Yrsa' : 'Autumn',
        )
      }
    }
    if (name === 'aloneAtBeam' || name === 'waitingForPair') {
      await expect(target).not.toHaveAttribute('data-held', 'held')
      await expect(hud).toContainText('Riders at the arch · 0/2')
    }
    if (name === 'beamBells' || name === 'beamFringe' || name === 'beamSound') {
      await expect(hud).toContainText('Riders at the arch · 2/2')
      await expect(hud).toContainText('Fan at the arch')
      await expect(hud).toContainText('Lowering the beam')
      await expect(target).toHaveAttribute('data-held', 'held')
    }
    if (listen) {
      const beam = name === 'beamSound'
      if (!beam) await expect(hud).toContainText('Judges behind the door')
      const start = atTick - (beam ? initial.battle!.held : initial.battle!.elapsed)
      await expect
        .poll(
          async () =>
            page.evaluate(() =>
              (document.documentElement.dataset.knocks ?? '').trim().split(' ').map(Number),
            ),
          { timeout: 17000 },
        )
        .toEqual((beam ? beamStrikes : doorKnocks.strikes).map((n) => start + n))
      if (beam) {
        expect(errors).toEqual([])
        return
      }
    }
    if (name === 'lastBand' || name === 'lastSeats') {
      await expect(target).not.toHaveAttribute('data-held', 'held')
      await expect(hud).toContainText('Groups at the fountain · 2/3')
      await expect(hud).toContainText(name === 'lastBand' ? 'Band · Marching' : 'Children · Marching')
      await expect(page.locator('.story-pin.taken')).toHaveCount(0)
    }
    if (name === 'allBand' || name === 'allSeats' || lateFan) {
      await expect(hud).toContainText(archFan ? 'Riders at the arch · 2/2' : 'Groups at the fountain · 3/3')
      if (lateFan) {
        await expect(target).toHaveAttribute('data-held', 'open')
        await expect(hud.locator('.story-clock output')).toHaveText('0.00 / 6s')
        await expect(target).toContainText('Bring the diamond fan')
      } else {
        await expect(target).toHaveAttribute('data-held', 'held')
        await expect(hud).toContainText('Fan at the fountain')
        if (name === 'allBand') await expect(hud).toContainText('Drawn away by the brass · 2')
        else await expect(hud).not.toContainText('Drawn away by the brass')
      }
    }
    if (name === 'keySteps') await expect(hud.locator('time')).toHaveAttribute('title', 'Intercept the keys')
    if (name === 'lockRoom') await expect(target).toContainText('guard', { ignoreCase: true })
    if (name === 'guardedTurn' || name === 'chuteFall') {
      await expect(target).not.toHaveAttribute('data-held', 'held')
      await expect(target).toContainText('Protect the judges')
      const timer = name === 'guardedTurn' ? 'The judge is turning' : 'Judges descending'
      await expect(hud).toContainText(timer)
      await expect(target).not.toContainText(timer)
    }
    if (name === 'recount') {
      await expect(hud).toContainText('Second attack')
      await expect(target).not.toHaveAttribute('data-held', 'held')
    }
    if (name === 'scoreHold') {
      await expect(target).toHaveAttribute('data-held', 'held')
      await expect(hud).toContainText('Judges · 3/3')
      await expect(hud).toContainText('Fan on the carpet')
    }
    if (splitPanel) {
      const short = name === 'shortPanel'
      await expect(target).toHaveAttribute('data-held', 'open')
      await expect(hud.locator('.story-clock output')).toHaveText('0.00 / 6s')
      await expect(hud).toContainText(judge || short ? 'Judges · 2/3' : 'Judges · 3/3')
      await expect(target).toContainText(
        short ? 'Train or bring another soldier' : judge ? 'Bring all three judges' : 'Bring the diamond fan',
      )
      await expect(page.locator('.story-pin.taken')).toHaveCount(0)
    }
    const masts = initial.battle?.scenario === 'Courts'
    if (name === 'lastWatch' || name === 'shortMast' || name === 'lastBearer') {
      await expect(target).toHaveAttribute('data-held', 'open')
      await expect(target).toContainText('Train or bring another soldier')
      await expect(target.locator('.story-march')).toBeDisabled()
      await expect(hud.locator('[data-held="held"] .story-march:enabled')).toHaveCount(masts ? 2 : 1)
      expect(errors).toEqual([])
      return
    }
    const retake =
      postLost ||
      name === 'quayPair' ||
      name === 'vacantTower' ||
      name === 'vacantPalace' ||
      name.endsWith('Mast')
    if (name === 'mastsTogether' || name === 'mastsRival')
      await expect(hud).toContainText('Masts together · 3/3')
    if (name === 'mastsTogether' && !process.env.VIEW_WIDTH && !process.env.VIEW_HEIGHT) {
      // Looking at the garden puts the palace pin over a command. Both
      // elements must be present, with the command painted on top. Include
      // the normally click-through pin in hit testing for this one read.
      await centred(point(initial.battle!, 'second'))
      const layers = await page
        .locator('.story-pin')
        .filter({ hasText: '3' })
        .evaluate((pin) => {
          const { x, y, width, height } = pin.getBoundingClientRect()
          const prior = pin.style.pointerEvents
          try {
            pin.style.pointerEvents = 'auto'
            const stack = document.elementsFromPoint(x + width / 2, y + height / 2)
            return {
              button: stack.findIndex((e) => e.matches('.desk button')),
              pin: stack.indexOf(pin),
            }
          } finally {
            pin.style.pointerEvents = prior
          }
        })
      expect(layers.button).toBeGreaterThanOrEqual(0)
      expect(layers.pin).toBeGreaterThan(layers.button)
    }
    if (name === 'mastsRival') {
      await expect(hud).toContainText('At the mast')
      await expect(hud).toContainText('Garrison recalled')
    }
    if (retake) {
      await expect(target).toHaveAttribute('data-held', 'open')
      await expect(target).toContainText('Hold reset · March again')
      await expect(target.locator('.story-march')).toHaveAttribute('title', /keep the other posts guarded/)
      await expect(hud.locator('[data-held="held"]')).toHaveCount(masts || postLost ? 2 : 1)
      await expect(hud.locator('.story-clock output')).toHaveText(
        masts || sentries || postLost ? '0.00 / 6s' : '0.00 / 12s',
      )
    }
    if (name === 'reliefColumn') {
      await expect(hud).toContainText('Doors breached')
      await expect(hud).toContainText('Counterattack · Palace')
    }
    const detour = name === 'wrongCage' || name === 'missingKeeper' || name === 'missingBird'
    if (initial.battle?.scenario === 'byoc5') {
      if (goal === 'postmistress') {
        await expect(hud).not.toContainText('Cage with your seal')
        await expect(hud).toContainText('Keeper + Pigeon')
      } else {
        await expect(hud).toContainText('Cage with your seal')
        await expect(hud.locator('time')).toHaveAttribute('title', 'Last bird taken')
      }
      if (detour) {
        await expect(target).toHaveAttribute('data-held', 'open')
        await expect(page.locator('.story-pin.taken')).toHaveCount(0)
        await expect(target).toContainText(
          name === 'missingBird'
            ? 'Bring the pigeon'
            : name === 'wrongCage'
              ? 'Wrong cage'
              : 'March to bring the keeper',
        )
        if (goal === 'bird') await expect(target).toContainText('1/2')
        const who = name === 'missingBird' ? 'Pigeon' : 'Keeper'
        await hud.getByRole('button', { name: 'Find · ' + who, exact: true }).click()
        const p = initial.battle.cargo[who === 'Keeper' ? 0 : 1]!.at
        const offset = await centred(p)
        await shot('escort')
        const delta = await offset()
        console.log('Escort camera', name, delta.toFixed(3))
        expect(delta).toBeLessThan(3)
      }
    }
    if (name === 'emptyBoat') {
      await expect(target).toHaveAttribute('data-held', 'open')
      await expect(page.locator('.story-pin.taken')).toHaveCount(0)
      await expect(target).toContainText('Need three ashore')
      await expect(hud).toContainText('Boarding party · 0/2')
      await expect(hud).toContainText('Funeral barge · At the gate')
      await expect(hud.locator('time')).toHaveAttribute('title', 'Gate opens')
    }
    if (name === 'gateShut') await expect(hud).toContainText('Funeral barge · Alongside')
    if (name === 'alongside') {
      await expect(hud.locator('time')).toHaveAttribute('title', 'Barge breaks free')
      const at = initial.battle!.parade[0]!.at
      await centred(at)
      await expect(hud).not.toContainText('Last lock')
    }
    if (name === 'lateThief') await expect(hud).toContainText('Crown thief escaping')
    if (name === 'holdThief') {
      await expect(hud).not.toContainText('Crown thief escaping')
      await expect(target).toHaveAttribute('data-held', 'open')
      await expect(page.locator('.story-pin')).toHaveCount(1)
      await expect(page.locator('.story-pin.taken')).toHaveCount(0)
      await expect(target).toContainText('March again to send the scout · 0/1')
      await expect(target.locator('.story-march')).toHaveAttribute('title', 'Bring the scout')
    }
    if (name === 'lateCrown' || name === 'lateQuay') {
      await expect(target).toHaveAttribute('data-held', 'open')
      await expect(target).toContainText('March again with the crown')
      await expect(page.locator('.story-pin')).toHaveCount(1)
      await expect(page.locator('.story-pin.taken')).toHaveCount(0)
    }
    if (name === 'waiting') {
      const positions = await page.evaluate(() => {
        const game = window.__game
        return game.desk.state.workers.map((w) => {
          const p = game.project(w.position)
          return [p.x - innerWidth / 2, p.y - innerHeight / 2]
        })
      })
      expect(positions).toHaveLength(6)
      expect(Math.abs(positions[0]![0]!)).toBeLessThan(3)
      expect(new Set(positions.map((p) => p.join(','))).size).toBe(6)
      expect(positions.every(([x, y]) => Math.abs(x!) < 180 && Math.abs(y!) < 120)).toBe(true)
    }
    if (name === 'embarked') await expect(hud).toContainText('6/6')
    if (name === 'lostCrown') {
      await expect(page.locator('.story-drop')).toHaveText('Recover · Crown')
      await expect(seek).toHaveCount(0, { timeout: 35000 })
      await expect(hud).toContainText('Crown · Rally carriers')
      await expect(page.locator('.story-drop')).toHaveCount(0)
      await shot('recovered')
    }
    if (name === 'watchmen') {
      await expect(hud.getByText('Regroup the wharf guard')).toBeVisible({ timeout: 26000 })
      await shot('relief')
    }
    if (initial.battle?.scenario === 'byoc7') {
      await expect(hud).not.toContainText(/Families|Prisoners/)
      const all = page.getByRole('button', { name: 'Select all', exact: true })
      const locked = goal === 'battery' || goal === 'workers'
      if (locked) {
        await expect(hud).toContainText(goal === 'battery' ? 'Rush the guns' : 'Held captive')
        if (goal === 'battery') await expect(hud).toContainText(/Hull · [1-9]/)
        await expect(all).toBeDisabled()
        await expect(page.getByRole('button', { name: /^Idle\s*·\s*0$/ })).toBeDisabled()
        await page.keyboard.press('i')
        await expect(all).toBeDisabled()
      } else {
        await expect(all).toBeEnabled()
        if (goal === 'hall') await expect(hud).toContainText('Occupied by')
        if (goal === 'ovens') await expect(hud).toContainText('Rally the veterans')
        if (goal === 'breach') await expect(hud).toContainText('Follow the riders')
        if (goal === 'barracks') await expect(hud).toContainText('Original workers')
        await all.click()
        await expect(all).toHaveCount(0)
      }
    }
    const bounds = await hud.boundingBox()
    expect(bounds!.y + bounds!.height).toBeLessThan(page.viewportSize()!.height / 2 - 24)
    const stocks = await page.locator('#hud .supplies').boundingBox()
    const pause = await page.locator('#hud .pause-key').boundingBox()
    const court = await page.locator('#hud .court-key').boundingBox()
    expect(stocks!.y + stocks!.height).toBeLessThan(bounds!.y)
    expect(stocks!.x + stocks!.width + 4).toBeLessThan(pause!.x)
    expect(bounds!.x + bounds!.width + 4).toBeLessThan(court!.x)
    const blocked = await hud.locator('button:not(:disabled)').evaluateAll((buttons) =>
      buttons.flatMap((b) => {
        const r = b.getBoundingClientRect()
        const mid = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        return r.width < 2 ||
          r.height < 2 ||
          r.left < 0 ||
          r.top < 0 ||
          r.right > innerWidth ||
          r.bottom > innerHeight ||
          !b.contains(mid)
          ? [b.textContent?.trim()]
          : []
      }),
    )
    expect(blocked).toEqual([])
    if (latePicket || ['doublePicket', 'trainPicket', 'resetPicket'].includes(name)) {
      const joint = hud.getByRole('button', { name: 'March together', exact: true })
      const separate = target.locator('.story-march')
      await expect(hud.locator('.story-march')).toHaveCount(2)
      if (latePicket || name === 'resetPicket') {
        await expect(joint).toHaveCount(0)
        await expect(target).toHaveAttribute('data-held', 'open')
        if (name === 'shortPicket') {
          await expect(target).toContainText('Bring another rider')
          await expect(separate).toBeDisabled()
          expect(errors).toEqual([])
          return
        }
        await expect(target).toContainText(
          name === 'resetPicket' ? 'Hold reset · March again' : 'March to reinforce',
        )
        await separate.focus()
      } else {
        await expect(joint).toBeVisible()
        await joint.focus()
      }
      await page.keyboard.press('Enter')
      await shot('march')
      await expect(hud).toHaveAttribute('data-phase', '2', { timeout: 52000 })
      await expect(hud).toContainText(/Shah is aboard with her guard · [2-4]/)
      await shot('boarded')
      expect(errors).toEqual([])
      return
    }
    if (column || audience >= 0) {
      const label = column
        ? tactic === 'A'
          ? 'Elephants'
          : 'Carpet'
        : ['West stand', 'East stand', 'Band', 'Children'][audience]!
      const assistance = hud.getByRole('button', {
        name: new RegExp('^Send relief · ' + label + ' · [1-5]s$'),
      })
      await expect(assistance).toBeVisible({ timeout: 3400 })
      await assistance.focus()
      await page.keyboard.press('Enter')
      await centred(initial.battle!.parade[cut]!.at)
      await expect(hud).toContainText(label + ' · Marching', { timeout: 14000 })
      await shot('relief')
      expect(errors).toEqual([])
      return
    }
    if (lateFan) {
      const action = hud.getByRole('button', {
        name: (name === 'freeFan' || name === 'archFan' ? 'Regroup' : 'Recover') + ' · Diamond fan',
        exact: true,
      })
      await action.focus()
      await page.keyboard.press('Enter')
      await seek.click()
      await centred(point(initial.battle!, archFan ? 'arch' : 'square'))
      await expect(target).toHaveAttribute('data-held', 'held', { timeout: 32000 })
      await expect(hud).toContainText(archFan ? 'Fan at the arch' : 'Fan at the fountain')
      await expect(page.locator('.story-pin.taken')).toHaveCount(1)
      await shot('regrouped')
      expect(errors).toEqual([])
      return
    }
    if (splitPanel) {
      const short = name === 'shortPanel'
      const who = judge || short ? 'Yumi First' : 'Diamond fan'
      const verb = short ? 'Find' : name.endsWith('Down') ? 'Recover' : 'Regroup'
      const send = hud.getByRole('button', { name: verb + ' · ' + who, exact: true })
      // A living escort can finish walking between loading the save and
      // pressing Enter. Record the soldier at the click, not at save time.
      const escort = initial.battle!.cargo[judge || short ? 2 : 0]!
      await send.evaluate(
        (button, { id, at }) => {
          button.addEventListener(
            'click',
            () => {
              const p =
                id === undefined ? at : window.__game.desk.state.war.army.find((u) => u.id === id)!.position
              document.documentElement.dataset.escort = JSON.stringify(p)
            },
            { capture: true, once: true },
          )
        },
        { id: escort.id, at: escort.at },
      )
      await send.focus()
      await page.keyboard.press('Enter')
      // The carpet pin is off screen until the player looks back at it.
      const atClick = await page.locator('html').getAttribute('data-escort')
      expect(atClick).toBeTruthy()
      await centred(JSON.parse(atClick!))
      if (short) {
        await expect(hud).toContainText('Train or bring another soldier')
        await expect(hud.locator('.story-clock progress')).toHaveAttribute('value', '0')
        await shot('waiting')
      } else {
        await seek.click()
        await centred(point(initial.battle!, 'score'))
        await expect(target).toHaveAttribute('data-held', 'held', { timeout: 32000 })
        await expect(hud).toContainText('Judges · 3/3')
        await expect(hud).toContainText('Fan on the carpet')
        await expect(hud.locator('.story-clock progress')).not.toHaveAttribute('value', '0')
        await expect(page.locator('.story-pin.taken')).toHaveCount(1)
        await shot('rejoined')
      }
      expect(errors).toEqual([])
      return
    }
    await target.locator('.story-march').click({ timeout: 12000 })
    await shot('march')
    if (retake) {
      await expect(target).toHaveAttribute('data-held', 'held', { timeout: 22000 })
      await expect(hud.locator('[data-held="held"]')).toHaveCount(masts || postLost ? 3 : 2)
      await expect(hud.locator('.story-clock progress')).not.toHaveAttribute('value', '0')
      await shot('retaken')
    }
    if (detour) {
      if (goal === 'bird') {
        await expect(hud).toContainText('Deliver both to the postmistress', { timeout: 32000 })
        await expect(hud).not.toContainText('Cage with your seal')
        await expect(hud).toContainText('Keeper + Pigeon')
      } else {
        await expect(page.locator('.story-film')).toHaveAttribute('data-part', 'reveal', { timeout: 51000 })
      }
      await shot('arrived')
    }
    if (name === 'emptyBoat' || name === 'lateLaunch') {
      await expect(hud).toContainText('Boarding party · 2/2')
      await expect(page.locator('.story-film')).toHaveAttribute('data-part', 'reveal', { timeout: 35000 })
      await shot('aboard')
    }
    if (name === 'lateQuay') {
      await expect(page.locator('.story-film')).toHaveAttribute('data-part', 'reveal', { timeout: 35000 })
      await shot('arrived')
    }
    if (name === 'lateCrown') {
      await expect(hud).toHaveAttribute('data-phase', '2', { timeout: 26000 })
      await shot('crossed')
    }
    if (name === 'holdThief') {
      await expect(hud).toHaveAttribute('data-phase', '1', { timeout: 24000 })
      await expect(hud).toContainText('Hold the bridge')
      await shot('caught')
    }
    if (name === 'goAround') {
      await expect(hud).toHaveAttribute('data-phase', '3', { timeout: 24000 })
      await expect(hud).toContainText('Hold inside with Shah and her guard')
      await shot('landed')
    }
    console.log(
      name,
      initial.battle?.scenario,
      atTick,
      r.orders,
      tactic,
      goal,
      owner,
      await hud.allTextContents(),
    )
    expect(errors).toEqual([])
  })

// Both checkpoints start after actual fighting. The relief order, loss,
// retry, renewed escort, reveal and order all go through the public HUD.
for (const charge of ['bag', 'witness'] as const) {
  test('escort relief ' + charge, async ({ page }, info) => {
    test.setTimeout(110000)
    const key = 'ravenfjord.campaign.1.takeover'
    const { r, s, b, checkpoint } = splitEscort(charge, charge === 'witness' ? 255 : 2)
    s.realm.setup.speed = 0
    const record = JSON.stringify({
      version: 1,
      run: r,
      revision: 'escort',
      history: [],
      battle: b,
      world: snapshot(s, ''),
      retry: { battle: checkpoint.b, world: snapshot(checkpoint.s, '') },
    })
    readRecord(record, 'takeover')
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await page.setViewportSize({ width: 1024, height: 640 })
    if (charge === 'witness') await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.addInitScript(
      ({ key, record }) => {
        if (!localStorage.getItem(key)) localStorage.setItem(key, record)
      },
      { key, record },
    )
    await page.goto('./?story=takeover')
    const { hud, button, pace, dialog, control, choose } = commander(page)
    const shot = async (tag: string) =>
      page.screenshot({ path: info.outputPath(tag + '.jpg'), type: 'jpeg', quality: 94 })
    const danger = hud.getByRole('button', { name: /Seized in/ })
    await danger.click({ timeout: 42000 })
    const trace = hud.getByRole('button', { name: 'Recover · ' + (charge === 'bag' ? 'Bag' : 'Carpenter') })
    await expect(trace).toBeVisible()
    await page.waitForTimeout(770)
    await expect(page.locator('.story-drop')).toHaveText(await trace.innerText())
    await shot('dropped')
    if (charge === 'witness') {
      const retry = button('Retry checkpoint')
      await retry.waitFor({ timeout: 27000 })
      await expect(dialog).toContainText('took the carpenter')
      await shot('lost')
      await retry.click()
      await expect(hud).toHaveAttribute('data-phase', '2', { timeout: 35000 })
      await expect(hud).toContainText('Carpenter + Bag')
    } else {
      await trace.click()
      await pace()
      await expect(trace).toHaveCount(0, { timeout: 35000 })
      await expect(hud).toContainText('Carpenter + Bag')
    }
    await expect(page.locator('.story-drop')).toHaveCount(0)
    await shot('restored')
    await control()
    await expect(dialog.locator('[data-part="reveal"]')).toBeVisible()
    await button('Skip scene').click()
    await choose(1)
    await expect(dialog.locator('[data-part="won"]')).toBeVisible()
    const saved = readRecord(await page.evaluate((key) => localStorage.getItem(key)!, key), 'takeover')
    expect(saved.run.orders).toBe(r.orders + 'B')
    expect(saved.battle?.interview?.arrived).toHaveLength(2)
    console.log(charge, s.tick, saved.run.orders, saved.battle?.interview?.arrived)
    expect(errors).toEqual([])
  })
}
