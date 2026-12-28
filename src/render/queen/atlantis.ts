import type { Group } from 'three'
import type { QueenDesign } from '../../data/queen'
import { Sculpt, flex, cream, gold, glint, tau, type Era } from './sculpt'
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
  // Part the hair above the temples, clear of the lids and the two
  // raised arches. The back keeps its volume beneath the coronet.
  g.ball([0, 4.1, -6.8], [13.1, 11, 11.6], hair)
  g.surface(
    48, 20,
    (u, v) => {
      const a = u * tau,
        c = Math.cos(a),
        t = v * (1.84 - 0.79 * c + 0.04 * Math.cos(5 * a))
      return [13 * Math.sin(t) * Math.sin(a), 4.7 + 11 * Math.cos(t), 13 * Math.sin(t) * c - 3.3]
    },
    (u) => Math.cos(u * tau * 11) < -0.75 ? foam : hair,
    true,
  )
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
    g.line([[s * 9.4, -2.1, 4], [s * 11.7, -5.2, 4]], 0.28, gold)
    g.ball([s * 11.7, -5.7, 4], [1.32, 1.52 + age * 0.36, 1.31], pearl)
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

export function cheekFins(head: Group) {
  const cheeks = sides.map((s) => {
    const fin = new Sculpt()
    const point = (u: number, v: number): [number, number, number] => {
      const t = Math.PI * (u - 0.44) * 0.84
      const length = v * (10.4 + 1.23 * Math.cos(u * tau * 4))
      return [
        s * (Math.cos(t) * length + 0.9),
        Math.sin(t) * length * 0.76,
        0.88 * Math.sin(u * tau * 4) * v - 4.12 * v * v,
      ]
    }
    fin.surface(36, 7, point, (u, v) => v > 0.8 ? rose : Math.sin(u * tau * 4) < 0 ? sea : foam)
    for (let i = 0; i <= 4; i++) {
      const ray = (v: number) => point(i / 4, v)
      fin.line([ray(0), ray(0.5), ray(1)], [0.46, 0.29, 0.13], pearl)
      fin.ball(ray(1), [0.43, 0.43, 0.43], glint, 8)
    }
    const hinge = fin.addTo(head)
    hinge.name = 'tidal-fin'
    hinge.position.set(9.03 * s, -1.73, 4.88)
    return { s, hinge }
  })
  return (time: number, walk: number, flourish: number) => {
    for (const { s, hinge } of cheeks) {
      const fan = Math.sin(time * 3.26 + 0.23 * s)
      hinge.rotation.y = s * (0.05 + 0.24 * fan - 0.23 * flourish)
      hinge.rotation.z = s * (0.14 * fan - 0.19 * walk)
    }
  }
}
export function atlantisRobe(g: Sculpt, age: Era, skin: number, dye?: number) {
  g.ball([0, 79, 1], [7, 10, 7], skin)
  g.ball([0, 68, 0], [18, 14, 14], (dye ?? atlantisColours[age]))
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
  // A kelp collar gives way to shoulder pearls, a ray mantle and a coral collar.
  if (age === 0) {
    for (const s of sides) {
      g.line(
        [[s * 16, 76, 0], [s * 12, 79, 6], [s * 7, 78, 10], [0, 76, 13]],
        [1.32, 2.67, 1.77, 1.1],
        0x155345,
      )
      g.line(
        [[s * 15, 77, 1], [s * 11, 80, 8], [s * 7, 78, 11.6], [0, 76, 14]],
        0.39,
        gold,
      )
    }
    g.ball([0, 76, 14], [1.86, 2.01, 1.18], gold, 10)
    g.ball([0, 76, 15], [1.22, 1.42, 0.92], foam, 10)
  } else {
    for (const s of sides) {
      // Keep the pearls outside the arm hole as the arm swings forward.
      g.line([[s * 6, 78, 8], [s * 14, 81, -1], [s * 22, 74, -1]], [1.71, 2.36, 1.74], night)
      for (let k = 0; k < 6; k++) {
        const a = k * 0.49
        g.ball([s * (13 + k * 1.75), 76 + 4.8 * Math.cos(a), 4.4], [2, 2, 2], k % 2 ? pearl : foam, 10)
      }
      if (age === 2) {
        g.surface(
          24, 6,
          (u, v) => [
            s * (13 + v * (24 - 8 * u)),
            74 + v * (15 - 29 * u + 2.1 * Math.cos(u * tau * 3)),
            -8 - 3.6 * v + 2.7 * Math.cos(u * tau * 3) * v,
          ],
          (u, v) => v > 0.82 ? foam : Math.cos(tau * u * 3) > 0 ? sea : 0x4841ad,
        )
      } else if (age === 3) {
        for (let k = 0; k < 4; k++) {
          const x = s * (15 + 3.57 * k),
            y = 93 - k * 4
          g.line([[s * 10, 70, -5], [x, 74, -8], [x + 4 * s, y, -10]], [2, 2.46, 0.73], rose)
          g.line([[x, 76, -8], [x + 5.2 * s, y - 5, -12], [x + 7 * s, y - 1, -11]], [1.52, 1.31, 0.31], foam)
          g.ball([x + 4 * s, y, -10], [1.4, 1.61, 1.5], pearl)
        }
      }
    }
  }
  for (let j = -6; j <= 6; j++)
    g.ball([j * 2.64, 61 + 0.16 * j * j, 14 - j * j * 0.14], [1.75, 1.66, 1.8], pearl)
}
export function atlantisSilk(age: Era, dye?: number) {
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
          ? (dye ?? 0x477324)
          : 0x1d6855
        : age === 3
          ? v < 0.09
            ? foam
            : Math.floor(u * 32) % 4 === 0
              ? pearl
              : Math.floor(u * 16) % 2
                ? sea
                : (dye ?? 0xa145d0)
          : Math.floor(v * 11 + Math.cos(u * tau * 14) * 0.37) % 3
            ? (dye ?? atlantisColours[age])
            : sea,
    true,
  )
  if (age === 1)
    for (let i = 0; i < 12; i++)
      for (let j = 0; j < 7; j++) {
        const a = ((i + j * 0.5) * tau) / 12,
          r = 20 - j * 0.55
        g.ball([r * Math.sin(a), 10 + j * 7, r * Math.cos(a) * 0.87], [4, 4, 4], (i + j) % 3 ? (dye ?? sea) : foam)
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
    const curl = flex(j, (_x, y, z) => {
      const w = Math.max(0, z / 16) ** 2
      return [2.4 * w, 5 * w, -w * (y + 12) * 0.9]
    })
    const b = new Sculpt()
    b.ball([0, 0, 0], [1, 1, 1], i % 2 ? foam : pearl)
    const bubble = b.addTo(parent)
    bubble.children[0]!.name = 'companion-trail'
    return { a, j, bubble, curl }
  })
  const radius = (c: number) => 91 + (c > 0 ? -12 : 4) * c * c
  const height = (c: number) => 68 - 31 * c + 29 * Math.min(0, c) ** 2
  return (t: number, walk: number, flourish: number, reveal: number) => {
    const phase = 1.5 - (t * tau) / 7
    for (const { a, j } of strands) {
      j.rotation.set(0.26 * Math.cos(t * 3 + a), a, 0.31 * Math.sin(t * 3 + a) + walk * 0.19, 'YXZ')
      j.scale.y = reveal * (0.88 + 0.09 * Math.sin(t * 3 + a))
    }
    const c = Math.cos(phase)
    const r = radius(c)
    const pulse = Math.sin(t * 4)
    pet.position.set(r * Math.sin(phase), height(c) + 5 * pulse + flourish * 5, r * c)
    pet.rotation.set(-0.19, -0.46 * Math.sin(phase), 0.24 * Math.cos(phase))
    const width = reveal * (1 - 0.05 * pulse)
    pet.scale.set(width, reveal * (1 + 0.09 * pulse), width)
    for (const { a, j, bubble, curl } of arms) {
      curl(0.5 + 0.5 * Math.sin(t * 4 + a - 0.82))
      j.rotation.set(0.49 * Math.sin(t * 4 + a), a + 0.22 * Math.cos(t * 3 + a), 0, 'YXZ')
      const u = (t * 0.73 + a / tau) % 1,
        angle = phase + u * 1.48
      const front = Math.cos(angle)
      const trail = radius(front)
      bubble.position.set(trail * Math.sin(angle), height(front) + 29 * u + 5 * Math.cos(a), trail * front)
      bubble.scale.setScalar((1 - u) * 3.56 * reveal)
    }
  }
}
