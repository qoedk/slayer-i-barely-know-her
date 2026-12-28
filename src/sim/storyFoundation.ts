import { foundation as fair, offsets, choreography as cue, type Mark } from '../data/stories'
import { hopefuls } from '../data/storyGuests'
import { factionSlug } from '../data/dynasty'
import { district, fieldLots, locationOf as at } from '../data/storyMaps'
import { settings as cfg } from '../data/harbour'
import { plans } from '../data/settlement'
import type { State } from './harbour'
import type { Battle } from './storyBattle'
import { landowner, resolve, type Run } from './stories'
import { send, recall, review } from './operations'
import { complete, placement, settlementCommand, shortage, type Site } from './settlement'
import { procession, screen, closeTo, localWork } from './storyEvents'
import { sq } from './terrain'

export type Foundation = {
  source: 'timber' | 'haul'
  delivered?: number
  meals: number
  raid: number[]
  riders: number[]
  repelled?: number
  safe?: number
}
export function buyField(s: State, b: Battle, r: Run) {
  // A Great Hall is a fourth-age building. The eliminated Hostess keeps
  // her knowledge but has spent most of the treasury buying the field.
  s.court.era = fair.era
  Object.assign(s.stock, fair.purse)
  const source = r.orders[2] === 'A' ? 'timber' : 'haul'
  b.foundation = { source, meals: 0, raid: [], riders: [] }
}
export function haul(s: State, b: Battle, r: Run) {
  const { source } = b.foundation!
  const from = at(source)
  b.parade.push(
    procession(s, source === 'timber' ? 'firewood' : 'elephants', from, fair.unload, s.tick + cue.startGrace),
  )
  b.control = { [source]: resolve(r).player }
  // Both bridges have a picket. An unsupported convoy cannot pass it.
  const gate = { x: district.river + district.bankClearance, z: from.z }
  const picket = screen(s, b, gate, gate, fair.escort, factionSlug('mexicana'))
  send(s, picket, { kind: 'skirmish', at: gate })
}
export function signalCart(s: State, b: Battle) {
  const p = b.parade[0]
  // The driver can see the escort setting off, or sets out alone if
  // the player lingers. Builders follow from home, behind the column.
  if (!p || p.start < s.tick) return
  if (
    s.tick === p.start ||
    s.war.army.some((u) => u.hp && u.path.length && closeTo(u.path.at(-1)!, at('settle'), cue.screen))
  ) {
    p.start = s.tick
    settlementCommand(s, { type: 'go', ids: s.workers.map((w) => w.id), target: at('settle') })
  }
}
export function commission(b: Battle, r: Run, mark: 'stand' | 'build') {
  ;(b.control ??= {})[mark] = mark === 'stand' ? resolve(r).player : landowner(r, mark)
}
function kitchen(s: State, b: Battle) {
  const f = b.foundation!
  if (f.source !== 'timber' || !f.delivered) return
  const at = fieldLots.hearth
  // The cooks bring a packed store. Unload beside the hall, clear of the
  // foundation and the army even if the player has already built here.
  const works = (b.works ??= {})
  if (works.kitchen === undefined) {
    for (const x of [0, ...offsets])
      for (const z of [0, ...offsets]) {
        const p = { x: at.x + x, z: at.z + z }
        if (sq(p, fieldLots.settle) < fair.clearance ** 2 || placement(s, p, 'store')) continue
        const id = s.nextSite++
        s.sites.push({
          id,
          kind: 'store',
          ...p,
          progress: plans.store.seconds * cfg.tick,
          court: s.realm.setup.faction,
        })
        works.kitchen = id
        return
      }
    return
  }
  if (s.sites.some((v) => v.id === works.kitchen) && (s.tick - f.delivered) % fair.interval === 0) {
    f.meals++
    s.stock.grain += fair.meal
  }
}
function siege(s: State, b: Battle, post: Site, last: boolean) {
  const at = { x: post.x, z: post.z }
  const troops = last
    ? screen(s, b, fair.approach, at, fair.riders, factionSlug('amazons'), 'horse')
    : hopefuls.flatMap((id, i) => {
        const from = fair.raiders[i % fair.raiders.length]!
        const start = { x: from.x + (Math.floor(i / fair.raiders.length) - 1) * fair.frontage, z: from.z }
        const kind = id === factionSlug('china') ? 'siege' : id === factionSlug('amazons') ? 'horse' : 'foot'
        return screen(s, b, start, at, 1, id, kind)
      })
  send(s, troops, { kind: 'siege', site: post.id, at })
  s.war.events.push('raid')
  return troops.map((u) => u.id)
}
function beaten(s: State, ids: number[]) {
  const attackers = s.war.guards.filter((g) => g.hp && ids.includes(g.id))
  if (!attackers.length) return true
  if (s.tick % cfg.tick || !review(s, attackers)) return false
  for (const g of attackers) recall(s, g)
  s.war.events.push('retreat')
  return true
}
export function founding(s: State, b: Battle, mark: Mark) {
  const f = b.foundation!
  if (!b.phase) return true
  if (!f.delivered) {
    if (!b.parade[0]?.arrived) return false
    const cargo = f.source === 'timber' ? fair.cart : fair.herd
    f.delivered = s.tick
    s.stock.grain += cargo.grain
    s.stock.timber += cargo.timber
    s.stock.ore += cargo.ore
    b.assists.push(f.source)
  }
  kitchen(s, b)
  const hall = s.sites.find((v) => v.id === b.works?.settle)
  if (!hall) {
    if (b.works?.settle !== undefined) b.lost = 'foundation'
    return false
  }
  if (mark === 'settle') {
    if (!f.raid.length) f.raid = siege(s, b, hall, false)
    if (!f.repelled && beaten(s, f.raid)) f.repelled = s.tick
    // Let a spender gather before the order. The short roof deadline
    // should never be the first moment they can see a shortage.
    if (f.repelled && complete(hall)) {
      const short =
        shortage(s.stock, 'house') && !localWork(s, 'stand')
          ? 'stand'
          : shortage(s.stock, 'yard') && !localWork(s, 'build')
            ? 'build'
            : undefined
      if (short) {
        b.engineer ??= { plot: short, started: s.tick }
        return false
      }
      b.engineer = undefined
      if (!s.workers.some((w) => !w.aboard)) return false
    }
    return !!f.repelled
  }
  const roof = s.sites.find((v) => v.id === b.works?.[mark])
  if (!roof || !complete(roof)) {
    if (b.elapsed >= fair.roof || f.riders.length) b.lost = 'roof'
    return false
  }
  if (!f.riders.length) f.riders = siege(s, b, roof, true)
  if (!f.safe && beaten(s, f.riders)) f.safe = s.tick
  return !!f.safe
}
