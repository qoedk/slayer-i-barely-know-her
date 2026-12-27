import { TorusGeometry } from 'three'
import { Batch } from './craft'

// Rigid joints stay inside the two existing shadow batches. The renderer rotates
// the lever about its bearing in response to the simulation's attack tick.
const tyre = new TorusGeometry(0.3, 0.051, 4, 10)
export const flanks = [-1, 1]
export function carriage(frame: number, metal: number, team: number) {
  const g = new Batch(),
    arm = new Batch()
  for (const s of flanks) {
    const x = 0.43 * s
    g.box([x, 0.45, 0], [0.15, 0.2, 1.96], frame)
    g.box([x, 0.56, 0], [0.167, 0.04, 1.99], team)
    for (const f of flanks) {
      const z = 0.64 * f
      if (s > 0) g.box([0, 0.35, z], [1.41, 0.108, 0.108], metal)
      g.add(tyre, metal, [0.627 * s, 0.35, z], [1, 1, 1], [0, Math.PI / 2, 0])
      for (let j = 0; j < 3; j++)
        g.box([0.627 * s, 0.35, z], [0.07, 0.59, 0.056], frame, [(j * Math.PI) / 3, 0, 0])
      g.rod([0.56 * s, 0.35, z], [0.724 * s, 0.35, z], 0.109, team, 0.073, 6)
      g.box([x, 0.455, 0.857 * f], [0.18, 0.24, 0.125], metal)
      g.box([x, 0.887, f * 0.31], [0.126, 1.064, 0.153], frame, [-f * 0.655, 0, 0])
    }
    g.rod([0.36 * s, 1.29, 0], [0.57 * s, 1.29, 0], 0.18, metal, 0.147, 8)
    g.rod([0.57 * s, 1.29, 0], [0.606 * s, 1.29, 0], 0.095, team, 0.095, 6)
  }
  for (let i = -3; i <= 3; i++) g.box([0, 0.414, i * 0.236], [0.772, 0.112, 0.206], i % 2 ? frame : 0x653a2b)
  g.rod([-0.45, 1.29, 0], [0.45, 1.29, 0], 0.077, metal)
  g.rod([-0.39, 0.617, -0.77], [0.39, 0.617, -0.77], 0.098, metal)
  for (let i = -2; i <= 2; i++)
    g.rod([i * 0.081 - 0.034, 0.617, -0.77], [i * 0.081 + 0.034, 0.617, -0.77], 0.113, 0xecc88a, 0.113, 6)
  return { g, arm }
}

export function throwingBeam(arm: Batch, frame: number, metal: number) {
  arm.box([0, 0.126, -0.19], [0.145, 0.147, 1.831], frame, [0.58, 0, 0])
  for (const z of [-0.7, -0.57, 0.428])
    arm.box([0, -z * 0.655, z], [0.174, 0.177, 0.084], metal, [0.58, 0, 0])
  arm.rod([0, 0.53, -0.92], [0, 0.695, -0.92], 0.116, metal, 0.316, 9)
}
export function pivot(g: Batch, arm: Batch) {
  const base = g.mesh(),
    lever = arm.mesh()
  lever.name = 'throwing-arm'
  lever.position.y = 1.29
  base.add(lever)
  return base
}

export function quiver(g: Batch, caseColour: number, feather: number, compact: boolean) {
  g.rod([0.1, 0.414, -0.252], [0.347, 1.112, -0.318], 0.086, caseColour, 0.136, 6)
  g.rod([0.325, 1.047, -0.31], [0.347, 1.112, -0.318], 0.144, 0xffcb70, 0.144, 6)
  for (let j = -1; j <= 1; j++) {
    const x = 0.449 + j * 0.088
    g.rod([0.34 + j * 0.074, 1.09, -0.326], [x, 1.386, -0.344], 0.019, 0x623320, 0.019, 3)
    g.box([x, 1.372, -0.344], [0.052, compact ? 0.118 : 0.157, 0.056], feather, [0, 0, -0.39])
  }
  g.box([0, 0.635, 0.224], [0.083, 0.637, 0.048], caseColour, [0, 0, -0.7])
}

// A drawn shaft, with limbs canted across the view so the bow reads from above.
export function recurve(g: Batch, timber: number, tip: number, span = 0.72, cant = 0.35) {
  for (const s of flanks) {
    const x = -0.31 + s * cant,
      y = 0.81 + s * span
    g.rod(
      [-0.31, 0.81, 0.56],
      [-0.31 + s * cant * 0.54, 0.81 + s * span * 0.54, 0.5],
      0.059,
      timber,
      0.043,
      5,
    )
    g.rod([-0.31 + s * cant * 0.54, 0.81 + s * span * 0.54, 0.5], [x, y, 0.21], 0.046, timber, 0.029, 5)
    g.rod([x, y, 0.21], [x + s * 0.021, y + s * 0.067, 0.29], 0.035, tip, 0.02, 4)
    g.rod([x, y, 0.21], [0.12, 0.8, 0.165], 0.012, 0xffe6bc, 0.012, 3)
  }
  g.rod([0.12, 0.8, 0.165], [-0.57, 0.82, 0.8], 0.021, 0xf4bc70, 0.021, 4)
  g.rod([-0.57, 0.82, 0.8], [-0.69, 0.82, 0.91], 0.061, tip, 0, 4)
}
