import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, gold, glint, cream, tau, type Era } from './sculpt'
export { Sculpt, gold, glint, cream, tau, type Era, type Group }
export const sides = [-1, 1]
export type Dyes = readonly [number, number, number, number]
type Cut = { width: Dyes; pleats: number; sweep: number; tier: number; hem?: number }
// One articulated skeleton for every reveal. Courts supply their own millinery,
// textiles, silhouette and companion rig.
export function tailoring(
  dyes: Dyes,
  cut: Cut,
  milliner: (g: Sculpt, age: Era, hair: number) => void,
  collar: (g: Sculpt, age: Era) => void,
  pattern: (u: number, v: number, age: Era) => number,
) {
  function wig(head: Group, age: Era, shade: QueenDesign['wig']) {
    const g = new Sculpt(),
      hair = { raven: 0x201529, copper: 0x913716, silver: 0xe6d6c1 }[shade]
    g.ball([0, 5, -4], [13, 10, 12], hair)
    g.ball([0, 0, -10], [12, 11, 8], hair)
    milliner(g, age, hair)
    g.addTo(head)
  }
  function robe(g: Sculpt, age: Era, skin: number) {
    g.ball([0, 79, 1], [7, 10, 7], skin)
    g.ball([0, 68, 0], [18, 15, 14], dyes[age])
    collar(g, age)
  }
  function skirt(age: Era) {
    const g = new Sculpt(),
      hem = age === 3 ? (cut.hem ?? 3) : 3
    g.surface(
      96,
      32,
      (u, v) => {
        const a = tau * u,
          r =
            16 +
            (cut.width[age] - 16) * (1 - v) ** (age === 1 ? 1.52 : cut.sweep) +
            1.4 * Math.cos(a * cut.pleats) +
            (age > 1 ? cut.tier * (1 - ((v * 3) % 1)) : 0)
        return [r * Math.sin(a), hem + (59 - hem) * v, 0.83 * r * Math.cos(a) - (1 - v) * age * 2]
      },
      (u, v) => (v > 0.925 || v < 0.043 ? (age ? gold : cream) : pattern(u, v, age)),
      true,
    )
    return g
  }
  return { wig, robe, skirt }
}
export function quadruped(colour: number, trim: number, details: (g: Sculpt) => void, neck = 0) {
  const g = new Sculpt()
  g.ball([0, 0, 0], [7, 7, 13], colour)
  g.line(
    [
      [0, 0, 6],
      [0, 6 + neck * 0.5, 9],
      [0, 9 + neck, 13],
    ],
    [5.3, 5, 4.24],
    colour,
  )
  g.ball([0, 9 + neck, 13], [5, 5, 5], colour)
  g.ball([0, 7 + neck, 17], [3, 2.52, 3.8], colour)
  g.ball([0, 7.9 + neck, 20], [1.68, 1.14, 1], 0x21172c)
  for (const s of sides) {
    g.ball([s * 3.1, 10 + neck, 16.7], [0.94, 1.17, 1.02], 0x171420)
    g.line(
      [
        [s * 3, 11 + neck, 12],
        [s * 5, 16 + neck, 11],
      ],
      [2.5, 0.4],
      colour,
    )
  }
  details(g)
  return (parent: Group) => {
    const root = g.addTo(parent)
    const legs = sides.flatMap((s) =>
      sides.map((d) => {
        const l = new Sculpt()
        l.line(
          [
            [0, 0, 0],
            [0, -6, 1.9 * d],
            [0, -12, 0],
          ],
          [2.63, 1.83, 1.44],
          colour,
        )
        l.ball([0, -12, 1], [1.96, 2, 2.7], trim)
        const j = l.addTo(root)
        j.position.set(4 * s, -1, 7 * d)
        return { j, d, s }
      }),
    )
    return {
      root,
      stride(t: number) {
        for (const { j, d, s } of legs) j.rotation.x = 0.58 * Math.sin(t * 7 + s + d)
      },
    }
  }
}
export function orbit(root: Group, t: number, reveal: number, r = 64) {
  const a = 1.49 - (t * tau) / 7
  root.position.set(r * Math.sin(a), 78 - 43 * Math.cos(a) + 4 * Math.sin(t * 4), 61 * Math.cos(a))
  root.rotation.set(-0.31 * Math.sin(a), a - Math.PI / 2, 0.11 * Math.cos(t * 3), 'YXZ')
  root.scale.setScalar(reveal)
  return a
}
