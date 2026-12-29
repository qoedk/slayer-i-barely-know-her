import { settings, type Point } from './harbour'
import { breakout } from './stories'
import { locationOf as at, properties } from './storyMaps'

export const lighting = {
  supper: { wall: 0x471933, floor: 0x622134, trim: 0x993449, sky: 0xffae75 },
  salon: { wall: 0x163951, floor: 0x17424b, trim: 0x1e635f, sky: 0xaad7cb },
  jewel: { wall: 0x2b1545, floor: 0x392340, trim: 0x674574, sky: 0xec849b },
  garden: { wall: 0x496e77, floor: 0x4c755b, trim: 0xb9986a, sky: 0xffdca2 },
  lane: { wall: 0x713c40, floor: 0xb78f73, trim: 0x943452, sky: 0xffb779 },
  river: { wall: 0x38556a, floor: 0x286b78, trim: 0x34758b, sky: 0xf8c98a },
  deck: { wall: 0x243b59, floor: 0x7d4835, trim: 0xb67c48, sky: 0xdb9190 },
  ashes: { wall: 0x1d1b32, floor: 0x332333, trim: 0x5d3136, sky: 0xe3754a },
  night: { wall: 0x14203f, floor: 0x152939, trim: 0x22585d, sky: 0x72a3c6 },
} as const
export type Backdrop = keyof typeof lighting
export const exposure = {
  snap: 0.14,
  fps: 30,
  dpr: 1.75,
  duck: 0.19,
  wait: 4.7,
  pace: 1,
  far: 65,
  width: 9.1,
  angle: 0.133,
}

export const festival = { cut: 1.425, clap: 3.048, moth: 1.574, lift: 2.726 } as const

// The locked door is heard from the cordon to the fountain. Times in game ticks.
export const doorKnocks = { period: 16 * settings.tick, strikes: [18, 26, 34] } as const

// Two pegs, one inch apart. The field clock stops with the game and
// starts over if the guard or the fan leaves the beam.
export const beamStrikes = [50, 110] as const
export function beamDrop(held: number) {
  return beamStrikes.reduce((inches, tick) => inches + Math.max(0, Math.min(1, (held - tick + 12) / 12)), 0)
}

// The captain looks away for the same four beats as on the field. The
// cannon strike belongs to the flash, after the barrels have swung round.
export const escapeCues = {
  turn: 0.6,
  beat: breakout.beat / settings.tick,
  beats: breakout.beats,
  fire: 1.344,
} as const

// From the first ranging shot to the single strike on the baker's sheet.
export const postage = {
  shots: [0.514, 2.393],
  rise: 1.056,
  crown: 1.638,
  reveal: 1.47,
  strike: 0.584,
} as const

// The last passenger is the baker. Keep her step, the falling shoe and
// the burst of spray on the same timeline at each playback speed.
export const embarking = {
  head: 0.21,
  gap: 0.425,
  cross: 1.33,
  settle: 0.443,
  stride: 1.691,
  shoe: 0.806,
  fall: 0.72,
  gangway: 0.89,
  scale: 1.103,
  mooring: { x: 0.495, z: -1.558 },
  foot: { x: -0.695, y: 0.266, z: 2.282 },
  rail: 0.61,
  water: { x: -1.636, z: 0.571 },
} as const
export const bakerStep = embarking.head + 5 * embarking.gap
export const shoeDrop = bakerStep + embarking.shoe * embarking.cross
export const shoeSplash = shoeDrop + embarking.fall
export const funeral = {
  lift: 1.364,
  exchange: 1.285,
  jump: 0.621,
  splash: 1.983,
  rise: 2.798,
  wet: { x: 1.487, z: 0.933 },
}

// The same place setting has to join four separate shots. Distances use
// the banquet scale, where a standing queen is about three units tall.
export const reply = {
  table: 1.32,
  start: { x: -0.562, z: 1.033 },
  inches: 0.267,
  place: 1.165,
  walk: 0.327,
  stop: 1.935,
  leap: 0.254,
  cuff: 1.452,
  reveal: 1.64,
  rest: 2.227,
} as const

// The last boat rocks independently of the quay. Time the release and
// the catch against the film clock so a held frame cannot skip the throw.
export const lastBoat = {
  reach: 2.891,
  width: 0.991,
  top: 1.076,
  boards: { fore: -2.344, aft: 2.344, height: 1.215 },
  bow: { fore: -3.446, aft: -2.104, height: 2.132 },
  stepOn: 1.52,
  stepOff: 3.193,
  release: 0.742,
  catch: 2.057,
  taps: [0.535, 0.987, 1.438, 2.341],
  volley: 0.52,
  gap: 0.127,
} as const

export const pageant = { steps: 2.683, turn: 5.394, impact: 1.312, cover: 2.774, prize: 1.767 } as const

// The gate carpenters knock two wedges down. Both cuts start at
// the previous cut's last position. Times are seconds into each shot.
export const procession = {
  gate: 1.318,
  low: 3.809,
  inch: 0.0254,
  raised: 4.551,
  taps: [0.943, 1.948],
  foot: 0.266,
  land: 1.716,
  step: 3.808,
  unlock: 0.847,
  scores: 2.718,
  handover: 1.901,
  pass: { start: 0.11, bow: 1.262, finish: 3.976 },
  encore: { start: 0.1, bow: 0.925, finish: 3.14 },
  last: { start: 2.447, bow: 3.401, finish: 5.617 },
} as const

// Keep the action described in the caption visible with reduced motion.
// The riders and escort have left the scene by the usual closing frame.
export const stills: Readonly<Partial<Record<string, number>>> = {
  clearance: 2.415,
  coveredBells: procession.taps[1],
  fringe: 2.391,
  prow: 2.389,
  onStand: 2.389,
  joint: procession.step,
  level: 2.849,
  deepBow: 2.422,
  perfect: procession.scores + 0.742,
  awardFan: procession.handover + 1.346,
  encore: 1.917,
  raisedBeam: 2.817,
  voluntary: 4.355,
  slowTurn: 3.362,
  secondBar: 1.734,
  cutRibbon: festival.cut + 0.14,
  hollow: festival.clap,
  moth: festival.moth,
  smallAgain: 1.929,
  tuck: 2.411,
  approve: 1.962,
  shields: festival.lift + 0.354,
  keepCool: 2.135,
  drawers: 2.441,
  crowned: 3.464,
  fanFace: pageant.cover + 0.12,
  twitch: 3.395,
  diamondPrize: pageant.prize + 0.669,
  nextChair: 2.38,
  rescue: shoeSplash - 0.166,
  cushion: 3.385,
  prisoners: 1.759,
  thrownShoe: (lastBoat.release + lastBoat.catch) / 2,
  returnShip: 1.559,
  turnAgain: 1.559,
  volley: lastBoat.volley + lastBoat.gap * 3 + 0.239,
  samePatch: 3.47,
  ruinedCloak: 1.653,
  dance: 1.564,
  rhythm: lastBoat.taps[1],
  funeral: funeral.lift + funeral.exchange * 0.46,
  auntOverboard: funeral.splash - 0.302,
  wetPlates: 3.654,
  twelveLids: 2.664,
  backTurned: escapeCues.turn + (escapeCues.beats * escapeCues.beat) / 2,
  gunsHome: escapeCues.fire + 0.163,
  auntFires: postage.shots[1] + 0.098,
  youKneel: 3.184,
  finishingTouch: postage.crown + 2.242,
  pinch: 3.161,
  lick: 2.234,
  shutEyes: 2.479,
  cancel: postage.strike + 0.912,
  tableBird: reply.place,
  sixInches: reply.stop - 0.525,
  sleeve: reply.rest,
  pretend: 1.671,
  napkin: 1.32,
  ringTheft: 1.51,
  figs: 2.362,
}

// Local deck coordinates, measured on the moored warships. Leave the
// stern pavilion standing, and put the queen on the forecastle where
// there are raised structures at both ends.
export function cargoDeck(hull: string) {
  if (hull === 'junk' || hull === 'cog')
    return {
      fore: -0.85,
      aft: 0.85,
      height: hull === 'junk' ? 0.921 : 1.343,
      chair: 0,
      queen: -2,
      bridge: hull === 'junk' ? 1.91 : 1.93,
    }
  if (hull === 'coaster' || hull === 'sun barge')
    return { fore: -1.977, aft: 0.823, height: 1.313, chair: 0.029, queen: -1.468 }
  const raised = ['canoe', 'nautilus', 'sambuk', 'riverBarge', 'triremeRace', 'skyLens']
  return {
    fore: -1.557,
    aft: 1.513,
    height: raised.includes(hull) ? 1.461 : 1.196,
    chair: 0.686,
    queen: -0.961,
  }
}

// The moored hull keeps its own rails and rowing gear. The temporary
// platform clears the ribs of the nautilus, the lanterns and the thwarts.
export function passengerDeck(hull: string) {
  const bed = cargoDeck(hull)
  const height =
    hull === 'nautilus' ? 3.14 : hull === 'junk' || hull === 'dugout' ? 2.43 : hull === 'dhow' ? 1.84 : 1.55
  const centre = (bed.fore + bed.aft) / 2
  const spacing = Math.min(0.809, (bed.aft - bed.fore) / 3)
  return { ...bed, height, centre, spacing }
}

export function boardingSpot(deck: ReturnType<typeof passengerDeck>, index: number) {
  // Clear the gangway before the next person reaches it.
  const col = [-1, 1, 0][index % 3]!
  return { x: deck.centre + col * deck.spacing, z: index < 3 ? -0.31 : 0.31 }
}

// Offsets in milliseconds for the band’s percussion, using the existing
// harbour effects. Only the Crowd ending gets the second bar. In the
// palace use the corresponding simulation ticks, so pausing also stops it.
export const marchSounds = {
  first: [
    [0, 'knock'],
    [325, 'clash'],
    [660, 'knock'],
    [982, 'knock'],
  ],
  knocks: [
    [449, 'knock'],
    [862, 'knock'],
    [1275, 'knock'],
  ],
  next: [
    [1305, 'clash'],
    [1471, 'knock'],
    [1634, 'knock'],
    [1960, 'rune'],
  ],
} as const

// Live field surveys. The pennants rise just ahead of the river camera.
type Place = 'both' | 'mirror' | 'crossing' | 'post' | 'safe' | 'book' | 'route' | keyof typeof properties
type Pose = [number, Place, Point, number]
const wide = { x: 54, z: -23 }
export const postRoad: Pose[] = [
  [0, 'post', at('post'), 9],
  [1.462, 'post', at('post'), 9],
  [2.83, 'book', { x: 73, z: -32 }, 12],
  [4.054, 'book', { x: 73, z: -32 }, 12],
  [6.535, 'safe', at('safe'), 16],
  [7.659, 'safe', at('safe'), 16],
  [9.44, 'route', { x: 58, z: -30 }, 37],
]
export const before: Pose[] = [
  [0, 'mirror', at('mirror'), 14],
  [1.32, 'mirror', at('mirror'), 14],
  [3.48, 'crossing', at('crossing'), 19],
  [4.1, 'crossing', at('crossing'), 19],
  [6.8, 'both', wide, 49],
]
export const after: Pose[] = [
  [0, 'wharf', properties.wharf, 14],
  [1.25, 'wharf', properties.wharf, 14],
  [3.23, 'mine', properties.mine, 15],
  [4.11, 'mine', properties.mine, 15],
  [6.08, 'outpost', properties.outpost, 16],
  [6.984, 'outpost', properties.outpost, 16],
  [8.242, 'crossing', at('crossing'), 21],
  [9.034, 'crossing', at('crossing'), 21],
  [11.027, 'both', wide, 49],
]
export const colours = {
  wharf: { rise: 0.113, x: -2.64, z: -0.34 },
  mine: { rise: 2.873, x: -2.33, z: 1.66 },
  outpost: { rise: 5.688, x: -2.54, z: 1.46 },
  crossing: { rise: 7.817, x: -1.74, z: 1.96 },
}
