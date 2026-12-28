import { crownShots } from './storyCrown'
import { pageantShots } from './storyPageant'
import { finalShots } from './storyFinals'
import { type Blocking, owner } from './storyBusiness'
import { resolve } from '../sim/stories'
import { maps } from '../data/stories'

export const direction = {
  ...crownShots,
  ...pageantShots,
  ...finalShots,
  ordersMap(d) {
    const scene = resolve(d.run).id,
      area = maps[scene]
    d.set(
      d.run.story === 'takeover' ? 'garden' : area === 'locks' || area === 'island' ? 'deck' : 'salon',
      8.737,
      0,
      1.552,
    )
    d.queen('player', -1.943, 0, 0.234, 'point')
    d.prop('table', 1.512, 0.568)
    d.town('player', 1.16, 0.411, 0.182).position.y = 1.062
    d.prop(
      d.run.story === 'takeover' ? 'bower' : area === 'locks' ? 'tower' : 'gate',
      2.292,
      0.631,
      0.322,
      0,
      1.051,
    )
    d.prop('pennant', 0.102, 0.813, 0.653, 0.197, 1.036)
  },
  cast(d) {
    d.set(d.run.story === 'byoc' ? 'salon' : 'garden', 9.749, 0, 1.713)
    if (d.run.story === 'byoc') {
      d.queen('hero', -2.744, 0, 0.281, 'show')
      d.queen('friend', 0, 0, -0.081, 'smile')
      d.queen('rival', 2.742, 0, -0.283, 'squint')
    } else owner(d)
  },
  supperPoster(d) {
    d.set('supper', 8.348, 0, 1.652)
    d.queen('hero', -1.194, -0.017, 0.51, 'show')
    d.queen('friend', 1.381, -0.417, -0.327, 'smile')
    d.prop('table', 0, 1.179)
    d.prop('crown', 0.067, 1.506, 1.068, 0, 1.049)
  },
  gardenPoster(d) {
    d.set('garden', 8.432, 0, 1.651)
    d.queen('shah', -1.479, 0, 0.611, 'squint')
    d.queen('sari', 1.431, 0, -0.461, 'show')
    d.prop('little', 0, 0.943, 1.198, 0.138)
  },
} satisfies Blocking
export type Shot = keyof typeof direction
