import {
  field,
  palace,
  breakout,
  deployment,
  pools,
  operations as op,
  type Choice,
  type Mark,
  type Scenario,
} from '../data/stories'
import { resolve, type Run } from './stories'
import type { Battle } from './storyBattle'

export type Phase = {
  targets: Mark[]
  ticks: number
  pick?: number
  deliver?: boolean
  limit?: number
  parallel?: boolean
}
const visit = (...targets: Mark[]): Phase => ({ targets, ticks: field.visit })
const hold = (...targets: Mark[]): Phase => ({ targets, ticks: field.defend })
const pick = (target: Mark, count = 1): Phase => ({ ...visit(target), pick: count })
const deliver = (target: Mark): Phase => ({ ...hold(target), deliver: true })
const occupy = (...targets: Mark[]): Phase => ({ ...hold(...targets), ticks: field.hold })
export const beforeOrder: Scenario[] = ['byoc1', 'byoc3', 'byoc4', 'byoc5', 'byoc7', 'takeover7']
export const afterOrder: Scenario[] = ['byoc2']
export function limit(stage: Phase, id: Scenario) {
  return (
    stage.limit ?? (['byoc3', 'byoc4', 'byoc5', 'takeover3'].includes(id) ? deployment.short : field.limit)
  )
}
// A choice belongs to the branch already earned. Building a plan with no pending order
// exposes the common part only, including a zero-length part for an opening decision.
export function plan(r: Run, pending?: Choice, fieldState?: Battle) {
  const { id, hostess, ending } = resolve(r),
    a = pending === 'A',
    was = (n: number) => r.orders[n - 1] === 'A'
  const stages: Phase[] = []
  function add(...s: Phase[]) {
    stages.push(...s)
  }
  let decision: number | undefined
  function choose(...s: Phase[]) {
    decision = stages.length
    if (pending) add(...s)
  }
  const water = r.owner !== 'Autumn'
  if (r.story === 'takeover' && ending) {
    add(
      visit(was(9) ? 'heralds' : 'carts'),
      pick(was(10) ? 'fan' : 'escort'),
      visit(was(11) ? 'balcony' : 'reverse'),
    )
  }
  switch (id) {
    case 'byoc1':
      add({ ...pick('orchard'), limit: deployment.escape }, hold('bridge'), deliver('quay'))
      break
    case 'byoc2':
      add(hold('west', 'east'), hold('quay', 'berth'))
      choose(hold(a ? 'hillFort' : 'riverGate', 'offing'))
      break
    case 'byoc3':
      if (was(2)) add(visit('bowmen', 'towline'))
      else add(visit('siege'), visit('yardGate'))
      add(pick('post'), pick('book'), deliver('safe'))
      break
    case 'byoc4':
      if (was(3)) add(visit('riders'), hold('lock'))
      else add(visit('signal'), visit('launch'), hold('hawser'))
      break
    case 'byoc5':
      add(visit(was(4) ? 'front' : 'stair'), pick('keeper'), pick('bird'), deliver('postmistress'))
      break
    case 'byoc6':
      // Finish the five original objectives in place. Fresh starts and replays
      // always get the prison, including the intervening gun or gate order.
      if (fieldState && !fieldState.breakout) {
        add(visit(was(5) ? 'tables' : 'seal'), visit(was(1) ? 'orchestra' : 'gallery'))
        choose(pick(a ? 'admirals' : 'cavalry'), pick(a ? 'cavalry' : 'admirals'), deliver('quay'))
        break
      }
      add(
        { ...visit(was(5) ? 'tables' : 'seal'), ticks: was(5) ? breakout.tavern : field.visit },
        {
          ...visit(was(1) ? 'orchestra' : 'gallery'),
          ticks: was(1) ? breakout.beats * breakout.beat : breakout.galleryHold,
        },
      )
      choose(
        pick(a ? 'admirals' : 'cavalry'),
        { ...visit(a ? 'turnGuns' : 'stableCourt'), ticks: a ? field.visit : breakout.stableHold },
        pick(a ? 'cavalry' : 'admirals'),
        deliver('quay'),
      )
      break
    case 'byoc7':
      add(visit(was(2) ? 'mill' : 'quarry'), visit(was(6) ? 'battery' : 'breach'))
      if (was(1)) add(visit('workers'), hold('barracks'))
      else add(visit('ovens'))
      add(hold('hall'))
      break
    case 'Crown':
      choose(visit(a ? 'coffin' : 'colours'), hold('tower'), occupy('tower', 'palace'))
      break
    case 'Courts':
      choose(visit(a ? 'guns' : 'rival'), hold('first', 'second', 'third'))
      break
    case 'Pact':
      add(pick('yard'), { ...deliver('recall'), targets: ['recall', 'landing'] })
      choose(visit(a ? 'prison' : 'boom'), hold('landing'))
      break
    case 'takeover1':
      choose(pick(a ? 'invitations' : 'lockbox'), deliver(a ? 'rose' : 'jewels'))
      break
    case 'takeover2':
      if (was(1)) add(pick('elephant'), deliver('jewels'))
      else add(visit('elephant'), hold('band'))
      choose(hold(a ? 'bells' : 'wine'))
      break
    case 'takeover3':
      add(pick(water ? 'boat' : 'orchardGate', op.dishes))
      if (r.owner === 'Both') add(visit('orchardGate'))
      choose(deliver(a ? 'kitchen' : 'service'))
      break
    case 'takeover4':
      add(visit(was(3) ? 'timber' : 'haul'), hold('settle'))
      choose(hold(a ? 'stand' : 'build'))
      break
    case 'takeover5':
      add(visit(was(2) ? 'drum' : 'fountain', hostess === 'Shah' ? 'shallows' : 'flank'), {
        ...hold(was(4) ? 'chain' : 'barrier', 'screen'),
        limit: pools.rescue,
      })
      if (a)
        choose(
          { ...visit('judges', 'tether'), limit: pools.rescue },
          { ...hold('haven', 'tow'), limit: pools.rescue },
        )
      else choose({ ...hold('seats', 'beach'), limit: pools.rescue })
      break
    case 'takeover6':
      add(visit(was(5) ? 'lane' : 'wings'), water ? visit('wharf', 'freight') : visit('wharf'))
      if (r.owner !== 'Yrsa') add(visit('copse'))
      add(hold('wharf', 'mine'))
      break
    case 'takeover7':
      add(pick('witness'), pick('bag'), deliver(was(6) ? 'silver' : 'docks'))
      break
    case 'takeover8':
      add(visit('ridge'), visit('checkpoint', 'switchback'), visit('carpet'), hold('gate'))
      break
    case 'takeover9':
      if (r.owner === 'Yrsa') add(visit('upriver'), visit('ferry'))
      else if (r.owner === 'Autumn') add(visit('hedge'), visit('gap'))
      else add(visit('ferry', 'toll'))
      add(hold('outpost'), hold('outpost', 'crossing'))
      break
    case 'takeover10':
      add(visit(was(7) ? 'pass' : 'music'), visit('ready'), {
        ...visit('horses', 'siegeCrew'),
        ticks: 1,
        limit: field.deadline,
        parallel: true,
      })
      break
    case 'takeover11':
      add(
        was(8) ? { ...visit('supply'), ticks: palace.stair } : visit('cover'),
        visit('perimeter'),
        occupy('throne'),
      )
      break
    case 'Judges':
      add(visit(hostess === 'Sari' ? 'keys' : 'guards'))
      choose(pick(a ? 'ballroom' : 'chute', 3), deliver('score'))
      break
    case 'Crowd':
      add(visit('cordon'), visit('left'), visit('right'))
      choose(visit(a ? 'brass' : 'children'), deliver('square'))
      break
    case 'Street':
      add(hold('wharf', 'crossing', 'outpost'))
      choose(visit(a ? 'bellsFirst' : 'fringe'), visit(a ? 'fringe' : 'bellsFirst'), deliver('arch'))
      break
  }
  return { stages, decision: decision ?? stages.length }
}
