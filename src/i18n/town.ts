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
  cat: [
    'Purr My Last Email • Dock supervisor',
    'Prrrr. I cleared your desk.',
    'It’s all in the fjord now.',
  ],
  goose: [
    'Gunnar Letmein • Guest list',
    'Honk. Name on the list?',
    'Oh, you’re the plus one. The fish is inside.',
  ],
  hen: [
    'Lady Layover • Longship egg supplier',
    'I packed an egg for every sailor.',
    'They asked for a dozen more. Sit tight. I am.',
  ],
  raven: [
    'Brooch Almighty • Royal jeweller',
    'I found a brooch that matches your gown.',
    'I had to take it off your gown to check.',
  ],
  ducks: [
    'Quackstreet Buoys • Fjord pilots',
    'Keep the striped buoy on your left.',
    'If it swims off, follow Mum.',
  ],
  fish: ['Fish market', 'Fresh off the boat!', 'Today’s special is absolutely everything.'],
  bread: ['Bakehouse', 'Hot from the oven.', 'The good stuff is under the counter.'],
  timber: ['Timber yard', 'One log at a time.', 'Mind the splinters.'],
  float: ['Help land a herring', 'An extra herring for the market!', 'Steady, the line’s already full.'],
} as const
export type Neighbour = keyof typeof town
export const takings = (d: Day, fish='herring') =>
  `Delivered today  ·  ${d.fish} ${fish}  ·  ${d.bread} bread baskets  ·  ${d.timber} timber bundles`
