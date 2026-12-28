import { settings, type Age } from './harbour'
import type { QueenDesign } from './queen'
import type { Gown } from '../sim/court'

// The saved IDs are shared across courts. The starter swatch represents the
// original four hand-painted outfits. The two earned colours dye their cloth.
export const finishes = {
  fjord:    { fjord: 0x386370, wine: 0xb01e59, aurora: 0x8963e3 },
  horizon:  { fjord: 0x143e6b, wine: 0xe32d69, aurora: 0x853cc4 },
  japan:    { fjord: 0x30366e, wine: 0x64134f, aurora: 0xb49bfa },
  mexicana: { fjord: 0x0c846c, wine: 0xf10a63, aurora: 0x9744d4 },
  china:    { fjord: 0x159c87, wine: 0xff5324, aurora: 0x310f40 },
  india:    { fjord: 0x037879, wine: 0xff8dad, aurora: 0xffce04 },
  france:   { fjord: 0x215eab, wine: 0xa21446, aurora: 0xe4f6ff },
  atlantis: { fjord: 0x15867e, wine: 0xfc4570, aurora: 0x9db6ff },
  greece:   { fjord: 0xfff3d9, wine: 0xf38b17, aurora: 0x0076bf },
  persia:   { fjord: 0x0b9eaa, wine: 0xf477a2, aurora: 0x009951 },
  woodland: { fjord: 0xb5441e, wine: 0xaf1961, aurora: 0x136448 },
  arctic:   { fjord: 0xe8faff, wine: 0x141056, aurora: 0x13ba74 },
  rus:      { fjord: 0xca0e31, wine: 0x6d2279, aurora: 0x1770e2 },
  morocco:  { fjord: 0x078456, wine: 0x062b68, aurora: 0xffad00 },
  amazons:  { fjord: 0xb86521, wine: 0xf00534, aurora: 0x241e39 },
  andes:    { fjord: 0xb13523, wine: 0x461483, aurora: 0x05c6be },
  mali:     { fjord: 0x38246b, wine: 0xe88306, aurora: 0xad216d },
  fae:      { fjord: 0x83ba40, wine: 0x412056, aurora: 0xf345a2 },
  pelagia:  { fjord: 0x7463eb, wine: 0xff236b, aurora: 0x9cff20 },
  axiom:    { fjord: 0x195857, wine: 0xe52e4c, aurora: 0x4654ec },
  plain:    { fjord: 0xf0d4ae, wine: 0xb01e59, aurora: 0x8963e3 },
} satisfies Record<QueenDesign['regalia'], Record<Gown, number>>

// The three saved hair choices drive different materials on Dee and Stella.
export const trims = {
  hair: { copper: 0xb55832, silver: 0xd7e4f1, raven: 0x141222 },
  axiom: { copper: 0xcd6533, silver: 0xeee7d9, raven: 0x403853 },
  pelagia: { copper: 0xff62ac, silver: 0xe6ffff, raven: 0x3945a3 },
} satisfies Record<'hair' | 'axiom' | 'pelagia', Record<QueenDesign['wig'], number>>

// Vertical centre and height in world units. Test a complete orbit and a full
// turn so the caption and age buttons stay clear of the largest ornaments.
type Frame = [centre: number, height: number]
type Fitting = Partial<Record<Age, Frame>>
const adjustments: Partial<Record<QueenDesign['regalia'], Fitting>> = {
  fjord: { 2: [1.22, 4.12], 3: [1.9, 6.49] },
  horizon: { 2: [1.29, 4.27], 3: [1.64, 5.96] },
  japan: { 2: [1.11, 3.79], 3: [1.49, 5.35] },
  mexicana: { 2: [1.15, 4.05], 3: [1.61, 6.05] },
  china: { 0: [1.22, 4.1], 1: [1.23, 4.14], 2: [1.33, 4.45], 3: [1.58, 5.32] },
  india: { 2: [1.19, 4.14], 3: [1.8, 6.14] },
  france: { 1: [1.2, 4.08], 2: [1.2, 4.22], 3: [1.61, 6.01] },
  atlantis: { 0: [1.29, 3.89], 1: [1.37, 4.1], 2: [1.38, 4.25], 3: [1.81, 6.01] },
  greece: { 2: [1.23, 4.27], 3: [1.76, 6.74] },
  persia: { 2: [1.22, 4.17], 3: [1.94, 6.83] },
  woodland: { 2: [1.19, 4.08], 3: [1.79, 6.12] },
  arctic: { 2: [1.19, 4.05], 3: [1.39, 5.53] },
  rus: { 2: [1.23, 4.22], 3: [1.57, 6.52] },
  morocco: { 2: [1.22, 4.11], 3: [1.71, 5.8] },
  amazons: { 1: [1.2, 4.07], 2: [1.27, 4.31], 3: [1.68, 6.08] },
  andes: { 2: [1.26, 4.24], 3: [1.71, 6.38] },
  mali: { 0: [1.22, 4.14], 1: [1.22, 4.15], 2: [1.4, 4.72], 3: [1.74, 6.01] },
  fae: { 0: [1.36, 4.08], 1: [1.4, 4.25], 2: [1.42, 4.48], 3: [1.9, 6.11] },
  pelagia: { 0: [1.45, 4.13], 1: [1.46, 4.17], 2: [1.58, 4.81], 3: [1.64, 5.39] },
  axiom: { 0: [1.39, 4.27], 1: [1.38, 4.29], 2: [1.58, 4.97], 3: [1.8, 6.53] },
}
const regular: Frame = [1.13, settings.camera.inspection]
const legend: Frame = [1.44, settings.camera.legend * 1.11]
export const fittingPitch = 0.119
export const fitting = (court: QueenDesign['regalia'], age: Age) =>
  adjustments[court]?.[age] ?? (age === 3 ? legend : regular)

// A full turn must clear the wardrobe panel, caption and stage controls. The
// width follows .tailor in style.css. Keep an inset inside both screen edges.
export const spanRatios = [0.76, 0.8, 0.94, 1.14] as const
export function wardrobeView(court: QueenDesign['regalia'], age: Age, width: number, height: number) {
  const [centre, span] = fitting(court, age)
  if (!adjustments[court])
    return { x: age === 3 && width >= 960 ? -0.94 : 0, y: centre, height: span }

  const panel = Math.min(360, 0.31 * width)
  const space = Math.max(1, width - panel - 2 * (width * 0.022 + 12))
  // Artwork is fitted on a 720p display with 130 px reserved for the lower controls.
  const horizontal = (spanRatios[age] * height) / space
  const vertical = ((720 - 260) / 720) * (height / Math.max(240, height - 260))
  const fitted = span * Math.max(1, horizontal, vertical)
  return { x: -(panel * fitted) / (2 * height), y: centre, height: fitted }
}
