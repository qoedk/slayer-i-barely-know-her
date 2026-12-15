import type { House } from '../dynasty'
import { courtPlot } from '../court-plot'

export default {
  id: 'japan' as const,
  slug: 'japan',
  profileSuffix: '.japan',
  monuments: false,
  trade: null,
  mount: 'berserker',
  champion: 'berserker',
  championAge: 2,
  uniqueChampion: false,
  excluded: ['solar', 'chariot', 'colossus'],
  shinobi: true,
  escort: { radius: 5, multiplier: 1.25 },
  ai: {
    opening: [
      courtPlot('house', 8, -44),
      courtPlot('barracks', -8, -42),
      courtPlot('yard', -6, -48),
      courtPlot('farm', -10, -36),
      courtPlot('store', 12, -42),
    ],
    expansion: [courtPlot('mine', 18, -42), courtPlot('range', 6, -56), courtPlot('sanctum', 0, -56)],
    peacefulExpansion: false,
    priorities: [],
    firstRaid: 'seer',
    roster: [
      ['seer', 'guard', 'guard'],
      ['guard', 'seer', 'archer', 'seer'],
      ['guard', 'seer', 'berserker', 'seer', 'archer'],
      ['berserker', 'seer', 'guard', 'archer', 'seer', 'berserker'],
    ],
  },
} satisfies House
