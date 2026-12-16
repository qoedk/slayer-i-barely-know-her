import type { House } from '../dynasty'
import { courtPlot } from '../court-plot'

export default {
  id: 'china' as const,
  slug: 'china',
  profileSuffix: '.china',
  siegeDiscount: 0.2,
  monuments: false,
  trade: null,
  mount: 'berserker',
  champion: 'berserker',
  championAge: 2,
  uniqueChampion: false,
  excluded: ['solar', 'chariot', 'colossus'],
  ai: {
    opening: [
      courtPlot('house', 8, -44),
      courtPlot('barracks', -8, -42),
      courtPlot('farm', -10, -36),
      courtPlot('yard', -6, -48),
      courtPlot('store', 12, -42),
    ],
    expansion: [
      courtPlot('range', 6, -56),
      courtPlot('mine', 18, -42),
      courtPlot('tower', 0, -56),
      courtPlot('workshop', -15, -50),
    ],
    peacefulExpansion: false,
    priorities: [],
    firstRaid: 'guard',
    roster: [
      ['guard', 'guard', 'seer'],
      ['guard', 'archer', 'seer', 'guard'],
      ['berserker', 'guard', 'archer', 'seer'],
      ['berserker', 'archer', 'catapult', 'seer', 'guard'],
    ],
  },
} satisfies House
