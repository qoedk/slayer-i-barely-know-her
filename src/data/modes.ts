export const difficultySlugs = ['peaceful', 'easy', 'medium', 'hard'] as const
export const battleTypes = ['raids', 'strategic', 'crown'] as const
export type BattleType = (typeof battleTypes)[number]
export class UnsupportedBattle extends Error {}
export function battleType(setup: { battle?: unknown; tutorial?: number }): BattleType {
  if (setup.battle === undefined) return 'raids'
  const mode = battleTypes.find((k) => k === setup.battle)
  if (!mode) throw new UnsupportedBattle()
  return setup.tutorial ? 'raids' : mode
}

// Seconds, tiles and head counts. The legacy raid timers remain untouched.
export const intelligence = {
  review: 1,
  fresh: 65,
  moving: 6,
  regroup: [0, 48, 31, 24],
  revisit: 14,
  scout: {
    safeDistance: 17,
    escape: 10,
    detour: 8,
    directions: [[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]] as const,
  },
  breachParty: 6,
  push: [0,0,7,10],
  gather: [0,0,18,14],
  value: { hall: 48, annex: 44, production: 33, breach: 26, site: 20, worker: 17, post: 14 },
  tower: 3,
  wall: 2,
  defender: 2,
  engineRelief: 3,
  minimum: 3,
  homeGuard: 2,
  travel: 12,
  age: 8,
  penalty: 4,
  tolerance: 2,
  pressWith: 0.75,
  history: 16,
}

// Crowns stay separate from the queen's temporary recovery marker.
export const snatch = {
  radius: 2.5,
  standGap: 3,
  standOffset: 4,
  standClearance: 3,
  tryAgain: 2,
  escort: 2,
  escortRadius: 5,
  watch: 12,
  alert: 7,
  rethink: 1,
  search: 45,
  startDelay: [105, 90, 66, 50],
  escortGap: 3,
}
