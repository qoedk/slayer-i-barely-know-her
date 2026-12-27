import { port } from './terrain'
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
  const z = leg.z + leg.dz * phase
  const name = locals[index]
  const [u, , width] = port.royal
  const shift = u + (settings.deck[0][2] - width) / 2
  // The porter turns onto the landing from the lane. The carpenter stays beside the logs.
  const x = leg.x + leg.dx * phase
  const [start] = shifts.rune.from
  const turn = shifts.rune.stops[2][1]
  const share = name === 'tor' ? 1 : name === 'rune' ? Math.min(1, Math.max(0, (x - start) / (turn - start))) : 0
  return { x: x + shift * share, z, phase, leg }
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
