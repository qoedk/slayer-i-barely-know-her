import { day, shifts, locals, type Gesture, type Resident, type Commodity } from '../data/life'
import { settings } from '../data/harbour'

type Leg = {
  start: number
  end: number
  x: number
  z: number
  dx: number
  dz: number
  gesture: Gesture
  facing?: number
  delivery?: Commodity
}

function plan(name: Resident) {
  const schedule = shifts[name]
  let x: number = schedule.from[0],
    z: number = schedule.from[1],
    start = 0
  const legs: Leg[] = []
  for (const [seconds, u, v, gesture, facing, delivery] of schedule.stops) {
    const end = start + Math.round(seconds * settings.tick)
    legs.push({ start, end, x, z, dx: u - x, dz: v - z, gesture, facing, delivery })
    x = u
    z = v
    start = end
  }
  return { legs, duration: start, offset: Math.round(schedule.offset * settings.tick) }
}
export const routines = locals.map(plan)
const fishing = routines[locals.indexOf('magda')]!
export const fishingSeconds = fishing.duration / settings.tick

export function routine(index: number, tick: number) {
  const { legs, duration, offset } = routines[index]!
  const now = (tick + offset) % duration
  const leg = legs.find((l) => now < l.end)!
  const phase = (now - leg.start) / (leg.end - leg.start)
  return { x: leg.x + leg.dx * phase, z: leg.z + leg.dz * phase, phase, leg }
}

export function harbourDay() {
  return { bread: 0, timber: 0, fish: 0, aboard: 0, inBasket: 0, assisted: false }
}
export type Day = ReturnType<typeof harbourDay>

// The hook, boat, basket and counter are distinct stages of one delivery.
// Assisting a cast adds one herring, at most once per trip.
export function work(d: Day, tick: number, help: boolean, offDuty: readonly Resident[] = []) {
  const t = tick % fishing.duration
  if (t === day.atSea * settings.tick) d.assisted = false
  if (help && (t < day.cast * day.basket * settings.tick || t >= day.atSea * settings.tick)) d.assisted = true
  if (t === Math.round((day.atSea + (fishingSeconds - day.atSea) * day.basket) * settings.tick)) d.aboard++
  if (t === Math.round(day.cast * day.basket * settings.tick)) d.aboard += 1 + Number(d.assisted)
  if (t === Math.round(day.unload * settings.tick)) {
    d.inBasket = d.aboard
    d.aboard = 0
  }
  for (const [index, { duration, offset, legs }] of routines.entries()) {
    if (offDuty.includes(locals[index]!)) continue
    const t = (tick + offset) % duration
    for (const leg of legs) {
      if (!leg.delivery || leg.end % duration !== t) continue
      if (leg.delivery === 'fish') {
        d.fish += d.inBasket
        d.inBasket = 0
      } else d[leg.delivery]++
    }
  }
}
