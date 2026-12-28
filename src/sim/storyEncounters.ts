import { factionSlug } from '../data/dynasty'
import { choreography as cue, field, operations as op, fleet, type Mark } from '../data/stories'
import { battery, district, properties, locationOf as at } from '../data/storyMaps'
import type { State } from './harbour'
import type { Fighter } from './battle'
import type { Battle } from './storyBattle'
import type { Phase } from './storyPlan'
import { resolve, type Run } from './stories'
import {
  advanceShip,
  closeTo,
  crew,
  evade,
  flagship,
  funeralGuard,
  lineUp,
  procession,
  ranksAt,
  replenish,
  rememberTrack,
  rescue,
  sail,
  screen,
  soldier,
  support,
  travel,
} from './storyEvents'
import { direct } from './realm'
import { airTransfer } from './airlift'
import { plans } from '../data/settlement'
import { harbourFacing } from './ports'
import { settings as cfg } from '../data/harbour'
import { route } from './paths'
import { settlementCommand } from './settlement'
import { voyage } from './terrain'
import { boarding } from './storyBarge'
import { paradeGuard, passGuard, blockade, pursuit, takeFan } from './storyRoad'

const sari = factionSlug('india')!,
  yrsa = factionSlug('vikings')!,
  autumn = factionSlug('woodland')!,
  jade = factionSlug('china')!,
  hippolyta = factionSlug('amazons')!,
  shah = factionSlug('persia')!
export function landowner(r: Run, site: Mark) {
  if (r.owner !== 'Both') return r.owner === 'Autumn' ? autumn : yrsa
  return site === 'wharf' || site === 'crossing' || site === 'ferry' ? yrsa : autumn
}
function grant(b: Battle, site: Mark, owner: number) {
  ;(b.control ??= {})[site] = owner
}
function restoreDeed(s: State, r: Run, b: Battle, site: keyof typeof properties) {
  if (b.works?.[site] !== undefined) return
  const lot = properties[site],
    id = s.nextSite++
  const building = { ...lot, id, progress: plans[lot.kind].seconds * cfg.tick, court: landowner(r, site) }
  s.sites.push({ ...building, facing: site === 'wharf' ? harbourFacing(lot, s.sites) : undefined })
  ;(b.works ??= {})[site] = id
}
export function setPiece(s: State, r: Run, b: Battle) {
  const { id, ending, n, player } = resolve(r),
    water = r.owner !== 'Autumn'
  if (b.activeCourt !== undefined) b.partner = { ...at('orchardGate') }
  if (id === 'takeover9' || (r.story === 'takeover' && ending)) {
    restoreDeed(s, r, b, 'wharf')
    restoreDeed(s, r, b, 'mine')
    if (ending) restoreDeed(s, r, b, 'outpost')
  }
  if (r.story === 'takeover') {
    if (n >= 6) for (const m of ['wharf', 'mine'] as const) grant(b, m, landowner(r, m))
    if (n >= 9) for (const m of ['outpost', 'crossing'] as const) grant(b, m, landowner(r, m))
    if (n >= 8) grant(b, 'gate', shah)
    if (ending) {
      grant(b, 'throne', shah)
      grant(b, 'keys', sari)
      if (r.orders[10] === 'B') {
        grant(b, 'gate', landowner(r, 'gate'))
        grant(b, 'reverse', landowner(r, 'gate'))
      } else grant(b, 'balcony', resolve(r).out)
      b.scheme = r.orders[9] === 'A' ? 'fan' : 'escort'
    }
  }
  if (ending && r.story === 'byoc' && r.orders[6] === 'A') b.assists.push('marine')
  switch (id) {
    case 'byoc1': {
      flagship(s, r, b)
      const thief = procession(s, 'thief', at('orchard'), cue.thiefExit, s.tick + op.ahead)
      b.parade.push(thief, procession(s, 'rival', district.moorings, cue.pursuitEnd))
      b.focus = { ...thief.at }
      b.source = 'orchard'
      break
    }
    case 'byoc2':
      sail(s, b, district.mouth, player, cue.raft, district.berth)
      break
    case 'byoc3':
      b.deadline = op.fire
      if (r.orders[1] === 'A') {
        const v = sail(s, b, district.moorings, r.friend, cue.raft, district.berth)
        const marines = ranksAt(s, at('guns'), op.escort, r.friend, 'foot')
        direct(s, { type: 'realm', action: 'load', index: v.id, army: marines.map((u) => u.id) })
      } else ranksAt(s, district.assembly, op.escort, r.friend, 'siege')
      break
    case 'byoc4':
      b.parade.push(procession(s, 'barge', district.mouth, cue.floodgate))
      break
    case 'byoc5':
      b.deadline = op.fig
      break
    case 'byoc7':
      grant(b, 'hall', r.friend)
      if (r.orders[0] === 'A') {
        lineUp(s, b, at('workers'))
        for (const w of s.workers.slice(0, fleet.passengers)) w.captive = true
      }
      break
    case 'takeover2':
      b.deadline = cue.processionTimeout
      break
    case 'takeover3':
      b.deadline = op.spoil
      if (water) sail(s, b, district.mouth, yrsa, cue.raft, district.berth)
      break
    case 'takeover5':
      sail(s, b, district.mouth, player, cue.warship)
      b.damages = 0
      break
    case 'takeover6':
      if (water) {
        const v = sail(s, b, district.moorings, yrsa, cue.raft, district.berth)
        const raiders = ranksAt(s, at('guns'), op.escort, yrsa, 'foot')
        direct(s, { type: 'realm', action: 'load', index: v.id, army: raiders.map((u) => u.id) })
      }
      break
    case 'takeover8': {
      const carpet = soldier(s, at('checkpoint'), 'airlift', shah)
      b.navy = carpet.id
      break
    }
    case 'takeover9':
      if (water) {
        const v = sail(s, b, district.moorings, yrsa, cue.raft, district.berth)
        const raiders = ranksAt(s, at('guns'), op.escort, yrsa, 'foot')
        direct(s, { type: 'realm', action: 'load', index: v.id, army: raiders.map((u) => u.id) })
      }
      break
    case 'takeover10':
      // Combatants waiting on commands are visible in their batteries before the clock.
      b.parade.push(procession(s, 'cavalry', at('horses'), at('ready')))
      break
    case 'takeover11':
      grant(b, 'throne', sari)
      b.entry = r.orders[0] === 'A' ? 'rose' : 'jewels'
      break
  }
}
// One dispatch site and one destination per attack. Reinforcements follow the
// normal terrain graph, including both bridges, so their lane can be cut.
function garrison(
  s: State,
  b: Battle,
  m: Mark,
  n: number,
  owner?: number,
  role: Parameters<typeof screen>[6] = 'foot',
) {
  const p = at(m)
  return screen(s, b, p, p, n, owner, role)
}
function warn(b: Battle, m: Mark, origin: Mark, ticks: number = op.counterTime) {
  b.warning = m
  b.caution = origin
  b.counter = ticks
}
function chief(s: State, b: Battle, m: Mark, role: Parameters<typeof screen>[6]) {
  const p = at(m)
  return screen(s, b, p, p, op.escort, undefined, role)
}
export function encounter(s: State, r: Run, b: Battle, stage: Phase) {
  const mark = stage.targets[0]!,
    { id, ending, player, out } = resolve(r)
  b.posted = []
  b.reserve = []
  b.caution = undefined
  if (
    r.story === 'byoc' &&
    ending &&
    r.orders[6] === 'B' &&
    ((id === 'Crown' && mark === 'tower' && stage.targets.length === 1) ||
      (id === 'Courts' && mark === 'first') ||
      (id === 'Pact' && mark === 'yard'))
  ) {
    b.recalled = mark
  }
  switch (mark) {
    case 'orchard':
      garrison(s, b, 'bridge', op.patrol)
      break
    case 'bridge':
      warn(b, 'bridge', 'front')
      break
    case 'west':
      garrison(s, b, 'west', op.guards)
      garrison(s, b, 'east', op.guards)
      warn(b, 'east', 'keeper')
      break
    case 'quay':
      if (id === 'byoc2') warn(b, 'quay', 'bridge')
      else if (id === 'byoc6') warn(b, 'quay', 'orchard')
      break
    case 'marine':
      chief(s, b, 'post', 'bows')
      break
    case 'siege':
      garrison(s, b, 'post', op.strength)
      break
    case 'book':
      garrison(s, b, 'book', op.escort)
      break
    case 'riders':
      garrison(s, b, 'riders', op.guards)
      break
    case 'signal':
      garrison(s, b, 'signal', op.patrol, undefined, 'bows')
      break
    case 'lock':
      warn(b, 'lock', 'stair')
      break
    case 'launch':
      garrison(s, b, 'launch', op.patrol)
      break
    case 'hawser':
      warn(b, 'hawser', 'front')
      break
    case 'front':
    case 'stair':
    case 'seal':
    case 'orchestra':
    case 'lane':
    case 'stage':
    case 'pass':
    case 'music':
    case 'supply':
    case 'cover':
    case 'hedge':
    case 'ferry':
      b.entry = mark
      break
    case 'keeper':
      garrison(s, b, 'keeper', op.strength)
      break
    case 'bird':
      garrison(s, b, 'bird', op.patrol)
      break
    case 'tables':
      garrison(s, b, 'tables', op.patrol)
      break
    case 'gallery':
      garrison(s, b, 'gallery', op.strength)
      chief(s, b, 'gallery', 'bows')
      break
    case 'admirals':
    case 'cavalry':
      garrison(s, b, mark, b.released.length ? op.escort : op.guard)
      break
    case 'mill':
    case 'quarry':
      garrison(s, b, mark, op.guards)
      break
    case 'battery':
      chief(s, b, mark, 'bows')
      sail(s, b, district.mouth, player, cue.warship, district.moorings)
      break
    case 'breach':
      support(s, b, mark, player, 'horse', op.guard)
      garrison(s, b, mark, op.guard)
      break
    case 'workers':
      garrison(s, b, mark, op.patrol)
      break
    case 'hall':
      garrison(s, b, mark, op.strength)
      warn(b, mark, 'bird')
      break
    case 'coffin':
      funeralGuard(s, b, r.rival, op.guard)
      break
    case 'colours':
      garrison(s, b, 'stair', op.patrol)
      break
    case 'tower':
      if (stage.targets.length === 1) garrison(s, b, mark, b.recalled === mark ? op.keys : op.guard)
      else {
        garrison(s, b, 'palace', op.guards)
        warn(b, 'palace', 'hall', 1)
      }
      break
    case 'guns':
      sail(s, b, district.berth, r.rival, cue.warship, district.moorings)
      break
    case 'rival':
      chief(s, b, mark, 'bows')
      break
    case 'first':
      if (b.recalled !== mark) garrison(s, b, mark, op.guards)
      garrison(s, b, 'second', op.guards)
      garrison(s, b, 'third', op.patrol)
      warn(b, 'first', 'orchard')
      break
    case 'yard':
      garrison(s, b, mark, b.recalled === mark ? op.keys : op.guard)
      break
    case 'recall':
      garrison(s, b, mark, op.guards)
      warn(b, 'landing', 'bridge')
      break
    case 'prison':
    case 'boom':
      garrison(s, b, mark, op.guards)
      break
    case 'landing':
      warn(b, 'landing', b.pending === 'A' ? 'prison' : 'bridge')
      break
    case 'rose':
    case 'jewels':
      if (id === 'takeover1') garrison(s, b, mark, op.keys)
      break
    case 'elephant':
      warn(b, 'elephant', 'rose', cue.delay)
      break
    case 'band':
    case 'bells':
    case 'wine':
      garrison(s, b, mark, op.guards)
      break
    case 'kitchen':
    case 'service':
      warn(b, mark, mark === 'service' ? 'rose' : 'jewels')
      break
    case 'haul':
      garrison(s, b, mark, op.guards)
      break
    case 'settle':
      warn(b, mark, 'rose')
      break
    case 'stand':
    case 'build':
      garrison(s, b, mark, op.guards)
      warn(b, mark, 'jewels')
      break
    case 'drum':
    case 'fountain':
      garrison(s, b, mark, op.guards)
      break
    case 'chain':
    case 'barrier': {
      b.shipGoal = { ...district.moorings }
      b.salvo = s.tick + op.broadside
      const ship = crew(s, b)
      if (ship) ship.path = voyage(ship, b.shipGoal)
      if (mark === 'barrier') b.covered = op.block
      else support(s, b, mark, out, 'foot', op.guard)
      break
    }
    case 'judges':
    case 'seats': {
      b.shipGoal = { x: district.river, z: at(mark).z }
      b.salvo = s.tick + op.broadside
      warn(b, mark, mark === 'judges' ? 'stair' : 'bridge')
      const ship = crew(s, b)
      if (ship) ship.path = voyage(ship, b.shipGoal)
      break
    }
    case 'wharf':
      if (stage.targets.includes('mine')) {
        garrison(s, b, 'mine', op.patrol, jade)
        warn(b, 'wharf', 'bridge')
      } else if (id === 'Street') {
        if (r.owner !== 'Autumn') {
          const v = sail(s, b, district.moorings, yrsa, cue.warship, district.berth)
          const marines = ranksAt(s, at('guns'), op.guards, yrsa, 'foot')
          b.crewIds = marines.map((u) => u.id)
          direct(s, { type: 'realm', action: 'load', index: v.id, army: b.crewIds })
        }
        for (const m of stage.targets) garrison(s, b, m, op.patrol, m === 'wharf' ? shah : sari)
        warn(b, 'outpost', 'gate')
        b.otherLane = 'orchardGate'
      } else if (b.heldSites.includes('lane')) garrison(s, b, mark, op.patrol, jade)
      break
    case 'witness':
      garrison(s, b, mark, op.guards)
      break
    case 'bag':
      warn(b, mark, 'rose')
      break
    case 'silver':
      garrison(s, b, mark, op.guards)
      break
    case 'docks':
      support(s, b, mark, landowner(r, 'wharf'), 'foot', op.guard)
      break
    case 'ridge':
      garrison(s, b, 'checkpoint', op.guards)
      break
    case 'carpet': {
      const air = s.war.army.find((u) => u.id === b.navy)
      if (!air) b.lost = 'column'
      break
    }
    case 'gate':
      warn(b, mark, 'keeper')
      break
    case 'outpost':
      if (stage.targets.length > 1) warn(b, 'crossing', 'orchard')
      else garrison(s, b, mark, op.escort)
      break
    case 'ready':
      b.warning = 'ready'
      break
    case 'horses':
      b.guards = ranksAt(s, at('horses'), op.strength, hippolyta, 'horse', true).map((u) => u.id)
      b.crewIds = battery.map((p) => soldier(s, p, 'catapult', jade, true).id)
      garrison(s, b, 'siegeCrew', op.patrol, jade)
      break
    case 'perimeter':
      garrison(s, b, mark, b.heldSites.includes('cover') ? op.patrol : op.guard)
      break
    case 'throne':
      warn(b, 'throne', r.orders[0] === 'A' ? 'rose' : 'jewels', cue.tempo)
      break
    case 'heralds':
      paradeGuard(s, b, mark, player)
      garrison(s, b, mark, op.patrol)
      break
    case 'carts':
      garrison(s, b, mark, op.patrol)
      break
    case 'fan':
    case 'escort':
      garrison(s, b, mark, op.patrol)
      break
    case 'balcony':
      garrison(s, b, mark, op.patrol)
      break
    case 'reverse':
      paradeGuard(s, b, mark, landowner(r, 'gate'))
      garrison(s, b, mark, op.guards)
      break
    case 'keys':
      b.deadline = s.tick + op.lockUp
      b.parade.push(procession(s, 'keybearer', at('throne'), at('keys')))
      garrison(s, b, mark, op.patrol, sari)
      break
    case 'guards':
      garrison(s, b, mark, op.guard, shah)
      warn(b, mark, 'perimeter')
      break
    case 'ballroom':
      b.shieldWall = ranksAt(s, at(mark), op.guard, player, 'foot').map((u) => u.id)
      b.assists.push(mark)
      warn(b, mark, 'bird')
      break
    case 'chute':
      garrison(s, b, mark, op.guards)
      break
    case 'score':
      warn(b, mark, 'keeper')
      b.otherLane = 'cover'
      break
    case 'cordon':
      garrison(s, b, mark, op.strength)
      chief(s, b, mark, 'bows')
      break
    case 'left':
    case 'right':
      garrison(s, b, mark, op.escort)
      break
    case 'brass':
      garrison(s, b, mark, op.patrol)
      break
    case 'children':
      garrison(s, b, mark, op.guards)
      break
    case 'square':
      warn(b, mark, b.pending === 'A' ? 'brass' : 'left')
      break
    case 'bellsFirst':
    case 'fringe':
      garrison(s, b, mark, op.patrol)
      break
    case 'arch':
      // The bells mask the hammer blows. Under the fringe the band
      // closes the gap, so fewer guards can get behind the elephants.
      warn(b, mark, 'gate', b.pending === 'A' ? op.counterTime + cue.delay : op.counterTime)
      break
  }
}
function resistance(s: State, r: Run, b: Battle, stage: Phase) {
  if (!b.caution || !b.warning || b.counter === undefined) return true
  const target = at(b.warning),
    origin = at(b.caution)
  // Occupation runs from the first uncontested tick. Reserves on the
  // approach do not cancel the hold until they actually reach the post.
  const occupy = b.warning === 'palace' || b.warning === 'throne'
  if (!b.sent) {
    // Shah has already broken the perimeter. The other palace opens
    // its doors only on breach, never just for keeping the signal tower.
    const assault =
      b.warning === 'throne' ||
      (b.warning === 'palace'
        ? s.war.army.some((u) => u.hp && closeTo(u.position, target, field.radius))
        : b.scenario === 'Courts'
          ? b.flags.length === stage.targets.length && b.flags.every(Boolean)
          : stage.targets.some((m) =>
              s.war.army.some((u) => u.hp && closeTo(u.position, at(m), op.distance)),
            ))
    if (!assault || --b.counter > 0) return occupy
    b.sent = s.tick
    const score = b.warning === 'score'
    const screened = b.warning === 'arch' && b.pending === 'B'
    const force =
      b.scenario === 'Courts' || b.scenario === 'Crown'
        ? cue.counter
        : score || screened
          ? op.patrol
          : op.waveSize
    const troops = screen(
      s,
      b,
      origin,
      target,
      force,
      b.warning === 'outpost' && b.scenario === 'Street' ? sari : undefined,
      b.scenario === 'takeover9' ? 'horse' : 'foot',
    )
    if (score) {
      troops.push(...screen(s, b, origin, target, 1, hippolyta, 'siege'))
      troops.push(...screen(s, b, at('cover'), target, 1, jade, 'siege'))
    }
    if (b.warning === 'outpost' && b.scenario === 'Street') {
      troops.push(...screen(s, b, at('orchardGate'), at('wharf'), op.patrol, shah, 'horse'))
    }
    if (b.warning === 'square' && b.pending === 'A') {
      // The brass section peels the rear rank away from the finish line.
      const rear = troops.slice(1)
      b.distracted = rear.map((g) => g.id)
      for (const g of rear) {
        g.home = at('stage')
        g.path = route(g.position, g.home, s.sites)
      }
    }
    b.reserve = troops.map((u) => u.id)
    if (b.scenario === 'Courts' && b.pending === 'B') {
      support(s, b, 'first', r.rival, 'foot', op.guard)
    }
  }
  const incoming = s.war.guards.filter((g) => g.hp && b.reserve?.includes(g.id))
  if (b.scenario === 'Courts' && b.pending === 'A' && (!b.salvo || s.tick - b.salvo >= cue.broadsidePeriod)) {
    const ship = crew(s, b)
    if (ship?.hp && closeTo(ship, district.moorings, op.ferry)) {
      for (const g of incoming) {
        if (!closeTo(g.position, ship, op.navalRange)) continue
        b.salvo = s.tick
        g.hp = Math.max(0, g.hp - fleet.shot)
      }
    }
  }
  if (!incoming.length) return true
  // A detachment on the far side of the district can be intercepted in
  // transit. If it gets stranded, replan around recently placed buildings.
  for (const g of incoming) {
    if (s.tick % cue.tempo === 0 && !g.path.length && !g.target && !closeTo(g.position, g.home, field.radius))
      g.path = route(g.position, g.home, s.sites)
  }
  if (b.distracted && incoming.every((g) => b.distracted!.includes(g.id))) return true
  return occupy
}
function traffic(s: State, b: Battle, stage: Phase, here: Fighter[][]) {
  const mark = stage.targets[0]!,
    first = b.parade[0]
  if (b.scenario === 'byoc1') {
    // Let the player see the pursuit. When the scout recovers the crown,
    // the ally gives up her shot and turns downriver under the volley.
    const rival = b.parade.find((p) => p.role === 'rival')
    if (rival) {
      if (mark !== 'orchard' && !b.rescue) {
        rival.path = voyage(rival.at, cue.floodgate)
        rival.arrived = false
      }
      travel(s, rival, op.march, false)
    }
    const safe = rescue(s, b, mark !== 'orchard')
    if (mark === 'orchard' && first) {
      if (!here[0]!.length) travel(s, first, op.runaway, false)
      b.focus = { ...first.at }
      if (first.arrived) b.lost = 'thief'
      return true
    }
    if (!safe) return false
    if (mark === 'bridge') {
      const item = b.cargo[0]
      return item?.id !== undefined && closeTo(item.at, at(mark), field.arrival)
    }
  }
  if (b.scenario === 'byoc2') {
    const ship = crew(s, b)
    if (!ship) b.lost = 'ship'
    else if (
      s.tick >= cue.startGrace &&
      s.tick % cue.broadsidePeriod === 0 &&
      b.contested?.some((q, i) => q && !here[i]?.length)
    ) {
      ship.hp -= fleet.shot
      b.salvo = s.tick
      if (ship.hp <= 0) b.lost = 'ship'
    }
    if (mark === 'quay') return advanceShip(s, b, district.berth)
  }
  if (mark === 'coffin') {
    if (!advanceShip(s, b, district.berth) || !b.flags[0]) return false
    const ship = crew(s, b)!
    if (ship.army.length) {
      const passengers = ship.army.map((u) => u.id)
      direct(s, { type: 'realm', action: 'land', index: ship.id, p: at(mark) })
      if (!ship.army.length) b.landed = passengers
    }
    return !!b.landed?.length
  }
  if (mark === 'marine' || mark === 'battery' || mark === 'guns' || mark === 'ferry' || mark === 'boat')
    return advanceShip(s, b, mark === 'guns' || mark === 'battery' ? district.moorings : district.berth)
  if (b.scenario === 'takeover6' && mark === 'wharf' && b.flagship) return advanceShip(s, b, district.berth)
  if (b.scenario === 'Street' && mark === 'wharf' && b.flagship && !b.landed) {
    if (!advanceShip(s, b, district.berth)) return false
    const ship = crew(s, b)!
    const passengers = ship.army.map((u) => u.id)
    direct(s, { type: 'realm', action: 'land', index: ship.id, p: at(mark) })
    if (ship.army.length) return false
    b.landed = passengers
  }
  if (b.scenario === 'byoc4' && first) return boarding(s, b, mark, here[0]!)
  if (b.scenario === 'Pact' && mark === 'landing') {
    b.exposed = b.contested?.[0] && !here[0]!.length ? (b.exposed ?? 0) + 1 : 0
    if (b.exposed >= op.pressure) b.lost = 'landing'
    return rescue(s, b, !!b.flags[0])
  }
  if (b.scenario === 'takeover5' && b.shipGoal) {
    const v = crew(s, b)
    if (!v) {
      b.lost = 'ship'
      return false
    }
    if (s.tick >= (b.salvo ?? 0)) {
      b.salvo = s.tick + op.broadside
      if (b.covered) b.covered = undefined
      else if (closeTo(v, b.shipGoal, op.ferry)) {
        v.hp -= op.hullDamage
        if (v.hp <= 0) b.lost = 'ship'
      } else if (!b.flags[0]) {
        b.damages = (b.damages ?? 0) + 1
        if (b.damages >= op.blockadeHp) b.lost = 'stand'
      }
    }
    return closeTo(v, b.shipGoal, op.ferry)
  }
  return true
}
function parade(s: State, b: Battle, stage: Phase) {
  const mark = stage.targets[0]!
  for (const p of b.parade) {
    if (['barge', 'rival', 'thief', 'cavalry'].includes(p.role)) continue
    if (b.scenario === 'Street' && mark !== 'arch') continue
    const front = p === b.parade[0] && b.scenario === 'Street'
    if (!p.waiting) travel(s, p, front || b.alignedAt ? op.march : op.passage, p.role !== 'keybearer')
    if (mark === 'arch' && p.arrived && !b.alignedAt) {
      p.waiting = true
      p.arrived = false
      b.late ??= s.tick
    }
    if (p.danger >= cue.escortDanger) {
      b.lost =
        b.scenario === 'Crowd'
          ? 'stand'
          : b.scenario === 'Judges'
            ? 'judges'
            : p.role === 'carpenter'
              ? 'witness'
              : 'column'
    }
  }
  if (mark === 'arch' && !b.alignedAt && b.parade.length === 2 && b.parade.every((p) => p.waiting)) {
    b.alignedAt = s.tick
    b.late = undefined
    // Both columns enter the final stretch from the same real junction.
    // The second rider can catch the first before they reach the beam.
    for (const p of b.parade) {
      p.waiting = false
      p.path = route(p.at, at('arch'), s.sites)
    }
  }
  if (
    mark === 'keys' ||
    mark === 'square' ||
    mark === 'arch' ||
    mark === 'settle' ||
    mark === 'band' ||
    (mark === 'jewels' && b.scenario === 'takeover2')
  ) {
    b.progress = b.parade.filter((p) => p.arrived).length
    if (mark === 'arch' && b.parade.length !== 2) return false
    if (mark === 'square' && b.parade.length !== 3) return false
    if (mark === 'arch' && (b.late !== undefined || b.parade.some((p) => p.arrived))) {
      b.late ??= s.tick
      if (s.tick - b.late >= cue.processionTimeout) b.lost = 'column'
    }
    return b.parade.every((p) => p.arrived)
  }
  return true
}
export function onField(s: State, r: Run, b: Battle, stage: Phase, here: Fighter[][]) {
  const mark = stage.targets[0]!
  pursuit(s, b)
  const clear = passGuard(s, b)
  const defended = resistance(s, r, b, stage)
  const docked = traffic(s, b, stage, here)
  const gathered = parade(s, b, stage)
  if (b.deadline !== undefined && s.tick > b.deadline) {
    b.lost =
      b.scenario === 'byoc3'
        ? 'stores'
        : b.scenario === 'byoc5'
          ? 'witness'
          : b.scenario === 'takeover3'
            ? 'food'
            : b.scenario === 'Judges'
              ? 'judges'
              : 'column'
  }
  if (mark === 'throne') {
    if (b.held && (!b.flags[0] || !defended)) b.turns = (b.turns ?? 0) + 1
    b.bar = b.flags[0] && defended ? b.held + 1 : 0
  }
  if (mark === 'bird') {
    const keeper = b.cargo.find((c) => c.source === 'keeper')
    if (keeper?.id === undefined || !closeTo(keeper.at, at(mark), field.arrival)) return false
  }
  if (mark === 'elephant' || (b.scenario === 'takeover2' && !b.pending)) {
    const lead = s.war.army.find((u) => u.id === b.lead && u.hp)
    if (!lead) b.lost = 'column'
    if (lead && mark === 'elephant') rememberTrack((b.approach ??= []), lead.position)
    if (!lead || !closeTo(lead.position, at(mark), field.arrival)) return false
  }
  if (mark === 'barracks') {
    const saved = (b.saved ??= [])
    for (const w of s.workers.slice(0, fleet.passengers)) {
      if (w.hp === 0 || w.aboard === -1) b.lost = 'workers'
      if (saved.includes(w.id)) continue
      if (closeTo(w.position, at(mark), field.arrival)) saved.push(w.id)
      else if (w.job.type === 'idle' && s.tick % cue.tempo === 0)
        settlementCommand(s, { type: 'go', ids: [w.id], target: at(mark) })
    }
    b.progress = saved.length
    if (b.progress !== fleet.passengers) return false
  }
  if (mark === 'carpet') {
    const v = s.war.army.find((u) => u.id === b.navy)
    if (!v) b.lost = 'column'
    if (!v || !closeTo(v.position, at('carpet'), field.radius) || v.path.length) return false
    if (v.passengers?.length) {
      b.landed = v.passengers.map((u) => u.id)
      airTransfer(s, [v.id], true)
    }
    if (!b.landed?.some((id) => here[0]!.some((u) => u.id === id))) return false
  }
  if (mark === 'ballroom' && b.flags[0]) {
    b.turns = (b.turns ?? 0) + 1
    if (b.turns < op.turn) return false
  }
  if (mark === 'chute' && b.flags[0]) {
    b.turns = (b.turns ?? 0) + 1
    if (b.turns < op.drawers) return false
  }
  if (mark === 'score') {
    b.progress = b.cargo.filter(
      (c) =>
        (c.source === 'ballroom' || c.source === 'chute') &&
        c.id &&
        closeTo(c.at, at('score'), field.arrival),
    ).length
    if (b.progress !== op.witnesses) return false
  }
  if (
    b.scenario === 'takeover4' &&
    b.heldSites.includes('settle') &&
    !s.sites.some((v) => v.id === b.works?.settle)
  )
    b.lost = 'fallen'
  return clear && defended && docked && gathered
}
export function secure(s: State, r: Run, b: Battle, stage: Phase) {
  const mark = stage.targets[0]!,
    { player, out } = resolve(r)
  const own = (m: Mark) => grant(b, m, landowner(r, m))
  const help = (m: Mark, role: Parameters<typeof support>[4], owner = player, n: number = op.escort) =>
    support(s, b, m, owner, role, n)
  switch (mark) {
    case 'orchard':
      b.parade = b.parade.filter((p) => p.role !== 'thief')
      break
    case 'quay':
      if (b.scenario === 'byoc2') crew(s, b)!.path = voyage(crew(s, b)!, district.mouth)
      break
    case 'marine': {
      const v = crew(s, b)!
      direct(s, { type: 'realm', action: 'land', index: v.id, p: at(mark) })
      b.assists.push(mark)
      break
    }
    case 'book':
    case 'bird':
      b.deadline = undefined
      break
    case 'riders':
      help(mark, 'horse', r.rival)
      sail(s, b, { x: district.launchLane, z: cue.lastLock.z }, r.rival, cue.raft)
      break
    case 'signal':
      sail(s, b, { x: district.launchLane, z: district.moorings.z }, r.friend, cue.raft)
      b.assists.push(mark)
      break
    case 'front':
    case 'stair':
      help(mark, 'bows', mark === 'front' ? player : r.rival)
      break
    case 'tables':
      help(mark, 'foot', r.rival)
      break
    case 'seal':
      b.assists.push(mark)
      break
    case 'orchestra':
      help(mark, 'foot')
      break
    case 'admirals':
    case 'cavalry':
      b.released.push(mark)
      if (b.released.length === 1) help(mark, mark === 'admirals' ? 'bows' : 'horse', r.rival, op.strength)
      break
    case 'workers':
      for (const w of s.workers.slice(0, fleet.passengers)) delete w.captive
      settlementCommand(s, {
        type: 'go',
        ids: s.workers.slice(0, fleet.passengers).map((w) => w.id),
        target: at('barracks'),
      })
      replenish(s, b, mark)
      break
    case 'ovens':
    case 'barracks':
      help(mark, 'foot', player, op.strength)
      break
    case 'hall':
    case 'throne':
      grant(b, mark, player)
      break
    case 'coffin':
      b.assists.push(mark)
      break
    case 'colours':
      help(mark, 'bows', player, op.guard)
      break
    case 'rival':
      help(mark, 'foot', r.rival)
      break
    case 'tower':
    case 'first':
    case 'recall':
      for (const m of stage.targets) grant(b, m, player)
      break
    case 'prison':
    case 'boom':
      evade(s, b, mark === 'prison' ? at(mark) : district.shore)
      break
    case 'elephant':
      b.deadline = undefined
      b.parade.push({
        ...procession(s, 'elephants', at(mark), at(r.orders[0] === 'A' ? 'jewels' : 'band')),
        trail: b.approach,
      })
      b.approach = undefined
      break
    case 'haul':
      b.parade.push(procession(s, 'elephants', at(mark), at('settle')))
      break
    case 'timber':
      replenish(s, b, mark)
      break
    case 'settle':
      if (b.heldSites.includes('haul')) replenish(s, b, 'haul')
      break
    case 'drum':
      help(mark, 'elephant', sari, op.guard)
      break
    case 'fountain':
      help('chain', player === sari ? 'elephant' : 'horse', player, op.guard)
      break
    case 'stage':
    case 'lane':
    case 'pass':
    case 'music':
      b.assists.push(mark)
      break
    case 'wharf':
    case 'outpost':
      for (const m of stage.targets) own(m)
      if (mark === 'wharf') {
        restoreDeed(s, r, b, 'wharf')
        const ship = crew(s, b)
        if (ship?.army.length) direct(s, { type: 'realm', action: 'land', index: ship.id, p: at(mark) })
      }
      break
    case 'ferry': {
      const ship = crew(s, b)!
      direct(s, { type: 'realm', action: 'land', index: ship.id, p: at(mark) })
      break
    }
    case 'checkpoint':
      if (b.navy) airTransfer(s, [b.navy], false)
      break
    case 'fan':
    case 'escort':
      takeFan(s, b, r, mark)
      break
    case 'supply':
      replenish(s, b, mark)
      help('perimeter', 'foot', player, op.guard)
      break
    case 'cover':
      help(mark, 'bows', landowner(r, 'gate'))
      break
    case 'heralds':
    case 'reverse':
      b.delegation = undefined
      b.assists.push(mark)
      break
    case 'carts':
      blockade(s, b)
      break
    case 'balcony':
      help(mark, 'foot', out, op.guard)
      break
    case 'keys':
      b.deadline = undefined
      grant(b, mark, player)
      b.parade = b.parade.filter((p) => p.role !== 'keybearer')
      break
    case 'left':
    case 'right':
    case 'brass':
    case 'children':
      b.parade.push(
        procession(
          s,
          mark === 'left' ? 'west' : mark === 'right' ? 'east' : mark === 'brass' ? 'band' : 'children',
          at(mark),
          at('square'),
        ),
      )
      break
    case 'bellsFirst':
    case 'fringe':
      b.parade.push(
        procession(
          s,
          mark === 'bellsFirst' ? 'elephants' : 'carpet',
          at(mark),
          district.street.junction,
          s.tick + (b.parade.length ? op.feed : 0),
        ),
      )
      break
  }
}
// On a joint deed the river company holds its position while the Trail
// Guards take the road. Both groups become available for the simultaneous hold.
export function handover(s: State, b: Battle) {
  if (b.activeCourt === undefined) return
  const id = b.scenario
  const change =
    (id === 'takeover3' && b.phase === 2) ||
    (id === 'takeover6' && b.phase === 2) ||
    (id === 'takeover9' && b.phase === 1) ||
    (id === 'Street' && (b.phase === 1 || b.phase === 4 || b.phase === 5))
  if (change) {
    b.shift = !b.shift
    b.activeCourt = b.shift ? autumn : yrsa
    const arriving = s.war.army.find((u) => u.court === b.activeCourt && u.hp)
    if (!arriving) {
      b.lost = 'routed'
      b.mode = 'lost'
      return
    }
    b.partner = { ...s.position }
    b.handoff = { ...arriving.position }
    s.position = { ...b.handoff }
    s.path = []
    s.waypoints = []
    s.escort = []
    s.war.yrsa.position = { ...b.handoff }
  }
  b.simultaneous =
    (id === 'takeover6' && b.phase === 2) ||
    (id === 'takeover9' && b.phase === 2) ||
    (id === 'Street' && [3, 6].includes(b.phase))
  if (id === 'takeover3' && b.phase === 2) {
    const escort = s.war.army.find(
      (u) => u.court === autumn && u.hp && closeTo(u.position, at('orchardGate'), field.arrival),
    )
    if (escort)
      for (const dish of b.cargo) {
        dish.id = escort.id
        dish.at = { ...escort.position }
      }
  }
}
