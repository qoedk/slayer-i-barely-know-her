import * as T from 'three'
import { Sculpt, gold, glint, type P } from './sculpt'

export function bobCut(head: T.Group, wig: 'copper' | 'silver' | 'raven') {
  // The cut follows the head, with a square fringe and two flared side panels.
  const bob = new Sculpt()
  const tone = new T.Color({ raven: 0x191528, copper: 0x973b20, silver: 0xb9b9cf }[wig])
  const strand = (angle: number, v: number): P => {
    const radius = 11.6 + 2.85 * (1 - v) ** 2 + 0.18 * Math.cos(angle * 48)
    return [
      Math.sin(angle) * radius,
      -13.6 + 23 * v + 1.8 * Math.cos(angle) * (1 - v),
      Math.cos(angle) * radius * 0.9 - 0.8,
    ]
  }
  const silk = new T.Color()
  bob.surface(
    160,
    20,
    (u, v) => strand(0.94 + u * (Math.PI * 2 - 1.88), v),
    (u, v) =>
      silk.copy(tone).multiplyScalar(1.1 + 0.45 * Math.sin(u * 82 * Math.PI) + 0.76 * Math.sin(v * Math.PI)),
  )
  for (const side of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const a = side * (0.94 + i * 0.103)
      bob.line([strand(a, 0), strand(a, 0.42), strand(a, 1)], 0.82, tone, 8)
      for (const t of [0.07, 0.14])
        bob.line([strand(a, t), strand(a, t + 0.038)], 0.88, i % 2 ? gold : glint, 8, 2)
    }
  }
  for (let i = -12; i <= 12; i++) {
    const a = i / 12
    bob.line(
      [
        [9.5 * a, 5.85 - 0.5 * a * a, 8.55 - 3.85 * a * a],
        [9.9 * a, 8, 8.35 - 3.92 * a * a],
        [8 * a, 10, 5.8],
      ],
      [0.55, 0.82, 1],
      i % 2 ? tone : silk.copy(tone).multiplyScalar(1.6),
      7,
    )
  }
  bob.addTo(head).name = 'bob'
}
export function crown(head: T.Group, upper: T.Group, age: number) {
  const ornament = new Sculpt(),
    collar = new Sculpt()
  const blue = 0x116584
  for (let n = 0; n < 5; n++) {
    const arc = (a: number): P => [
      Math.sin(a) * (12 + n * 0.94),
      80 - n * 1.27 - Math.cos(a) * 3.2,
      Math.cos(a) * (12.5 + n * 1.12) + 1.7,
    ]
    collar.line(
      Array.from({ length: 21 }, (_, j) => arc((j - 10) * 0.15)),
      0.86,
      n % 2 ? blue : glint,
      7,
    )
  }
  // A backward rake, flat top and stepped gold rims keep the silhouette clear at map scale.
  const height = 11 + age * 1.65
  const shell = (u: number, v: number, pad = 0): P => {
    const a = u * Math.PI * 2
    return [
      Math.sin(a) * (11.8 + 3.3 * v + pad),
      7.15 + height * v,
      Math.cos(a) * (10.15 + 2 * v + pad) - 0.25 - 4.3 * v,
    ]
  }
  ornament.surface(72, 10, shell, 0x114873, true)
  ornament.ball([0, 7.15 + height, -4.55], [15.2, 0.87, 12.15], blue, 48)
  for (const [start, width, colour] of [
    [0, 0.095, gold],
    [0.12, 0.095, 0xad5038],
    [0.23, 0.04, glint],
    [0.9, 0.08, gold],
    [0.98, 0.03, glint],
  ] as const)
    ornament.surface(72, 3, (u, v) => shell(u, start + width * v, 0.29), colour, true)
  for (let i = -5 - age; i <= 5 + age; i++) {
    const a = i / 24
    ornament.line(
      [shell(a, 0.29, 0.26), shell(a, 0.4, 0.29), shell(a, 0.62, 0.26)],
      [0.13, 0.64, 0.03],
      i % 2 ? gold : 0x2ba4a6,
      7,
    )
  }
  ornament.line([shell(0, 0, 0.6), shell(0, 0.55, 0.6), shell(0, 1, 0.6)], 0.69, gold)
  ornament.ball([0, 9.3, 10.6], [2.65, 2.65, 0.8], glint, 24)
  ornament.ball([0, 9.3, 11.24], [1.94, 1.94, 0.56], 0xdf5d1c, 24)
  if (age === 3)
    for (let j = -12; j <= 12; j++) {
      const a = j * 0.121
      collar.line(
        [
          [0, 61, -15],
          [Math.sin(a) * 43, 62 + Math.cos(a) * 55, -19],
          [Math.sin(a) * 58, 65 + Math.cos(a) * 65, -20],
        ],
        [1.7, 3.7, 0.25],
        j % 2 ? blue : gold,
        8,
      )
    }
  collar.addTo(upper)
  ornament.addTo(head)
}
