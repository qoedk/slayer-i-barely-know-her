import { prison, release, breakoutWatch, warders } from './storyBreakout'
import { beyondGate, postHouse, postWatch } from './storyPost'
import { boardParty, departureWatch, harbourWatch, sketches } from './storyDeparture'
import { factionSlug } from '../data/dynasty'
import {
  choreography as cue,
  departure,
  breakout,
  postHouse as post,
  field,
  operations as op,
  fleet,
  interview,
  reception,
  type Mark,
} from '../data/stories'
import { battery, district, properties, locationOf as at } from '../data/storyMaps'
import type { State } from './harbour'
import type { Fighter } from './battle'
import type { Battle } from './storyBattle'
import type { Phase } from './storyPlan'
import { jointCommand, landowner, resolve, type Run } from './stories'
import {
  advanceShip,
  companyAt,
  closeTo,
  crew,
  crownAt,
  evade,
  flagship,
  funeralGuard,
  lineUp,
  procession,
  ranksAt,
  replenish,
  rescue,
  sail,
  screen,
  soldier,
  support,
  travel,
} from './storyEvents'
import { direct } from './realm'
import { palaceAssault, palaceGate, occupation, unlock } from './storyPalace'
import { admissions, crossing, embark, openGate, palaceWall } from './storyCarpet'
import { bothBanks, riverFront } from './storyBanks'
import { plans } from '../data/settlement'
import { harbourFacing } from './ports'
import { settings as cfg } from '../data/harbour'
import { landing, route } from './paths'
import { settlementCommand } from './settlement'
import { voyage } from './terrain'
import { boarding } from './storyBarge'
import { buyField, haul, commission, founding, signalCart } from './storyFoundation'
import { admit, column, guests, keepMoving, turnIn } from './storyReception'
import { broadside, dock, lotusPools, protection, signal } from './storyNaval'
import { mineRoad, portAction, quartermasters } from './storySilver'
import { guardPosts, testimony } from './storyWitness'
import { paradeGuard, passGuard, blockade, pursuit, takeFan } from './storyRoad'

const sari = factionSlug('india')!,
  yrsa = factionSlug('vikings')!,
  autumn = factionSlug('woodland')!,
  jade = factionSlug('china')!,
  hippolyta = factionSlug('amazons')!,
  shah = factionSlug('persia')!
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
  if (b.activeCourt !== undefined) b.partner = at(id === 'takeover6' ? 'witness' : 'orchardGate')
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
      harbourWatch(s, b, r)
      break
    case 'byoc3':
      postHouse(s, b, r)
      break
    case 'byoc4':
      b.parade.push(procession(s, 'barge', district.mouth, cue.floodgate))
      break
    case 'byoc5':
      b.deadline = op.fig
      break
    case 'byoc6':
      prison(s, b, r)
      break
    case 'byoc7':
      grant(b, 'hall', r.friend)
      if (r.orders[0] === 'A') lineUp(s, b, at('workers'), true)
      break
    case 'takeover1':
      guests(s, b)
      break
    case 'takeover2':
      column(s, r, b)
      break
    case 'takeover3':
      b.deadline = s.tick + op.spoil
      if (water) sail(s, b, district.mouth, yrsa, cue.raft, district.berth)
      break
    case 'takeover4':
      buyField(s, b, r)
      break
    case 'takeover5':
      lotusPools(s, b, player)
      break
    case 'takeover6':
      quartermasters(s, b, r)
      break
    case 'takeover7':
      b.interview = { witness: 0, bag: 0, watch: [] }
      break
    case 'takeover8':
      palaceWall(s, b, false)
      break
    case 'takeover9':
      bothBanks(s, b, r)
      break
    case 'takeover10':
      // Combatants waiting on commands are visible in their batteries before the clock.
      b.parade.push(procession(s, 'cavalry', at('horses'), at('ready')))
      break
    case 'takeover11':
      palaceWall(s, b, true)
      grant(b, 'throne', sari)
      palaceAssault(s, b, r)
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
  const p = at(m, b)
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
    { id, ending, player } = resolve(r)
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
      else if (id === 'byoc6') {
        if (b.breakout) warn(b, 'quay', 'cavalry', breakout.alarm)
        else warn(b, 'quay', 'orchard')
      }
      break
    case 'riverGate':
    case 'hillFort':
      sketches(s, b, r)
      warn(b, mark, mark === 'riverGate' ? 'west' : 'front', departure.alarm)
      break
    case 'bowmen':
      b.postHouse!.archers = garrison(s, b, 'bowmen', post.archers, r.rival, 'bows').map((u) => u.id)
      break
    case 'siege':
      warn(b, 'siege', 'safe')
      break
    case 'yardGate':
      garrison(s, b, 'yardGate', post.pickets, r.rival, 'bows')
      break
    case 'post':
      garrison(s, b, 'post', op.strength)
      break
    case 'safe':
      warn(b, 'safe', 'siege', post.pursuit)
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
    case 'lane':
    case 'wings':
    case 'stage':
    case 'pass':
    case 'music':
      b.entry = mark
      break
    case 'keeper':
      garrison(s, b, 'keeper', op.strength)
      break
    case 'bird':
      garrison(s, b, 'bird', op.patrol)
      break
    case 'tables':
    case 'seal':
    case 'orchestra':
    case 'gallery':
    case 'admirals':
    case 'cavalry':
    case 'turnGuns':
    case 'stableCourt':
      if (b.breakout) warders(s, b, r, mark)
      else if (mark === 'tables') garrison(s, b, mark, op.patrol)
      else if (mark === 'gallery') {
        garrison(s, b, mark, op.strength)
        chief(s, b, mark, 'bows')
      } else if (mark === 'seal' || mark === 'orchestra') b.entry = mark
      else garrison(s, b, mark, b.released.length ? op.escort : op.guard)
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
    case 'invitations':
    case 'lockbox':
      grant(b, mark === 'invitations' ? 'jewels' : 'rose', sari)
      break
    case 'rose':
    case 'jewels':
      if (id === 'takeover1') garrison(s, b, mark, op.keys)
      break
    case 'elephant':
      warn(b, 'elephant', 'rose', reception.riders)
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
    case 'timber':
    case 'haul':
      garrison(s, b, mark, op.guards)
      break
    case 'settle':
      grant(b, mark, player)
      break
    case 'stand':
    case 'build':
      commission(b, r, mark)
      break
    case 'drum':
    case 'fountain':
      garrison(s, b, mark, op.guards)
      garrison(s, b, stage.targets[1]!, op.patrol)
      break
    case 'chain':
    case 'barrier':
      broadside(s, b, mark, player)
      break
    case 'judges':
    case 'seats':
      warn(b, mark, mark === 'judges' ? 'stair' : 'bridge')
      break
    case 'copse':
      garrison(s, b, mark, op.patrol, jade, 'bows')
      break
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
      warn(b, mark, 'orchardGate', interview.notice)
      break
    case 'docks':
      guardPosts(s, b, r)
      warn(b, mark, 'bridge', interview.notice)
      break
    case 'ridge':
      admissions(s, b, r)
      break
    case 'gate':
      warn(b, mark, 'throne', cue.tempo)
      break
    case 'outpost':
      if (b.river && stage.targets.length > 1) {
        b.warning = 'crossing'
        b.caution = 'mirror'
        b.reserve = [...b.river.riders]
      }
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
    case 'throne':
      palaceGate(b)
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
      b.train ||
      (b.interview && stage.deliver) ||
      b.warning === 'throne' ||
      (b.warning === 'palace'
        ? s.war.army.some((u) => u.hp && closeTo(u.position, target, field.radius))
        : b.scenario === 'Courts'
          ? b.flags.length === stage.targets.length && b.flags.every(Boolean)
          : stage.targets.some((m) =>
              s.war.army.some((u) => u.hp && closeTo(u.position, at(m), op.distance)),
            ))
    if (!assault || --b.counter > 0) return occupy || !!b.train
    b.sent = s.tick
    const score = b.warning === 'score'
    const screened = b.warning === 'arch' && b.pending === 'B'
    const force = b.breakout
      ? breakout.chase
      : b.scenario === 'Courts' || b.scenario === 'Crown'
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
      b.train ? 'horse' : 'foot',
    )
    if (b.convoy) {
      troops.push(...mineRoad(s, b))
      b.distracted = b.convoy.turned
    }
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
        // A broadside is a hit. Without it the last sentry heals 36 HP
        // between 32 HP shots and can keep the harbour contested forever.
        g.struck = s.tick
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
  return occupy || !!b.train
}
function traffic(s: State, r: Run, b: Battle, stage: Phase, here: Fighter[][]) {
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
    if (mark === 'bridge') return crownAt(b, mark)
  }
  if (b.departure) return departureWatch(s, b, mark, here)
  if (b.breakout) return breakoutWatch(s, b, mark)
  if (b.postHouse) return postWatch(s, b, r, mark, here[0]!)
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
  if (mark === 'battery' || mark === 'guns' || mark === 'boat')
    return advanceShip(s, b, mark === 'guns' || mark === 'battery' ? district.moorings : district.berth)
  if (b.convoy) return portAction(s, b, r, mark)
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
    // A fallen passenger cannot answer a later boarding order. Offer the
    // retry now, even while the soldiers are still fighting over the quay.
    for (let i = 0; i < fleet.passengers; i++) {
      const worker = s.workers[i]
      if (!worker || worker.aboard === -1 || worker.hp === 0) {
        b.lost = 'workers'
        return false
      }
    }
    b.exposed = b.contested?.[0] && !here[0]!.length ? (b.exposed ?? 0) + 1 : 0
    if (b.exposed >= op.pressure) b.lost = 'landing'
    return rescue(s, b, !!b.flags[0])
  }
  if (b.pools) return protection(s, b, mark, here)
  return true
}
function parade(s: State, b: Battle, stage: Phase) {
  if (b.scenario === 'takeover1') return admit(s, b)
  if (b.foundation) signalCart(s, b)
  const mark = stage.targets[0]!
  for (const p of b.parade) {
    if (['barge', 'rival', 'thief', 'cavalry'].includes(p.role)) continue
    if (
      b.train &&
      p.waiting &&
      s.war.army.some((u) => u.hp && u.id === b.lead && closeTo(u.position, at('band'), op.distance))
    )
      p.waiting = false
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
  if (mark === 'keys' || mark === 'square' || mark === 'arch' || mark === 'settle' || mark === 'band') {
    b.progress = b.parade.filter((p) => p.arrived).length
    if (mark === 'arch' && b.parade.length !== 2) return false
    if (mark === 'square' && b.parade.length !== 3) return false
    // The procession clock measures separation. Once the riders are
    // together the player can still recover the fan and defend the beam.
    if (mark === 'arch' && b.progress === 2) b.late = undefined
    else if (mark === 'arch' && (b.late !== undefined || b.progress)) {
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
  const docked = traffic(s, r, b, stage, here)
  const gathered = parade(s, b, stage)
  if (b.foundation && !founding(s, b, mark)) return false
  if (b.interview && !testimony(s, b)) return false
  if (b.deadline !== undefined && s.tick > b.deadline) {
    b.lost = b.breakout
      ? 'hostage'
      : b.scenario === 'takeover1'
        ? 'welcome'
        : b.scenario === 'byoc3'
          ? 'stores'
          : b.scenario === 'byoc5'
            ? 'witness'
            : b.scenario === 'takeover3'
              ? 'food'
              : b.scenario === 'Judges'
                ? 'judges'
                : 'column'
  }
  if (b.siege && !occupation(s, b, mark)) return false
  if (b.river && !riverFront(s, b, r, stage, here)) return false
  if (mark === 'bird') {
    const keeper = b.cargo.find((c) => c.source === 'keeper')
    if (keeper?.id === undefined || !closeTo(keeper.at, at(mark), field.arrival)) return false
  }
  if (b.train && !keepMoving(s, b, mark)) return false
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
  if (b.navy && !crossing(s, b, mark, here)) return false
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
  return clear && defended && docked && gathered
}
export function secure(s: State, r: Run, b: Battle, stage: Phase) {
  const mark = stage.targets[0]!,
    { player, out } = resolve(r)
  if (b.postHouse) beyondGate(s, b, mark)
  if (b.breakout) release(s, b, r, mark)
  const own = (m: Mark) => grant(b, m, landowner(r, m))
  const help = (m: Mark, role: Parameters<typeof support>[4], owner = player, n: number = op.escort) =>
    support(s, b, m, owner, role, n)
  if (b.scenario === 'byoc6' && !b.breakout) {
    if (mark === 'tables') help(mark, 'foot', r.rival)
    if (mark === 'seal') b.assists.push(mark)
    if (mark === 'orchestra') help(mark, 'foot')
    if (mark === 'admirals' || mark === 'cavalry') {
      b.released.push(mark)
      if (b.released.length === 1) help(mark, mark === 'admirals' ? 'bows' : 'horse', r.rival, op.strength)
    }
  }
  switch (mark) {
    case 'orchard':
      b.parade = b.parade.filter((p) => p.role !== 'thief')
      break
    case 'quay':
      if (b.departure) boardParty(s, b)
      break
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
    case 'perimeter':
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
    case 'rose':
    case 'jewels':
    case 'band':
      grant(b, mark, player)
      b.deadline = undefined
      break
    case 'elephant':
      turnIn(s, b)
      break
    case 'haul':
    case 'timber':
      haul(s, b, r)
      break
    case 'drum':
    case 'fountain':
      signal(s, b, mark)
      break
    case 'chain':
    case 'barrier':
      dock(s, b, mark)
      break
    case 'judges':
      dock(s, b, 'tether')
      break
    case 'copse':
    case 'wings':
    case 'stage':
    case 'lane':
    case 'pass':
    case 'music':
      b.assists.push(mark)
      break
    case 'wharf':
    case 'outpost':
      for (const m of stage.targets) own(m)
      if (mark === 'wharf' && (!b.convoy || stage.targets.includes('mine'))) {
        restoreDeed(s, r, b, 'wharf')
        const ship = crew(s, b)
        if (ship?.army.length) direct(s, { type: 'realm', action: 'land', index: ship.id, p: at(mark) })
      }
      break
    case 'ferry':
    case 'hedge':
    case 'gap': {
      for (const m of stage.targets) own(m === 'ferry' ? 'lookout' : m)
      break
    }
    case 'checkpoint':
      embark(s, b)
      break
    case 'gate':
      openGate(s, b)
      break
    case 'fan':
    case 'escort':
      takeFan(s, b, r, mark)
      break
    case 'supply':
    case 'cover':
      unlock(s, b, r, mark)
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
export function handover(s: State, b: Battle, r: Run) {
  const id = b.scenario
  const command = jointCommand(id, r.owner, b.phase)
  if (!command) return
  const change = command.activeCourt !== b.activeCourt
  Object.assign(b, command)
  if (change) {
    const arriving = companyAt(s, b.activeCourt)
    if (!arriving) {
      b.lost = 'routed'
      b.mode = 'lost'
      return
    }
    b.partner = { ...s.position }
    b.handoff = landing(arriving, s.sites).target
    s.position = { ...b.handoff }
    s.path = []
    s.waypoints = []
    s.escort = []
    s.war.yrsa.position = { ...b.handoff }
  }
  if (id === 'takeover3' && b.phase === 2) {
    const receiving = s.war.army.filter(
      (u) => u.court === autumn && u.hp && !u.tower && closeTo(u.position, at('orchardGate'), field.arrival),
    )
    for (const [i, dish] of b.cargo.entries()) {
      const escort = receiving[i]!
      dish.id = escort.id
      dish.at = { ...escort.position }
    }
  }
}
