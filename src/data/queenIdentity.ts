import type { QueenDesign } from './queen'

// Measurements in the sculpt's own coordinates. These records describe individuals,
// independent of the faction's units, terrain, team colour and selectable cosmetics.
type Arm = -1 | 0 | 1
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
    | 'sunburst'
    | 'crescent'
    | 'gap'
    | 'crystal'
    | 'heart'
    | 'specs'
    | 'notch'
    | 'dimples'
    | 'cupid'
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
  // Which arm leads at each ceremony. Zero lets both hands leave the waist.
  lead?: [Arm, Arm, Arm, Arm]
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
  // A deliberate, level gaze, one raised brow and an upright, unhurried carriage.
  horizon: {
    outline: [10.2, 11.6, 0.84, 1.56, 1.05],
    cheek: [6.45, -0.31, 1.12],
    eye: [4.17, 0.95, 0.96, 0.37, 0.1, 0.12],
    brow: [0.29, 0.41, 0.83, -0.34],
    nose: [1.01, 0.89, 1.34, 0.94, 0.03],
    smile: [3.76, -3.54, 0.62, -0.16, 1.22, 0],
    detail: 'beautySpot',
    figure: [0.94, 0.9, 0.8, 0.97, 0.81, 0.89, 2.4],
    gesture: [-0.8, 3.25, 4.7, -0.21, 0.94],
    walk: [0.87, 0.87, 0.45, 0.73, -0.016, 0.69],
  },
  // Yumi takes short precise steps. A single dimple gives away her private amusement.
  japan: {
    outline: [9.8, 9.43, 0.93, 0.68, 1.14],
    cheek: [6.36, -1.23, 1.52],
    eye: [4.67, 0.87, 1.28, -0.06, 0.58, 0.31],
    brow: [-0.22, 0.65, 0.73, 0.76],
    nose: [1.17, -0.13, 0.58, 1.38, 0.09],
    smile: [3.96, -3.04, 1.17, -0.48, 0.96, 0.32],
    detail: 'dimple',
    figure: [0.9, 1, 1.1, 1.15, 0.94, 1.08, -1.1],
    gesture: [-1.42, -2.36, 5.6, -0.52, 0.89],
    walk: [0.68, 0.73, 0.77, 0.77, 0.014, 1.18],
  },
  // Reina keeps the market moving with a two-beat sway and a broad toothy smile.
  mexicana: {
    outline: [10.46, 10.96, 1.13, 1.23, 0.9],
    cheek: [5.87, -0.94, 1.55],
    eye: [4.16, 1.05, 1.19, 0.76, 0.4, -0.04],
    brow: [0.21, 0.42, 1.17, 0.6],
    nose: [1.45, 0.41, 1.17, 1.34, -0.13],
    smile: [5.24, -3.06, 1.52, 0.13, 1.12, 1.05],
    detail: 'laughLines',
    figure: [1.08, 1.17, 1.04, 1.22, 1.16, 1.19, 0.76],
    gesture: [3.31, 4.24, 2.38, 0.56, 1.21],
    walk: [1.12, 1.03, 1.46, 1.38, 0.06, 1.23],
  },
  // Jade takes the measure of a petition at a glance and dismisses it with two fingers.
  china: {
    outline: [9.46, 10.96, 0.97, 1.66, 0.86],
    cheek: [6.02, -0.64, 1.35],
    eye: [4.57, 0.96, 1.23, 0.42, 0.71, -0.34],
    brow: [0.49, -0.47, 0.94, 1.04],
    nose: [1.22, 0.57, 1.49, 1.33, -0.24],
    smile: [3.57, -3.59, 0.48, 0.41, 0.83, 0.14],
    detail: 'browRing',
    figure: [1.08, 0.96, 0.93, 0.95, 1.1, 0.95, 1.47],
    gesture: [0.85, -1.47, -2.62, 0.42, 0.9],
    walk: [0.74, 1.23, 0.52, 0.76, -0.044, 0.83],
  },
  // Sari leads with a hip, then follows the invitation with a bright, off-centre grin.
  india: {
    outline: [10.58, 9.96, 0.84, 1.16, 0.98],
    cheek: [6.53, -1.52, 1.29],
    eye: [4.45, 1.03, 1.34, 0.14, -0.11, 0.22],
    brow: [0.79, 0.42, 1.03, -0.57],
    nose: [1.39, 0.31, 0.83, 1.15, 0.22],
    smile: [4.64, -3.01, 1.19, -0.49, 1.26, 0.55],
    detail: 'noseStud',
    figure: [1, 1.09, 1.15, 1.27, 1.03, 1.24, -0.19],
    gesture: [2.12, 2.77, -0.44, -0.38, 1.09],
    walk: [1.11, 0.91, 1.19, 1.06, 0.021, 1.32],
  },
  // Joan carries her chin high until the last instant of an extravagantly deep bow.
  france: {
    outline: [9.51, 11.67, 1.12, 1.67, 0.88],
    cheek: [5.75, -1.14, 0.86],
    eye: [4.19, 0.88, 1.14, -0.56, 0.54, -0.54],
    brow: [-0.26, 0.57, 0.97, 1.64],
    nose: [1.05, 1.1, 1.16, 0.89, -0.21],
    smile: [4.03, -3.67, 1.36, 0.62, 0.97, 0.45],
    detail: 'cleft',
    figure: [1.13, 1.11, 0.79, 1.06, 1.18, 0.99, 1.14],
    gesture: [0.5, 4.27, 2.05, 0.17, 0.98],
    walk: [0.91, 1.38, 1.13, 0.97, -0.091, 0.63],
  },
  // Aqua moves with the tide. Her pearl-tipped cheek fins flare just before she looks up.
  atlantis: {
    outline: [10.92, 10.76, 0.72, 1.42, 1.14],
    cheek: [6.79, -0.43, 1.66],
    eye: [4.92, 1.06, 1.52, 0.06, 0.49, 0.05],
    brow: [0.84, 0.82, 0.72, 0.49],
    nose: [0.95, -0.33, 0.39, 0.8, -0.11],
    smile: [4.18, -3.26, 0.77, -0.37, 1.53, 0],
    detail: 'fins',
    figure: [0.89, 0.87, 0.92, 1.13, 0.88, 1.06, 2.25],
    gesture: [-1.28, 5.75, -1.14, -0.63, 0.88],
    walk: [0.69, 0.65, 0.55, 1.38, 0.023, 0.82],
  },
  // Aphrodisiac turns every entrance into an ovation. She opens wide, then waits for applause.
  greece: {
    outline: [9.87, 10.94, 1.04, 1.52, 0.93],
    cheek: [5.81, -1.91, 1.04],
    eye: [4.28, 1.03, 0.97, 0.41, 0.06, 0.07],
    brow: [0.14, 0.85, 1.17, -0.23],
    nose: [1.16, 1.4, 1.99, 0.92, 0.04],
    smile: [4.07, -3.93, 0.86, 0.11, 1.16, 0.31],
    detail: 'sunburst',
    lead: [0, -1, 1, 0],
    figure: [1.21, 1.02, 0.97, 0.95, 0.87, 0.99, 1.38],
    gesture: [3.62, 5.63, 2.25, 0.33, 1.01],
    walk: [1.21, 1.07, 0.83, 1.18, -0.076, 0.92],
  },
  // A sidelong look precedes the sweep of her hand. She gives the garden just as much attention as the visitor.
  persia: {
    outline: [10.36, 9.76, 0.82, 1.3, 1.16],
    cheek: [6.68, -1.47, 1.15],
    eye: [4.72, 0.95, 1.11, -0.28, 0.21, 0.59],
    brow: [-0.03, -0.81, 0.74, 0.91],
    nose: [1.24, 0.65, 0.93, 1.25, 0.29],
    smile: [3.52, -3.18, 0.93, 0.61, 1.32, 0],
    detail: 'crescent',
    lead: [-1, -1, 0, 1],
    figure: [0.89, 0.94, 1.04, 1.32, 1.16, 1.1, 0.15],
    gesture: [-1.53, 0.12, 3.54, -0.42, 0.92],
    walk: [0.84, 0.72, 0.54, 1.3, -0.023, 0.71],
  },
  // Autumn catches every rustle. A bright look round is followed by a low, welcoming wave.
  woodland: {
    outline: [10.19, 10.41, 1.22, 0.96, 0.87],
    cheek: [5.41, -1.89, 1.36],
    eye: [4.12, 0.87, 1.49, -0.05, 0.07, -0.12],
    brow: [0.69, 0.21, 0.86, 0.23],
    nose: [1.44, 0.06, 0.56, 1.29, -0.12],
    smile: [4.38, -3.3, 1.37, 0.29, 1.13, 0.83],
    detail: 'gap',
    lead: [1, 0, -1, 1],
    figure: [1.08, 1.17, 1.23, 1.04, 0.95, 1.21, -1.13],
    gesture: [1.32, -1.13, -1.57, -0.09, 1.18],
    walk: [1.31, 1.11, 0.9, 0.86, 0.036, 1.17],
  },
  // Aurora watches the horizon with a steady chin. Her shoulders settle over her feet before she turns.
  arctic: {
    outline: [10.01, 10.05, 1.09, 1.01, 1.06],
    cheek: [6.36, -0.58, 1.56],
    eye: [4.42, 0.98, 1.07, -0.3, -0.09, 0.13],
    brow: [-0.09, -0.6, 1.02, 0.37],
    nose: [1.14, 0.87, 1.03, 1.21, -0.14],
    smile: [3.77, -3.61, 0.64, -0.28, 1.11, 0.19],
    detail: 'crystal',
    lead: [0, 1, -1, 0],
    figure: [1.08, 1.22, 1.2, 1.08, 0.98, 1.24, -1.67],
    gesture: [0.31, 1.41, 1.17, -0.16, 1.19],
    walk: [1.23, 0.85, 0.56, 0.74, 0.082, 0.53],
  },
  // Catherine marks time with her wrists, then offers a gloved hand and the smallest of nods.
  rus: {
    outline: [9.37, 11.06, 0.87, 1.15, 0.84],
    cheek: [6.88, -1.59, 1.07],
    eye: [4.27, 0.92, 1.18, 0.11, 0.34, -0.23],
    brow: [0.44, 0.73, 0.82, 0.56],
    nose: [0.97, 0.77, 1.31, 1.09, 0.21],
    smile: [3.62, -3.93, 0.84, -0.41, 1.36, 0.08],
    detail: 'heart',
    lead: [-1, 1, 0, 0],
    figure: [0.94, 0.84, 0.82, 1.03, 1.08, 0.94, 1.53],
    gesture: [-0.86, 2.52, 4.87, 0.51, 0.88],
    walk: [0.77, 1.16, 1.21, 0.97, -0.082, 1.1],
  },
  // Casablanca studies the room over her mint spectacles, offers a seat, then draws the guest towards her.
  morocco: {
    outline: [10.42, 10.36, 0.98, 1.21, 1.13],
    cheek: [5.87, -1.23, 1.39],
    eye: [4.58, 0.94, 1.03, 0.32, 0.21, 0.33],
    brow: [0.32, -0.43, 0.94, 1.11],
    nose: [0.92, 0.46, 0.7, 1.51, -0.23],
    smile: [4.17, -3.69, 1.09, 0.73, 1.07, 0.41],
    detail: 'specs',
    lead: [1, -1, 1, 0],
    figure: [1.21, 1.11, 1.16, 1.27, 1.13, 0.99, 0.56],
    gesture: [1.76, 2.1, 1.22, 0.18, 1.11],
    walk: [1.08, 0.88, 0.36, 1.23, 0.031, 0.88],
  },
  // Hippolyta takes the starting line. The one lifted eyebrow and grin anticipate a challenge.
  amazons: {
    outline: [10.22, 10.02, 1.15, 1.33, 0.77],
    cheek: [5.75, -1.47, 0.93],
    eye: [4.54, 1.08, 0.99, -0.36, 0.06, 0.02],
    brow: [-0.42, 0.16, 1.39, 0.85],
    nose: [1.37, 0.35, 1.24, 0.93, 0.32],
    smile: [4.71, -3.22, 1.02, -0.52, 0.87, 0.76],
    detail: 'notch',
    lead: [0, 0, 0, 0],
    figure: [1.31, 1.08, 0.95, 0.94, 1.02, 1.09, 0.67],
    gesture: [0.92, 1.77, 1.83, -0.21, 1.24],
    walk: [1.29, 1.33, 1.03, 1.14, 0.083, 1.12],
  },
  // Llama springs up the terraces carrying her shawl. Both cheeks crease when she laughs.
  andes: {
    outline: [10.83, 9.78, 0.79, 0.78, 0.85],
    cheek: [6.02, -1.16, 1.81],
    eye: [4.48, 1.03, 1.21, 0.17, -0.18, 0.08],
    brow: [0.48, 0.21, 0.92, -0.31],
    nose: [1.28, -0.16, 0.71, 1.32, -0.22],
    smile: [4.58, -3.26, 1.76, -0.17, 0.96, 1.03],
    detail: 'dimples',
    lead: [-1, 0, 1, 0],
    figure: [1.08, 0.94, 0.88, 1.19, 1.02, 1.16, 0.37],
    gesture: [0.83, 1.64, 4.14, 0.42, 0.98],
    walk: [0.79, 0.87, 1.51, 0.85, -0.038, 1.39],
  },
  // Sahara has an unhurried stride. She weighs an offer with one hand and answers with both.
  mali: {
    outline: [9.92, 11.44, 1.04, 1.28, 1.08],
    cheek: [6.68, -0.46, 1.02],
    eye: [4.74, 0.94, 0.85, -0.37, 0.11, -0.29],
    brow: [0.57, -0.29, 1.31, -0.58],
    nose: [1.04, 0.64, 1.13, 1.26, 0.2],
    smile: [4.53, -3.76, 0.66, 0.42, 1.33, 0],
    detail: 'cupid',
    lead: [1, -1, 0, 0],
    figure: [1.18, 0.97, 1.03, 0.96, 1.08, 1.02, 2.1],
    gesture: [2.18, 4.32, 0.69, -0.39, 0.93],
    walk: [1.03, 1.31, 0.53, 1.21, -0.062, 0.74],
  },
  // Polly pauses to judge each flower, tips forward and springs back as the pollen takes flight.
  fae: {
    outline: [10.38, 8.71, 0.69, 0.97, 1.26],
    cheek: [6.23, -1.34, 1.79],
    eye: [4.51, 1.09, 1.4, 0.69, 0.35, 0.21],
    brow: [-0.08, 0.83, 0.68, 0.44],
    nose: [0.91, -0.44, 0.44, 1.04, -0.11],
    smile: [3.58, -2.36, 1.08, -0.32, 0.82, 0.49],
    detail: 'petals',
    lead: [1, 0, -1, 0],
    figure: [0.86, 0.94, 1.14, 1.38, 0.83, 1.16, -0.84],
    gesture: [-1.71, 3.48, 1.86, 0.49, 0.82],
    walk: [0.68, 0.64, 1.84, 1.26, 0.092, 1.32],
  },
}
