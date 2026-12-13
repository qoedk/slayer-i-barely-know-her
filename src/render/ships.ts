import * as T from 'three'
import { ends, hull, shields } from './ship/hull'
import { rig } from './ship/sail'
import { gold, hemp, iron, ivory, pine, red, Shipyard, tar, tau, type Point } from './ship/yard'

function coil(yard: Shipyard, x: number, y: number, z: number, radius: number) {
  const rope: Point[] = []
  for (let i = 0; i <= 42; i++) {
    const a = (tau * i) / 12
    const r = radius * (0.29 + (0.71 * i) / 42)
    rope.push([x + r * Math.cos(a), y, z + 0.93 * r * Math.sin(a)])
  }
  yard.curl(rope, 0.016, hemp, false, 54)
}

// Both boats are centred at the waterline, bow pointing along local -X.
export function longship(): T.Group {
  const yard = new Shipyard()
  hull(yard, false)
  shields(yard)
  ends(yard)
  rig(yard)
  coil(yard, -2.5, 0.98, 0, 0.26)
  return yard.finish()
}

export function rowboat(): T.Group {
  const yard = new Shipyard()
  hull(yard, true)
  coil(yard, -0.34, 0.17, -0.097, 0.182)
  for (const side of [-1, 1]) {
    const z = side * 0.265
    yard.spar([-0.88, 0.296, z], [0.92, 0.296, z], 0.026, pine, 0.024)
    yard.spar([-0.55, 0.296, z], [-0.275, 0.296, z], 0.031, tar)
    yard.spar([0.4, 0.296, z], [0.47, 0.296, z], 0.035, gold, 0.036, true)
    yard.plank([0.36, 0.044, 0.116], [0.832, 0.296, z], red)
    yard.plank([0.053, 0.046, 0.117], [0.92, 0.296, z], ivory)
  }
  yard.spar([0.392, 0.138, 0], [0.392, 0.4, 0], 0.11, pine, 0.131)
  yard.spar([0.392, 0.37, 0], [0.392, 0.4, 0], 0.14, iron)
  yard.spar([0.392, 0.16, 0], [0.392, 0.19, 0], 0.121, iron)
  yard.spar([0.392, 0.4, 0], [0.392, 0.404, 0], 0.117, tar)
  yard.curl(
    [
      [0.392, 0.392, -0.131],
      [0.392, 0.526, 0],
      [0.392, 0.392, 0.131],
    ],
    0.012,
    iron,
  )
  return yard.finish()
}
