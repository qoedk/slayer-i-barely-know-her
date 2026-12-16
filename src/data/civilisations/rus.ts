import type { House } from '../dynasty'
import { courtPlot } from '../court-plot'

export default {
  id: 'rus' as const,
  slug: 'rus',
  profileSuffix: '.rus',

  phalanx: { radius: 3, neighbours: 1, taken: 0.85 },
  cavalcade: { speed: 1, radius: 12, bonus: 1.3 },
  monuments: false,
  trade: null,
  mount: 'berserker',
  champion: 'berserker',
  championAge: 3,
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
    expansion: [courtPlot('range', 6, -56), courtPlot('mine', 18, -42), courtPlot('tower', 0, -56)],
    peacefulExpansion: false,
    priorities: [],
    firstRaid: 'guard',
    roster: [
      ['guard', 'guard', 'seer'],
      ['guard', 'archer', 'seer', 'guard'],
      ['berserker', 'guard', 'archer', 'seer'],
      ['berserker', 'archer', 'berserker', 'seer', 'guard'],
    ],
  },
} satisfies House
