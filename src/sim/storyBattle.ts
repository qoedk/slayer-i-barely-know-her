import { campaignRules } from '../data/saga'
import { flying } from '../data/flight'
import { factionSlug } from '../data/dynasty'
import { panel } from '../data/storyGuests'
import {
  field,
  breakout,
  palace,
  interview,
  silver,
  staging,
  choreography,
  operations as op,
  type Choice,
  type Mark,
  type Scenario,
} from '../data/stories'
import { atSea, district, locationOf } from '../data/storyMaps'
import type { State, Order } from './harbour'
import type { Fighter } from './battle'
import { centre, sq } from './terrain'
import { scout } from './scouting'
import { chapterKey, jointCommand, resolve, valid, type Run } from './stories'
import { plan, beforeOrder, afterOrder, limit, type Phase } from './storyPlan'
import { soldier, found, closeTo, crew, crownAt, companyAt, mustering, type Events } from './storyEvents'
import { followGuard } from './storyBreakout'
import { garden, picketFlank } from './storyCarpet'
import { throughHedge } from './storyBanks'
import { atAnchor, reserved, seaOrder } from './storyNaval'
import { setPiece, encounter, onField, secure, handover } from './storyEncounters'

export { plan, limit }
export type Battle = Events & {
  scenario: Scenario
  key: string
  contested?: boolean[]
  started?: boolean
  phase: number
  elapsed: number
  held: number
  pending?: Choice
  mode: 'brief' | 'play' | 'order' | 'won' | 'lost' | 'reveal' | 'pledge'
  wave: boolean
  flags: boolean[]
  frame?: number
  activeCourt?: number
  simultaneous?: boolean
}
export function prepare(s: State, r: Run): Battle {
  const { id, ending, player } = resolve(r)
  const flank = ending && r.story === 'byoc' && r.orders[6] === 'A'
  const joint = jointCommand(id, r.owner, 0)
  const p = flank
    ? locationOf('marine')
    : id === 'byoc6'
      ? breakout.supper
      : id === 'takeover2'
        ? locationOf('front')
        : id === 'takeover6'
          ? r.owner === 'Autumn'
            ? locationOf('witness')
            : silver.rally
          : id === 'takeover7'
            ? interview.rally
            : district.assembly
  const b: Battle = {
    scenario: id,
    key: chapterKey(r),
    phase: 0,
    elapsed: 0,
    held: 0,
    mode: 'brief',
    wave: false,
    flags: [],
    cargo: [],
    parade: [],
    assists: [],
    released: [],
    heldSites: [],
    ...joint,
  }
  s.bunks = field.bunks
  s.realm.stance = campaignRules.standGround
  s.position = { ...p }
  s.war.yrsa.position = { ...p }
  const n = id === 'takeover1' ? staging.single : staging.force
  for (let i = 0; i < n; i++) {
    const onLand = joint && i >= n / 2
    const base = onLand ? locationOf(id === 'takeover6' ? 'witness' : 'orchardGate') : p
    const at = {
      x: base.x + ((i % staging.row) - 1) * op.aisle,
      z: base.z - (1 + Math.floor((i % Math.max(1, n / 2)) / staging.row)) * op.aisle,
    }
    if (!joint && i >= n / 2) at.z -= op.aisle * 2
    const friend = r.story === 'byoc' && r.orders.length < 5 && i % staging.infantryPerBow === 1
    const kind =
      id === 'takeover1'
        ? 'warden'
        : i === 0 && id === 'takeover2'
          ? 'berserker'
          : i === 0
            ? 'scout'
            : i % staging.infantryPerBow
              ? 'guard'
              : 'archer'
    const u = soldier(s, at, kind, onLand ? factionSlug('woodland') : friend ? r.friend : player)
    if (id === 'takeover1' || id === 'takeover8') u.role = 2
    if (i === 0) b.lead = u.id
  }
  Object.assign(s.stock, choreography.resources)
  // The royal survey shows roads and landmarks, never live enemy locations.
  for (let i = 0; i < s.memory.length; i++) {
    const a = centre(i)
    if (a.x >= district.west && a.x <= district.east && a.z >= district.north && a.z <= district.beach)
      s.memory[i] = Math.max(s.memory[i]!, op.fog)
  }
  setPiece(s, r, b)
  scout(s)
  return b
}
export function point(b: Battle, m: Mark) {
  return b.focus && b.source === m ? b.focus : locationOf(m, b)
}
export function resume(r: Run, b: Battle) {
  if ((b.mode !== 'brief' && b.mode !== 'pledge') || !valid(r) || b.key !== chapterKey(r) || resolve(r).done)
    return
  b.frame = 0
  b.mode = b.mode === 'brief' && plan(r).decision === 0 ? 'order' : 'play'
}
export function order(r: Run, b: Battle, key: string, c: Choice) {
  if (
    b.mode !== 'order' ||
    b.pending ||
    !valid(r) ||
    resolve(r).done ||
    b.key !== chapterKey(r) ||
    b.scenario !== key ||
    !['A', 'B'].includes(c) ||
    plan(r).decision !== b.phase
  )
    return false
  b.pending = c
  b.frame = 0
  b.mode =
    plan(r, c, b).stages.length === b.phase ? 'won' : afterOrder.includes(b.scenario) ? 'pledge' : 'play'
  return true
}
function available(u: Fighter) {
  return u.hp > 0 && !u.tower && !flying(u.kind)
}
// A guard can pin the thief but the scout must collect the crown while
// she is still in the field. The order panel needs the same rule.
export function crownScout(s: State, b: Battle) {
  if (b.scenario === 'byoc1' && b.phase === 0) return s.war.army.find((u) => u.id === b.lead && available(u))
}
export function objectiveHeld(s: State, b: Battle, index: number) {
  if (!b.flags[index]) return false
  if (b.scenario === 'byoc1' && b.phase > 0) return crownAt(b, b.phase === 1 ? 'bridge' : 'quay')
  if (b.scenario === 'byoc4' && b.phase === 1) return crew(s, b)?.army.length === op.passageCrew
  // At the cage a guard can clear the area before the keeper arrives.
  // At the post the two escorts can be on opposite banks. Only mark an
  // objective held once the actual pickup or delivery is in progress.
  if (b.scenario === 'byoc5') return b.held > 0
  // The door, staircase and carpet can all be clear before the people
  // arrive. Use the same tick as the escort, fan and defence checks.
  if (b.scenario === 'Judges' || b.scenario === 'Crowd') return b.held > 0
  if (b.scenario === 'Street' && b.phase !== 3) return b.held > 0
  if (b.scenario === 'Crown' && !b.phase && b.pending === 'A') return !!b.landed
  if (b.scenario === 'Pact' && b.phase === 1 && index === 0) {
    const standard = b.cargo[0]
    return standard?.id !== undefined && closeTo(standard.at, point(b, 'recall'), field.arrival)
  }
  const runner = crownScout(s, b)
  return !runner || closeTo(runner.position, point(b, 'orchard'), field.radius)
}
export function controlled(b: Battle, u: Fighter) {
  return (
    available(u) &&
    !b.delegation?.ids.includes(u.id) &&
    !b.pools?.guard.includes(u.id) &&
    (b.activeCourt === undefined ||
      b.simultaneous ||
      u.court === b.activeCourt ||
      !!b.bearerGuard?.includes(u.id))
  )
}
// After a counterattack the survivors no longer fall into the same file order
// as the original detachments. Re-form each section around its own post.
// Send the spare ranks first, then draw from the largest section only if
// another would be too small to hold. A second March sees the same split.
function reliefAt(units: Fighter[], b: Battle, stage: Phase, index: number, bearer?: number) {
  const posts = stage.targets.map((m) => point(b, m))
  const groups = posts.map((): Fighter[] => [])
  const spare: Fighter[] = []
  for (const u of units) {
    // The recall needs the standard. Keep its bearer at the head of the
    // first section even if another soldier picked it up on the quay.
    if (u.id === bearer) {
      groups[0]!.unshift(u)
      continue
    }
    const target = u.path.at(-1) ?? u.position
    const post = posts.findIndex((p) => closeTo(target, p, field.radius))
    if (post < 0) spare.push(u)
    else groups[post]!.push(u)
  }
  const smallest = () => groups.reduce((a, c) => (a.length <= c.length ? a : c))
  for (const u of spare) smallest().push(u)
  const minimum = Math.min(b.started ? 1 : op.guard, Math.floor(units.length / posts.length))
  while (smallest().length < minimum) {
    const largest = groups.reduce((a, c) => (a.length >= c.length ? a : c))
    smallest().push(largest.pop()!)
  }
  return groups[index]!
}

// A stopped party has only five seconds before the guard separates it.
// Give each one its own nearest file and leave the fan in its carrier's
// hands. These are normal orders, so a player can redirect them.
export function helpStand(s: State, b: Battle, index: number): Order[] {
  const arch = b.scenario === 'Street' && b.phase === 6
  if ((!arch && b.scenario !== 'Crowd') || b.mode !== 'play' || !b.parade[index]?.danger) return []
  const spare = s.war.army.filter((u) => controlled(b, u) && !b.cargo.some((c) => u.id === c.id))
  const waiting = b.parade.filter((p) => p.danger && !p.arrived)
  if (!waiting.length || !spare.length) return []
  const count = Math.max(1, Math.min(op.patrol, Math.floor(spare.length / waiting.length)))
  for (const p of waiting) {
    spare.sort((a, c) => sq(a.position, p.at) - sq(c.position, p.at) || a.id - c.id)
    const ids = spare.splice(0, count).map((u) => u.id)
    if (p === b.parade[index] && ids.length)
      return [
        { type: 'march', ids, target: { ...p.at } },
        { type: 'march', ids, target: locationOf(arch ? 'arch' : 'square'), append: true },
      ]
  }
  return []
}

// A named escort order concerns one person. Pulling all four bearers off
// the silver carpet to recover a single judge strands the rest. Send a
// spare soldier there and queue the return through the ordinary pathfinder.
export function returnEscort(s: State, b: Battle, serial: number): Order[] {
  const destination =
    b.scenario === 'Judges' && b.phase === 5
      ? 'score'
      : b.scenario === 'Crowd' && b.phase === 7
        ? 'square'
        : b.scenario === 'Street' && b.phase === 6
          ? 'arch'
          : undefined
  if (!destination || b.mode !== 'play') return []
  const item = b.cargo[serial]
  if (!item) return []
  const target = locationOf(destination)
  if (item.id !== undefined) return [{ type: 'march', ids: [item.id], target }]
  const spare = s.war.army.filter((u) => controlled(b, u) && !b.cargo.some((c) => c.id === u.id))
  // Assign separate relief when more than one escort falls. Prefer the
  // original guard of the fan. Equal distances keep the current file order.
  for (const load of b.cargo) {
    if (load.id !== undefined) continue
    const official = load.guest === undefined && spare.some((u) => b.bearerGuard?.includes(u.id))
    let pick: Fighter | undefined
    for (const u of spare) {
      if (official && !b.bearerGuard?.includes(u.id)) continue
      if (!pick || sq(u.position, load.at) < sq(pick.position, load.at)) pick = u
    }
    if (!pick) return []
    if (load === item)
      return [
        { type: 'march', ids: [pick.id], target: item.at },
        { type: 'march', ids: [pick.id], target, append: true },
      ]
    spare.splice(spare.indexOf(pick), 1)
  }
  return []
}

// These are ordinary army commands. Every destination is reached by the game's
// pathfinder. A detachment at one flag keeps its orders when another is sent.
export function dispatch(s: State, r: Run, b: Battle, index: number, onlyCargo = false): Order[] {
  if (b.mode !== 'play' || !valid(r) || b.key !== chapterKey(r)) return []
  const stage = plan(r, b.pending, b).stages[b.phase],
    mark = stage?.targets[index]
  if (!stage || !mark) return []
  if (atSea(mark)) return seaOrder(b, mark)
  const dropped = b.cargo.find((c) => c.id === undefined)
  if (onlyCargo && (mark === 'score' || mark === 'square' || mark === 'arch') && b.cargo.length)
    return returnEscort(s, b, dropped?.serial ?? 0)
  const dest = onlyCargo && dropped ? dropped.at : point(b, mark)
  if (mark === 'carpet' && b.navy && !b.landed)
    return [{ type: 'march', ids: [b.navy], target: garden(s) ?? dest }]
  const escort = new Set(b.cargo.map((c) => c.id))
  // If the fan changes hands on the road, its other guard must also
  // reach the beam, even in a formation wider than the arch.
  if (mark === 'arch') for (const id of b.bearerGuard ?? []) escort.add(id)
  const units = s.war.army.filter((u) => controlled(b, u))
  const watch = b.interview?.watch
  const patrol = watch?.length && units.some((u) => !watch.includes(u.id))
  const rear = b.train && b.phase === 1 && !onlyCargo ? units.filter((u) => b.guards?.includes(u.id)) : []
  const riding = b.pools && !b.phase && units.some((u) => b.pools!.riders.includes(u.id))
  const watchPost = b.departure ?? b.river
  const watchFree = watchPost && units.some((u) => !watchPost.relief.includes(u.id))
  const breach = b.scenario === 'Crown' && stage.targets.length === 2
  // The admirals and the rival can change the order of the ranks as the
  // fight develops. Do not take a watch from a second mast to retake one.
  const masts = b.scenario === 'Courts' && stage.targets.length === 3
  const signals = b.scenario === 'Pact' && b.phase === 1
  const street = b.scenario === 'Street' && b.phase === 3
  const flank = b.navy && stage.targets.length === 2 ? picketFlank(s, r, b, units) : undefined
  const retake =
    (breach && (b.sent || b.started)) ||
    (masts && (b.sent || b.flags.some(Boolean))) ||
    // The palace party starts inside the outpost ring. A shot there can
    // bring out both armies before the player has given the first order.
    (street && (b.started || b.flags[0] || b.flags[1])) ||
    (signals && (b.started || b.flags.some(Boolean) || units.length <= 3))
  const relief = retake ? reliefAt(units, b, stage, index, signals ? b.cargo[0]?.id : undefined) : undefined
  // Yrsa's marines will reinforce the wharf. Keep the rest of the
  // river company together on the bridge, including the two guards.
  const wharf =
    street && b.simultaneous
      ? units.filter((u) => u.court === factionSlug('vikings')).slice(0, op.guards)
      : []
  // On a joint deed the other court already guards the leading column.
  // A single owner must leave a pair until the rear can join them.
  const first =
    b.scenario === 'Street' && b.phase === 5 && b.activeCourt === undefined && !onlyCargo
      ? b.parade[0]?.at
      : undefined
  const sentries =
    first && units.length > op.patrol
      ? units
          .filter((u) => !escort.has(u.id) && closeTo(u.position, first, field.radius))
          .sort((a, c) => sq(a.position, first) - sq(c.position, first) || a.id - c.id)
          .slice(0, op.patrol)
      : []
  // The escort just took the landing. Keep a watch there until the
  // prisoners or families arrive. A direct military order still overrides it.
  const quay =
    b.scenario === 'Pact' && b.phase === 2
      ? units
          .filter((u) => closeTo(u.position, point(b, 'landing'), field.radius))
          .slice(0, Math.min(op.patrol, Math.floor(units.length / 2)))
      : []
  const detachment = units.filter((u, i) => {
    if (quay.includes(u) || sentries.includes(u)) return false
    if (watchFree && watchPost?.relief.includes(u.id)) return false
    if (onlyCargo) return dropped || escort.has(u.id)
    if (b.navy && b.landed) return b.landed.includes(u.id)
    if (rear.includes(u)) return false
    // Keep the volunteer screen in place while the main escort is alive.
    // A direct order or a recovery signal can always call them over.
    if (patrol && watch!.includes(u.id) && !escort.has(u.id)) return false
    if (stage.parallel && b.flags.some(Boolean)) return !b.flags[index]
    if (flank) return flank.has(u) === (index === 1)
    if (b.postHouse && mark === 'bowmen') return true
    if (b.convoy && stage.targets[1] === 'freight') return true
    if (b.departure && stage.targets[1] && atSea(stage.targets[1])) return true
    if (relief) return relief.includes(u)
    // The signal tower is already ours. One section keeps watch while
    // the rest face both the palace garrison and the relief column.
    if (breach) return i < Math.min(op.guard, Math.ceil(units.length / 3)) === (index === 0)
    if (b.pools) {
      if (b.phase) return true
      if (riding) return b.pools.riders.includes(u.id) === (index === 1)
    }
    if (stage.deliver && escort.has(u.id)) return index === 0
    if (b.simultaneous && stage.targets.length > 1) {
      if (b.river) return (u.court === factionSlug('woodland')) === (mark === 'outpost' || mark === 'toll')
      if (stage.targets.length === 2) return (u.court === factionSlug('woodland')) === (index === 1)
      const isLand = u.court === factionSlug('woodland')
      if (street) return index === (isLand ? 2 : wharf.includes(u) ? 0 : 1)
      return isLand ? index === 2 : index === i % 2
    }
    return stage.targets.length === 1 || i % stage.targets.length === index
  })
  // Keep people and valuables in the centre. Single orders for carriers
  // avoid the rear ranks snapping to the opposite bank beside a quay.
  const groups: Fighter[][] = []
  const reserve: Fighter[] = []
  for (const u of detachment) {
    if (
      escort.has(u.id) ||
      (u.id === b.lead && (mark === 'bridge' || b.train)) ||
      (b.postHouse && u.kind === 'catapult')
    )
      groups.push([u])
    else reserve.push(u)
  }
  for (let i = 0; i < reserve.length; i += op.echelon) groups.push(reserve.slice(i, i + op.echelon))
  const commands = groups.map((group, i): Order => {
    const [dx, dz] = op.steps[i % op.steps.length]!
    const engine = b.postHouse && group[0]?.kind === 'catapult' && (mark === 'siege' || mark === 'yardGate')
    const target = engine || escort.has(group[0]!.id) ? dest : { x: dest.x + dx, z: dest.z + dz }
    return { type: 'march', ids: group.map((u) => u.id), target }
  })
  // The signal party may still be firing when the counterattack reaches
  // the launch. Keep the defenders in place and the reinforcing ranks
  // in their original lanes. Always send at least one soldier.
  if (mark === 'hawser' && b.sent && s.war.guards.some((g) => g.hp && b.reserve?.includes(g.id))) {
    const relief = (u: Fighter) => u.path.length || !closeTo(u.position, dest, op.distance)
    const first = units.some(relief) ? undefined : units[0]
    const moving = new Set(units.filter((u) => u === first || relief(u)).map((u) => u.id))
    for (const cmd of commands) if (cmd.type === 'march') cmd.ids = cmd.ids.filter((id) => moving.has(id))
    return commands.filter((cmd) => cmd.type !== 'march' || cmd.ids.length)
  }
  if (b.siege && mark === 'perimeter' && s.position.x < palace.gate.x) {
    // Put the guard through the open grille in single file. Reform on
    // the garden side. The Queen follows at the rear of the column.
    for (const cmd of commands) if (cmd.type === 'march') cmd.append = true
    const crossing: Order[] = detachment.map((u) => ({ type: 'march', ids: [u.id], target: palace.gate }))
    commands.unshift(
      ...crossing,
      { type: 'move', target: palace.turn },
      { type: 'move', target: palace.pass, append: true },
      { type: 'move', target: palace.gate, append: true },
    )
    commands.push({ type: 'move', target: dest, append: true })
  } else if (b.siege && mark === 'throne' && !closeTo(s.position, dest, field.radius)) {
    commands.push({ type: 'move', target: palace.aisle }, { type: 'move', target: dest, append: true })
  } else if ((b.navy || b.siege) && !index) commands.push({ type: 'move', target: dest })
  if (rear.length)
    commands.push({ type: 'march', ids: rear.map((u) => u.id), target: locationOf('elephant') })
  if (b.river && (mark === 'hedge' || mark === 'gap')) commands.push(throughHedge(s, mark))
  if (b.departure && mark === 'quay') commands.push({ type: 'move', target: dest })
  if (b.breakout && !onlyCargo) {
    const posts: Partial<Record<Mark, typeof dest>> = breakout.guardPosts
    commands.push({ type: 'move', target: posts[mark] ?? dest, waitForGuard: !!posts[mark] })
  }
  return commands
}
function carriers(b: Battle, units: Fighter[]) {
  const used = new Set(b.cargo.map((p) => p.id))
  for (const item of b.cargo) {
    const fan = item.source === 'fan' || item.source === 'escort'
    const canRecover = (v: Fighter) =>
      !used.has(v.id) && controlled(b, v) && closeTo(v.position, item.at, field.radius)
    const u =
      units.find((v) => v.id === item.id) ??
      (fan ? units.find((v) => b.bearerGuard?.includes(v.id) && canRecover(v)) : undefined) ??
      units.find(canRecover)
    item.id = u?.id
    if (u) {
      used.add(u.id)
      item.at = { ...u.position }
    }
  }
  return used
}
// A severed command stops that army immediately. Without this a cavalry
// company lured away from its own flag could keep firing on the other
// detachment after the orders had been cut. These are withdrawals, not kills.
function ceasefire(s: State, b: Battle, stage: Phase, here: Fighter[][]) {
  const signed = (b.signed ??= [])
  for (let i = 0; i < stage.targets.length; i++) {
    if (b.flags[i] || !here[i]?.length) continue
    const mark = stage.targets[i]!
    const strength = mark === 'horses' ? (b.guards ?? []) : [...(b.crewIds ?? []), ...(b.posted ?? [])]
    if (s.war.guards.some((g) => g.hp && closeTo(g.position, point(b, mark), field.radius))) continue
    b.flags[i] = true
    for (const id of strength) if (!signed.includes(id)) signed.push(id)
    s.war.guards = s.war.guards.filter((g) => !strength.includes(g.id))
  }
}
function completePhase(s: State, b: Battle, r: Run, stage: Phase, ready: Fighter[]) {
  const mark = stage.targets[0]!
  if (stage.pick) {
    const judges = mark === 'ballroom' || mark === 'chute' ? panel : []
    for (const [i, u] of ready.slice(0, stage.pick).entries())
      b.cargo.push({
        source: mark,
        at: { ...u.position },
        id: u.id,
        serial: b.cargo.length,
        guest: judges[i],
      })
  }
  if (stage.deliver) {
    if (b.interview) b.interview.arrived = b.cargo.map((c) => c.id!)
    if (b.postHouse) b.postHouse.arrived = b.cargo.map((c) => c.id!)
    if (b.breakout) b.breakout.arrived = b.cargo.map((c) => c.id!)
    b.cargo = []
  }
  for (const key of stage.targets) if (!b.heldSites.includes(key)) b.heldSites.push(key)
  secure(s, r, b, stage)
  b.phase++
  b.frame = 0
  b.wave = false
  b.elapsed = b.held = 0
  b.flags = []
  b.contested = []
  b.started = false
  b.counter = b.sent = b.progress = undefined
  b.warning = b.source = b.focus = undefined
  b.otherLane = undefined
  b.posted = []
  handover(s, b, r)
  if (b.mode === 'lost') return
  const { stages, decision } = plan(r, b.pending, b)
  if (!b.pending && b.phase === decision) {
    // The cook finishes the sauce at the handover. The second clock is
    // frozen with the order and saved in full even on a last-tick arrival.
    if (b.scenario === 'takeover3') b.deadline = s.tick + op.serve
    b.mode = beforeOrder.includes(b.scenario) ? 'reveal' : 'order'
  } else if (b.phase === stages.length) b.mode = 'won'
}
export function advance(s: State, r: Run, b: Battle) {
  if (b.mode !== 'play' || !valid(r) || b.key !== chapterKey(r) || resolve(r).done) return
  const stage = plan(r, b.pending, b).stages[b.phase]
  if (!stage) return
  if (!b.wave) {
    b.wave = true
    encounter(s, r, b, stage)
  }
  b.elapsed++
  // Ordinary skirmish training leaves the court implicit. In a joint
  // company bind it once, while the commissioning queen is still in charge.
  if (b.activeCourt !== undefined) for (const u of s.war.army) u.court ??= b.activeCourt
  const units = s.war.army.filter(available),
    used = carriers(b, units)
  const targets = stage.targets.map((m) => point(b, m))
  const here = targets.map((p) =>
    units.filter((u) => controlled(b, u) && closeTo(u.position, p, field.radius)),
  )
  if (stage.parallel) ceasefire(s, b, stage, here)
  b.contested = targets.map(
    (p, i) =>
      !(stage.parallel && b.flags[i]) &&
      s.war.guards.some((g) => g.hp && closeTo(g.position, p, field.radius)),
  )
  b.flags = targets.map((_, i) =>
    Boolean((here[i]!.length && !b.contested![i]) || (stage.parallel && b.flags[i])),
  )
  if (stage.targets[1] && atSea(stage.targets[1])) {
    const ship = crew(s, b)
    b.contested[1] = false
    b.flags[1] = !!ship && atAnchor(ship, stage.targets[1]!)
  }
  const ready = here[0]!.filter((u) => !used.has(u.id))
  if (stage.targets[0] === 'orchard' || stage.targets[0] === 'elephant')
    ready.sort((a, c) => Number(c.id === b.lead) - Number(a.id === b.lead))
  else if (stage.pick) ready.sort((a, c) => Number(a.kind === 'scout') - Number(c.kind === 'scout'))
  const transfer = b.scenario === 'takeover3' && b.phase === 1 && r.owner === 'Both'
  const arrived =
    (!stage.deliver && !transfer) ||
    (b.cargo.every((c) => c.id !== undefined && sq(c.at, targets[0]!) <= field.arrival ** 2) &&
      (!transfer ||
        units.filter(
          (u) => u.court === factionSlug('woodland') && closeTo(u.position, targets[0]!, field.arrival),
        ).length >= op.dishes))
  const runner = crownScout(s, b)
  const enough = (!stage.pick || ready.length >= stage.pick) && (!runner || ready[0] === runner)
  const built = stage.targets.every((m, i) => !b.flags[i] || found(s, b, m, targets[i]!))
  const qualifies = onField(s, r, b, stage, here) && built && arrived && enough && b.flags.every(Boolean)
  b.held = qualifies ? b.held + 1 : 0
  if (b.held) b.started = true
  if (!s.war.homeHP) b.lost = 'fallen'
  // A sealed royal party cannot come ashore to retake a battery.
  const sealed = b.departure?.launch ? b.flagship : undefined
  if (!b.lost && !units.length && !companyAt(s, undefined, sealed) && !mustering(s)) b.lost = 'routed'
  if (b.lost) b.mode = 'lost'
  else if (b.held >= stage.ticks) completePhase(s, b, r, stage, ready)
  else if (b.elapsed >= limit(stage, b.scenario)) {
    b.lost =
      b.scenario === 'byoc1' && !b.phase
        ? 'thief'
        : b.scenario === 'takeover3'
          ? 'food'
          : b.pools && b.phase
            ? b.pending === 'A'
              ? 'judges'
              : 'stand'
            : 'time'
    b.mode = 'lost'
  }
}

// Selection and keyboard groups can outlive a joint command change. Validate
// both the normal controls and the objective buttons at the same boundary.
export function filterCommands(s: State, b: Battle, orders: Order[]) {
  if (b.mode !== 'play') {
    orders.length = 0
    return
  }
  if (b.breakout) followGuard(b, orders)
  for (let i = orders.length - 1; i >= 0; i--) {
    const cmd = orders[i]!
    if (reserved(s, b, cmd)) {
      orders.splice(i, 1)
      continue
    }
    const military =
      cmd.type === 'march' ||
      cmd.type === 'assault' ||
      cmd.type === 'halt' ||
      cmd.type === 'recall' ||
      cmd.type === 'explore' ||
      cmd.type === 'embarkAir' ||
      cmd.type === 'landAir' ||
      cmd.type === 'decoy'

    if (b.navy && (!b.landed || cmd.type === 'embarkAir')) {
      // The charter includes Shah. Reserve loading and unloading for the
      // rendezvous and the garden, even for a stale selection or hotkey.
      const canFly = s.aboard === b.navy && (cmd.type === 'march' || cmd.type === 'halt')
      if (!canFly && military) cmd.ids = cmd.ids.filter((id) => id !== b.navy)
      if (cmd.type === 'realm' && cmd.army) cmd.army = cmd.army.filter((id) => id !== b.navy)
    }
    if (!b.delegation && !b.pools?.guard.length && (b.activeCourt === undefined || b.simultaneous)) continue
    const ours = (id: number) =>
      !b.delegation?.ids.includes(id) &&
      !b.pools?.guard.includes(id) &&
      (b.activeCourt === undefined ||
        b.simultaneous ||
        b.bearerGuard?.includes(id) ||
        s.war.army.some((u) => u.id === id && u.court === b.activeCourt))
    if (military) cmd.ids = cmd.ids.filter(ours)
    if (cmd.type === 'realm' && cmd.army) cmd.army = cmd.army.filter(ours)
  }
}
