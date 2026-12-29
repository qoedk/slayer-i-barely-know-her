import { courtFor } from '../i18n/registry'
import type { Batch } from './craft'
import { courtCrest } from './fittings'
import { enamel as p, loop } from './storyProps'

export const posts = ['first', 'second', 'third'] as const
// The same three silhouettes mark the roads in the film and on the
// battlefield. The finials stay up even when nobody holds the ground.
export function finial(g: Batch, post: (typeof posts)[number]) {
  if (post === 'first') {
    // An anchor with a broad stock and two upturned flukes.
    loop(g, [0, 5.515, 0], 0.163, 0.071, p.light)
    g.rod([0, 4.26, 0], [0, 5.334, 0], 0.089, p.gold)
    g.box([0, 5.134, 0], [0.853, 0.118, 0.15], p.light)
    for (const i of [-1, 1]) {
      g.rod([0, 4.256, 0], [i * 0.519, 4.523, 0], 0.107, p.gold)
      g.rod([i * 0.519, 4.523, 0], [i * 0.619, 4.823, 0], 0.154, p.light, 0.029)
    }
  } else if (post === 'second') {
    // Two open leaves below the bud give the garden a forked outline.
    g.rod([0, 4.236, 0], [0, 5.162, 0], 0.081, p.gold)
    for (const i of [-1, 1]) {
      g.rock([i * 0.449, 4.598, 0], [0.273, 0.672, 0.195], p.jade, [0, 0, -i * 0.967])
      g.rod([0, 4.32, 0.128], [i * 0.856, 4.886, 0.128], 0.041, p.light, 0.011)
    }
    g.rock([0, 5.254, 0], [0.34, 0.596, 0.305], p.rose)
    g.rock([0, 5.277, 0.208], [0.145, 0.303, 0.11], p.light)
  } else {
    // The palace wall has three merlons and a closed gate.
    g.box([0, 4.654, 0], [1.328, 0.838, 0.558], p.gold)
    for (const i of [-1, 0, 1]) g.box([i * 0.543, 5.221, 0], [0.294, 0.423, 0.604], p.light)
    for (const i of [-1, 1]) {
      g.box([0, 4.463, i * 0.302], [0.443, 0.473, 0.093], p.plum)
      g.ball([0, 4.681, i * 0.302], [0.223, 0.236, 0.051], p.plum)
    }
  }
}

// Hang the owner's colours between the two spars of the real mast. The
// bare pole and both stays remain visible when the watch leaves.
export function mastCloth(g: Batch, owner: number) {
  const { theme, art } = courtFor(owner)
  g.box([0, 3.044, 0.139], [1.886, 1.438, 0.084], theme.field)
  for (const side of [-1, 1]) {
    g.box([side * 0.913, 3.044, 0.139], [0.084, 1.451, 0.094], theme.accent)
    g.box([0, 3.044 + side * 0.684, 0.139], [1.891, 0.083, 0.109], p.gold)
    g.rod([side * 0.771, 3.611, 0.161], [side * 0.771, 3.826, 0], 0.042, p.bronze)
  }
  courtCrest(g, art.architecture, 0, 2.992, 0.225, 0.445)
}
