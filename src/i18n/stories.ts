import type { Scenario } from '../data/stories'
type OrderCopy = [order: string, consequence: string]
export const scenes: Record<Scenario, { title: string; orders: [OrderCopy, OrderCopy] }> = {
  byoc1: {
    title: 'The woman who came back',
    orders: [
      [
        'Give her the flagship escort',
        'Send your veterans to repair her fleet. Her captain learns their names and will let them through his lines in chapter 6.',
      ],
      [
        'Bring the veterans home',
        'Reward them with a guardhouse by the ovens. In chapter 7 they can arm the baker’s neighbours from inside the city.',
      ],
    ],
  },
  byoc2: {
    title: 'Strictly personal',
    orders: [
      [
        'Give her the river gate',
        'Her marines know your signals. They’ll tow you past the archers at the next landing. They’ll also know every inch of the river defences when you come home.',
      ],
      [
        'Give her the hill fort',
        'Take your siege crews with you. They can open the post yard in chapter 3. Her gunners will have the high ground on your return.',
      ],
    ],
  },
  byoc3: {
    title: 'One of a kind',
    orders: [
      [
        'Send copies to the other courts',
        'Your rival calls off her archers and sends riders ahead. They can shut the last lock in chapter 4.',
      ],
      [
        'Let your friend trace the handwriting',
        'She recognises the printer’s hand and gives you his private landing signal. The crew will let you come alongside. Your rival notices how quickly she knew it.',
      ],
    ],
  },
  byoc4: {
    title: 'Six men to carry an aunt',
    orders: [
      [
        'Seize the press',
        'Put your printers to work on passes for the royal guard. You can enter the aviary through its front door.',
      ],
      [
        'Send the plates round at dinner',
        'Hand each queen her own portrait under a silver cover. When twelve lids come off at once, the uproar gives your rival time to open a stair behind the aviary.',
      ],
    ],
  },
  byoc5: {
    title: 'Return to Sender',
    orders: [
      [
        'Put the runner on the high table',
        'Make sure every queen hears him. The guests tip the tables on their sides to shield your escape.',
      ],
      [
        'Take her signet while she holds the bird',
        'The doors close before the gallery hears the news. Her seal gets your people through the first cordon.',
      ],
    ],
  },
  byoc6: {
    title: 'All rise',
    orders: [
      [
        'Free the admirals first',
        'Escort them to the guns. Sink the blockade and get the riders out. Their ships will cover your landing at home.',
      ],
      [
        'Send your riders home first',
        'Hold the winch with the riders to let the admirals out. The riders go ahead to organise an uprising at your walls.',
      ],
    ],
  },
  byoc7: {
    title: 'The wrong side of your own gate',
    orders: [
      [
        'Offer her garrison safe passage',
        'Send the soldiers home with the little square of silk from your hand. Their captain will keep one landing clear for you.',
      ],
      [
        'Free the captive standard bearers',
        'Use the last transport for the prisoners. They know the signals. They can raise a whole row of flags while you defend the square.',
      ],
    ],
  },
  Crown: {
    title: 'The rightful ruler',
    orders: [
      [
        'Come through the water gate',
        'Hide your guard in the coffin. The aunt gets to lead her own funeral straight into the throne room.',
      ],
      [
        'March up the ceremonial stair',
        'Use the captured standards as cover. The baker carries your colours past the very soldiers who tied her hands.',
      ],
    ],
  },
  Courts: {
    title: 'First-class postage',
    orders: [
      [
        'Trust the admirals with the exposed mast',
        'Their ships turn broadside to the quay. The aunt gets the first shot and eventually the range.',
      ],
      [
        'Give the mast to your old rival',
        'Fight back to back with the woman who stole that first crown. Afterwards she asks the painter to get both your good sides.',
      ],
    ],
  },
  Pact: {
    title: 'The last boat',
    orders: [
      [
        'Send the captain for the prisoners',
        'Hold the landing yourself. He takes the last boat out with six people aboard and you still on the quay.',
      ],
      [
        'Give the baker command',
        'She gets the last families aboard. You stay to open the boom across the harbour. She throws you a shoe for luck.',
      ],
    ],
  },
  takeover1: {
    title: 'The receiving line',
    orders: [
      [
        'Ride out to the guests',
        'Hold the rose arch and receive the procession yourself. Sari gets her elephants onto the jewel terrace, where an attendant starts counting the diamonds.',
      ],
      [
        'Lock down the jewel terrace',
        'Keep the diamonds and make the procession turn. Sari leans down from the first elephant and welcomes twelve queens to your house.',
      ],
    ],
  },
  takeover2: {
    title: 'Plus twenty-two',
    orders: [
      [
        'Cue the ankle bells',
        'Hold the music pavilion. The elephants kneel on the beat and raise twenty-two cups. Every guest drinks to Sari. The drummer gets a proposal of marriage.',
      ],
      [
        'Take the high terrace',
        'Win the best position for the entrance. Down below, Shah turns on a fountain of iced rose wine. Twelve mouths turn away from your procession in perfect unison.',
      ],
    ],
  },
  takeover3: {
    title: 'The judges have eaten',
    orders: [
      [
        'Serve Shah across the lane',
        'Defend the field kitchen. The guests follow the first hot dish out of the garden, carrying their own chairs.',
      ],
      [
        'Serve Sari on the terrace',
        'Clear the service road. Sari lifts the silver cover to reveal an entire roast peacock. Shah’s actual peacock has come to look.',
      ],
    ],
  },
  takeover4: {
    title: 'Grace in defeat',
    orders: [
      [
        'Build a grandstand for the neighbours',
        'Give the cooks, footmen and gardeners the front row. In chapter 5 they form a human chain along the water.',
      ],
      [
        'Give the neighbour the building yard',
        'Get the roof up before the cavalry arrives. The spare timber becomes a floating barricade in chapter 5.',
      ],
    ],
  },
  takeover5: {
    title: 'Swimwear, with siege support',
    orders: [
      [
        'Save the judges’ pavilion',
        'Tow all three judges to safety without spilling the ice bucket. They give you the inside lane in the talent round.',
      ],
      [
        'Save the cheap seats',
        'Beach the boats below the grandstand. The crowd carries you ashore and lends the Hostess enough hands to build a second stage.',
      ],
    ],
  },
  takeover6: {
    title: 'A little something for the hostess',
    orders: [
      [
        'Forge the judges a silver stage',
        'The panel can keep scoring under fire. The stage also gives the producer a place to interview the carpenter in chapter 7.',
      ],
      [
        'Arm the dockworkers',
        'Turn the box office into a watchpost. The workers keep a route open for the carpenter through the crowd.',
      ],
    ],
  },
  takeover7: {
    title: 'An inch off the bottom',
    orders: [
      [
        'Give the evidence to the panel',
        'The judges seal the original seating plan in the palace. Their guards will open the gallery for you in chapter 10.',
      ],
      [
        'Let the front row measure the offcuts',
        'Pass them along on a silver tray. By chapter 10 the whole street is wearing little wooden rings on ribbons.',
      ],
    ],
  },
  takeover8: {
    title: 'Evening wear',
    orders: [
      [
        'Roll the carpet out to the grandstand',
        'Let the audience walk into the palace behind you. In chapter 11 they’ll pass supplies up the service stair.',
      ],
      [
        'Let the neighbour through first',
        'Give the builders the gate while Sari’s guard is on the road. They’ll leave you a covered approach to the palace in chapter 11.',
      ],
    ],
  },
  takeover9: {
    title: 'Both sides of the river',
    orders: [
      [
        'Reserve the bridge for the finalists',
        'The panel gets an uninterrupted view of the last charge. Its heralds can bring the official procession across in chapter 12.',
      ],
      [
        'Put the market on the bridge',
        'The traders move their stalls onto the crossing. Their carts can close the route to a pursuing army in chapter 12.',
      ],
    ],
  },
  takeover10: {
    title: 'A question about world peace',
    orders: [
      [
        'Return the rivals’ standards to the judges',
        'The panel declares the Contender the last eligible finalist. The heralds take custody of the diamond fan.',
      ],
      [
        'Give the Hostess the victory lap',
        'Let the first woman eliminated lead the defeated armies out. The audience starts chanting her name while the panel is still spelling the Contender’s.',
      ],
    ],
  },
  takeover11: {
    title: 'Hold that door',
    orders: [
      [
        'Put the grandstand on the balcony',
        'The audience pours upstairs. The Hostess can address the square in the last battle.',
      ],
      [
        'Hand the outer gate to the neighbour',
        'Control of the last entrance passes to the owner of the road. The neighbour can now turn the entire procession round.',
      ],
    ],
  },
  Judges: {
    title: 'Miss Conquest',
    orders: [
      [
        'Bring the judges through the ballroom',
        'Form a moving shield wall. NeverTitties gets to descend the full staircase and rewards the camera with a very slow turn.',
      ],
      [
        'Take them down the laundry chute',
        'Post troops at the bottom. The judges arrive together in an enormous pair of ceremonial drawers. Joan awards an extra point for speed.',
      ],
    ],
  },
  Crowd: {
    title: 'First out, last bow',
    orders: [
      [
        'Go back for the band',
        'Use the brass section to draw the guard away. For the first time in the war, everybody hears the second bar.',
      ],
      [
        'Go back for the children’s table',
        'Send your escort into the garden. The little girl who offered to cut up Shah’s grape rides in at the head of the column, cutting the finish ribbon herself.',
      ],
    ],
  },
  Street: {
    title: 'There goes the neighbourhood',
    orders: [
      [
        'Send the elephants first',
        'Their bells cover the hammering. Shah’s carpet sweeps in behind them before anybody can signal a halt.',
      ],
      [
        'Send the carpet first',
        'Its fringe hides the fresh wood. By the time the elephant riders see it, the whole band is pressing in from behind.',
      ],
    ],
  },
}
export const places: Record<import('../data/stories').Mark, string> = {
  orchard: 'Intercept the crown thief',
  bridge: 'Hold the bridge',
  quay: 'Quay · bring the crown home',
  west: 'West bank',
  east: 'East battery',
  berth: 'Bring the ship to the quay',
  hillFort: 'Hill fort',
  riverGate: 'River gate',
  offing: 'Take the party to sea',
  marine: 'Marine tow',
  bowmen: 'Silence the archers',
  towline: 'Tow past the bridge',
  siege: 'Assemble the engines',
  yardGate: 'Breach the post yard',
  post: 'Postmistress',
  book: 'Dispatch book',
  safe: 'Escort both to safety',
  riders: 'Towpath riders',
  signal: 'Private landing',
  launch: 'Put two guards aboard',
  hawser: 'Hold the bank for the launch',
  lock: 'Board at the last lock',
  front: 'Printed passes',
  stair: 'Back stair',
  keeper: 'Keeper',
  bird: 'Sealed cage',
  postmistress: 'Deliver the bird',
  tables: 'Table barricade',
  seal: 'Pass the cordon',
  orchestra: 'Orchestra passage',
  gallery: 'Breach the gallery',
  admirals: 'Free the admirals',
  cavalry: 'Free the riders',
  turnGuns: 'Turn the harbour guns',
  stableCourt: 'Lift the stable grille',
  mill: 'Mill race',
  quarry: 'Quarry',
  battery: 'Silence the guns',
  breach: 'Inside breach',
  workers: 'Free six workers',
  barracks: 'Restore the barracks',
  ovens: 'Oven armoury',
  hall: 'Retake the hall',
  coffin: 'Coffin · water gate',
  colours: 'Baker · ceremonial stair',
  tower: 'Signal tower',
  palace: 'Palace',
  guns: 'Clear the firing lane',
  rival: 'Meet your rival',
  first: 'Harbour mast',
  second: 'Exposed mast',
  third: 'Palace mast',
  yard: 'Steal the standards',
  recall: 'Send the recall',
  prison: 'Release six prisoners',
  boom: 'Open the boom',
  landing: 'Defend embarkation',
  invitations: 'Take Shah’s invitations',
  lockbox: 'Collect the terrace key',
  rose: 'Rose arch',
  jewels: 'Jewel terrace',
  elephant: 'Lead elephant',
  band: 'Admit the band',
  bells: 'Music pavilion',
  wine: 'High terrace',
  boat: 'Unload at the steps',
  orchardGate: 'Orchard gate',
  kitchen: 'Field kitchen',
  service: 'Service road',
  timber: 'Secure timber',
  haul: 'Elephant haul',
  settle: 'Raise the hall',
  stand: 'Build the grandstand',
  build: 'Secure the yard',
  drum: 'Call the drummer',
  fountain: 'Take the dry basin',
  shallows: 'Elephants · turn the landing',
  flank: 'Riders · flank the moorings',
  chain: 'Haul the crew ashore',
  barrier: 'Guard the floating barricade',
  screen: 'Shield the garden',
  judges: 'Secure the judges’ steps',
  tether: 'Catch the pavilion',
  haven: 'Secure the landing',
  tow: 'Tow all three to safety',
  seats: 'Hold the grandstand',
  beach: 'Land the rescue party',
  lane: 'Outer lane',
  wings: 'Second stage',
  freight: 'Wharf landing',
  copse: 'Copse',
  stage: 'Second stage',
  wharf: 'Wharf',
  mine: 'Silver mine',
  witness: 'Carpenter',
  bag: 'Evidence bag',
  silver: 'Silver stage',
  docks: 'Box office',
  ridge: 'Scout the ridge',
  checkpoint: 'Meet Shah at the carpet',
  switchback: 'Flank the checkpoint',
  carpet: 'Carpet landing',
  gate: 'Open the service gate',
  upriver: 'Feint upriver',
  ferry: 'Land below the lookout',
  lookout: 'Empty lookout',
  toll: 'Take the toll gate',
  hedge: 'Hedge gap',
  gap: 'Cross the far hedge',
  mirror: 'The full-length mirror',
  outpost: 'Found the outpost',
  crossing: 'Bridge',
  pass: 'Gallery pass',
  music: 'Musicians’ passage',
  ready: 'Ready · starts 30 seconds',
  horses: 'Cut cavalry orders',
  siegeCrew: 'Take siege rally',
  supply: 'Supply stair',
  cover: 'Covered approach',
  perimeter: 'Break the perimeter',
  throne: 'Hall · first bar',
  heralds: 'Heralds’ bridge',
  carts: 'Market blockade',
  fan: 'Heralds · collect fan',
  escort: 'Hostess · collect fan',
  balcony: 'Balcony reserves',
  reverse: 'Reverse at outer gate',
  keys: 'Intercept key bearer',
  guards: 'Drive guards back',
  ballroom: 'Shield the staircase',
  chute: 'Secure the laundry',
  score: 'Silver carpet',
  cordon: 'Break the cordon',
  left: 'West stand',
  right: 'East stand',
  brass: 'Rescue band',
  children: 'Children’s table',
  square: 'Fountain',
  bellsFirst: 'Lead elephants',
  fringe: 'Lead carpet',
  arch: 'Lower the arch',
}
export const storyText = {
  menu: 'Campaigns',
  byoc: 'Bring Your Own Crown · Return to Sender',
  takeover: 'Neighbourhood Takeover',
  premise: {
    byoc: 'One invitation. A thousand years without a monarch. Your best friend has already packed.',
    takeover: 'Thirteen guests. Twenty-two elephants. Two inches of chair height worth going to war over.',
  },
  regions: {
    island: 'Supper Island',
    capital: 'The capital',
    locks: 'The locks',
    banquet: 'The aviary',
    palace: 'The water gate',
    rosewater: 'Rosewater',
    lotus: 'Lotus pools',
    culvert: 'The dry quay',
  },
  objective: 'Find objective',
  new: 'New campaign',
  back: 'Back',
  home: 'Main menu',
  cast: 'Cast the court',
  hero: 'Your queen',
  friend: 'Closest ally',
  rival: 'Old rival',
  owner: 'Landowner in every ending',
  owners: { Yrsa: 'Yrsa Major', Autumn: 'Autumn Attitude', Both: 'Yrsa & Autumn' },
  start: 'Begin',
  resume: 'Continue',
  chapters: 'Chapters',
  chapter: 'Chapter',
  again: 'Replay',
  review: 'Ending archive',
  locked: 'Locked',
  replace:
    'Replace this run from here? Later orders and checkpoints will be erased. Discovered endings stay in the archive.',
  unfinished: 'Finish the scene',
  recover: 'Restore chapter record',
  lastRecord: 'Chapters in backup',
  recoverPrompt: 'The battle is damaged. Restore the last intact chapter record and restart that chapter?',
  problems: {
    corrupt:
      'This campaign cannot be read. Other saves are untouched. Restore its chapter record if available.',
    future: 'A newer game wrote this campaign. Open it in that version. It has been left intact.',
    conflict:
      'Another tab changed this campaign. Reload to use its latest progress. This tab has stopped saving.',
    quota: 'There is too little browser storage. Free some space before trying to save again.',
    unavailable: 'Browser storage is unavailable. Allow storage for this game to continue.',
    invalid: 'The checkpoint did not pass validation. The last good save is still available.',
  },
  error:
    'Campaign storage unavailable, damaged or changed in another tab. Progress may be unsaved. Reload before continuing.',
  brief: 'Briefing',
  orders: 'Give the order',
  next: 'Next',
  skip: 'Skip scene',
  play: 'Take command',
  won: 'Chapter won',
  lost: 'The line broke',
  pause: 'Paused',
  retry: 'Retry checkpoint',
  lateParade:
    'This checkpoint starts after a procession set off. If the escort is too far away, choose Restart chapter to keep your cast and all eleven earlier orders.',
  restart: 'Restart chapter',
  leave: 'Campaign menu',
  leaveUnsaved: 'The current checkpoint could not be saved. Leave anyway and keep the last good save?',
  find: 'Find',
  march: 'March',
  held: 'Held',
  open: 'Open or contested',
  carrier: 'Rally carriers',
  all: 'Select army',
  dropped: 'Recover',
  help: 'March sends the army to a marker. For several markers, each gets a detachment. You can also select troops and right-click on the field. Keep enemies clear until the timer fills.',
  time: 'Time left',
  fail: 'The deadline passed or your force fell. Keep the hall and at least one soldier alive.',
  reveal: 'Dispatch',
  pledge: 'Orders given',
  continue: 'Next chapter',
  out: 'Hostess',
  title: 'Miss Conquest',
  book: 'The royal archives',
  helpCast:
    'Choose two different courts. Your ally sails with you. The third queen commands your opposition.',
  fixed: 'Shah Nuff & Sari Not Sorry',
  confirm: 'Confirm order',
  change: 'Change order',
  intro: 'On campaign',
  need: 'Guards needed',
  cargo: 'In escort',
  ready: 'Ready',
  tick: 's',
  more: 'Read on',
  current: 'Current',
  victor: 'The last word',
  reviewEnd: 'Close',
  both: 'Waterfront and roads',
  first: 'The first bar',
  secret: 'Sealed',
  mission: 'Field orders',
}

export const events = {
  ship: 'Flagship',
  aboard: 'aboard · baker last',
  lost: 'The rescue ship went down. Six villagers needed that boat.',
  building: 'Builders at work',
  battle: 'Hold the ground',
  enemies: 'Contested',
  away: 'Unoccupied',
  hand: 'Autumn Attitude takes the road. Yrsa Major holds the waterfront.',
  guards: 'Guards',
  signal: 'Send a detachment',
  missed: 'Time ran out.',
  routed: 'Your escort fell.',
  fallen: 'Your hall fell.',
  caravan: 'Track the convoy',
  about: 'To the next post',
  withdraw: 'Withdraw',
  restart: 'Restart this chapter from the beginning with the same cast and earlier orders?',
  stole: 'The thief got away with the crown.',
  burnt: 'The post house burnt down.',
  lock: 'The barge cleared the last lock.',
  birds: 'The reply birds have gone to the kitchens.',
  lunch: 'The sauce split.',
  peace: 'The last fan closed. The catapults are still firing.',
  sash: 'First out',
  yrsa: 'Yrsa Major',
  autumn: 'Autumn Attitude',
  both: 'Joint command',
  reset: 'The band goes back to the first bar.',
  march: 'First bar',
  dismiss: 'Dismiss',
  closed: 'The file is unavailable. Your earlier checkpoint has been preserved.',
}
export const chapterFailure: Record<string, string> = {
  byoc1: events.stole,
  byoc3: events.burnt,
  byoc4: events.lock,
  byoc5: events.birds,
  takeover3: events.lunch,
  takeover10: events.peace,
}

export const programme = {
  casting: 'Choose your company',
  unplayed: 'New story',
  completed: 'Complete',
  replacing:
    'This keeps your cast and all earlier victories. Replaying replaces this chapter and everything after it. Your ending archive stays.',
  heading: 'Bring Your Own Crown',
  offers: 'Choose two queens and meet your old rival.',
  owners: 'Your choice decides who holds the street in every ending. The pageant belongs to Shah and Sari.',
  work: {
    Both: 'Yrsa commands the water. Land the cargo and Autumn takes over on the road. Both women keep the deeds.',
    Yrsa: 'Yrsa Major controls the landings. Sail the river and claim the neighbourhood for her court.',
    Autumn:
      'Autumn Attitude controls the roads. Thread the hedges and claim the neighbourhood for her court.',
  },
  alliances: 'Queens share your cause for as long as it suits them. Your old rival sails under a third flag.',
  ownerTitle: 'Who owns the street?',
  chapter: 'Chapter',
  signature: 'Return to Sender',
  decision: 'Choose an order. You can change your mind until you confirm.',
  serving: (seconds: number) =>
    'Two dishes ready. The cook’s whisking in the last of the butter. Once you confirm, you have ' +
    seconds +
    ' seconds to get both to the table and secure it.',
  current: 'Current chapter',
}
