import { settings } from './data/harbour'
import { marchSounds } from './data/storyFilm'
import type { Battle } from './sim/storyBattle'

const drum = new Map<number, string>(
  marchSounds.first.map(([ms, cue]) => [Math.round((ms * settings.tick) / 1000), cue]),
)

// Called once after each live tick. A saved game resumes with the next
// beat still to come. Resetting 239 successful ticks also resets the band.
export function palaceBeat(b: Battle, tick: number) {
  const start = b.siege?.entered
  if (!start || b.phase !== 2 || b.mode !== 'play') return
  return drum.get(b.turns ? (b.bar ?? 0) - 1 : tick - start)
}
