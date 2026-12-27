import type { houses } from './dynasty'
import { settings } from './harbour'
import { sources } from './settlement'

type Site = readonly [x: number, z: number]
type Pier = readonly [x: number, z: number, width: number, length: number]
export type Port = {
  royal: Pier
  head?: Pier
  landings: readonly Pier[]
  fish: Pier
  west?: Pier
  deposits: readonly [Site, Site, Site]
}
const [royal, west, fish] = settings.deck
const outer: Site = [-9, -3.5],
  inner: Site = [-4.5, -3.5],
  east: Site = [9.5, -3.5]
// Snapshot the classic sites before terrain generation translates them.
const field: Site = [sources[0].x, sources[0].z],
  wood: Site = [sources[1].x, sources[1].z],
  hill: Site = [sources[2].x, sources[2].z]
const short: Site = [15, -8],
  ridge: Site = [17, -11],
  bank: Site = [19, -9.5]

// Lengths run from the shoreline. The royal landing holds the queen and cargo.
// The fishing crew and skiff follow the second landing wherever it moves.
// The stem starts on the shore. Optional wings form a walkable T or elbow
// beyond its end, leaving the space alongside the stem free for a ship.
type Landing = [centre: number, width: number, length: number, left?: number, right?: number]
function port([u, width, depth, l = 0, r = 0]: Landing, deposits: Port['deposits'], x: number, length: number, left?: Pier, spur?: Pier): Port {
  const right: Pier = [x, length / 2 - 0.75, fish[2], length]
  const stem: Pier = [u, depth / 2 - .7, width, depth]
  const head: Pier | undefined = l || r ? [u + (r - l) / 2, depth + .55, width + l + r, 2.5] : undefined
  const landings = [stem, right]
  if (left) landings.push(left)
  if (spur) landings.push(spur)
  return { royal: stem, head, deposits, landings, fish: right, west: left }
}
const long: Pier = [-8.7, 3.35, 2.7, 8]
const stub: Pier = [-8.3, 1.35, 2.55, 4]
const spur: Pier = [10, 1.5, 2.1, 4.4]
export const ports = {
  fae: port([1.5, 3.6, 8.6, 1.7, 1.7], [field, outer, ridge], 6.7, 5.9, long, spur),
  pelagia: port([-3.3, 4, 7.4, 0, 3.8], [east, outer, bank], 7.8, 8.3, stub),
  axiom: port([2, 4, 9.2], [inner, short, hill], 8.4, 6.2, west),
  fjord: { royal, deposits: [field, wood, hill], landings: settings.deck, fish, west },
  horizon: port([-3.8, 4.6, 6.1, 0, 3.8], [outer, short, hill], 9, 7.8),
  japan: port([1.6, 3.4, 8.4, 1.8, 1.8], [field, outer, ridge], 7.7, 6.8, stub),
  mexicana: port([-3.6, 4.1, 6.4], [outer, east, bank], 6.6, 6.4, long, spur),
  china: port([1.8, 3.8, 9.9], [inner, outer, hill], 8.6, 8.5, long),
  india: port([-4.1, 4, 7.8, 2, 2], [outer, wood, bank], 7.6, 4.7),
  france: port([2.6, 3.6, 6.6, 3.7, 0], [field, short, outer], 9.2, 6, stub),
  atlantis: port([-3.6, 3.6, 7.8, 0, 5.1], [east, outer, hill], 6.6, 8.6, west, spur),
  greece: port([-4.2, 5.1, 6.2], [outer, field, ridge], 8.8, 5.6),
  persia: port([1.65, 4.2, 7.4, 2.4, 1.4], [inner, short, outer], 8, 7.6, west),
  woodland: port([-3.75, 3.5, 9.6], [field, outer, bank], 7, 4.6),
  arctic: port([-3.9, 4.4, 5.95, 0, 2.6], [field, east, outer], 6.8, 5.1, long, spur),
  rus: port([2.55, 3.7, 8.2, 3.6, 0], [outer, short, bank], 9.3, 8.4, long),
  morocco: port([-3.8, 4.4, 7.5, 0, 4], [inner, outer, ridge], 8, 5.4),
  amazons: port([-3.5, 4.7, 8.7], [field, wood, outer], 7.4, 7.7, stub),
  andes: port([2.2, 4.8, 6.4, 2.7, 1.2], [outer, east, ridge], 9, 4.8),
  mali: port([-3.5, 3.6, 7.35], [field, outer, hill], 6.5, 6.4, stub, spur),
} as const satisfies Record<(typeof houses)[number]['id'], Port>

// Keep cargo on the outer corners, leaving the approach and the crosshead open.
export function mooring(p: Port) {
  const [x, , width] = p.royal
  const [u, z, w, d] = p.head ?? p.royal
  const end = z + d / 2
  return {
    x, width, end,
    logs: x - width / 2 + .71,
    crates: u - w / 2 + .75,
    barrels: u + w / 2 - .54,
    barrelZ: end - (p.head ? .88 : 2.1),
  }
}
