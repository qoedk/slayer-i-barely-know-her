import { settings, type Age } from './harbour'
import type { QueenDesign } from './queen'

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
