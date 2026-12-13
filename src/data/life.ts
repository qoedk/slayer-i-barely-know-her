import { settings } from './harbour'

export type Role = 'fisher' | 'porter' | 'baker' | 'weaver' | 'carpenter' | 'child'
export type Gesture = 'idle' | 'work' | 'carry' | 'wave' | 'walk' | 'celebrate' | 'fish'
export type Commodity = 'timber' | 'bread' | 'fish'
type Stop = readonly [
  seconds: number,
  x: number,
  z: number,
  gesture: Gesture,
  facing?: number,
  delivery?: Commodity,
]
type Shift = {
  role: Role
  seed: number
  offset: number
  from: readonly [number, number]
  stops: readonly Stop[]
}

// All routes use pier coordinates. A stop describes the walk to a point or
// the time spent there. Times are authored in seconds and run at whole ticks.
export const shifts = {
  magda: {
    role: 'fisher',
    seed: 14,
    offset: 0,
    from: [6.47, 2.85],
    stops: [
      [3, 6.47, 2.85, 'wave', -0.95],
      [3.2, 6.47, 2.85, 'idle', -0.96],
      [2, 6.47, 2.85, 'work', -1.11],
      [3.55, 6.49, -1.62, 'carry'],
      [0.85, 5.94, -2.16, 'carry', undefined, 'fish'],
      [2, 5.94, -2.16, 'work', 3.08],
      [1, 5.94, -2.16, 'celebrate', 0.17],
      [1.1, 6.63, -1.19, 'walk'],
      [3.3, 6.47, 2.85, 'walk'],
    ],
  },
  rune: {
    role: 'porter',
    seed: 7,
    offset: 3.3,
    from: [-8.28, -1.47],
    stops: [
      [1.1, -8.28, -1.47, 'work', 3.14],
      [4.1, -3.94, -1.36, 'carry'],
      [2.4, -1.41, -1.33, 'carry'],
      [1.7, -1.38, 0.67, 'carry', undefined, 'timber'],
      [1.1, -1.38, 0.67, 'work', 0.06],
      [1.6, -1.32, -1.46, 'walk'],
      [5.1, -8.28, -1.47, 'walk'],
      [1.4, -8.28, -1.47, 'idle', -1.5],
    ],
  },
  freydis: {
    role: 'baker',
    seed: 10,
    offset: 2.6,
    from: [-0.8, -2.23],
    stops: [
      [1, -0.8, -2.23, 'work', 3.04],
      [0.78, 0.12, -2.07, 'carry'],
      [2.76, 3.15, -2.05, 'carry', undefined, 'bread'],
      [1.1, 3.15, -2.05, 'work', 3.14],
      [1.7, 3.15, -2.05, 'wave', 0.52],
      [3.3, -0.8, -2.23, 'walk'],
      [2.8, -0.8, -2.23, 'idle', 0.46],
    ],
  },
  liv: {
    role: 'weaver',
    seed: 19,
    offset: 1.55,
    from: [-5.67, -2.38],
    stops: [
      [3.6, -5.67, -2.38, 'work', 3.1],
      [1.9, -3.61, -2.18, 'carry'],
      [1.4, -3.61, -2.18, 'work', 3],
      [1.2, -3.61, -2.18, 'wave', 0.67],
      [1.9, -5.67, -2.38, 'walk'],
      [2.1, -5.67, -2.38, 'idle', 0.25],
    ],
  },
  tor: {
    role: 'carpenter',
    seed: 3,
    offset: 1.1,
    from: [-1.42, 2.91],
    stops: [
      [2.6, -1.42, 2.91, 'work', -2.95],
      [1.2, -1.42, 2.91, 'idle', -0.4],
      [2.4, -1.42, 2.91, 'work', -2.95],
      [1.25, -1.42, 2.91, 'wave', 0.56],
    ],
  },
  pip: {
    role: 'child',
    seed: 15,
    offset: 0.3,
    from: [2.68, -1.18],
    stops: [
      [1.95, 6, -1.01, 'walk'],
      [1.44, 8.52, -1.27, 'walk'],
      [2, 8.52, -1.27, 'celebrate', 0.78],
      [1.3, 8.52, -1.27, 'wave', 0.25],
      [1.98, 5.38, -1.18, 'walk'],
      [1.66, 2.68, -1.18, 'walk'],
      [1.8, 2.68, -1.18, 'idle', 0.42],
    ],
  },
} as const satisfies Record<string, Shift>
export type Resident = keyof typeof shifts
export const locals = Object.keys(shifts) as Resident[]
export const day = {
  cast: 4,
  alongside: 6.2,
  unload: 8.2,
  depart: 10.1,
  atSea: 13,
  bite: 0.63,
  basket: 0.98,
  skiff: { sea: [4.06, 3.24], pier: [4.8, 2.32], shoal: [2.68, 3.66] },
  market: { bread: [-0.96, -3.08], fish: [6.16, -3.03] },
  cat: [-1.35, 2.195, 6.48],
  goose: [1.32, settings.height, 4.14],
  theft: { period: 26, down: 3, take: 6, hide: 9.4, return: 21 },
  reply: 3.4,
  greet: 1.62,
  greetRange: 1.37,
} as const
