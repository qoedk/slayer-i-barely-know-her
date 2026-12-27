import { flagship, found, rescue, type Events } from './storyEvents'
import { factionSlug } from '../data/dynasty'
import { field, marks, stations, deployment, type Choice, type Mark } from '../data/stories'
import { homeX, homeZ } from '../data/realm'
import type { Point } from '../data/harbour'
import type { State } from './harbour'
import { fighter } from './battle'
import { landing } from './paths'
import { sq } from './terrain'
import { resolve, type Run } from './stories'

export type Stage = { targets: Mark[]; ticks: number; pick?: number; deliver?: boolean; limit?: number }
const visit = (...targets: Mark[]): Stage => ({ targets, ticks: field.visit })
const hold = (...targets: Mark[]): Stage => ({ targets, ticks: field.defend })
const pick = (target: Mark, count = 1) => ({ ...visit(target), pick: count })
const deliver = (target: Mark) => ({ ...hold(target), deliver: true })
export function plan(r: Run, pending?: Choice) {
  const { id, player, contender, ending } = resolve(r),
    a = pending === 'A',
    was = (n: number) => r.orders[n - 1] === 'A'
  const passage: Stage[] =
    r.story === 'takeover' && ending
      ? [
          visit(was(9) ? 'heralds' : 'carts'),
          pick(was(10) ? 'fan' : 'escort'),
          visit(was(11) ? 'balcony' : 'reverse'),
        ]
      : []
  const water = r.owner !== 'Autumn'
  const stages: Stage[] = [],
    add = (...s: Stage[]) => stages.push(...s)
  let decision = Infinity
  function choose(...s: Stage[]) {
    decision = stages.length
    if (pending) add(...s)
  }
  add(...passage)
  switch (id) {
    case 'byoc1':
      add({ ...pick('orchard'), limit: deployment.escape }, hold('bridge'), deliver('quay'))
      break
    case 'byoc2':
      add(hold('west', 'east'), hold('quay'))
      break
    case 'byoc3':
      add(visit(was(2) ? 'marine' : 'siege'), pick('post'), pick('book'), deliver('safe'))
      break
    case 'byoc4':
      add(visit(was(3) ? 'riders' : 'signal'), hold('lock'))
      break
    case 'byoc5':
      add(visit(was(4) ? 'front' : 'stair'), pick('keeper'), pick('bird'), deliver('postmistress'))
      break
    case 'byoc6':
      add(visit(was(5) ? 'tables' : 'seal'), visit(was(1) ? 'orchestra' : 'gallery'))
      choose(pick(a ? 'admirals' : 'cavalry'), pick(a ? 'cavalry' : 'admirals'), deliver('quay'))
      break
    case 'byoc7':
      add(visit(was(2) ? 'mill' : 'quarry'), visit(was(6) ? 'battery' : 'breach'))
      if (was(1)) add(pick('workers', 6), deliver('barracks'))
      else add(visit('ovens'))
      add(hold('hall'))
      break
    case 'Crown':
      choose(visit(a ? 'coffin' : 'colours'), hold('tower'), {
        ...hold('tower', 'palace'),
        ticks: field.hold,
      })
      break
    case 'Courts':
      choose(visit(a ? 'guns' : 'rival'), hold('first', 'second', 'third'))
      break
    case 'Pact':
      add(pick('yard'), deliver('recall'))
      choose(pick(a ? 'prison' : 'boom', 6), deliver('landing'))
      break
    case 'takeover1':
      choose({ ...hold(a ? 'rose' : 'jewels'), limit: deployment.escape })
      break
    case 'takeover2':
      add(pick('elephant'), deliver(was(1) ? 'jewels' : 'band'))
      choose(hold(a ? 'bells' : 'wine'))
      break
    case 'takeover3':
      add(pick(water ? 'boat' : 'orchardGate'))
      if (r.owner === 'Both') add(visit('orchardGate'))
      choose(deliver(a ? 'kitchen' : 'service'))
      break
    case 'takeover4':
      add(visit(was(3) ? 'timber' : 'haul'), hold('settle'))
      choose(hold(a ? 'stand' : 'build'))
      break
    case 'takeover5':
      add(visit(was(2) ? 'drum' : 'fountain'), hold(was(4) ? 'chain' : 'barrier'))
      choose(hold(a ? 'judges' : 'seats'))
      break
    case 'takeover6':
      add(visit(was(5) ? 'lane' : 'stage'), visit('wharf'), hold('wharf', 'mine'))
      break
    case 'takeover7':
      add(pick('witness'), pick('bag'), deliver(was(6) ? 'silver' : 'docks'))
      break
    case 'takeover8':
      add(visit('ridge'), visit('checkpoint'), visit('carpet'), hold('gate'))
      break
    case 'takeover9':
      add(visit(water ? 'ferry' : 'hedge'), hold('outpost'), hold('outpost', 'crossing'))
      break
    case 'takeover10':
      add(visit(was(7) ? 'pass' : 'music'), visit('ready'), {
        ...visit('horses', 'siegeCrew'),
        ticks: 1,
        limit: field.deadline,
      })
      break
    case 'takeover11':
      add(visit(was(8) ? 'supply' : 'cover'), visit('perimeter'), { ...hold('throne'), ticks: field.hold })
      break
    case 'Judges':
      add(visit(player === contender && resolve(r).hostess === 'Sari' ? 'keys' : 'guards'))
      choose(pick(a ? 'ballroom' : 'chute', 3), deliver('score'))
      break
    case 'Crowd':
      add(visit('cordon'), pick('left'), pick('right'))
      choose(pick(a ? 'brass' : 'children'), deliver('square'))
      break
    case 'Street':
      add(hold('wharf', 'crossing', 'outpost'))
      choose(pick(a ? 'bellsFirst' : 'fringe'), pick(a ? 'fringe' : 'bellsFirst'), deliver('arch'))
      break
    default:
      throw Error()
  }
  return { stages, decision: Math.min(decision, stages.length) }
}
export type Battle = Events & {
  contested?: boolean[]
  started?: boolean
  phase: number
  elapsed: number
  held: number
  pending?: Choice
  mode: 'brief' | 'play' | 'order' | 'won' | 'lost' | 'reveal'
  cargo: { id?: number; at: Point; source: Mark }[]
  wave: boolean
  flags: boolean[]
  posts: Point[]
}
export function prepare(s: State, r: Run): Battle {
  const posts = stations.map(([x, z]) => landing({ x: homeX() + x, z: homeZ() + z }, s.sites).target)
  const { ending, id, neighbour, player } = resolve(r)
  const p = ending && r.story === 'byoc' && r.orders[6] === 'A' ? posts[1]! : s.position
  for (let i = 0; i < field.party; i++) {
    const u = fighter(
      i === 0 ? 'scout' : i % 3 ? 'guard' : 'archer',
      s.war.next++,
      landing(
        { x: p.x + (i % 4) * deployment.spacing, z: p.z - Math.floor(i / 4) * deployment.spacing },
        s.sites,
      ).target,
    )
    if (r.story === 'byoc' && r.orders.length < 5 && i % 3 === 0) u.court = r.friend
    if (r.story === 'takeover' && r.owner === 'Both' && player === neighbour && i % 2 === 1)
      u.court = factionSlug('woodland')
    s.war.army.push(u)
  }
  Object.assign(s.stock, { grain: deployment.grain, ore: deployment.ore, timber: deployment.timber })
  const battle: Battle = {
    phase: 0,
    elapsed: 0,
    held: 0,
    mode: 'brief',
    cargo: [],
    wave: false,
    flags: [],
    posts,
  }
  if (id === 'byoc1') flagship(s, r, battle)
  return battle
}
export function point(b: Battle, m: Mark) {
  return b.posts[marks[m]]!
}
export function resume(r: Run, b: Battle) {
  if (b.mode !== 'brief') return
  b.mode = plan(r).decision === 0 ? 'order' : 'play'
}
export function order(r: Run, b: Battle, key: string, c: Choice) {
  if (
    b.mode !== 'order' ||
    b.pending ||
    resolve(r).done ||
    resolve(r).id !== key ||
    !['A', 'B'].includes(c) ||
    plan(r).decision !== b.phase
  )
    return false
  b.pending = c
  b.mode = plan(r, c).stages.length === b.phase ? 'won' : 'play'
  return true
}
export function advance(s: State, r: Run, b: Battle) {
  if (b.mode !== 'play') return
  const { stages, decision } = plan(r, b.pending),
    stage = stages[b.phase]!,
    w = s.war
  const units = w.army.filter((u) => u.hp > 0 && !u.tower),
    { id, ending } = resolve(r)
  const near = (p: Point, q: Point) => sq(p, q) <= field.radius ** 2
  const rescued = id !== 'byoc1' || rescue(s, b)
  const targets = stage.targets.map((m) => point(b, m))
  if (!b.wave) {
    b.wave = true
    const recall = ending && r.story === 'byoc' && r.orders[6] === 'B' && b.phase === 0
    const count =
      recall || stage.limit === field.deadline ? 0 : stage.ticks >= field.defend ? field.pressure : 1
    for (let i = 0; i < count; i++) {
      const dest = targets[i % targets.length]!
      const origin =
        id === 'takeover11' && stage.ticks === field.hold
          ? point(b, r.orders[0] === 'A' ? 'rose' : 'jewels')
          : dest
      const enemy = fighter(i ? 'guard' : 'archer', w.next++, {
        x: origin.x + i * deployment.spacing,
        z: origin.z,
      })
      enemy.home = dest
      enemy.post = dest
      w.guards.push(enemy)
    }
  }
  const used = new Set(b.cargo.map((c) => c.id))
  for (const item of b.cargo) {
    const u =
      units.find((v) => v.id === item.id) ?? units.find((v) => !used.has(v.id) && near(v.position, item.at))
    item.id = u?.id
    if (u) {
      used.add(u.id)
      item.at = { ...u.position }
    }
  }
  const here = targets.map((p) => units.filter((u) => near(u.position, p)))
  b.contested = targets.map((p) => w.guards.some((g) => g.hp && near(g.position, p)))
  b.flags = targets.map(
    (_, i) => (!!here[i]!.length && !b.contested![i]) || (stage.limit === field.deadline && !!b.flags[i]),
  )
  const arrived =
    !stage.deliver || b.cargo.every((c) => c.id !== undefined && sq(c.at, targets[0]!) <= field.arrival ** 2)
  const enough = !stage.pick || here[0]!.filter((u) => !used.has(u.id)).length >= stage.pick
  const built = stage.targets.every((m, i) => !b.flags[i] || found(s, b, m, targets[i]!))
  b.held = built && (rescued || b.phase === 0) && arrived && enough && b.flags.every(Boolean) ? b.held + 1 : 0
  if (b.held) b.started = true
  b.elapsed++
  if (b.lost || !w.homeHP || !units.length) {
    b.mode = 'lost'
    return
  }
  if (b.held >= stage.ticks) {
    if (stage.pick)
      for (const u of here[0]!.filter((u) => !used.has(u.id)).slice(0, stage.pick))
        b.cargo.push({ source: stage.targets[0]!, at: { ...u.position }, id: u.id })
    if (stage.deliver) b.cargo = []
    b.phase++
    b.wave = false
    b.elapsed = b.held = 0
    b.flags = []
    b.contested = []
    b.started = false
    if (!b.pending && b.phase === decision)
      b.mode = ['byoc1', 'byoc3', 'byoc4', 'byoc5', 'byoc7', 'takeover7'].includes(id) ? 'reveal' : 'order'
    else if (b.phase === stages.length) b.mode = 'won'
  } else if (b.elapsed >= limit(stage, id)) b.mode = 'lost'
}

export function limit(stage: Stage, id: string) {
  return (
    stage.limit ?? (['byoc3', 'byoc4', 'byoc5', 'takeover3'].includes(id) ? deployment.short : field.limit)
  )
}
