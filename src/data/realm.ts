import type { Point } from './harbour'

// The original harbour and meadow occupy 40 by 22 world units.
export const region = {
  west: -13,
  north: -112,
  east: 211,
  south: 12,
  unit: 2,
  gate: { x: 27, z: -6 },
  home: { x: 8, z: -4 },
  meadow: { x: 20, z: -7 },
  sight: 13,
  watch: 19,
  workerSight: 9,
  cadence: 4,
  capture: 6,
  // Any three of our people on the banner claim a post. The queen is optional.
  holders: 3,
  escort: 2,
  rally: 8,
  guard: 4,
  patrolSpeed: 1.75,
  retreat: 3,
  formationGap: 1.7,
  tribute: 35,
} as const
// The two distributaries meet upstream. The shared roads cross them at fords.
export const delta = {
  source: 98, fork: -76, spread: 0.53, width: 4, bend: 9, bank: 8,
  ridge: 0.78, grove: 0.51, oasis: 0.24,
} as const
export const posts = [
  { x: 57, z: -18 },
  { x: 105, z: -70 },
  { x: 153, z: -32 },
  { x: 189, z: -94 },
] as const
export const caches = [
  { x: 37, z: -6, kind: 'timber', amount: 35 },
  { x: 31, z: -54, kind: 'ore', amount: 25 },
  { x: 85, z: -96, kind: 'grain', amount: 65 },
  { x: 111, z: -28, kind: 'timber', amount: 60 },
  { x: 169, z: -78, kind: 'ore', amount: 30 },
] as const
type Trail = readonly (readonly [number, number])[]
export const trails: Trail[] = [
  [
    [45, -26],
    [57, -31],
    [57, -44],
  ],
  [
    [45, -40],
    [57, -40],
    [69, -39],
  ],
  [
    [49, -33],
    [57, -33],
    [65, -33],
  ],
  [
    [27, -6],
    [39, -6],
    [47, -12],
    [57, -18],
    [75, -20],
    [91, -32],
    [111, -28],
    [137, -38],
    [153, -32],
    [181, -44],
    [195, -62],
    [189, -94],
  ],
  [
    [39, -6],
    [45, -26],
    [31, -54],
    [29, -80],
    [51, -92],
    [85, -96],
    [105, -70],
    [133, -66],
    [169, -78],
    [189, -94],
  ],
  [
    [57, -18],
    [67, -50],
    [87, -52],
    [105, -70],
    [111, -28],
  ],
  [
    [31, -54],
    [67, -50],
    [85, -96],
  ],
  [
    [153, -32],
    [133, -66],
    [145, -96],
    [169, -78],
  ],
]
export const waters = [
  [12, -45, 10, 19],
  [7, -85, 13, 16],
  [50, -71, 9, 13],
  [74, -32, 7, 9],
  [96, -10, 12, 16],
  [111, -95, 13, 15],
  [125, -53, 7, 16],
  [155, -60, 12, 13],
  [174, -18, 14, 15],
  [207, -80, 9, 21],
] as const
// Versions 0 and 1 retain the classic and regional starts for saved games.
export const starts = {
  version: 2,
  hallGap: 100,
  campGap: 48,
  attempts: 32,
  draws: 512,
  seedStride: 1000000,
  landmarkGap: 16,
  annexGap: 6,
  approach: 4,
  harbourClearance: [-19, 33, -23, 16],
  keepClearance: [-19, 23, -17, 22],
  // Inclusive grid bounds leave room for the meadow, annexes and courtyard.
  harbourBounds: [0, 162, -90, 0],
  keepBounds: [5, 189, -96, -18],
  campBounds: [1, 197, -98, -10],
  home: [0, -24, -48, -72],
  rival: [173, 179, 185, 191],
  enemy: [[143,-70],[141,-86],[153,-80],[127,-86]],
  ally: [[67,-84],[73,-70],[61,-94],[85,-76]],
} as const
export const homeX = () => region.gate.x - 27
export const homeZ = () => region.gate.z + 6
export const homeTerritory = (p: Point) => p.x >= homeX() - 13 && p.x <= region.gate.x && p.z >= homeZ() - 18 && p.z <= homeZ() + 12
