import type { Day } from '../sim/life'

export const town = {
  magda: [
    'Magda • Fishmonger',
    'Straight from the boat, darling. The gossip and the fish.',
    'No, I won’t fillet it for exposure.',
  ],
  rune: [
    'Rune • Porter',
    'I carry this entire village. Literally.',
    'I asked for a raise. They put the logs higher.',
  ],
  freydis: [
    'Freydis • Baker',
    'My sourdough starter has seen three reigns.',
    'Fresh buns, Your Majesty. Eyes up here.',
  ],
  liv: [
    'Liv • Weaver',
    'I know whose bloomers those are. I take bribes.',
    'Cold wash. Line dry. Absolutely no dragons.',
  ],
  tor: [
    'Tor • Shipwright',
    'The queen wanted more deck. I did ask her to spell it.',
    'Measure twice. Blame the apprentice once.',
  ],
  pip: [
    'Pip',
    'That hen just stole my entire lunch. Iconic.',
    'Mum says I can have a longship when I’m twelve.',
  ],
  haldis: [
    'Haldis • Fisher',
    'Keep it down, the herring can hear us.',
    'If you see my other boot, it’s a size six.',
  ],
  cat: ['Crumpet • Dock supervisor', 'Prrrrrr.', 'The supervisor is on a mandatory nap break.'],
  goose: ['Gunnar • Guest list', 'Honk.', 'I’m terribly sorry. The list says one queen. That’s the duck.'],
  hen: ['Lady Lay • Longship egg supplier', 'Bok bok.', 'She’s out of eggs and taking it personally.'],
  raven: ['Pickle • Royal jeweller', 'Finders keepers, Your Majesty.', 'What brooch?'],
  ducks: [
    'The royal flotilla • Fjord pilots',
    'Mother and the entire line of succession.',
    'Absolutely no bread. We’re on peas.',
  ],
  fish: ['Fish market', 'Fresh off the boat!', 'Today’s special is absolutely everything.'],
  bread: ['Bakehouse', 'Hot from the oven.', 'The good stuff is under the counter.'],
  timber: ['Timber yard', 'One log at a time.', 'Mind the splinters.'],
  float: ['Help land a herring', 'An extra herring for the market!', 'Steady, the line’s already full.'],
} as const
export type Neighbour = keyof typeof town
export const takings = (d: Day, fish='herring') =>
  `Delivered today  ·  ${d.fish} ${fish}  ·  ${d.bread} bread baskets  ·  ${d.timber} timber bundles`
