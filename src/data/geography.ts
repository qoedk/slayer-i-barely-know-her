import type { ports } from './waterfront'

// Local coordinates. Each bank runs from the outer headland down to the
// inner beach. The central channel stays open for the two working boats.
type Bank = readonly [extent: number, inner: number, cliff: number]
type Walk = readonly [x: number, end: number]
type Plot = readonly [x: number, z: number, yaw: number]
function seat(x: number, z: number, lift: number, west: Bank, east: Bank, plots: [Plot, Plot, Plot], walks: Walk[] = []) {
  const stairs = { foot: -2, top: z + 2.65, door: z + 2.4, count: Math.ceil(lift / .23) }
  return { hall: { x, z }, lift, west, east, plots, walks, stairs }
}
export type Geography = ReturnType<typeof seat>
export const geography = {
  fae: seat(3.2, -7.5, 1.4, [4, 1, .6], [1, 0, 0],
    [[-11.4, 1.2, .92], [-2.5, -9.1, .46], [9.6, -9, -.48]]),
  pelagia: seat(3.4, -6.1, 0, [8, 5, 0], [5, 1, .4],
    [[-11.2, 4.7, 1.28], [-11, .3, .7], [9, -9.4, -.4]], [[-8.8, 4.8]]),
  axiom: seat(3.8, -8, 2, [1, 0, 0], [1, 0, 0],
    [[-10.4, -8.7, .8], [-2.4, -9, .38], [9.6, -8, -.76]]),
  // Two high walls close around the royal landing.
  fjord: seat(3.54, -5.51, 0, [10, 4, 3.6], [9, 3, 2.8],
    [[-11.6, 5, 1.25], [-3, -9, .23], [11, 4, -1.2]]),
  horizon: seat(3.54, -5.51, 0, [8, 6, 0], [1, 0, 0],
    [[-11.2, 4.5, 1.1], [-11, .3, .7], [8.7, -9.4, -.4]], [[-8.8, 4.8]]),
  japan: seat(3.4, -8, 2.3, [5, 1, 1.6], [1, 0, 0],
    [[-11.5, 1, .9], [-2.4, -9, .52], [9.5, -9, -.55]]),
  mexicana: seat(3, -6.9, 1.25, [2, 0, 0], [9, 6, 0],
    [[-7, -8.8, .38], [-2.4, -9.3, 0], [11.36, 5.3, -1.35]]),
  china: seat(4, -7.5, 0, [7, 2, 0], [7, 2, 0],
    [[-11.35, 3, 1.52], [-2, -8, .18], [11.35, 3, -1.52]]),
  india: seat(-3.3, -6, 0, [1, 0, 0], [9.8, 6, 0],
    [[2.3, -5, .15], [10.6, 1, -1.3], [10.6, 5.8, -1]], [[8.65, 5.1]]),
  france: seat(4, -8.2, 2.9, [1, 0, 0], [5, 0, 1.3],
    [[-7.9, -8.8, .57], [-2, -8.5, .4], [10.8, 1.3, -1.14]]),
  // Houses face across the lagoon from both horns of the crescent.
  atlantis: seat(3.4, -6, 0, [10, 6.8, 0], [10, 6.8, 0],
    [[-11, 5.9, 1.38], [-11, 1.2, 1.03], [11.6, 6.4, -1.3]], [[-9.2, 6.1], [8.36, 5.7]]),
  greece: seat(-3.4, -8.3, 2.5, [8, 4, 1.4], [1, 0, 0],
    [[-11.5, 3.7, 1.4], [2.4, -7.4, -.4], [6.9, -9.3, -.65]]),
  persia: seat(3.5, -8.6, 1.7, [1, 0, 0], [7, 3, .65],
    [[-8.8, -8.7, .52], [-3, -8.4, .24], [11.2, 3, -1.18]]),
  woodland: seat(-3.5, -6.8, 0, [10, 7, .8], [4, 2, 0],
    [[-11.45, 5.6, 1.6], [2, -8.6, -.48], [5.1, -4.8, -.23]], [[-8.9, 6.1]]),
  arctic: seat(-3, -5.7, 0, [6, 0, 2], [8.8, 4.5, 1.8],
    [[-11.8, 1.7, 1.1], [2, -8.7, -.26], [6, -7.3, -.6]]),
  rus: seat(3.8, -6.7, 0, [9.4, 3, 2.4], [2, 0, 0],
    [[-11.7, 5.6, 1.2], [-11.8, 1, 1.1], [8.7, -9.5, -.43]]),
  morocco: seat(3.1, -7.2, 1, [5.4, 4, 0], [9, 4, 2],
    [[-9.6, 1.2, 1.2], [-2.6, -8, .45], [11.2, 5, -1.05]]),
  amazons: seat(-3.3, -7.8, 1.6, [3, 1, 0], [10, 5, 2.6],
    [[2, -8.7, -.38], [11.2, 1.2, -1.2], [11.1, 5.7, -1.3]]),
  andes: seat(3.5, -8.8, 3.9, [1, 0, 0], [2, 0, 0],
    [[-8.7, -8.8, .75], [-2.6, -9.1, .38], [9.65, -8.6, -.73]]),
  mali: seat(3, -5.9, 0, [9, 6, 0], [4, 1, 0],
    [[-10, 5.4, 1.24], [-6.4, -8.7, .62], [-1.6, -9.4, .34]]),
} satisfies Record<keyof typeof ports, Geography>
