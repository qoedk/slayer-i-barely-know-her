import { breakout } from './data/stories'
import { settings } from './data/harbour'
import { beamStrikes, doorKnocks, marchSounds } from './data/storyFilm'
import type { Battle } from './sim/storyBattle'

// Field sound is read only after the tick that caused it. No count
// depends on playback, and a load never repeats the previous impact.
export function fieldBeat(b: Battle, tick: number) {
  if (b.siege) return palaceBeat(b, tick)
  if (b.scenario === 'Street' && b.mode === 'play' && b.phase === 6 && beamStrikes.some((t) => t === b.held))
    return 'knock'
  if (
    b.scenario === 'Crowd' &&
    b.mode === 'play' &&
    (b.phase === 3 || b.phase === 5 || b.phase === 7) &&
    doorKnocks.strikes.some((t) => t === b.elapsed % doorKnocks.period)
  )
    return 'knock'
  if (b.departure?.shell?.tick === tick || b.postHouse?.shot?.tick === tick) return 'clash'
  const prison = b.breakout
  if (!prison) return
  if (prison.shot?.tick === tick) return 'clash'
  if (prison.sunk === tick) return 'splash'
  if (prison.opened === tick || prison.freed === tick || prison.saved === tick) return 'knock'
  if (b.phase === 1 && b.control?.gallery === undefined && b.held % breakout.beat === 1) return 'knock'
}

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
