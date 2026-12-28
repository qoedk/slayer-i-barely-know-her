import type { Architecture } from './architecture'
import { settings } from './harbour'
import { meadow } from './settlement'

// A visible change of soil only. These distances are not movement or combat rules.
export const gardenRules = {
  // Fraction of each half-width beyond the edge of a full construction plot.
  extra: 0.5,
  half: meadow.clearance,
  hallHalf: 3.65,
  initial: 0.59,
  ticks: 20 * settings.tick,
  interval: settings.tick / 5,
  pathFade: 0.43,
  pathClear: 0.88,
  pavement: 1.04,
  low: 0.61,
  high: 1.18,
  // World-space size of the characteristic leaf, swell and copper tile.
  corner: { dandelion: 0.62, upfall: 0.92, presswork: 0.08 },
  moss: 1.05,
  wave: 1.54,
  plates: 1.5,
  plateOpacity: 0.5,
  buried: -2,
} as const

export const soil = {
  dandelion: [0x396b35, 0x8bc841, 0xf2da5f],
  upfall: [0x342456, 0x6349a5, 0x9588f3],
  presswork: [0x272a3b, 0x524f60, 0xc37948],
} as const satisfies Partial<Record<Architecture, readonly [number, number, number]>>
export type Garden = keyof typeof soil

export const gardenStyle = (style: string): style is Garden => Object.hasOwn(soil, style)
export const plantedCourt = (court: string) => court === 'fae' || court === 'pelagia' || court === 'axiom'
