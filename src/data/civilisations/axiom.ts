import type { House } from '../dynasty'
import { courtPlot } from '../court-plot'

export default {
  id: 'axiom' as const,
  slug: 'axiom',
  profileSuffix: '.axiom',

  siegeDiscount: 0.15,
  monuments: false,
  trade: null,
  mount: 'chariot',
  champion: 'berserker',
  championAge: 3,
  uniqueChampion: false,
  excluded: ['solar', 'colossus'],
  ai: {
    opening: [
      courtPlot('house', 8, -44),
      courtPlot('barracks', -8, -42),
      courtPlot('farm', -10, -36),
      courtPlot('yard', -6, -48),
      courtPlot('store', 12, -42),
    ],
    expansion: [courtPlot('range', 6, -56), courtPlot('mine', 18, -42), courtPlot('tower', 0, -56)],
    peacefulExpansion: false,
    priorities: [],
    firstRaid: 'guard',
    roster: [
      ['guard', 'guard', 'seer'],
      ['guard', 'archer', 'seer', 'chariot'],
      ['berserker', 'guard', 'archer', 'seer'],
      ['berserker', 'archer', 'chariot', 'seer', 'guard'],
    ],
  },
} satisfies House
