import { settings as cfg } from '../data/harbour'
import { choreography as cue, operations as op, type Mark } from '../data/stories'
import { district } from '../data/storyMaps'
import { campaignRules } from '../data/saga'
import { voyage } from './terrain'
import { direct } from './realm'
import type { State } from './harbour'
import type { Fighter } from './battle'
import type { Battle } from './storyBattle'
import { closeTo, crew, travel } from './storyEvents'

// The barge travels down a straight channel. It moves on the tick it
// reaches a lock and again on the release tick, so only the intervening
// ticks count as a stop. A signal can stop it short of any lock.
export function lockArrival(index: number) {
  const channel = district.mouth.z - cue.locks[index]!
  return Math.ceil((channel * cfg.tick) / cue.bargeSpeed) + index * (op.lockPause - 1)
}
export function lockWindow(s: State, b: Battle) {
  const end = b.block === undefined ? lockArrival(cue.locks.length - 1) : b.block + op.lockHalt
  return Math.max(0, end - s.tick)
}
export function alongside(s: State, b: Battle) {
  const launch = crew(s, b)
  return (
    b.block !== undefined &&
    launch?.army.length === op.passageCrew &&
    closeTo(launch, b.parade[0]!.at, op.lockReach)
  )
}

export function boarding(s: State, b: Battle, mark: Mark, bank: Fighter[]) {
  const scow = b.parade[0]!
  const riders = b.heldSites.includes('riders')
  const launch = crew(s, b)
  if (b.flagship !== undefined && (!launch || launch.hp <= 0)) {
    b.lost = 'ship'
    return false
  }
  if (launch && (mark === 'lock' || mark === 'launch') && b.flags[0]) {
    // Leave at least one sentry on shore. Transport rules check distance,
    // cargo capacity and unit type, then move the guards out of the army.
    const crewIds = bank
      .filter((u) => closeTo(u.position, launch, campaignRules.landing))
      .slice(0, Math.min(op.passageCrew - launch.army.length, bank.length - 1))
      .map((u) => u.id)
    if (crewIds.length) {
      direct(s, { type: 'realm', action: 'load', index: launch.id, army: crewIds })
      b.crewIds = launch.army.map((u) => u.id)
    }
  }
  const manned = launch && launch.army.length === op.passageCrew
  if (manned && mark === 'hawser') {
    // The semaphore allows the crew to intercept the moving barge from
    // the adjacent lane. The boarding party needs cover on the bank.
    if (closeTo(launch, scow.at, op.lockReach)) {
      launch.path = []
      b.block ??= s.tick
    } else if (!launch.path.length || s.tick % cue.tempo === 0) {
      launch.path = voyage(launch, { x: district.launchLane, z: scow.at.z })
    }
  }
  if (b.block === undefined) {
    travel(s, scow, cue.bargeSpeed, false)
    const n = b.turns ?? 0
    if (scow.at.z <= cue.lastLock.z || scow.arrived) {
      if (!riders) b.lost = 'barge'
      else b.block = s.tick
    } else if (n < cue.locks.length - 1 && scow.at.z <= cue.locks[n]!) {
      scow.pause = s.tick + op.lockPause
      b.turns = n + 1
    }
  } else if (s.tick - b.block > op.lockHalt) b.lost = 'barge'
  if (mark === 'launch') return !!manned
  if (mark !== 'lock' && mark !== 'hawser') return true
  return alongside(s, b)
}
