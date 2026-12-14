export const campaignRules = {
  speed: [0.5, 1, 1.5, 2],
  formations: [4, 8, 2],
  radius: 9,
  landing: 10,
  shipSpeed: 3,
  shipSeconds: [12, 16, 7],
  musterSeconds: 10,
  summonSeconds: 18,
  // Transport, warship and fishing boat. Fishing boats carry no passengers.
  ships: [
    { timber: 40, ore: 5, capacity: 12, hp: 120 },
    { timber: 65, ore: 20, capacity: 6, hp: 210 },
    { timber: 20, ore: 0, capacity: 0, hp: 60 },
  ],
  // Everything afloat lifts the fog this far around it.
  shipSight: 16,
  // A boat counts as moored or on its grounds within this distance.
  dock: 1.5,
  // A warship's own archers, before anyone embarks.
  warshipArrows: 3,
  // Default fishing grounds, as offsets from a harbour's mooring. Boats spread across them.
  grounds: [
    [0, 6],
    [6, 4],
    [-6, 4],
    [10, 6],
    [-10, 6],
    [0, 8],
    [14, 4],
    [-14, 4],
  ],
  building: { road: 1, wall: 4, gate: 6, bridge: 8, temple: 25 },
  // Palisades must survive a raiding party for a while, not a single swing.
  arrowCost: 30,
  lineLimit: 40,
  workHP: { road: 100, wall: 260, gate: 320, bridge: 200, temple: 300 },
  camps: [
    { x: 143, z: -70 },
    { x: 67, z: -84 },
  ],
  seats: 8,
  frontier: {
    reserve: [2, 3, 3, 3],
    party: [0, 3, 4, 5],
    limit: [8, 7, 9, 10],
    buildings: 4,
    structureHP: 180,
    hallHP: 300,
    holdSeconds: 5,
    reach: 7,
    arrival: 4,
    watch: 10,
    rebuildDelay: 25,
    timber: 20,
    harvest: 10,
    work: 3,
    speed: 3,
    deposits: [
      { x: 0, z: -8 },
      { x: -8, z: 0 },
      { x: 8, z: 0 },
    ],
  },
  income: 10,
  launch: [180, 125, 85],
  shrine: 30,
  trade: 10,
}
