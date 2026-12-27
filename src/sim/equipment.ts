import { armourCosts, elite, forgeTracks } from '../data/expansion'
import { settings } from '../data/harbour'

type Track = (typeof forgeTracks)[number]
export type Expiry = Partial<Record<Track, number>>
type Equipment = Record<Track, number> & { forgeUntil?: Expiry }

// Expiry belongs to the court so losing the producer cannot cancel a completed order.
export function finishEquipment(owner: Equipment, track: Track, tick: number) {
  owner[track] = (owner[track] ?? 0) + 1
  if (owner[track] === armourCosts.length) {
    owner.forgeUntil ??= {}
    owner.forgeUntil[track] = tick + elite.seconds * settings.tick
  }
}

export function expireEquipment(owner: Equipment, tick: number) {
  if (!owner.forgeUntil) return
  for (const track of forgeTracks) {
    const until = owner.forgeUntil[track]
    if (until === undefined || tick < until) continue
    owner[track] = armourCosts.length - 1
    delete owner.forgeUntil[track]
  }
}
