import { start, step } from '../src/sim/harbour'
import { standard, warship } from '../src/sim/realm'
import { settings } from '../src/data/harbour'
import { factions } from '../src/data/dynasty'
import { snapshot, decode } from '../src/match'
import type { MatchTrace } from '../src/sim/trace'

// Only the defending hall's health changes. No forced reports, building grants,
// warps, or injected crews. Count damage by disembarked IDs, not other waves.
const seed = Number(process.argv[2] ?? 981)
const terrain = Number(process.argv[3] ?? 6)
for (const rival of factions) {
  let s = start({ ...standard, rival, seed, starts: 2, temper: 3, terrain, mode: 0, faction: 1 })
  s.war.homeHP = 1e9
  type Crossing = { ids: number[]; loaded: number; landed?: number; firstHit?: number; damage: number }
  const parties = new Map<number, Crossing>()
  const teams: Crossing[] = []
  let sailing: Crossing | undefined
  let reload = false,
    attempts = 0,
    previous = false
  const trace: MatchTrace = {
    difficulty() {},
    resolve() {},
    dismantle() {},
    hit(_, source, amount) {
      const team = parties.get(source.id)
      if (!team?.landed) return
      team.firstHit ??= s.tick
      team.damage += amount
    },
  }
  // Close enrolment at 20 minutes. Give the last crossings time to reach shore and fight.
  const cutoff=settings.tick*60*20
  while (s.tick < cutoff + settings.tick*120) {
    if(s.tick>=cutoff&&teams.every(team=>team.damage>0))break
    step(s, [], trace)
    if (s.tick % settings.tick !== 1) continue
    const boat = s.war.town.ships.find((v) => v.kind === warship)
    if (s.tick<=cutoff && boat?.landing && !previous) attempts++
    previous = !!boat?.landing
    if (boat?.army.length) {
      const ids = boat.army.map((g) => g.id)
      if (ids.some((id) => s.war.guards.some((g) => g.id === id))) throw Error('Duplicate passenger')
      if (!sailing) {
        if(s.tick>cutoff)continue
        const team = { ids, loaded: s.tick, damage: 0 }
        teams.push(team)
        sailing = team
        for (const id of ids) parties.set(id, team)
      } else if (!reload && boat.path.length) {
        s = decode(snapshot(s, 'sailing')).state
        reload = true
      }
    } else if (sailing) {
      if (sailing.ids.every((id) => s.war.guards.some((g) => g.id === id && g.raid))) sailing.landed = s.tick
      sailing = undefined
    }
  }
  console.log(
    JSON.stringify({
      rival,
      seed,
      terrain,
      observedUntil:s.tick,
      attempts,
      reload,
      boarded: teams.length,
      landed: teams.filter((t) => t.landed).length,
      hit: teams.filter((t) => t.damage).length,
      teams,
    }),
  )
}
