import { type Group, type Mesh, Sphere, Vector3 } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, cream, gold, glint, tau, type Era, type P } from './sculpt'
const pink = 0xd71f67,
  teal = 0x037879,
  blue = 0x19267c
export const indiaColours = [0xf59816, pink, teal, blue] as const
export function jasmine(upper: Group, head: Group, age: Era, wig: QueenDesign['wig']) {
  const g = new Sculpt(),
    hair = { raven: 0x1e1120, copper: 0x793222, silver: 0xc2b7c5 }[wig]
  g.ball([0, 5, -4], [12, 9, 11], hair)
  g.ball([0, 1, -12], [10, 10, 9], hair)
  for (const s of [-1, 1]) {
    g.ball([s * 9, 2, -5], [4, 9, 7], hair)
    for (let j = 0; j < 7; j++) {
      const a = j * 0.45
      g.ball([s * (8 + 3 * Math.sin(a)), 8 - j * 2.7, -10], [2.2, 2.1, 2.2], cream)
    }
    g.line(
      [
        [0, 8, 10],
        [s * 6, 7, 9],
        [s * 11, 5, 4],
      ],
      0.71,
      gold,
    )
    g.ball([s * 11, -5, 2], [2, 3.8, 2], gold)
    g.ball([s * 11, -7, 4], [1.32, 1.81, 1.36], pink)
  }
  g.ball([0, 6, 11], [1.75, 2, 1.01], gold)
  if (age === 1) {
    g.ball([0, 8, -4], [13, 7.36, 12], pink)
  }
  if (age >= 2)
    for (let j = -4; j <= 4; j++) {
      const h = 26 - Math.abs(j) * 3
      g.line(
        [
          [j * 2, 9, 4],
          [j * 3, 15, 4],
          [j * 4, h, 0],
        ],
        [1.5, 2.6, 0.52],
        gold,
      )
      g.ball([j * 3, h - 2, 5], [1.88, 2.8, 1.1], j % 2 ? pink : 0x1bc5b1)
    }
  g.addTo(head)
  return age === 1 ? veil(upper, head) : undefined
}

// The crown of the veil is pinned to the bun. Let the lower edge follow
// the shoulders so a glance never drags the fabric through the hands.
function veil(upper: Group, head: Group) {
  const scarf = new Sculpt()
  scarf.surface(
    44, 24,
    (u, v) => {
      const t = Math.min(1, v / 0.53)
      const open = 0.79 + 1.21 * t * t * (3 - 2 * t)
      const a = open + u * (tau - open * 2)
      const r = 1.7 + 16 * Math.sqrt(1 - (1 - Math.min(1, 4.4 * v)) ** 2) +
        v * (15 + 1.62 * Math.cos(13 * a))
      return [r * Math.sin(a), 15 - v * 57, r * Math.cos(a) - 3.8 - v * 7]
    },
    (u, v) => u < 0.046 || u > 0.954 || v > 0.95 ? gold : pink,
  )
  const joint = scarf.addTo(upper)
  joint.name = 'garden-veil'
  joint.position.copy(head.position)
  const mesh = joint.children[0] as Mesh
  const p = mesh.geometry.getAttribute('position')
  const rest = p.clone()
  const at = new Vector3(), pin = new Vector3()
  mesh.geometry.boundingSphere = new Sphere(new Vector3(0, -12, -9), 60)
  return (time: number, step: number) => {
    const flutter = Math.sin(time * 2.45 - 0.45) * 1.12 + step * 2.4
    for (let i = 0; i < p.count; i++) {
      at.fromBufferAttribute(rest, i).multiply(head.scale)
      const w = Math.min(1, Math.max(0, (at.y + 13) / 18))
      pin.copy(at).applyQuaternion(head.quaternion)
      at.x += Math.max(0, -at.y / 42) ** 2 * flutter
      at.lerp(pin, w * w * (3 - 2 * w))
      p.setXYZ(i, at.x, at.y, at.z)
    }
    p.needsUpdate = true
    mesh.geometry.computeVertexNormals()
  }
}

export function indiaRobe(g: Sculpt, age: Era, skin: number, dye?: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.ball([0, 68, 0], [18, 14, 14], (dye ?? indiaColours[age]))
  g.surface(
    24,
    16,
    (u, v) => [(u - 0.5) * 12 + 26 * v - 13, 58 + v * 24, 12 + 4 * Math.sin(v * 3.14) + Math.sin(u * 19)],
    (u) => (u < 0.15 || u > 0.85 ? gold : age === 1 ? teal : pink),
    false,
  )
  for (let j = 0; j <= age; j++) {
    const pearls: P[] = []
    for (let k = -8; k <= 8; k++) pearls.push([k * 1.41, 76 + k * k * 0.085 - 2.2 * j, 17 - k * k * 0.12])
    g.line(pearls, 0.76, j % 2 ? cream : gold)
  }
  if (age >= 2) {
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const a = 0.57 + i * 0.39
        g.line(
          [
            [s * 13, 71, -8],
            [s * (15 + 21 * Math.sin(a)), 71 + 21 * Math.cos(a), -9],
          ],
          [1.42, 3.3],
          gold,
        )
        g.ball([s * (15 + 21 * Math.sin(a)), 71 + 21 * Math.cos(a), -8], [3.6, 4, 2.8], teal)
      }
  }
}
export function indiaSilk(age: Era, dye?: number) {
  const g = new Sculpt()
  g.surface(
    104,
    24,
    (u, v) => {
      const a = u * tau,
        r = 16 + (1 - v) ** 1.5 * (15 + age * 4) + 1.4 * Math.cos(21 * a)
      return [r * Math.sin(a), 2.6 + 58 * v, r * Math.cos(a) * 0.86 - (1 - v) * 5]
    },
    (u, v) =>
      v > 0.91 || v < 0.05 || Math.abs(v - 0.22) < 0.019
        ? gold
        : v < 0.2
          ? Math.sin(u * tau * 18) > 0.57
            ? gold
            : dye === undefined ? pink : teal
          : (dye ?? indiaColours[age]),
  )
  for (let i = 0; i < 18; i++) {
    const a = (tau * i) / 18
    g.ball([Math.sin(a) * 17, 58 + Math.sin(4 * a), Math.cos(a) * 14.9], [1.8, 2, 1.8], glint)
  }
  return g
}
export function peacock(upper: Group) {
  const fans = Array.from({ length: 19 }, (_, i) => {
    const g = new Sculpt(),
      a = (i - 9) * 0.133,
      h = 87 - Math.abs(i - 9) * 1.51
    g.line(
      [
        [0, 46, -22],
        [0, h + 30, -24],
        [0, h + 46, -24],
      ],
      [1, 6, 0.45],
      i % 2 ? teal : 0x089682,
    )
    g.line(
      [
        [0, 46, -20],
        [0, h + 25, -20],
      ],
      0.53,
      gold,
    )
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++)
        g.line(
          [
            [0, h + 17 + j * 4, -23],
            [s * 6, h + 23 + j * 4, -23],
          ],
          [1.1, 0.4],
          0x40b797,
        )
    for (const s of [-1, 1])
      for (const [r, c] of [
        [6.2, gold],
        [4.8, 0x24cee5],
        [3.3, blue],
      ] as const)
        g.ball([0, h + 35, -24 + s * (7 - r)], [r, r * 1.43, 1.5], c)
    const joint = g.addTo(upper, [0, 46, -22])
    joint.name = 'peacock-eye'
    return { joint, a }
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    for (const { joint, a } of fans)
      joint.rotation.z = a * (0.13 + 0.87 * reveal + 0.04 * flourish) + 0.025 * Math.sin(t * 2 + a * 3 + walk)
  }
}
