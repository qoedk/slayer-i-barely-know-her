// Independent of collision, weapon range or team. Distances use the sculpt's
// local units. Each path gives front, side and rear radii, then rise at the back.
interface Flight {
  name: string
  count: number
  period: number
  size: number
  path: readonly [front: number, side: number, rear: number, climb: number]
}

export const flights = {
  fjord: { name: 'frost-raven', count: 1, period: 5.6, size: 0.87, path: [74, 100, 94, 61] },
  horizon: { name: 'solar-scarab', count: 1, period: 7.8, size: 0.78, path: [67, 112, 112, 36] },
  japan: { name: 'pond-koi', count: 2, period: 6.4, size: 1.03, path: [74, 96, 87, 36] },
  mexicana: { name: 'monarch-flight', count: 3, period: 7.4, size: 1.04, path: [66, 99, 103, 43] },
  india: { name: 'lotus-elephant', count: 1, period: 8.2, size: 0.94, path: [68, 98, 114, 52] },
} as const satisfies Record<string, Flight>
