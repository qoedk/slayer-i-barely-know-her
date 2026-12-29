import type { Point } from './harbour'

// The same Rosewater bank, measured from the permanent harbour, survives all
// twelve changes of command. The rest of the regional atlas still uses the seed.
export type Theatre =
  'island' | 'locks' | 'banquet' | 'capital' | 'palace' | 'rosewater' | 'lotus' | 'culvert'
export const atPools = (t?: Theatre) => t === 'lotus' || t === 'culvert'
export const district = {
  west: 29,
  east: 87,
  north: -54,
  beach: 2,
  keep: { x: 133, z: -64 },
  river: 49,
  halfWidth: 2,
  head: -48,
  crossings: [-12, -36],
  culvert: -24,
  gardenPost: { x: 89, z: -54 },
  halfDeck: 2,
  // The tallest campaign mast reaches 3.34 at the crest of a wave.
  rise: 2.92,
  span: 2.65,
  ramp: 3.35,
  halfPaving: 2.91,
  fordDepth: 0.695,
  farmClearance: 4.5,
  bankClearance: 6,
  sight: 6,
  assembly: { x: 35, z: -6 },
  shore: { x: 43, z: -4 },
  berth: { x: 49, z: -4 },
  mouth: { x: 49, z: 10 },
  moorings: { x: 49, z: -26 },
  launchLane: 47,
  // Outside the sealed cage's escort and guard radii. The extra walk,
  // is the cost of trying either one.
  lofts: [
    { x: 65, z: -38 },
    { x: 77, z: -26 },
  ],
  street: {
    west: { x: 33, z: -12 },
    east: { x: 55, z: -12 },
    turn: { x: 77, z: -12 },
    approach: { x: 63, z: -26 },
    junction: { x: 63, z: -18 },
  },
  roads: [
    [
      [27, -6],
      [37, -6],
      [43, -12],
      [65, -12],
      [73, -20],
      [73, -40],
    ],
    [
      [37, -6],
      [37, -36],
      [73, -36],
    ],
    [
      [43, -36],
      [43, -4],
    ],
    [
      [55, -4],
      [55, -12],
      [63, -20],
      [63, -36],
    ],
    [
      [31, -24],
      [43, -24],
    ],
    [
      [55, -24],
      [79, -24],
    ],
    [
      [37, -36],
      [37, -50],
      [79, -50],
      [79, -24],
    ],
    [
      [73, -36],
      [93, -36],
      [105, -70],
      [133, -54],
    ],
  ] as const,
}
// One profile for the bridge planks, troops, escorted cargo and pointer.
export function bridgeRise(localX: number) {
  const ramp = Math.max(0, Math.abs(localX) - district.span)
  return district.rise * Math.max(0, 1 - ramp / district.ramp)
}
export function deckHeight(x: number, z: number) {
  if (Math.abs(x - district.river) > district.span + district.ramp) return 0
  for (const row of district.crossings)
    if (Math.abs(z - row) <= district.halfPaving) return bridgeRise(x - district.river)
  return 0
}
// Intersect the two sloping approaches as well as the high deck. The ray
// is already in local map coordinates and starts at the ordinary ground hit.
export function pickBridge(origin: Point, along: Point & { y: number }) {
  let best = 0
  for (const side of [-1, 0, 1]) {
    const slope = (side * district.rise) / district.ramp
    const intercept = district.rise + Math.abs(slope) * district.span - slope * (origin.x - district.river)
    const denom = along.y + slope * along.x
    if (Math.abs(denom) < 1e-7) continue
    const distance = intercept / denom
    if (distance >= best) continue
    const rise = deckHeight(origin.x + distance * along.x, origin.z + distance * along.z)
    if (rise > 0 && Math.abs(along.y * distance - rise) < 1e-5) best = distance
  }
  return best
}
export const groves: Record<
  Exclude<Theatre, 'culvert'>,
  readonly (readonly [number, number, number, number])[]
> = {
  island: [
    [31, -40, 35, -28],
    [39, -20, 41, -16],
    [61, -44, 67, -40],
    [69, -20, 75, -16],
    [81, -28, 85, -12],
  ],
  locks: [
    [29, -32, 33, -26],
    [39, -30, 41, -26],
    [57, -32, 59, -28],
    [67, -44, 79, -40],
    [77, -16, 83, -8],
  ],
  banquet: [
    [31, -34, 33, -28],
    [57, -46, 61, -42],
    [67, -32, 69, -28],
    [75, -20, 79, -16],
    [81, -42, 85, -28],
  ],
  capital: [
    [31, -46, 33, -38],
    [39, -32, 41, -26],
    [59, -32, 61, -28],
    [67, -22, 69, -16],
    [79, -46, 83, -42],
  ],
  palace: [
    [29, -42, 33, -28],
    [39, -22, 41, -18],
    [57, -44, 61, -40],
    [67, -32, 69, -28],
    [81, -46, 85, -28],
  ],
  rosewater: [
    [29, -44, 33, -36],
    [39, -32, 41, -28],
    [57, -32, 59, -28],
    [61, -46, 65, -42],
    [77, -32, 79, -28],
    [81, -6, 85, -4],
  ],
  lotus: [
    [29, -44, 33, -36],
    [31, -32, 33, -28],
    [63, -32, 65, -28],
    [61, -46, 65, -42],
    [77, -32, 79, -28],
    [81, -6, 85, -4],
  ],
}
// Jade's engines occupy two distinct rows overlooking the rally point.
// The gap between rows keeps the six crews out of the rose hedge.
export const battery = [
  { x: 81, z: -18 },
  { x: 81, z: -14 },
  { x: 81, z: -10 },
  { x: 85, z: -18 },
  { x: 85, z: -14 },
  { x: 85, z: -10 },
] as const
export const inChannel = (x: number, z: number) =>
  Math.abs(x - district.river) <= district.halfWidth && z >= district.head
export const onDeck = (x: number, z: number, board?: Theatre) =>
  inChannel(x, z) &&
  (district.crossings.some((row) => Math.abs(row - z) <= district.halfDeck) ||
    (board === 'culvert' && Math.abs(z - district.culvert) <= district.halfDeck))

// Addresses are deliberately named after places, never their index in a list of objectives.
export const locations = {
  orchard: [63, -10],
  bridge: [49, -12],
  quay: [43, -4],
  west: [43, -20],
  east: [55, -20],
  berth: [49, -4],
  riverGate: [43, -8],
  hillFort: [57, -8],
  offing: [49, 10],
  marine: [55, -4],
  bowmen: [43, -12],
  towline: [49, -30],
  yardGate: [57, -36],
  siege: [37, -24],
  post: [65, -24],
  book: [73, -30],
  safe: [43, -36],
  riders: [37, -30],
  signal: [43, -18],
  launch: [43, -26],
  hawser: [43, -12],
  lock: [43, -40],
  front: [63, -12],
  stair: [55, -36],
  keeper: [65, -24],
  bird: [73, -36],
  postmistress: [55, -6],
  tables: [65, -24],
  seal: [73, -24],
  orchestra: [63, -32],
  gallery: [75, -38],
  admirals: [55, -36],
  cavalry: [65, -8],
  turnGuns: [55, -30],
  stableCourt: [63, -16],
  mill: [43, -34],
  quarry: [35, -16],
  battery: [55, -24],
  breach: [63, -18],
  workers: [73, -24],
  barracks: [67, -38],
  ovens: [63, -36],
  hall: [75, -36],
  coffin: [55, -4],
  colours: [55, -36],
  tower: [61, -24],
  palace: [75, -30],
  guns: [43, -24],
  rival: [65, -36],
  first: [43, -12],
  second: [57, -24],
  third: [69, -12],
  yard: [67, -26],
  recall: [57, -36],
  prison: [63, -12],
  boom: [55, -4],
  landing: [43, -4],
  invitations: [43, -16],
  lockbox: [35, -32],
  rose: [37, -26],
  jewels: [43, -42],
  elephant: [43, -12],
  band: [37, -26],
  bells: [33, -16],
  wine: [35, -36],
  boat: [43, -6],
  orchardGate: [35, -34],
  kitchen: [35, -20],
  service: [43, -40],
  timber: [37, -36],
  haul: [43, -12],
  settle: [63, -24],
  stand: [57, -16],
  build: [73, -20],
  drum: [43, -36],
  fountain: [43, -16],
  shallows: [51, -12],
  flank: [55, -32],
  chain: [43, -24],
  barrier: [55, -24],
  screen: [49, -20],
  judges: [43, -40],
  tether: [49, -40],
  haven: [41, -14],
  tow: [49, -16],
  seats: [43, -6],
  beach: [47, -6],
  lane: [35, -16],
  wings: [43, -18],
  freight: [47, -6],
  copse: [35, -30],
  stage: [37, -26],
  wharf: [43, -6],
  mine: [35, -40],
  witness: [35, -20],
  bag: [43, -24],
  silver: [43, -40],
  docks: [37, -8],
  ridge: [35, -42],
  checkpoint: [61, -34],
  switchback: [55, -42],
  carpet: [73, -28],
  gate: [67, -20],
  upriver: [49, -42],
  ferry: [49, -6],
  lookout: [55, -6],
  toll: [51, -12],
  hedge: [37, -36],
  gap: [55, -36],
  mirror: [77, -18],
  outpost: [63, -8],
  crossing: [49, -12],
  pass: [55, -36],
  music: [55, -12],
  ready: [63, -24],
  horses: [73, -34],
  siegeCrew: [73, -14],
  supply: [61, -26],
  cover: [61, -14],
  perimeter: [69, -20],
  throne: [73, -36],
  heralds: [49, -12],
  carts: [43, -12],
  fan: [65, -36],
  escort: [37, -26],
  balcony: [73, -36],
  reverse: [63, -12],
  keys: [67, -28],
  guards: [73, -30],
  ballroom: [63, -36],
  chute: [75, -18],
  score: [55, -24],
  cordon: [49, -36],
  left: [37, -36],
  right: [67, -14],
  brass: [55, -22],
  children: [37, -26],
  square: [43, -24],
  bellsFirst: [55, -4],
  fringe: [73, -36],
  arch: [65, -24],
} as const
export type Mark = keyof typeof locations
// A pre-prison Crown 6 checkpoint already has troops and orders at the old stables.
export function locationOf(m: Mark, field?: { scenario: string; breakout?: unknown }): Point {
  if (m === 'cavalry' && field?.scenario === 'byoc6' && !field.breakout) return { x: 63, z: -12 }
  return { x: locations[m][0], z: locations[m][1] }
}
export const beachhead = (m: Mark) => (m === 'beach' ? 'seats' : m === 'freight' ? 'wharf' : undefined)
export const atSea = (m: Mark) =>
  m === 'berth' ||
  m === 'offing' ||
  m === 'towline' ||
  m === 'screen' ||
  m === 'tether' ||
  m === 'tow' ||
  m === 'upriver' ||
  m === 'ferry' ||
  !!beachhead(m)

// These are the cadastral lots, offset from the control points so a company
// can stand in front of the building after it has gone up.
export const properties = {
  wharf: { kind: 'harbour', x: 45, z: -2 },
  mine: { kind: 'mine', x: 39, z: -44 },
  outpost: { kind: 'outpost', x: 67, z: -4 },
} as const
export const fieldLots = {
  settle: { x: 69, z: -28 },
  stand: { x: 63, z: -14 },
  build: { x: 77, z: -24 },
  hearth: { x: 69, z: -22 },
} as const

// Harvest sites are allocated on the regional atlas. Keep the edges of a
// field or mine outside the largest possible objective on the local survey.
export const surveyLots: readonly Point[] = [
  ...Object.values(locations).map(([x, z]) => ({ x, z })),
  ...battery,
  ...Object.values(properties),
  ...Object.values(fieldLots),
  district.assembly,
  district.street.junction,
]
