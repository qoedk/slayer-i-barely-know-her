// Observation only. Never feed an opponent's private state to the order script.
import type { State } from '../src/sim/harbour'
import { allegiance, contenders } from '../src/sim/crowns'
import { snatch } from '../src/data/modes'
import { sq } from '../src/sim/terrain'

export function watchCrownContest(s: State) {
  const match = s.contest!
  const people = contenders(s)
  const sides = match.crowns.map(({ owner }) => ({
    owner,
    team: allegiance(s, owner),
    liveTicks: 0,
    scoutTicks: 0,
    losses: 0,
    replacements: 0,
    recoveryTicks: [] as number[],
    carryingTicks: 0,
    blockedAtStandTicks: 0,
    aboardTicks: 0,
    emptySince: null as number | null,
    rider: people.find((p) => p.owner === owner && p.u.kind === 'scout')?.u.id,
  }))
  return {
    tick() {
      const current = contenders(s)
      for (const row of sides) {
        const own = match.crowns.find((c) => c.owner === row.owner)!
        if (own.state.status === 'retired') continue
        row.liveTicks++
        const actor = current.find((p) => p.owner === row.owner && p.u.kind === 'scout')
        if (actor?.u.id !== row.rider) {
          if (row.rider !== undefined) {
            row.losses++
            row.emptySince = s.tick
          }
          if (actor && row.emptySince !== null) {
            row.replacements++
            row.recoveryTicks.push(s.tick - row.emptySince)
            row.emptySince = null
          }
          row.rider = actor?.u.id
        }
        if (!actor) continue
        row.scoutTicks++
        const carried = match.crowns.some(
          (c) => c.state.status === 'carried' && c.state.unit === actor.u.id && c.state.by === row.owner,
        )
        if (!carried) continue
        row.carryingTicks++
        if (actor.aboard) row.aboardTicks++
        else if (own.state.status !== 'home' && sq(own.stand, actor.at) <= snatch.radius ** 2)
          row.blockedAtStandTicks++
      }
    },
    summary() {
      return { result: match.result, sides }
    },
  }
}
