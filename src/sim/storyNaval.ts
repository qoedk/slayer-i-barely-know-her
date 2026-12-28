import { settings as cfg, type Point } from '../data/harbour'
import { factionSlug } from '../data/dynasty'
import { campaignRules } from '../data/saga'
import { choreography as cue, field, operations as op, pools } from '../data/stories'
import { beachhead, district, locationOf as at, type Mark } from '../data/storyMaps'
import type { Order, State } from './harbour'
import type { Battle } from './storyBattle'
import { closeTo, crew, hull, ranksAt, sail } from './storyEvents'
import { militaryCommand, type Fighter } from './battle'
import { direct, type Ship } from './realm'
import { walk } from './paths'
import { sq } from './terrain'

// All three vessels belong to the normal fleets. Aqua can be sunk, the
// stranded can come ashore and the Contender can steer with ordinary orders.
export type Blockade = {
  riders: number[]
  guard: number[]
  stopped: boolean
  enemy?: number
  timber: boolean
  raft?: number
  stranded: number[]
  rescued: boolean
  garden: number
  damage: number
  pavilion: Point
  wake?: Point[]
  last?: { from: Point; to: Point; tick: number; hit: 'timber' | 'ship' | 'garden' | 'judges' | 'seats' }
}
const sari = factionSlug('india')!
export const guns = (s: State, b: Battle) => s.war.town.ships.find((v) => v.id === b.pools?.enemy)
export const atAnchor = (ship: Point, m: Mark) => closeTo(ship, at(m), campaignRules.dock)

function embark(s: State, ship: Ship, point: Point, player: number) {
  const army = ranksAt(s, point, pools.landingParty, player, 'foot').map((u) => u.id)
  direct(s, { type: 'realm', action: 'load', index: ship.id, army })
  return army
}
export function lotusPools(s: State, b: Battle, player: number) {
  s.bunks = field.bunks + pools.berths
  const v = sail(s, b, district.berth, player, cue.warship)
  b.crewIds = embark(s, v, district.shore, player)
  const mounted = ranksAt(s, at('band'), pools.mounted, player, player === sari ? 'elephant' : 'horse')
  b.pools = {
    riders: mounted.map((u) => u.id),
    guard: [],
    stopped: false,
    timber: false,
    stranded: [],
    rescued: false,
    garden: 0,
    damage: 0,
    pavilion: { ...pools.pavilion },
  }
}
export function signal(s: State, b: Battle, mark: Mark) {
  b.assists.push(mark)
  if (mark !== 'drum') return
  // Sari supplies the guard even when Shah holds command. The troop must
  // actually reach the far end of the crossing before the guns slow down.
  const ids = ranksAt(s, at(mark), op.guard, sari, 'elephant').map((u) => u.id)
  b.pools!.guard = ids
  militaryCommand(s, { type: 'march', ids, target: at('stair') })
}
export function broadside(s: State, b: Battle, mark: Mark, player: number) {
  const sea = b.pools!
  const aqua = hull(s, factionSlug('atlantis')!, pools.aqua, cue.warship, true)
  sea.enemy = aqua.id
  b.salvo = s.tick + op.broadside
  sea.timber = mark === 'barrier'
  if (mark === 'chain') {
    const raft = hull(s, player, pools.wreck, cue.raft)
    sea.raft = raft.id
    sea.stranded = embark(s, raft, at('chain'), player)
  }
}
export function dock(s: State, b: Battle, m: Mark) {
  const sea = b.pools!
  const v = crew(s, b)!
  if (m === 'tether') {
    // The points paid out behind the tug form a cable. Following this
    // wake also works after a player steers round a bend or changes course.
    sea.wake = [{ x: v.x, z: v.z }]
    return
  }
  b.assists.push(m)
  v.hp = Math.max(v.hp, pools.dockRepair)
  if (guns(s, b)) b.salvo = s.tick + op.broadside
}
export function seaOrder(b: Battle, mark: Mark): Order[] {
  if (b.flagship === undefined) return []
  const beach = !b.landed ? beachhead(mark) : undefined
  return [{ type: 'realm', index: b.flagship, action: beach ? 'beach' : 'sail', p: at(beach ?? mark) }]
}
export function duty(b: Battle | undefined, id: number) {
  if (!b) return
  if (b.postHouse?.boat === id && !b.landed) return 'escort'
  if (b.departure?.letters.includes(id)) return 'escort'
  if (b.pools?.raft === id && !b.pools.rescued) return 'stranded'
  if (b.flagship !== id) return
  if (b.departure) return b.phase ? 'passage' : 'escort'
  if (b.postHouse && !b.landed) return 'towline'
  if (b.river && !b.landed) return 'ferry'
  if (b.pools && !b.landed) return b.pending === 'B' ? 'beach' : 'rescue'
  if (b.convoy && !b.landed) return b.phase ? 'freight' : 'wait'
  if (
    b.scenario === 'byoc1' ||
    b.scenario === 'Pact' ||
    b.scenario === 'byoc4' ||
    ((b.scenario === 'Crown' || b.scenario === 'Street') && !b.landed)
  )
    return 'escort'
}
export function reserved(s: State, b: Battle, cmd: Order) {
  if (cmd.type !== 'realm') return false
  const task = duty(b, cmd.index)
  if (!task) return false
  if (task === 'stranded' || task === 'escort')
    return ['board', 'load', 'land', 'sail', 'beach'].includes(cmd.action)
  if (cmd.action === 'board' || cmd.action === 'load') return true
  if (cmd.action !== 'land' && cmd.action !== 'beach') return false
  if (task !== 'beach' && task !== 'freight') return true
  const post = at(beachhead(task)!)
  if (!cmd.p || !closeTo(cmd.p, post, field.radius)) return true
  // Aim anywhere in the landing circle. The ordinary beach operation needs
  // a fixed place to put the passengers, even on a click near the rocks.
  cmd.p = post
  const ship = crew(s, b)
  return cmd.action === 'land' && (!ship || !atAnchor(ship, task))
}
export function beachParty(s: State, b: Battle, ship: Ship, target: Mark) {
  if (b.landed || ship.army.length) return
  const men = b.crewIds!.filter((id) =>
    s.war.army.some((u) => u.hp && u.id === id && closeTo(u.position, at(target), field.arrival)),
  )
  // A landing and a lethal volley can occur on the very same world tick.
  // Never leave an empty transport with an impossible disembark objective.
  if (men.length) b.landed = men
  else b.lost = 'landing'
}
function tow(b: Battle, ship: Ship) {
  const sea = b.pools!
  if (!sea.wake) return
  payOut(ship, sea.pavilion, sea.wake, pools.cable)
  return closeTo(sea.pavilion, at('tow'), pools.cable + campaignRules.dock)
}
// Both towlines record the course travelled. A turn doubles the line back
// along the channel instead of dragging the second hull through the bank.
export function payOut(ship: Point, follower: Point, wake: Point[], cable: number) {
  const tail = wake.at(-1) ?? follower
  if (sq(tail, ship) > 0) wake.push({ x: ship.x, z: ship.z })
  let length = 0,
    last = follower
  for (const p of wake) {
    length += Math.sqrt(sq(last, p))
    last = p
  }
  if (length > cable) walk(follower, wake, Math.min(length - cable, campaignRules.shipSpeed / cfg.tick))
}
function volley(s: State, b: Battle, v: Ship, blocking: boolean, saved: boolean) {
  const sea = b.pools!,
    aqua = guns(s, b)
  if (!aqua) {
    b.salvo = undefined
    return
  }
  if (!b.salvo || b.salvo > s.tick) return
  b.salvo = s.tick + op.broadside + (sea.stopped ? pools.crossing : 0)
  const from = { x: aqua.x, z: aqua.z }
  const tick = s.tick
  if (sea.timber) {
    sea.timber = false
    sea.last = { from, tick, to: { ...pools.barricade }, hit: 'timber' }
  } else if (blocking) {
    v.hp = Math.max(0, v.hp - op.hullDamage)
    sea.last = { from, tick, to: { x: v.x, z: v.z }, hit: 'ship' }
    if (!v.hp) b.lost = 'ship'
  } else if (!b.pending) {
    sea.last = { from, tick, to: at('chain'), hit: 'garden' }
    if (++sea.garden >= op.blockadeHp) b.lost = 'stand'
  } else if (!saved) {
    const pavilion = b.pending === 'A'
    sea.last = {
      from,
      tick,
      to: pavilion ? { ...sea.pavilion } : at('seats'),
      hit: pavilion ? 'judges' : 'seats',
    }
    if (++sea.damage >= op.blockadeHp) b.lost = pavilion ? 'judges' : 'stand'
  }
}
export function protection(s: State, b: Battle, mark: Mark, here: Fighter[][]) {
  const sea = b.pools!,
    v = crew(s, b)
  if (!v || v.hp <= 0) {
    b.lost = 'ship'
    return false
  }
  if (!b.phase) {
    const brigade = s.war.army.filter((u) => u.hp && sea.riders.includes(u.id))
    // The remnant can take the landing on foot if the mounted company fell.
    if (brigade.length && !here[1]!.some((u) => sea.riders.includes(u.id))) b.flags[1] = false
    return true
  }
  if (
    sea.guard.length &&
    !sea.stopped &&
    s.war.army.some((u) => u.hp && sea.guard.includes(u.id) && closeTo(u.position, at('stair'), field.radius))
  ) {
    sea.stopped = true
    if (b.salvo !== undefined) b.salvo += pools.crossing
  }
  if (mark === 'chain' && !sea.rescued) {
    const raft = s.realm.ships.find((a) => a.id === sea.raft)
    if (!raft) b.lost = 'crew'
    else if (b.flags[0]) {
      direct(s, { type: 'realm', action: 'land', index: raft.id, p: at('chain') })
      sea.rescued = sea.stranded.every((id) => s.war.army.some((u) => u.hp && u.id === id))
    }
  }
  if (mark === 'seats') beachParty(s, b, v, 'seats')
  const ready =
    mark === 'chain' ? sea.rescued : mark === 'seats' ? !!b.landed : mark !== 'haven' || !!tow(b, v)
  const safe = ready && b.flags.every(Boolean)
  const interposed = b.flags[1] || (!!sea.wake && closeTo(v, sea.pavilion, pools.cable + campaignRules.dock))
  volley(s, b, v, !!interposed, safe)
  return ready
}
