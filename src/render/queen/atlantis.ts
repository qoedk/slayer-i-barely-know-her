import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, cream, gold, glint, tau, type Era } from './sculpt'
const sea = 0x027e94,
  foam = 0x4dfde9,
  rose = 0xff4b91,
  night = 0x221f6b,
  pearl = 0xfff6f1
export const atlantisColours = [0x398759, sea, night, rose] as const
const sides = [-1, 1]
export function fins(head: Group, age: Era, wig: QueenDesign['wig']) {
  const hair = { raven: 0x15133a, copper: 0xac453b, silver: 0xc9f7ff }[wig],
    g = new Sculpt()
  g.ball([0, 5, -4], [14, 11, 13], hair)
  for (const s of sides) {
    for (let j = 0; j < 5; j++)
      g.line(
        [
          [s * (3 + j), 12, 2],
          [s * 12, 6, -j],
          [s * (13 + 2 * j), -9, -8],
          [s * 17, -14 - age * 6 - j * 2, -14],
        ],
        [3, 4, 3.8, 0.1],
        j % 2 ? hair : foam,
      )
    g.ball([s * 11, -5, 2], [2, age + 1, 2], pearl)
    if (age === 0)
      for (let j = 0; j < 5; j++)
        g.line(
          [
            [s * 10, 8, 7],
            [s * (8 + j * 1.6), 13 + Math.sin(j) * 2, 7],
          ],
          [1.22, 1.3],
          rose,
        )
    if (age > 0)
      for (let i = 0; i < age + 1; i++) {
        const x = s * (4 + i * 3),
          h = 15 + age * 3 - i * 2
        g.line(
          [
            [x, 9, 6],
            [x * 1.3, h, 5],
            [x * 1.8, h + 4, 2],
          ],
          [2.5, 1.7, 0.74],
          age === 3 ? rose : gold,
        )
        g.ball([x * 1.8, h + 4, 2], [1.8, 2, 1.8], cream)
        if (age === 3)
          g.line(
            [
              [x * 1.3, h, 5],
              [x * 1.16, h + 6, 3],
            ],
            [1.32, 0.53],
            rose,
          )
      }
  }
  if (age >= 2) g.ball([0, 15, 7], [5, 6, 5], pearl)
  g.addTo(head)
}
export function atlantisRobe(g: Sculpt, age: Era, skin: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.ball([0, 68, 0], [18, 14, 14], atlantisColours[age])
  for (const s of sides)
    for (let j = -3; j <= 3; j++)
      g.line(
        [
          [s * 8, 65, 11],
          [s * (9 + j * 2.35), 75 - Math.abs(j) * 0.72, 14],
        ],
        [1.5, 2.1],
        j % 2 ? pearl : rose,
      )
  for (let j = -6; j <= 6; j++)
    g.ball([j * 2.64, 61 + 0.16 * j * j, 14 - j * j * 0.14], [1.75, 1.66, 1.8], pearl)
}
export function atlantisSilk(age: Era) {
  const g = new Sculpt()
  g.surface(
    84,
    26,
    (u, v) => {
      const a = tau * u,
        r =
          age === 3
            ? 16 + 29 * Math.sqrt(1 - v * v)
            : 16 +
              (1 - v) * (age === 0 ? 10 : 4) +
              (age === 2 ? 18 * (1 - v) ** 6 : 0) +
              1.2 * Math.sin(16 * a)
      return [
        r * Math.sin(a),
        age === 3 ? 29 + 31 * v + 3 * Math.sin(a * 10) * (1 - v) : 3 + 58 * v,
        r * Math.cos(a) * 0.87,
      ]
    },
    (u, v) =>
      age === 0
        ? Math.floor(u * 17) % 2
          ? 0x477324
          : 0x1d6855
        : age === 3
          ? v < 0.09
            ? foam
            : Math.floor(u * 32) % 4 === 0
              ? pearl
              : Math.floor(u * 16) % 2
                ? sea
                : 0xa145d0
          : Math.floor(v * 11 + Math.cos(u * tau * 14) * 0.37) % 3
            ? atlantisColours[age]
            : sea,
    true,
  )
  if (age === 1)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 7; j++) {
        const a = ((i + j * 0.5) * tau) / 12,
          r = 20 - j * 0.55
        g.ball([r * Math.sin(a), 10 + j * 7, r * Math.cos(a) * 0.87], [4, 4, 4], (i + j) % 3 ? sea : foam)
      }
  if (age === 2)
    for (const s of sides)
      for (let i = 0; i < 7; i++)
        g.line(
          [
            [s * 14, 52, -7],
            [s * 32, 47 - i * 3, -12],
            [s * (43 - i * 3), 69 - i * 7, -18],
          ],
          [2, 5, 0.3],
          i % 2 ? rose : foam,
        )
  return g
}
export function atlantisLegend(parent: Group) {
  const strands = Array.from({ length: 24 }, (_, i) => {
    const a = (i * tau) / 24,
      g = new Sculpt()
    g.line(
      [
        [0, 0, 0],
        [3, -12, 0],
        [-2, -21, 0],
        [0, -30 + (i % 3) * 3, 0],
      ],
      [2.5, 1.66, 1.21, 0.31],
      i % 2 ? rose : foam,
    )
    g.ball([0, -30 + (i % 3) * 3, 0], [1.76, 1.72, 1.75], pearl)
    const j = g.addTo(parent)
    j.position.set(41 * Math.sin(a), 33, 34 * Math.cos(a))
    return { a, j }
  })
  const g = new Sculpt()
  g.ball([0, 2, 0], [11, 12, 10], night)
  for (const s of sides) {
    g.ball([s * 4, 2, 8], [3.5, 4, 2.5], pearl)
    g.ball([s * 4, 2, 10], [1.87, 2.73, 1.1], sea)
    g.ball([s * 4, 3, 11], [0.73, 1, 0.6], glint)
  }
  g.ball([0, 13, 0], [4, 2, 4], gold)
  const pet = g.addTo(parent)
  pet.name = 'pocket-kraken'
  const arms = Array.from({ length: 8 }, (_, i) => {
    const a = (i * tau) / 8,
      h = new Sculpt()
    h.line(
      [
        [0, 0, 0],
        [0, -7, 4],
        [0, -10, 11],
        [0, -8, 16],
        [0, -4, 15],
      ],
      [3.7, 2.85, 1.88, 1.26, 0.28],
      i % 2 ? 0x7637b3 : 0x3665be,
    )
    for (let k = 0; k < 4; k++) h.ball([0, -11, 6 + k * 2.36], [1, 1, 1], rose)
    const j = h.addTo(pet)
    j.position.set(6 * Math.sin(a), -4, 6 * Math.cos(a))
    j.name = 'tentacle'
    const b = new Sculpt()
    b.ball([0, 0, 0], [1, 1, 1], i % 2 ? foam : pearl)
    return { a, j, bubble: b.addTo(parent) }
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const phase = 1.5 - (t * tau) / 7
    for (const { a, j } of strands) {
      j.rotation.set(0.26 * Math.cos(t * 3 + a), a, 0.31 * Math.sin(t * 3 + a) + walk * 0.19, 'YXZ')
      j.scale.y = reveal * (0.88 + 0.09 * Math.sin(t * 3 + a))
    }
    pet.position.set(
      64 * Math.sin(phase),
      81 - 46 * Math.cos(phase) + 5 * Math.sin(t * 4) + flourish * 7,
      62 * Math.cos(phase),
    )
    pet.rotation.set(-0.19, -0.46 * Math.sin(phase), 0.24 * Math.cos(phase))
    pet.scale.setScalar(reveal)
    for (const { a, j, bubble } of arms) {
      j.rotation.set(0.49 * Math.sin(t * 4 + a), a + 0.22 * Math.cos(t * 3 + a), 0, 'YXZ')
      const u = (t * 0.73 + a / tau) % 1,
        angle = phase + u * 1.48
      bubble.position.set(
        64 * Math.sin(angle),
        80 - 46 * Math.cos(angle) + 29 * u + 6 * Math.cos(a),
        62 * Math.cos(angle),
      )
      bubble.scale.setScalar((1 - u) * 3.56 * reveal)
    }
  }
}
