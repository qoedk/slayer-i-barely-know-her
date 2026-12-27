import { settings, type Age } from './harbour'
import type { QueenDesign } from './queen'

// Vertical centre and height in world units. Test a complete orbit and a full
// turn so the caption and age buttons stay clear of the largest ornaments.
type Frame = [centre: number, height: number]
type Fitting = Partial<Record<Age, Frame>>
const adjustments: Partial<Record<QueenDesign['regalia'], Fitting>> = {
  fjord: { 2: [1.22, 4.12], 3: [1.9, 6.49] },
}
const regular: Frame = [1.13, settings.camera.inspection]
const legend: Frame = [1.44, settings.camera.legend * 1.11]
export const fittingPitch = 0.119
export const fitting = (court: QueenDesign['regalia'], age: Age) =>
  adjustments[court]?.[age] ?? (age === 3 ? legend : regular)
