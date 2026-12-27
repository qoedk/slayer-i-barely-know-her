import type { QueenDesign } from './queen'

// Measurements in the sculpt's own coordinates. These records describe individuals,
// independent of the faction's units, terrain, team colour and selectable cosmetics.
export interface Identity {
  outline: [width: number, chinHeight: number, jaw: number, projection: number, roundness: number]
  cheek: [centre: number, height: number, lift: number]
  eye: [spacing: number, width: number, opening: number, slant: number, level: number, gaze: number]
  brow: [rise: number, peak: number, thickness: number, leftLift: number]
  nose: [width: number, length: number, bridge: number, tip: number, lean: number]
  smile: [width: number, level: number, curl: number, arch: number, fullness: number, teeth: number]
  detail:
    | 'freckles'
    | 'beautySpot'
    | 'dimple'
    | 'cleft'
    | 'laughLines'
    | 'browRing'
    | 'noseStud'
    | 'fins'
    | 'petals'
  // Tailor both sleeves and all layers of the gown to the same body.
  figure: [
    shoulders: number,
    ribs: number,
    waist: number,
    hip: number,
    hem: number,
    depth: number,
    neck: number,
  ]
  gesture: [elbow: number, reach: number, wrist: number, palm: number, arm: number]
  walk: [stance: number, step: number, bounce: number, turn: number, lean: number, focus: number]
}

export const identities: Partial<Record<QueenDesign['regalia'], Identity>> = {
  // Yrsa plants both feet and looks into the wind. She smiles first with one corner.
  fjord: {
    outline: [10.33, 10.1, 1.12, 1.05, 0.86],
    cheek: [5.95, -1.6, 1.13],
    eye: [4.67, 0.99, 1.04, -0.44, 0.12, -0.18],
    brow: [0.12, -0.21, 1.16, 0.86],
    nose: [1.32, 0.19, 0.74, 1.24, -0.25],
    smile: [4.94, -3.09, 1.43, 0.48, 0.96, 0.64],
    detail: 'freckles',
    figure: [1.24, 1.18, 1.12, 1.03, 0.94, 1.1, -0.56],
    gesture: [1.7, 1.2, -3.4, 0.11, 1.12],
    walk: [1.21, 1.16, 0.84, 1.16, 0.052, 0.96],
  },
}
