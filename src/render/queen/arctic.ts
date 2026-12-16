import { Mesh } from 'three'
import { Sculpt, tailoring, gold, glint, cream, sides, tau, orbit, type Group } from './regent'
export const arcticColours = [0x815337, 0x114679, 0x327ea8, 0x96edff] as const
export const {
  wig: hoodTrim,
  robe: arcticRobe,
  skirt: arcticSilk,
} = tailoring(
  arcticColours,
  { width: [23, 26, 34, 46], pleats: 12, tier: 3, sweep: 1.55 },
  (g, a, h) => {
    g.ball([0, 2, -9], [20, 20, 12], arcticColours[a])
    for (let i = 0; i < 24; i++)
      g.ball([16 * Math.cos((tau * i) / 24), 16 * Math.sin((tau * i) / 24), 1], [4, 4, 5], cream)
    if (a > 1)
      for (let i = -3; i <= 3; i++)
        g.line(
          [
            [i * 4, 15, 0],
            [i * 6, 20 + 4 * a - 4 * Math.abs(i), 0],
          ],
          [3.5, 0.1],
          i % 2 ? glint : 0x42caff,
        )
  },
  (g, a) => {
    for (const s of sides) {
      g.line(
        [
          [s * 19, 75, 3],
          [s * 9, 70, 12],
          [0, 62, 15],
        ],
        4,
        cream,
      )
      if (a)
        for (let i = 0; i < 4; i++) g.ball([s * (8 + 3 * i), 71 + i, 13 - i * 2], [2, 2 + a, 2], 0x40b8ff)
    }
  },
  (u, v, a) => (v < 0.17 ? cream : a === 3 && Math.cos(u * tau * 12) > v ? 0x28bbc9 : arcticColours[a]),
)
export function arcticLegend(parent: Group) {
  const curtains = Array.from({ length: 28 }, (_, i) => {
    const g = new Sculpt()
    g.line(
      [
        [0, 0, 0],
        [0, 21, 0],
        [3, 52 + 13 * Math.cos(i * 0.63), -6],
      ],
      [0.4, 4, 0.2],
      i % 8 < 3 ? 0x86ffc6 : i % 8 < 6 ? 0x18ced4 : 0x9f87ff,
    )
    return g.addTo(parent)
  })
  const ice = new Sculpt()
  ice.surface(
    48,
    4,
    (u, v) => {
      const a = tau * u,
        r = 49 - 28 * v
      return [r * Math.cos(a), 4 + v * (32 + 9 * Math.sin(a * 12)), 0.85 * r * Math.sin(a) - 5]
    },
    (u) => (Math.sin(tau * u * 12) > 0 ? 0xc2ffff : 0x66ccff),
    true,
  )
  const shell = ice.addTo(parent)
  shell.traverse((o) => {
    if (o instanceof Mesh) {
      o.material.transparent = true
      o.material.opacity = 0.47
      o.material.depthWrite = false
    }
  })
  const g = new Sculpt()
  g.ball([0, 0, 0], [8, 8, 17], 0x5076d5)
  g.ball([0, -3, 1], [7, 6, 15], 0xcdffff)
  g.line(
    [
      [0, 0, -6],
      [0, 0, -22],
    ],
    [7, 1.8],
    0x5076d5,
  )
  for (const s of sides) {
    g.ball([s * 6, 2, 9], [1.37, 1.39, 1.41], 0x101139)
    g.line(
      [
        [s * 5, 0, 3],
        [s * 15, -4, -4],
      ],
      [4, 0.3],
      0x38afff,
    )
  }
  g.line(
    [
      [0, 3, 14],
      [0, 7, 37],
    ],
    [2.4, 0.15],
    glint,
  )
  for (let i = 0; i < 6; i++)
    g.ball([0, 3 + i * 0.62, 16 + i * 3.4], [2.3 - i * 0.3, 2.4 - i * 0.3, 0.86], gold)
  const pet = g.addTo(parent)
  pet.name = 'narwhal'
  const fins = new Sculpt()
  for (const s of sides)
    fins.line(
      [
        [0, 0, 0],
        [s * 6, 1, -1],
        [s * 12, 1, -5],
      ],
      [2, 3, 0.2],
      0x397cca,
    )
  const tail = fins.addTo(pet)
  tail.position.z = -21
  const flakes = Array.from({ length: 16 }, () => {
    const f = new Sculpt()
    for (let j = 0; j < 6; j++)
      f.line(
        [
          [0, 0, 0],
          [3 * Math.cos((tau * j) / 6), 3 * Math.sin((tau * j) / 6), 0],
        ],
        0.54,
        glint,
      )
    return f.addTo(parent)
  })
  return (t: number, walk: number, flourish: number, reveal: number) => {
    orbit(pet, t, reveal)
    tail.rotation.x = Math.sin(t * 5) * 0.81
    curtains.forEach((f, i) => {
      f.position.set((i - 13.5) * 5, 57 + 16 * Math.sin(t + i * 0.31), -31 + 8 * Math.cos(i * 0.4 + t))
      f.rotation.z = 0.14 * Math.sin(i * 0.27 + t)
      f.scale.setScalar(reveal)
    })
    flakes.forEach((f, i) => {
      f.position.set(57 * Math.sin(i * 2), 120 - ((13 * i + t * 20) % 120), 30 * Math.cos(i * 2))
      f.rotation.z = i + t
      f.scale.setScalar(reveal)
    })
  }
}
