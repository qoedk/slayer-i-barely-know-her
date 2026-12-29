import { festival, pageant, postage, procession, reply } from '../data/storyFilm'
import type { Choice, Scenario } from '../data/stories'
import type { Shot } from '../render/storyDirection'
import { resolve, type Run } from '../sim/stories'
import { dramatis, storyName } from './storyCast'
import { performanceFor, type Manuscript } from './storyVoices'
import { storyText as t } from './stories'

export type Beat = {
  shot: Shot
  text: string
  cue?: Manuscript
  effect?: 'tor' | 'splash' | 'clash' | 'rune' | 'float'
  delay?: number
}
export type Part = 'brief' | 'reveal' | 'won' | 'pledge'
const cut = (shot: Shot, text: string, effect?: Beat['effect'], delay?: number): Beat => ({
  shot,
  text,
  effect,
  delay,
})
const line = (shot: Shot, cue: Manuscript): Beat => ({ shot, cue, text: performanceFor(cue).text })
export const surveyText = {
  post: 'The postmistress',
  book: 'Dispatch book',
  safe: 'Across the upper bridge',
  route: 'Get both out',
  wharf: 'The wharf',
  mine: 'The silver mine',
  outpost: 'The far-bank outpost',
  crossing: 'The toll bridge',
  both: 'Both sides of the river',
  mirror: 'The last three',
}
export const inscriptions = {
  throne: ['To the rightful ruler of all kingdoms.', 'Your throne awaits.', 'Please bring your own crown.'],
  seat: ['Guest', 'Hostess'],
  invitation: 'Guest',
  correction: 'Hostess',
  rule: ['The hostess is ineligible', 'for her own prize.'],
  surrender: 'To the gallant woman who surrendered her crown',
  signature: 'Signed',
  blessing: 'By royal appointment',
  next: ['The honour of hosting', 'next year.'],
  question: 'Who sent the invitations?',
  bill: 'White reply birds',
  guardPay: 'Relief guards',
  royalPass: 'Palace pass',
  lock: 'Three nights',
  final: 'Miss Conquest',
  twoHundred: '200',
  stamp: 'Royal post',
  before: 'Twenty minutes earlier',
  signal: 'Withdraw the garrison',
  seal: 'Private',
  menu: 'Luncheon',
  key: 'Spare keys',
  bow: 'Encore',
  vote: 'Honours',
  harbour: 'The last landing',
  otherSide: 'Both ways',
  article: 'Next year’s hostess',
}
export function introduction(r: Run): Beat[] {
  const { id, hostess } = resolve(r),
    actors = dramatis(r)
  const ally = storyName(r.friend),
    rival = storyName(r.rival),
    owner = t.owners[r.owner]
  const out = storyName(actors.hostess, r.story),
    inRace = storyName(actors.contender, r.story)
  const was = (n: number) => r.orders[n - 1] === 'A'
  const returnToCourt = () => [
    cut(
      'mourning',
      rival + ' arrives in a mourning hat. She’s brought the aunt. The aunt has brought the barge.',
    ),
    was(7)
      ? cut(
          'landing',
          'The captain you spared has left the water gate open. Your first party is already on the far bank.',
        )
      : cut(
          'firstRecall',
          'The standard bearers you freed know the signals. One flash of silk and the first garrison starts packing.',
        ),
  ]
  const pageant = () => [
    cut(
      'inPossession',
      'Shah has the palace. Sari has the keys. ' +
        owner +
        (r.owner === 'Both' ? ' own' : ' owns') +
        ' the street.',
    ),
    cut('lockedDoor', 'From inside the jewel room comes a polite, persistent knocking.', 'tor'),
    cut(
      was(9) ? 'heraldRoad' : 'marketRoad',
      (was(9)
        ? 'The heralds have cleared the bridge.'
        : 'The traders can shut the bridge with their carts.') +
        ' ' +
        (was(10)
          ? 'Their panel has entrusted the fan to the heralds.'
          : out + ' still has the fan and a mounted escort.'),
    ),
    cut(
      was(11) ? 'balcony' : 'gateControl',
      was(11)
        ? out + ' can raise a company from the balcony.'
        : 'The landlad' +
            (r.owner === 'Both' ? 'ies have' : 'y has') +
            ' the outer gate. The procession can be turned round.',
    ),
  ]
  switch (id) {
    case 'byoc1':
      return [
        cut(
          'victoryOrder',
          'The war is practically over. Somebody has had time to order commemorative plates.',
        ),
        cut(
          'islandChase',
          rival +
            '’s retreating scouts have pinched your best friend’s crown. The thief is making for the orchard.',
        ),
        cut(
          'sixAtQuay',
          'The last boat is pulling away. Six of your villagers are still on the quay. ' +
            ally +
            ' has a clear shot at your rival.',
        ),
      ]
    case 'byoc2':
      return [
        cut(
          'emptyThrone',
          'A year later, on the very morning the Queenless Throne has stood empty for a thousand years, it begins to glow.',
          'rune',
        ),
        cut('invitation', inscriptions.throne.join('\n')),
        cut(
          'cake',
          'A white pigeon for the reply. While you practise looking surprised in the mirror, ' +
            ally +
            ' feeds it a little cake from her cuff.',
        ),
        cut(
          'initials',
          'Inside her travelling cloak, the two initials she embroidered on your first campaign. This time, when they paint the two of you, you’ll both be standing.',
        ),
      ]
    case 'byoc3':
      return [
        cut(
          'heralds',
          'The two heralds start together. They stop. Each graciously invites the other to go first. Both start again.',
        ),
        cut(
          'duplicates',
          rival +
            ' has the same letter. She was perfectly prepared to forgive you for forging it until she saw the quality of your paper.',
        ),
        cut(
          'marbleHorse',
          'Her archers take the landing. ' +
            ally +
            ' drags you behind a marble horse. From down here you can see the royal post house going up in smoke.',
          'clash',
        ),
        was(2)
          ? cut(
              'towline',
              'The marines from your river gate know your signals. Take their tow past the archers.',
            )
          : cut('siegeYard', 'Your siege crews came with you. Put the first stone through the yard gates.'),
        cut(
          'postRoad',
          'Get the postmistress to the dispatch book, then get both across the upper bridge. The roof is already alight.',
        ),
      ]
    case 'byoc4':
      return [
        cut(
          'funeral',
          'At every lock the mourners get off, weep lavishly, change hats and get back on at the stern. One has been widowed three times since lunch.',
        ),
        was(3)
          ? cut(
              'rideLocks',
              'Your rival’s riders can close the last lock from the towpath. Send three guards to the lock boat. Two board, one defends the bank. Hold it for six seconds when the coffin arrives.',
            )
          : cut(
              'privateSignal',
              ally +
                ' knows the printer’s private signal. Send three guards to the launch. Two board. Cover them from the first bridge for six seconds when they go alongside.',
            ),
      ]
    case 'byoc5':
      return [
        cut(
          'figs',
          'You ask ' +
            ally +
            ' to hold your bag. A kitchen boy shows you the order for the reply birds. Wring, pluck and serve with figs.',
        ),
        cut(
          'bandage',
          'She tears a strip off her good cloak to bind your sword hand. She knows which finger you broke years ago. She always remembers.',
        ),
        was(4)
          ? cut(
              'frontPass',
              'Your new passes will get the keeper through the front door. Take a second guard to save the bird in the cage with your seal.',
            )
          : cut(
              'backStair',
              'Twelve dinner covers are coming off. In the uproar, ' +
                rival +
                ' opens a stair behind the aviary. Take the keeper and a second guard to the cage with your seal.',
            ),
      ]
    case 'byoc6':
      return [
        cut(
          'turncoats',
          'Officers in the colours of half the world turn their cloaks inside out. The same badge is sewn into every lining. A few guests try to stand for her. They’ve been sitting on each other’s trains.',
        ),
        cut(
          'handoverSketch',
          ally +
            ' sent every invitation. She offered every household a relief company. The picture of you handing her the spare keys opened every gate.',
        ),
        cut('mirror', 'She breaks the seal on her own invitation. Inside is a mirror.'),
        cut(
          'reversePlate',
          'The printer brings her the original plate from your victory supper. She lifts it to your face and turns it over.',
        ),
        cut(
          'dedication',
          'Your signature. You signed it two hundred times without reading it. She read it once.',
        ),
        cut(
          was(5) ? 'tableCover' : 'sealPass',
          (was(5)
            ? 'The high table goes over on its side. Your guests hold the line.'
            : 'Her signet gets you through the first cordon.') +
            (was(1) ? '' : ' Your veterans are at home. You’ll have to fight through the gallery.'),
        ),
        ...(was(1)
          ? [
              cut(
                'backTurned',
                'Her captain recognises your veterans. He turns his back for exactly four beats. Through the orchestra.',
              ),
            ]
          : []),
      ]
    case 'byoc7':
      return [
        cut(
          'homeFog',
          'Your capital appears through the fog exactly as you left it. The baker is on the wall wearing both shoes. Her hands are tied behind her.',
        ),
        cut(
          'shoeMap',
          'When the guard turns away, she slips one foot free. Inside the shoe is a charcoal plan of the occupied streets.',
        ),
        cut(
          was(2) ? 'millRace' : 'quarryRoad',
          (was(2)
            ? 'She fortified the river gate. The mill race is open.'
            : 'Her guns command the hill. Approach through the quarry.') +
            ' ' +
            (was(6) ? 'The admirals can clear the battery.' : 'The riders are opening a breach.') +
            ' ' +
            (was(1)
              ? 'Get all six villagers back to the barracks.'
              : 'Your veterans have armed the neighbours by the ovens.'),
        ),
      ]
    case 'Crown':
      return [
        ...returnToCourt(),
        cut(
          'armyHarbour',
          'Your own army fills the harbour. The other queens have come to see what you mean to do with it.',
        ),
      ]
    case 'Courts':
      return [
        ...returnToCourt(),
        cut(
          'threeMasts',
          'The liberated households arrive on separate roads. Each queen will take back her own colours. The palace guard has seen the gap by the harbour.',
        ),
      ]
    case 'Pact':
      return [
        ...returnToCourt(),
        cut(
          'cushion',
          'The officers you helped wave you through. Beside ' +
            ally +
            ' on the dais is a second cushion. Underneath it are half the stolen keys.',
        ),
        cut(
          'twoPlaces',
          'For a moment you can see the two of you running the world. You know exactly which half she’d make you do.',
        ),
      ]
    case 'takeover1':
      return [
        cut(
          'spoon',
          'Across the river from Sari’s palace is Shah’s favourite garden. Two men lie flat on the lawn sighting along a dessert spoon. A third moves a grape.',
        ),
        cut(
          'sightline',
          'Shah can now see every seat over the centrepiece. More to the point, every guest will see Shah.',
        ),
        cut(
          'arrivals',
          'The first twelve queens arrive. One has brought a small army in case she leaves a bracelet behind.',
        ),
        cut('elephants', 'The thirteenth has brought twenty-two elephants.'),
        cut(
          'dispute',
          'A second set of invitations is circulating. The heralds are having a very public difference of opinion.',
        ),
      ]
    case 'takeover2':
      return [
        cut(
          'rewind',
          'Twenty minutes earlier. The royal scribe has left just enough space under guest for a correction.',
        ),
        line('correction', 'GP-04'),
        cut(
          'secondVisit',
          'Sari sends the carpenter back to the kitchen for a second visit. He would very much like to be paid in cash.',
        ),
        was(1)
          ? cut(
              'diamonds',
              'Shah is greeting the guests. Your elephants have the jewel terrace to themselves. Return the diamonds before anyone finishes counting.',
            )
          : cut(
              'bandArch',
              'You got the welcome. Shah has the jewels. Your band is still trying to fit through the rose arch.',
            ),
      ]
    case 'takeover3':
      return [
        cut(
          'judgesAppoint',
          'The guests have had wine, a grape and forty minutes to develop opinions. NeverTitties borrows a fan. Yumi First deducts a point for arriving last.',
        ),
        cut(
          'linen',
          'Joan of Arse awards full marks for taking a fortified position with table linen still on it. The three appoint themselves judges.',
        ),
        cut(
          'prize',
          'The prize for Miss Conquest is the diamond fan from Shah’s jewel room and a procession down the whole street. The other nine guests go to fetch their battle clothes.',
        ),
        cut(
          'cook',
          'The cook has two offers. ' +
            (r.owner === 'Both'
              ? 'Yrsa lands the dishes at the steps. Autumn takes over at the orchard gate.'
              : r.owner === 'Yrsa'
                ? 'Yrsa has a boat waiting at the steps.'
                : 'Autumn has a gap in the orchard hedge.') +
            ' Neither offer covers cold gravy.',
        ),
      ]
    case 'takeover4':
      return [
        cut(
          'newField',
          out +
            ' is expected to retire gracefully. She retires the length of the service lane, buys the field opposite and orders a royal settlement built facing the first.',
        ),
        was(3)
          ? cut(
              'woodCart',
              'The kitchen across the lane has a cart and a great deal of firewood. The new hall needs both.',
            )
          : cut(
              'haul',
              'The elephants leaving the terrace could haul enough timber for a hall. Get them through before the first raid.',
            ),
      ]
    case 'takeover5':
      return [
        cut(
          'pearls',
          'Aqua Net Worth arrives in a sheet of pearls on a gilded bathing machine. Halfway down the ramp the sides fall away.',
        ),
        cut('aqua', 'It’s a warship.', 'splash'),
        cut('snapFans', 'The three judges open their fans at exactly the same time.', 'clash'),
        cut(
          was(2) ? 'drummer' : 'dryPool',
          (was(2)
            ? 'The drummer can call the elephants to the shallows.'
            : 'The wine fountain is dry. Take the short route across the basin.') +
            ' ' +
            (was(4)
              ? 'The front row is forming a rescue chain.'
              : 'The spare timber will take one broadside.'),
        ),
      ]
    case 'takeover6':
      return [
        cut(
          'bullseye',
          'The talent round opens with mounted archery. For safety, the judges move their champagne.',
        ),
        cut(
          'almond',
          'Jade Expectations has a siege engine that can put a sugared almond into a champagne cup at two hundred paces.',
        ),
        cut(
          'boxOffice',
          'The first shot demolishes the box office. For the next performance, every court wants armour.',
          'clash',
        ),
        cut(
          was(5) ? 'laneOpen' : 'secondStand',
          was(5)
            ? 'The panel gave ' + inRace + ' the inside lane. The outer one is free for the ore carts.'
            : 'The cheap seats have built a second stage. Cross behind it while they take a bow.',
        ),
      ]
    case 'takeover7':
      return [
        cut(
          'producer',
          'The producer has found the carpenter. ' +
            (hostess === 'Sari'
              ? 'As Hostess, Sari has to introduce him and hold up the evidence.'
              : 'The panel wants an explanation from Sari before it scores her composure.'),
        ),
        cut(
          was(6) ? 'silverStage' : 'watchpost',
          was(6)
            ? 'The silver stage is ready for the interview. Footmen are making a determined bid for the bag.'
            : 'The armed dockworkers hold the old box office. Slip the witness and his bag through the crowd behind them.',
        ),
      ]
    case 'takeover8':
      return [
        cut(
          'admission',
          hostess === 'Sari'
            ? 'As Hostess, Sari is controlling admission to the palace. Shah may use the tradesmen’s entrance.'
            : 'Sari wants the avenue for a train so long the back of it is still having lunch. Shah may use the tradesmen’s entrance.',
        ),
        line('doubleGuard', 'GP-26'),
      ]
    case 'takeover9':
      return [
        cut(
          'oneMirror',
          inRace +
            ', Hippolyta Hotness and Jade Expectations remain in the running. Their armies are planted around a single full-length mirror.',
        ),
        cut(
          'bothBanks',
          'Behind it, both riverbanks are undefended. ' +
            owner +
            ' already ' +
            (r.owner === 'Both' ? 'have' : 'has') +
            ' the wharf and the silver mine. ' +
            (r.owner === 'Both'
              ? 'Sail Yrsa’s ferry under the bridge. Autumn must have the toll gate before the ferryman comes out the other side.'
              : r.owner === 'Yrsa'
                ? 'Feint upriver. When the lookout turns to watch, bring the pioneers back under the bridge.'
                : 'Take two settlers through the gaps in the old hedge. Come at the bridge from behind.'),
        ),
      ]
    case 'takeover10':
      return [
        cut(
          'peace',
          'Each finalist has been asked how she would bring about world peace. Hippolyta has surrounded the other two.',
        ),
        cut(
          'sixCatapults',
          'Jade has trained six catapults on the judges. ' +
            inRace +
            ' has thirty seconds to demonstrate a more imaginative answer.',
        ),
        was(7)
          ? cut(
              'galleryPass',
              'The panel kept the original seating plan. Their guards will open the gallery for you.',
            )
          : cut(
              'woodenRings',
              'The street is wearing little wooden rings on ribbons. The musicians will let you through.',
            ),
      ]
    case 'takeover11':
      return [
        cut(
          'firstBar',
          'Sari has the palace. Shah has the service gate. A twelve-piece band has learnt the first bar of the victory march and very little else. The conductor is watching for Shah’s first foot inside.',
        ),
        line('chairBack', 'GP-32'),
        line('wantThrone', 'GP-46'),
        cut(
          was(8) ? 'supplyStair' : 'coveredWay',
          (was(8)
            ? 'The audience you admitted will pass supplies up the service stair.'
            : 'The builders you admitted have covered the approach.') +
            ' Expect the counterattack from ' +
            (was(1) ? 'the rose arch.' : 'the elephant lane.'),
        ),
      ]
    case 'Judges':
      return [
        ...pageant(),
        cut(
          'recount',
          'The defeated finalists demand a recount. They have brought the catapults. ' +
            (hostess === 'Sari'
              ? 'Shah must intercept Sari’s key bearer at the stair.'
              : 'Sari can open the door. Shah’s guards mean to shut it again.'),
        ),
      ]
    case 'Crowd':
      return [
        ...pageant(),
        cut(
          'calling',
          'Over the hammering on the jewel-room door, ' +
            out +
            ' can hear an entire street calling her name. ' +
            inRace +
            ' has ordered the guard to split the crowd.',
          'tor',
        ),
      ]
    case 'Street':
      return [
        ...pageant(),
        cut(
          'clearance',
          'Two processions are approaching the same arch. The carpenter has just been asked for two inches off the bottom. This time he asks for the money first.',
        ),
      ]
  }
}
export function revelation(r: Run): Beat[] {
  const ally = storyName(r.friend)
  switch (resolve(r).id) {
    case 'byoc1':
      return [
        cut('returnShip', ally + ' gives up the shot. Her flagship turns.'),
        cut('volley', 'The volley punches straight through her best sail.', 'clash'),
        cut('rescue', 'Six people back. The baker is last aboard. She loses one shoe.', 'splash'),
        cut('shoeBack', 'At the victory supper your friend slips it back under the baker’s chair.'),
        cut(
          'replacedCrown',
          'Then she gets down on one knee so you can put her crown back on. The painter catches that instant.',
        ),
        cut(
          'missedDance',
          'You spend the evening signing the backs of plates while she waits for you to come and dance.',
        ),
        cut(
          'market',
          'By morning, every stall in the market is selling a picture of your magnificent victory over the woman who rescued you.',
        ),
        cut('boughtLot', 'She buys the entire lot. You think she’s spared you both an embarrassment.'),
      ]
    case 'byoc3':
      return [
        cut(
          'wetBook',
          'The postmistress slaps the book down on the wet stone. A page for every queen. A different route on every page.',
          'tor',
        ),
        cut('threeNights', 'Every army will be away from home on the same three nights.'),
        cut(
          'herLetter',
          ally +
            ' produces her own letter, still sealed. All the way here she’s let you rehearse the speech.',
        ),
      ]
    case 'byoc4':
      return [
        cut(
          'auntOverboard',
          'The mourners cut the coffin loose. Your rival dives in after her aunt in full court dress.',
          'splash',
        ),
        cut(
          'wetPlates',
          'Out come hundreds of plates. Different queens kneeling before the same standing figure. Packed face to face, the paint still wet.',
        ),
        cut('peel', 'Your rival has to peel her face off somebody’s bottom.'),
        cut(
          'falseFloor',
          'Under the false floor, the original invitation block, the wages for a company of palace guards in every capital and a bill for the white reply birds.',
        ),
        cut(
          'blankFace',
          'The standing figure has a blank where her face should be. The printer has instructions to finish it from life at tonight’s banquet.',
        ),
      ]
    case 'byoc5':
      return [
        cut(
          'question',
          'The postmistress ties a question to the pigeon’s leg. Who sent the invitations? Your scouts are waiting on every road to follow it home.',
        ),
        cut('tableBird', 'The keeper sets it on the banquet table.'),
        cut('sixInches', 'It walks six inches.'),
        cut('sleeve', 'It climbs into your best friend’s sleeve.', undefined, reply.reveal),
        cut(
          'pretend',
          'She has already curled her hand to make room for it. For one awful second you can see her deciding whether to pretend the bird has made a mistake.',
        ),
        cut('runner', 'Then a runner arrives with news from home. Your palace has fallen.'),
        cut('napkin', 'Your friend offers you her napkin before he says whose flag is flying over it.'),
        cut('herFlag', 'The flag belongs to ' + ally + '.'),
      ]
    case 'byoc7':
      return [
        cut(
          'breadCart',
          'In the bread cart, your friend’s outgoing post. Every stolen standard is on its way to the second coronation.',
        ),
        cut(
          'relay',
          'Raise a court’s colours over her palace and the watchtowers relay the order to withdraw from that capital.',
        ),
        cut(
          'hundredQueens',
          'One flag for every queen who kneels before her. It’s the scene on the plates, a hundred times over.',
        ),
      ]
    case 'takeover7':
      return [
        cut(
          'presentWitness',
          resolve(r).hostess === 'Sari'
            ? 'Sari presents the carpenter. And, for the benefit of the back row, the evidence against herself.'
            : 'Sari gives the panel a faultless account of the chair. Then the carpenter waves.',
        ),
        line('interview', 'GP-41'),
        line('anInch', 'GP-42'),
        line('twice', 'GP-43'),
        cut('twoOffcuts', 'Two little offcuts from the same chair leg. Sari studies her nails.', 'tor'),
        cut('thirteen', 'Then he empties the rest of the bag.', 'tor'),
        cut(
          'measured',
          'Thirteen matching bundles, one for every guest’s chair. Shah had all of them lowered the week before. Sari’s was the only one she’d bothered to measure personally.',
        ),
      ]
    default:
      return []
  }
}
// The player has picked the gate but the royal party is still in danger.
// Save this page separately from both the offer and the result.
export function pledge(r: Run, choice: Choice): Beat[] {
  if (resolve(r).id !== 'byoc2') return []
  const a = choice === 'A'
  return [
    cut(
      a ? 'riverGate' : 'hillGate',
      a ? 'Your friend’s marines take the river gate.' : 'Her gunners take the hill fort.',
    ),
    cut('spareKeys', 'You put your spare palace keys into her hand yourself.'),
    cut('captainKeys', 'She passes them down to her captain.'),
    cut('guestBoat', 'Your friend comes aboard your ship as your guest.'),
    cut('dispatches', 'A little fleet of dispatch boats slips out ahead with sketches of the handover.'),
  ]
}
export function curtain(r: Run, choice: Choice): Beat[] {
  const { id } = resolve(r),
    after = { ...r, orders: r.orders + choice },
    result = resolve(after),
    cast = dramatis(after)
  const ally = storyName(r.friend),
    who = storyName(r.hero),
    a = choice === 'A',
    owner = t.owners[r.owner]
  const out = storyName(cast.hostess, r.story),
    winner = storyName(cast.contender, r.story)
  switch (id) {
    case 'byoc1':
      return [
        a
          ? cut('repair', 'Your veterans stay to mend the sail. Her captain learns every name.')
          : cut(
              'guardhouse',
              'Your veterans take rooms by the ovens. The baker gives them the key to the flour store.',
            ),
      ]
    case 'byoc2':
      return [
        cut(
          'rowers',
          'On the last morning of the voyage a flotilla appears out of the mist. Your rival’s ship is so elaborately dressed for a coronation that the rowers are wearing trains.',
        ),
      ]
    case 'byoc3':
      return [
        a
          ? cut(
              'ridersAhead',
              'Your rival calls off the archers. Her riders leave with copies for the other courts.',
            )
          : cut(
              'handwriting',
              ally + ' knows the printer’s hand. Your rival notices how quickly she knew it.',
            ),
        cut(
          'breakfast',
          'The letters came from a floating print shop. It sailed at dawn carrying the remains of a beloved aunt. Your rival cancels the duel. She knew the aunt. They had breakfast.',
        ),
      ]
    case 'byoc4':
      return [
        a
          ? cut(
              'printingPass',
              'The press starts up again. Tonight the royal guard will be taking orders from a piece of paper you printed yourself.',
            )
          : cut(
              'twelveLids',
              'Twelve plates, twelve silver covers. Your rival leaves the table before the soup.',
            ),
      ]
    case 'byoc5':
      return [
        a
          ? cut(
              'highTable',
              'You put the runner on the high table. Every queen hears him. The first table goes over.',
              'clash',
            )
          : cut(
              'ringTheft',
              'The gallery doors close. Her hand is still curved around the pigeon. You slide the signet off her finger.',
            ),
      ]
    case 'byoc6':
      return [
        a
          ? cut(
              'gunsHome',
              'The admirals turn the guns on the blockade. Behind them the last riders get out.',
              'clash',
            )
          : cut(
              'breachRide',
              'The riders free the stable court, then go ahead to open a breach. The last admiral is still wearing his napkin.',
            ),
        cut(
          'throneLoaded',
          ally + ' heads home for a second coronation. The Queenless Throne goes aboard her barge.',
        ),
        cut(
          'stagehands',
          'Behind it, a furnace, a wall of polished shields and six exceptionally hot stagehands. One of them is still turning the sun up for the speeches.',
        ),
      ]
    case 'byoc7':
      return [
        a
          ? cut(
              'silk',
              'You give the garrison safe passage. Their captain takes a little square of silk from your hand to keep a landing clear.',
            )
          : cut(
              'bearers',
              'The standard bearers take the last transport. All the way across the water, they rehearse the first recall.',
            ),
        result.ending === 'Crown'
          ? cut('veterans', 'Your veterans line the shore, every face turned towards you.')
          : result.ending === 'Courts'
            ? cut(
                'sovereigns',
                'The liberated households arrive on separate roads, each under its own colours.',
              )
            : cut('officers', 'On both sides of the lines, familiar hands are holding gates open for you.'),
      ]
    case 'Crown':
      return [
        a
          ? cut(
              'coffinEntry',
              'The aunt has just led her own funeral straight into the throne room. Your guard gets out of the coffin.',
            )
          : cut(
              'bakerEntry',
              'The baker brings your colours up the stair, past the very soldiers who tied her hands.',
            ),
        cut('standardsUp', 'You raise every flag. Across the world the soldiers start for home.'),
        cut('carryThrone', 'Your veterans carry in the Queenless Throne.'),
        cut('kneelOne', ally + ' kneels.'),
        cut(
          'kneelTwo',
          'So does your rival. The third queen hesitates long enough to see whether you’ll ask her to get up.',
        ),
        cut('letHerWait', 'You let her wait.', undefined, 1.08),
        cut('filledPlate', 'The painter finally fills in the blank face on the plates. Yours.'),
        cut(
          'confinement',
          'Your first act as ruler is to confine ' + ally + ' to the one palace she started with.',
        ),
        cut('envelope', 'At the door a footman hands her an envelope. Her spare keys.'),
        cut('originals', 'You’ve kept the originals.', undefined, 0.78),
      ]
    case 'Courts':
      return [
        a
          ? cut('auntFires', 'The aunt got the first shot and eventually the range.', 'clash')
          : cut(
              'goodSides',
              'Back to back with the woman who stole that first crown. Afterwards she asks the painter to get both your good sides.',
            ),
        cut(
          'lastGuard',
          'Each queen takes back her own colours. ' +
            ally +
            ' has a throne room full of sovereigns and a very small personal guard.',
        ),
        cut('youKneel', 'Your soldiers bring her a cushion. You kneel. The room goes up.'),
        cut(
          'finishingTouch',
          'She is so astonished that she lets you straighten her hem, turn her best cheek to the light and settle the crown on her head.',
        ),
        cut('finestPortrait', 'The painter gives her the finest portrait of her life.'),
        cut(
          'pinch',
          'The postmistress holds it up between finger and thumb. It’s the size of a postage stamp.',
          undefined,
          postage.reveal,
        ),
        cut(
          'royalMail',
          'Every household gets its keys back by royal post. The queens carry the empty throne back to its island between them.',
        ),
        cut(
          'postOffice',
          ally +
            ' serves out her sentence at the post office, paying back the cost of the expedition one letter at a time.',
        ),
        cut(
          'lick',
          'On opening day the baker buys the first sheet. She licks the back of the first stamp with enormous care.',
        ),
        cut('shutEyes', 'The postmistress raises the cancellation hammer. Your friend closes her eyes.'),
        cut('cancel', 'Thump.', 'tor'),
        cut('twoHundred', 'The aunt would like two hundred.'),
      ]
    case 'Pact':
      return [
        a
          ? cut(
              'prisoners',
              'The captain gets six prisoners away in the last boat. You are still on the quay.',
            )
          : cut(
              'thrownShoe',
              'The baker takes the last families aboard. You stay to open the boom. She throws you a shoe for luck.',
            ),
        cut(
          'stranded',
          ally +
            ' is halfway across the harbour. The guard still has orders to sink anything coming in. She looks back at you alone on the quay.',
        ),
        cut('turnAgain', 'She turns her ship round.', undefined, 0.58),
        cut(
          'samePatch',
          'The volley tears through the same patch of sail it did a year ago. She gets you aboard.',
          'clash',
        ),
        cut('giveKeys', 'On deck she gives you the keys.'),
        cut('custody', 'You take her crown into custody. The courts will hear her case in the morning.'),
        cut('embers', 'Behind you, the last of the firelight goes out under the empty throne.'),
        cut(
          'ruinedCloak',
          'When the two boats tie up alongside each other, you sit on the boards under one ruined cloak, picking gold thread out of the bandage on your hand.',
        ),
        cut('rhythm', 'The baker taps out a tune on the rail.', 'tor'),
        cut('dance', 'A year late, ' + who + ' asks ' + ally + ' to dance.'),
      ]
    case 'takeover1':
      return [
        a
          ? cut(
              'welcomeShah',
              'Shah receives the procession. On the jewel terrace, an attendant starts counting the diamonds.',
            )
          : cut(
              'welcomeSari',
              'The diamonds are safe. Sari leans down from the first elephant and welcomes twelve queens to Shah’s house.',
            ),
        cut(
          'smallCushion',
          'Sari sits in Shah’s chair. A footman pulls out a very small one at the children’s table. Somebody has had the presence of mind to embroider Shah’s initials on the cushion.',
        ),
        line('overThere', 'GP-07'),
        cut('vanish', 'Shah sits. Her crown disappears behind the grape.'),
      ]
    case 'takeover2':
      return [
        ...(a
          ? [
              cut('cups', 'On the beat, twenty-two elephants kneel and raise twenty-two cups.', 'rune'),
              cut('aToast', 'Every guest drinks to Sari.'),
              cut('theProposal', 'The drummer gets a proposal of marriage.'),
            ]
          : [
              cut(
                'wine',
                'An excellent view from the high terrace. Below, Shah turns on a fountain of iced rose wine. Twelve mouths turn away from Sari in perfect unison.',
                'splash',
              ),
            ]),
        cut('cutGrape', 'At the children’s table a little girl offers to cut up Shah’s grape.'),
        cut('foldCloth', 'Shah carefully folds her napkin.'),
        cut(
          'kitchenLeaves',
          'She gathers her entire household and marches out through the service gate. She takes the kitchen with her.',
        ),
      ]
    case 'takeover3':
      return [
        a
          ? cut(
              'hotDish',
              'The guests follow the first hot dish out of the garden, carrying their own chairs.',
            )
          : cut(
              'peacock',
              'Sari lifts the silver cover to reveal an entire roast peacock. Shah’s actual peacock has come to look.',
            ),
        cut('reachSash', 'The third honour. Best of three gets the hostess’s sash. Both women reach for it.'),
        cut(
          'turnSash',
          'Yumi turns the sash round. On the back is the oldest rule in polite competition.',
          'float',
        ),
        cut('ineligible', 'The hostess is ineligible for her own prize.'),
        ...(result.hostess === 'Shah'
          ? [
              cut(
                'bouquet',
                'Shah is the first woman eliminated. In her own garden. She thanks the judges and presents herself with the farewell bouquet.',
              ),
              cut('introduce', 'Now she has to introduce Sari.'),
              cut('points', 'She points.'),
              cut(
                'foldKiss',
                'Sari blows her a kiss. Shah catches it, folds it into the napkin and hands it to a footman for disposal.',
              ),
            ]
          : [
              cut(
                'objection',
                'Sari is the first woman eliminated. She objects. The producer lays out the original invitation and her correction, side by side.',
              ),
              cut(
                'explaining',
                'The entire garden waits for her to explain how she came to write herself out of the competition.',
              ),
              line('whoElse', 'GP-40'),
              cut(
                'menuBack',
                'A small boy at the far end of the table turns over a menu. The correction has been printed on the back of every copy.',
              ),
            ]),
        cut('buysField', out + ' buys the field opposite.'),
      ]
    case 'takeover4':
      return [
        a
          ? cut(
              'frontRow',
              'The cooks, footmen and gardeners get the front row. When the boats come in, they’ll be within reach.',
            )
          : cut(
              'yard',
              'The new building yard gets the roof on before the cavalry arrives. The spare timber goes into the river.',
            ),
        result.hostess === 'Shah'
          ? cut('extraStep', 'Shah has copied the palace exactly. She adds a step.')
          : cut('liftStand', 'Sari sends the elephants to lift the reviewing stand. Shah is still on it.'),
        cut(
          'brick',
          'At sunset the Hostess tests the view from her new balcony. The Contender tests hers. Two builders go quietly back up the ladders with another brick apiece.',
        ),
      ]
    case 'takeover5':
      return [
        a
          ? cut(
              'iceBucket',
              'Three judges, one pavilion, not a drop out of the ice bucket. The panel awards ' +
                winner +
                ' the inside lane.',
            )
          : cut(
              'beaching',
              'The cheap seats carry ' +
                winner +
                ' ashore. The Hostess has enough willing hands for a second stage.',
            ),
        a
          ? cut(
              'royalEnclosure',
              'The cheap seats drift into the royal enclosure. By the time a footman finds a rope, they’re selling tickets.',
              'splash',
            )
          : cut(
              'servantsStair',
              'At the lock, the three judges climb the servants’ stairs. The champagne is carried up the front.',
            ),
        cut(
          'disqualified',
          'Aqua steps onto dry land immaculate from the waist up. The judges eliminate her for outside assistance. Her entire navy takes a bow.',
        ),
      ]
    case 'takeover6':
      return [
        cut(
          a ? 'glare' : 'dockworkers',
          a
            ? 'The panel can keep scoring under fire. The first complaint concerns the glare.'
            : 'Armed dockworkers take over the box office. For the first time in living memory, there is no queue.',
        ),
        cut('portMine', 'The port and the silver mine now belong to ' + owner + '.'),
      ]
    case 'takeover7':
      return [
        a
          ? cut('originalPlan', 'The judges seal the seating plan in the palace.')
          : cut('silverTray', 'The offcuts travel down the front row on a silver tray.'),
        cut(
          'heels',
          'Shah and Sari catch one another’s eye. They both look down to see how high the other one’s heels are.',
        ),
      ]
    case 'takeover8':
      return [
        cut('shade', 'NeverTitties lodges a formal objection to the temporary removal of the sun.'),
        a
          ? cut('carpetRoad', 'The audience walks into the palace behind Shah.')
          : cut('builders', 'The builders get the gate while Sari’s guard is on the road.'),
        cut('steward', 'A steward comes running to report that somebody’s opened a gate.'),
        line('myself', 'GP-45'),
      ]
    case 'takeover9':
      return [
        cut(
          'riverTitles',
          'The flags go up, one after another. The wharf, the mine, the outpost, the roads and both banks belong to ' +
            owner +
            '.',
        ),
        a
          ? cut(
              'clearBridge',
              'One immaculate road for the official procession. The heralds are already practising.',
            )
          : cut('marketBridge', 'The first trader sells oranges. The second sells a way through.'),
        cut(
          'stillMirror',
          'The only bit of the neighbourhood still under dispute is the bit with a mirror on it.',
        ),
        r.owner === 'Yrsa'
          ? line('yrsaDeeds', 'GP-44')
          : r.owner === 'Autumn'
            ? cut(
                'hedgeMove',
                'Autumn moves the hedge behind the judges’ chairs while they’re looking in the other direction.',
              )
            : cut(
                'toll',
                'Yrsa and Autumn meet halfway across the bridge and turn the toll board round. It now charges in both directions.',
              ),
      ]
    case 'takeover10':
      return [
        a
          ? cut(
              'heraldFan',
              'The heralds take custody of the diamond fan. ' + winner + ' is the last eligible finalist.',
            )
          : cut(
              'lap',
              out +
                ' leads the defeated armies out. The audience is chanting her name while the panel is still spelling ' +
                winner +
                '’s.',
            ),
        cut(
          'ladders',
          'The pageant has a finalist. The street has a favourite. Only one of them is allowed to stand on the palace balcony. Both send for a ladder.',
        ),
        cut(
          'lockUp',
          'Sari offers the judges a quiet place to deliberate, personally shows them into the jewel room and quietly turns the key.',
          'tor',
        ),
      ]
    case 'takeover11':
      return [
        cut(
          a ? 'address' : 'roadOwner',
          a
            ? 'The audience pours onto the balcony. ' + out + ' can address the square.'
            : owner + (r.owner === 'Both' ? ' take' : ' takes') + ' the last entrance to the palace.',
        ),
        cut('palaceWon', 'Shah gets the palace. Sari gets the last word.'),
        line('keptKeys', 'IN-10'),
        cut(
          'tapThree',
          'She holds them up. From inside the jewel room, somebody taps out a score of three.',
          'tor',
        ),
      ]
    case 'Judges':
      return [
        a
          ? cut(
              'slowTurn',
              'Behind the moving shield wall, NeverTitties descends the full staircase. She rewards the camera with a very slow turn.',
            )
          : cut(
              'drawers',
              'The judges arrive together in an enormous pair of ceremonial drawers. Joan awards an extra point for speed.',
            ),
        cut('crowned', winner + ' wins Miss Conquest. ' + out + ' must crown her.'),
        result.hostess === 'Sari'
          ? cut(
              'fanFace',
              'Sari has an elephant lower the diamond fan with exquisite care directly in front of Shah’s face.',
            )
          : cut('twitch', 'Shah has the band hold the final note until Sari’s smile starts to twitch.'),
        cut('alone', 'The winner finally gets the audience to herself.'),
        cut(
          'diamondPrize',
          'She opens the fan. Inside, in diamonds, is her prize. The honour of hosting next year.',
          undefined,
          pageant.prize,
        ),
        cut('nextChair', 'The other queen is already measuring her chair.'),
      ]
    case 'Crowd':
      return [
        a
          ? cut('secondBar', 'For the first time in the war, everybody hears the second bar.')
          : cut(
              'cutRibbon',
              'The little girl who offered to cut up Shah’s grape rides in at the head of the column, cutting the finish ribbon herself.',
            ),
        cut(
          'hollow',
          'Sari unlocks the jewel room in time for the judges to see ' +
            winner +
            ' accept the official title to the sound of one person clapping.',
        ),
        cut(
          'moth',
          'It’s the producer, trying to get a moth out of the speaking trumpet.',
          'tor',
          festival.moth,
        ),
        cut('smallAgain', 'Outside, ' + out + ' sits in the little chair.'),
        result.hostess === 'Shah'
          ? cut('tuck', 'Shah tucks her feet up exactly as she did at lunch.')
          : cut('approve', 'Sari examines the legs and gives the carpenter an approving nod.'),
        cut(
          'shields',
          'A company of soldiers raises the chair on a great platform of shields. The first queen sent home can see the sea from up there.',
        ),
        cut('keepCool', 'The judges ask for their fans back. The crowd is using them to keep her cool.'),
      ]
    case 'Street':
      return [
        a
          ? cut(
              'coveredBells',
              'Ankle bells cover the hammering. Shah’s carpet sweeps in behind the elephants before anybody can signal a halt.',
            )
          : cut(
              'fringe',
              'The fringe hides the fresh wood. By the time the elephant riders see it, the whole band is pressing in from behind.',
            ),
        r.owner === 'Yrsa'
          ? cut('prow', 'Yrsa takes the salute from the prow of a longship moored level with the arch.')
          : r.owner === 'Autumn'
            ? cut('onStand', 'Autumn takes the salute from the little chair on the reviewing stand.')
            : cut(
                'joint',
                'Autumn opens the gate just as Yrsa’s ship comes alongside. The two landladies step out together.',
              ),
        cut(
          'level',
          'The second procession pulls level with the first. Neither woman can bear to come second.',
        ),
        cut(
          'deepBow',
          'They hit the arch shoulder to shoulder, riding so high they have to bow, simultaneously and very deeply, to the owner of the entire neighbourhood.',
        ),
        cut('perfect', 'Released by Sari’s key bearer, the judges give it three perfect scores.'),
        cut(
          'awardFan',
          'The producer presents the diamond fan to ' +
            owner +
            ' for directing the only synchronised routine of the evening.',
        ),
        cut('encore', 'The crowd wants an encore. The two queens go round again.'),
        cut(
          'raisedBeam',
          'On the third pass the carpenter is frantically waving them through. He’s raised the beam. There’s a good foot of clearance.',
        ),
        cut('voluntary', 'They bow anyway.', undefined, procession.last.start),
      ]
  }
}

export function battleBrief(r: Run) {
  const { id } = resolve(r),
    joint = r.owner === 'Both'
  const order: Record<Scenario, string> = {
    byoc1:
      'Cut off the thief with your scout. Carry the crown across the bridge and back to the quay before the thief escapes.',
    byoc2:
      'Clear both banks together before the raiders sink your ship. Bring your queen and her guard to the quay. Sail the ship down to meet them.',
    byoc3: 'Get the postmistress and her ledger out together before the fire reaches the book.',
    byoc4: 'Board the funeral barge before it clears the last lock.',
    byoc5:
      'Escort the keeper to the cage. Bring them both to the postmistress before the bird reaches the kitchen.',
    byoc6:
      'March sends the guard ahead of your queen. Free one company and use its help to reach the other in 80 seconds. Bring both to the quay.',
    byoc7:
      (r.orders[5] === 'A'
        ? 'March on the guns before they sink the admirals’ ship. '
        : 'Follow the riders through the breach. ') +
      (r.orders[0] === 'A'
        ? 'Escort all six villagers to rebuild the barracks, then retake the hall.'
        : 'Rally your veterans at the ovens, then retake the hall.'),
    Crown:
      'Take the signal tower. Occupy the palace for twelve uninterrupted seconds while keeping the tower. If either falls, the count starts over.',
    Courts:
      'Hold all three masts together through the counterattack. Reinforce a fallen post before the guard takes the square.',
    Pact: 'Steal the standards and recall the occupiers. Split your escort to keep the quay clear until six are aboard. Stay behind.',
    takeover1:
      'One mounted guard. Collect the invitations or the terrace key. Hold your entrance until both parties arrive. The other welcome is Sari’s.',
    takeover2:
      'Get the lead elephant across. March leaves a guard on the bridge until all twenty-two are over. Protect her through the toast.',
    takeover3:
      'Collect both dishes before the sauce splits. ' +
      (joint
        ? 'Land with Yrsa. Hand over to Autumn at the orchard gate. Guard both carriers to the table.'
        : 'Guard both carriers all the way to the table.'),
    takeover4:
      'Take the timber over the bridge. Hold the site while the builders raise your Great Hall and repel the nine hopefuls. Finish a second roof before the cavalry arrives.',
    takeover5:
      'Break the blockade at the lotus pools. Send the mounted company to the second flag. Then march on the bank and sail between Aqua and the garden.',
    takeover6:
      'Guard both carts, then seize the wharf. ' +
      (joint
        ? 'Land Yrsa’s party. Switch to Autumn and cut the mine road.'
        : r.owner === 'Autumn'
          ? 'Take the Trail Guards through the copse.'
          : 'Land behind the carts. Watch for mounted guards at the mine.') +
      ' Hold both sites until the builders finish and the guard retreats.',
    takeover7: 'Escort the carpenter and guard his bag. Both must reach the interview.',
    takeover8:
      'Scout the ridge, flank the checkpoint, then fly over the wall. Open the service gate from the garden side.',
    takeover9:
      'Found the outpost across the river and take the bridge. Lose either site and you must retake it.',
    takeover10: 'Line up at Ready to start the clock. Cut both commands within thirty seconds.',
    takeover11:
      'Break the perimeter and hold the hall for twelve uninterrupted seconds. Lose the door and the band starts again.',
    Judges: 'Release all three judges and guard them together on the silver carpet until the last score.',
    Crowd: 'Break the cordon. Get both stands and one last party to the fountain before the crowd splits.',
    Street:
      'Hold wharf, bridge and outpost together. Escort both parades to the arch and cover the carpenter.',
  }
  return order[id]
}

export const theatreText = {
  previous: 'Previous',
  pause: 'Pause scene',
  play: 'Resume scene',
  again: 'Replay shot',
  mute: 'Mute',
  listen: 'Sound on',
  missed: 'Recording unavailable. The full line is shown below.',
  captions: 'The picture could not load. The complete story is available in captions.',
  wait: 'Raising the curtain',
}
export function script(run: Run, part: Part, choice?: Choice) {
  if (part === 'brief') return [...introduction(run), cut('ordersMap', battleBrief(run))]
  if (part === 'reveal') return revelation(run)
  if (!choice) throw Error()
  return part === 'pledge' ? pledge(run, choice) : curtain(run, choice)
}
