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
